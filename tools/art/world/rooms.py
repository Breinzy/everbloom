"""The rooms she can add to the farmhouse: a bathroom, a playroom, a dressing room with a photo
studio, and the attic, where the telescope is. In the game: game/zone/rooms.js.

    python3 -m world.rooms                 writes zones/bath, playroom, dressing, attic, and wild/rooms.png, .json
    python3 -m world.rooms --look OUT      only a picture of all four, with everything stood in its place
then python3 ink.py

Built out of the cabin's own walls, boards and furniture (cabin.py), so they're the same house.
"""
import json
import math
import os
import random
import sys

from PIL import Image

from world import cabin as C, decor as DC, ranch as R, town as T
from world.hearth import ZONE
from world.paint import mix, rgba, shade
from world.town import Sprite

W, TOP, WALL = 195, 32, 52
F0 = TOP + WALL                                        # where the floor starts
SIDE = C.SIDE
WOOD, WOOD_OUT, DARK, DARK_OUT = C.WOOD, C.WOOD_OUT, C.DARK, C.DARK_OUT
PINK, PINK_OUT, BLUE, BLUE_OUT, LILAC, CREAMY, CREAMY_OUT = C.PINK, C.PINK_OUT, C.BLUE, C.BLUE_OUT, C.LILAC, C.CREAMY, C.CREAMY_OUT
LILAC_OUT = (92, 70, 140)
AQUA = [(222, 246, 244), (184, 228, 228), (142, 202, 208), (100, 166, 178)]
AQUA_OUT = (48, 98, 116)
WHITE = [(255, 255, 255), (240, 246, 250), (214, 224, 236), (182, 194, 214)]
WHITE_OUT = (92, 104, 138)
YEL = [(255, 246, 180), (255, 222, 104), (240, 182, 66), (200, 136, 48)]
YEL_OUT = (142, 90, 40)
RED = [(255, 176, 164), (240, 112, 108), (206, 74, 86), (156, 50, 74)]
RED_OUT = (104, 34, 60)
GREEN = [(206, 236, 170), (150, 208, 126), (100, 170, 104), (66, 128, 92)]
GREEN_OUT = (38, 82, 70)
BRASS = [(255, 238, 168), (240, 200, 100), (204, 150, 66), (148, 100, 50)]
BRASS_OUT = (92, 58, 40)
NIGHT = [(96, 108, 184), (66, 76, 150), (48, 54, 118), (34, 38, 88)]
WICKER = [(240, 208, 150), (220, 178, 118), (190, 144, 92), (150, 108, 70)]
WICKER_OUT = (102, 70, 48)
rect = C._rect


def ell(x, y, cx, cy, rx, ry):
    return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1


# ------------------------------------------------------------------ the shell: a back wall, a floor, the tops of the walls, and one doorway
def shell(h, face, floor, door, front):
    """door: ('left'|'right', y0, y1): a gap in that side wall. front: where the front wall is."""
    img = Image.new("RGBA", (W, h), rgba(C.VOID))
    C.H, was = h, C.H                                  # (its helpers stop at the bottom of the picture)
    px = img.load()
    rect(px, 0, TOP - 6, W - 1, TOP - 1, C.EDGE[1])
    rect(px, 0, TOP - 6, W - 1, TOP - 6, C.EDGE_OUT)
    rect(px, 0, TOP - 5, W - 1, TOP - 5, C.EDGE[0])
    for x0 in (0, W - SIDE):
        rect(px, x0, TOP - 6, x0 + SIDE - 1, front + 5, C.EDGE[1])
        o, i = (x0, x0 + 1) if x0 == 0 else (x0 + SIDE - 1, x0)
        rect(px, o, TOP - 6, o, front + 5, C.EDGE_OUT)
        rect(px, i, TOP - 5, i, front + 5, C.EDGE[0])
    face(px)
    floor(px, SIDE, F0, W - SIDE - 1, front - 1)
    rect(px, SIDE, front, W - SIDE - 1, front + 5, C.EDGE[1])
    rect(px, SIDE, front, W - SIDE - 1, front, C.EDGE[0])
    rect(px, 0, front + 5, W - 1, front + 5, C.EDGE_OUT)
    for x in range(SIDE, W - SIDE):
        for y, k in ((F0, .8), (F0 + 1, .9)):
            px[x, y] = tuple(int(v * k) for v in px[x, y][:3]) + (255,)
    for y in range(F0, front):
        for x, k in ((SIDE, .84), (SIDE + 1, .93), (W - SIDE - 1, .88)):
            px[x, y] = tuple(int(v * k) for v in px[x, y][:3]) + (255,)
    if door:
        side, y0, y1 = door
        x0 = 0 if side == "left" else W - SIDE
        C.planks(px, x0, y0, x0 + SIDE - 1, y1, seed=9)
        for x in range(x0, x0 + SIDE):
            px[x, y0 - 1] = R.TRIM[1] + (255,) if len(R.TRIM[1]) == 3 else R.TRIM[1]
            px[x, y0 - 2] = rgba(R.TRIM[0])
            px[x, y0] = rgba(mix(px[x, y0][:3], (60, 40, 50), .35))
            px[x, y1 + 1] = rgba(R.TRIM[0])
            px[x, y1 + 2] = rgba(R.TRIM[2])
        for y in range(y0, y1 + 1):                     # it gets darker going out
            for k, x in enumerate(range(x0, x0 + SIDE) if side == "right" else range(x0 + SIDE - 1, x0 - 1, -1)):
                px[x, y] = rgba(mix(px[x, y][:3], C.VOID, k * .1))
    C.H = was
    return img


def paper(px, a, sprig, rail=30, bead=C.BEAD, wood=DARK):
    """A back wall: wallpaper, a rail, boards and a skirting. sprig(u, v) -> a colour, or None for the plain paper."""
    for y in range(TOP, TOP + WALL):
        for x in range(SIDE, W - SIDE):
            v, u = y - TOP, x - SIDE
            if v < rail:
                c = sprig(u, v) or (a[0] if v < 2 else a[1])
            elif v < rail + 3:
                c = wood[0] if v == rail else wood[1] if v == rail + 1 else wood[3]
            elif v < WALL - 3:
                k = u % 6
                c = bead[3] if k == 5 or v == rail + 3 else bead[0] if k == 0 else bead[1] if k < 3 else bead[2]
            else:
                c = wood[1] if v == WALL - 3 else wood[2] if v == WALL - 2 else wood[3]
            px[x, y] = rgba(c)


def mat(img, x0, y0, x1, y1, ramp, out, mark=None):
    """A little mat by a door, with something on it."""
    px = img.load()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            e = x in (x0, x1) or y in (y0, y1)
            if (x in (x0, x1)) and (y in (y0, y1)):
                continue
            px[x, y] = rgba(out if e else ramp[0] if (x + y) % 5 == 0 else ramp[1])
    if mark:
        C_ = {"x": ramp[3], "o": ramp[2], "w": (255, 255, 255)}
        mw = len(mark[0])
        for j, row in enumerate(mark):
            for i, ch in enumerate(row):
                if ch in C_:
                    px[(x0 + x1 + 1) // 2 - mw // 2 + i, (y0 + y1 + 1) // 2 - len(mark) // 2 + j] = rgba(C_[ch])


MARKS = {"bath": ["....x....", "...xxx...", "...xxx...", "..xxxxx..", ".xxxxxxx.", ".xwxxxxx.", ".xwxxxxx.", "..xwwxx..", "...xxx..."],
         "playroom": [".xx...xx.", "xxxx.xxxx", ".xxxxxxx.", "..xxxxx..", "..xxxxx..", ".xxxxxxx.", "xxxx.xxxx", ".xx...xx."],
         "dressing": ["....xx...", "...x..x..", "......x..", ".....x...", "....x....", "...x.x...", ".xx...xx.", "x.......x", "xxxxxxxxx"],
         "attic": ["....x....", "....x....", "...xxx...", "xxxxxxxxx", ".xxxxxxx.", "..xxxxx..", "..xxxxx..", ".xx...xx."]}


# ------------------------------------------------------------------ the bathroom
def tub():
    """A big claw-foot bath, white enamel, brass taps and feet, full to the top with foam."""
    w, h = 74, 46
    s = Sprite(w, h)
    for x0 in (10, w - 17):                            # the feet
        s.part(lambda x, y, x0=x0: x0 <= x <= x0 + 6 and h - 9 <= y <= h - 1 and abs(x - x0 - 3) <= 1.5 + abs(y - h + 4) * .5, lambda x, y: BRASS[1] if y < h - 4 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: 16 <= y <= h - 6 and ((x + .5 - w / 2) / (35 - max(0, y - 22) * .42)) ** 2 + max(0, (y - 24) / 20) ** 4 <= 1,
           lambda x, y: WHITE[0] if x < 22 and y < 32 else WHITE[1] if x < 46 else WHITE[2] if y < 34 else WHITE[3], WHITE_OUT)
    s.part(lambda x, y: ell(x, y, w / 2, 16.5, 36.5, 9.5), lambda x, y: WHITE[0] if y < 18 else WHITE[1] if y < 23 else WHITE[2], WHITE_OUT)      # the rim
    s.part(lambda x, y: ell(x, y, w / 2, 16, 32, 6.8), lambda x, y: AQUA[2] if y < 13 else AQUA[1], AQUA_OUT)
    rnd = random.Random(5)
    for i in range(34):                                # the foam
        a = rnd.random() * 6.28
        r = math.sqrt(rnd.random()) * .92
        cx, cy, k = w / 2 + math.cos(a) * 29 * r, 14 + math.sin(a) * 4.6 * r - (1 - r) * 3, 3 + rnd.random() * 3.2
        s.part(lambda x, y: ell(x, y, cx, cy, k, k * .9), lambda x, y: (255, 255, 255) if x + y < cx + cy else (232, 244, 255) if x + y < cx + cy + 4 else (204, 226, 248), (166, 196, 228))
    for bx, by, r in ((20, 5, 2), (50, 3, 3), (57, 8, 2)):      # bubbles
        s.part(lambda x, y: ell(x, y, bx, by, r + .6, r + .6), lambda x, y: (232, 248, 255), (150, 190, 230))
        s.put(bx - 1, by - 1, (255, 255, 255))
    s.box(w - 12, 3, w - 10, 14, lambda x, y: BRASS[0] if x == w - 11 else BRASS[2], BRASS_OUT)     # the taps
    s.box(w - 19, 3, w - 10, 5, lambda x, y: BRASS[1], BRASS_OUT)
    s.box(w - 19, 3, w - 17, 8, lambda x, y: BRASS[1], BRASS_OUT)
    for x0 in (w - 14, w - 9):
        s.part(lambda x, y, x0=x0: ell(x, y, x0 + 1, 11, 2.4, 2.4), lambda x, y: BRASS[0], BRASS_OUT)
    return s.img


def duck(k=1):
    s = Sprite(12, 11)
    s.part(lambda x, y: ell(x, y, 5.5, 7.5, 5.4, 3.4), lambda x, y: YEL[1] if y < 8 else YEL[2], YEL_OUT)
    s.part(lambda x, y: ell(x, y, 7.5, 3.5, 3.2, 3.2), lambda x, y: YEL[0] if y < 3 else YEL[1], YEL_OUT)
    s.put(8, 3, (50, 40, 60))
    s.put(10, 4, (240, 130, 60)); s.put(11, 4, (240, 130, 60)); s.put(10, 5, (206, 96, 50))
    return s.img


def basin(mirror=True):
    """A washbasin on a pedestal, a brass-framed round mirror above it, two toothbrushes in a mug."""
    w, h = 28, 62
    s = Sprite(w, h)
    s.part(lambda x, y: ell(x, y, 14, 12, 11.5, 12), lambda x, y: BRASS[1] if x + y < 24 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 14, 12, 9, 9.5), lambda x, y: (240, 252, 255) if 0 <= (x - y) + 2 <= 3 else (206, 234, 244) if x - y < 3 else (184, 218, 236), BRASS_OUT)
    s.part(lambda x, y: 10 <= x <= 17 and 44 <= y <= h - 1 and abs(x - 13.5) <= 2.5 + max(0, y - 54) * .5, lambda x, y: WHITE[1] if x < 14 else WHITE[2], WHITE_OUT)
    s.part(lambda x, y: 1 <= x <= w - 2 and 32 <= y <= 46 and (y < 40 or ((x + .5 - 14) / 13) ** 2 + ((y - 39) / 8) ** 2 <= 1), lambda x, y: WHITE[0] if y < 36 or x < 9 else WHITE[1] if x < 19 else WHITE[2], WHITE_OUT)
    s.part(lambda x, y: ell(x, y, 14, 35, 9, 2.6), lambda x, y: AQUA[1], WHITE_OUT)
    s.box(13, 27, 15, 33, lambda x, y: BRASS[1], BRASS_OUT)
    s.box(3, 27, 7, 33, lambda x, y: PINK[1] if x < 6 else PINK[2], PINK_OUT)
    for x, c in ((4, (110, 170, 230)), (6, (120, 200, 140))):
        for y in range(22, 27):
            s.put(x, y, c if y > 23 else (255, 255, 255))
    return s.img


def towels():
    """A ladder leaning on the wall with towels on it."""
    w, h = 26, 58
    s = Sprite(w, h)
    for x0 in (1, w - 4):
        s.box(x0, 0, x0 + 2, h - 1, lambda x, y, x0=x0: WOOD[0] if x == x0 + 1 else WOOD[2], WOOD_OUT)
    for y0 in (6, 22, 38, 52):
        s.box(2, y0, w - 3, y0 + 2, lambda x, y: WOOD[1], WOOD_OUT)
    for y0, hh, ramp, out in ((6, 14, PINK, PINK_OUT), (22, 13, AQUA, AQUA_OUT), (38, 11, YEL, YEL_OUT)):
        s.part(lambda x, y: 5 <= x <= w - 6 and y0 - 1 <= y <= y0 + hh, lambda x, y: ramp[2] if y in (y0 + hh - 4, y0 + hh - 3) else ramp[0] if x < 11 or y < y0 + 2 else ramp[1], out)
        for x in range(6, w - 6, 2):
            s.put(x, y0 + hh + 1, ramp[1])
    return s.img


def bottles():
    """A shelf on the wall: bottles, a jar of cotton wool, a trailing plant."""
    w, h = 44, 26
    s = Sprite(w, h)
    s.box(0, 14, w - 1, 17, lambda x, y: WHITE[0] if y == 15 else WHITE[2], WHITE_OUT)
    for x in (5, w - 7):
        s.box(x, 17, x + 1, 20, lambda x, y: BRASS[2], BRASS_OUT)
    for x, bw, bh, ramp, out in ((3, 5, 10, PINK, PINK_OUT), (10, 4, 8, YEL, YEL_OUT), (16, 6, 11, LILAC, LILAC_OUT), (24, 5, 7, AQUA, AQUA_OUT)):
        s.box(x, 14 - bh + 3, x + bw - 1, 14, lambda xx, y, x=x, ramp=ramp: ramp[0] if xx == x + 1 else ramp[1] if y < 11 else ramp[2], out)
        s.box(x + bw // 2 - 1, 14 - bh, x + bw // 2 + 1, 14 - bh + 3, lambda xx, y: CREAMY[0], out)
    s.box(33, 7, 40, 14, lambda x, y: C.COPPER[1] if x < 37 else C.COPPER[2], C.COPPER[3])
    for x, y in ((32, 6), (34, 5), (36, 4), (38, 5), (40, 6), (41, 8), (42, 10), (41, 12), (42, 14), (41, 16), (42, 18), (41, 20), (31, 8), (30, 10), (33, 3), (37, 2), (39, 3)):
        s.put(x, y, C.LEAF[1]); s.put(x + 1, y, C.LEAF[0] if y % 4 else C.LEAF[2]); s.put(x, y + 1, C.LEAF[2])
    return s.img


def hamper():
    w, h = 20, 25
    s = Sprite(w, h)
    s.part(lambda x, y: 1 <= x <= w - 2 and 7 <= y <= h - 1 and abs(x - 9.5) <= 9 - (y - 7) * .08, lambda x, y: WICKER[0] if (x // 2 + y // 2) % 2 and x < 11 else WICKER[1] if (x // 2 + y // 2) % 2 else WICKER[2], WICKER_OUT)
    s.part(lambda x, y: ell(x, y, 10, 6, 8, 4.4), lambda x, y: WHITE[0] if x < 9 else PINK[0] if x < 14 else AQUA[1], WHITE_OUT)
    s.part(lambda x, y: 11 <= x <= 16 and 6 <= y <= 14, lambda x, y: PINK[1] if x < 15 else PINK[2], PINK_OUT)
    s.box(0, 8, w - 1, 10, lambda x, y: WICKER[0], WICKER_OUT)
    return s.img


def wash_stool():
    s = Sprite(18, 15)
    for x0 in (2, 13):
        s.box(x0, 5, x0 + 2, 14, lambda x, y: WHITE[1], WHITE_OUT)
    s.box(0, 2, 17, 6, lambda x, y: WHITE[0] if y < 5 else WHITE[2], WHITE_OUT)
    s.part(lambda x, y: ell(x, y, 6, 2, 4, 2.4), lambda x, y: YEL[1], YEL_OUT)                    # a sponge, and the brush
    s.box(11, 0, 15, 2, lambda x, y: WOOD[0], WOOD_OUT)
    return s.img


def bath():
    H, front = 296, 262
    def sprig(u, v):
        x, y = (u + (8 if (v // 11) % 2 else 0)) % 16, v % 11
        if (x, y) in ((4, 2), (5, 2), (6, 2), (3, 3), (7, 3), (3, 4), (7, 4), (3, 5), (7, 5), (4, 6), (5, 6), (6, 6), (12, 7), (11, 8), (13, 8), (12, 9)):
            return (176, 216, 236)
        return (255, 255, 255) if (x, y) in ((4, 3), (5, 3), (4, 4)) else None

    def tiles(px, x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                tx, ty = (x - x0) // 8, (y - y0) // 8
                ix, iy = (x - x0) % 8, (y - y0) % 8
                dia = abs(ix - 7) + abs(iy - 7)
                c = (196, 214, 226) if ix == 7 or iy == 7 else WHITE[0] if ix + iy < 3 else (246, 250, 252)
                if ix in (0, 1, 6, 7) and iy in (0, 1, 6, 7) and min(ix, 7 - ix) + min(iy, 7 - iy) <= 1:
                    c = AQUA[2] if (tx + ty) % 1 == 0 else c
                px[x, y] = rgba(c)
    g = shell(H, lambda px: paper(px, [(244, 252, 255), (228, 244, 250)], sprig, 24, AQUA, [WHITE[0], WHITE[1], WHITE[2], WHITE[3]]), tiles, ("right", 176, 204), front)
    C.rug_oval(g, 86, 196, 46, 19, [(AQUA[2], AQUA[1]), (WHITE[1], WHITE[0]), (PINK[1], PINK[0]), (WHITE[1], WHITE[0])])
    mat(g, W - SIDE - 21, 179, W - SIDE - 4, 201, [AQUA[0], AQUA[1], AQUA[2], AQUA[3]], AQUA_OUT, MARKS["bath"])
    sp = {"rm_tub": tub(), "rm_duck": duck(), "rm_basin": basin(), "rm_towels": towels(), "rm_bottles": bottles(), "rm_hamper": hamper(), "rm_stool": wash_stool(),
          "rm_win": C.window(), "rm_win_n": C.window(True), "rm_plant": C.plant(True)}
    P, B = [], []
    put = putter(sp, P, B)
    put("rm_win", 86, F0 - 4, base=F0 - 1, night="rm_win_n", shade=False)
    put("rm_bottles", 36, 64, base=F0 - 1, shade=False)
    put("rm_basin", 126, F0 + 12, 12, 10, glow=[[126, 46, 46, .5], [62, 116, 46, .16]])      # the light over the mirror, and the steam off the bath
    put("rm_towels", 164, F0 + 6, 13, 6)
    put("rm_tub", 62, 150, 34, 24)
    put("rm_stool", 110, 150, 9, 8)
    put("rm_hamper", 18, 232, 9, 9)
    put("rm_plant", 176, 252, 8, 6)
    put("rm_duck", 128, 236, 5, 4)
    return dict(id="bath", name="The Bathroom", title="warm water,<br>and a great many bubbles", size=(W, H), front=front, door=("right", 176, 204), g=g, sp=sp, P=P, B=B, wall=[8, 187, 33, 55],
                spots=[["tub", [62, 128], 30, [62, 164], "The big bath."], ["duck", [128, 230], 9, [128, 244], "Quack."]])


# ------------------------------------------------------------------ the playroom
def tepee():
    """A striped tent with fairy lights and a cushion in the doorway."""
    w, h = 54, 74
    s = Sprite(w, h)
    cx = 26.5
    for dx, x1 in ((-3, 20), (3, 33), (0, 26)):
        for y in range(0, 14):
            x = int(cx + dx * (1 - y / 12) * 2.2)
            s.put(x, y, WOOD[1]); s.put(x + 1, y, WOOD_OUT); s.put(x - 1, y, WOOD_OUT)
    body = lambda x, y: 9 <= y <= h - 3 and abs(x + .5 - cx - .5) <= 2.5 + (y - 9) * .385
    def cloth(x, y):
        u = (x - cx) / (2.5 + (y - 9) * .385)
        band = int((y - 9) // 8) % 2
        c = (CREAMY[0], PINK[1])[band]
        return mix(c, (110, 70, 110), .16) if u > .45 else mix(c, (255, 255, 255), .25) if u < -.6 else c
    s.part(body, cloth, PINK_OUT)
    door = lambda x, y: 26 <= y <= h - 3 and abs(x + .5 - cx - .5) <= (y - 26) * .27
    s.part(door, lambda x, y: (92, 56, 92) if y < 50 else (112, 70, 104), PINK_OUT)
    s.part(lambda x, y: ell(x, y, 27, h - 7, 11, 4.5), lambda x, y: LILAC[0] if y < h - 7 else LILAC[1], LILAC_OUT)
    for i in range(9):                                 # the lights
        a = i / 8
        x, y = int(27 + (a - .5) * 30), int(33 + abs(a - .5) * 34 + math.sin(i * 1.7) * 1.5)
        s.put(x, y, [(255, 240, 160), (255, 190, 210), (180, 230, 255)][i % 3]); s.put(x, y - 1, (255, 255, 240))
    s.part(lambda x, y: 26 <= x <= 36 and 0 <= y <= 5 and x - 26 <= 9 - abs(y - 2.5) * 2.6, lambda x, y: YEL[1], YEL_OUT)
    return s.img


def ballpit():
    """A blow-up paddling pool, full of coloured balls."""
    w, h = 64, 34
    s = Sprite(w, h)
    s.part(lambda x, y: ell(x, y, 32, 21, 31.5, 12.5) or ell(x, y, 32, 15, 31.5, 12), lambda x, y: BLUE[1] if (int(math.atan2(y - 16, x - 32) * 5 + 20)) % 2 else CREAMY[0], BLUE_OUT)
    s.part(lambda x, y: ell(x, y, 32, 14, 31.5, 12), lambda x, y: BLUE[0] if y < 8 else BLUE[1] if (int(math.atan2((y - 14) * 2.4, x - 32) * 5 + 20)) % 2 else CREAMY[0], BLUE_OUT)
    s.part(lambda x, y: ell(x, y, 32, 13.5, 26, 8.4), lambda x, y: BLUE[3], BLUE_OUT)
    rnd = random.Random(3)
    cols = [PINK, YEL, RED, GREEN, LILAC, BLUE]
    for i in range(60):
        a, r = rnd.random() * 6.28, math.sqrt(rnd.random()) * .9
        x0, y0 = 32 + math.cos(a) * 24 * r, 13 + math.sin(a) * 6.8 * r
        c = cols[i % 6]
        s.part(lambda x, y: ell(x, y, x0, y0, 3.1, 3.1), lambda x, y: c[0] if x + y < x0 + y0 - 1 else c[1] if x + y < x0 + y0 + 2 else c[2], mix(c[3] if len(c) > 3 else c[2], (50, 30, 70), .45))
    return s.img


def cattree():
    """Queso's tower: three landings, a rope post and a ball on a string."""
    w, h = 34, 74
    s = Sprite(w, h)
    rope = lambda x, y: WICKER[0] if (y + x) % 3 == 0 else WICKER[1] if x % 3 else WICKER[2]
    s.box(3, h - 7, w - 4, h - 1, lambda x, y: LILAC[0] if y < h - 5 else LILAC[1], LILAC_OUT)
    s.box(8, 44, 13, h - 6, rope, WICKER_OUT)
    s.box(20, 20, 25, h - 6, rope, WICKER_OUT)
    s.box(9, 10, 13, 44, rope, WICKER_OUT)
    s.part(lambda x, y: 1 <= x <= 20 and 42 <= y <= 48, lambda x, y: LILAC[0] if y < 45 else LILAC[1], LILAC_OUT)
    s.part(lambda x, y: 14 <= x <= w - 2 and 22 <= y <= 28, lambda x, y: LILAC[0] if y < 25 else LILAC[1], LILAC_OUT)
    s.part(lambda x, y: 1 <= x <= 21 and 4 <= y <= 13 and not (y < 8 and 5 < x < 17), lambda x, y: LILAC[0] if y < 9 else LILAC[1], LILAC_OUT)
    for y in range(29, 36):
        s.put(30, y, (240, 230, 240))
    s.part(lambda x, y: ell(x, y, 30.5, 38, 2.8, 2.8), lambda x, y: RED[1] if x + y < 68 else RED[2], RED_OUT)
    return s.img


def toyshelf():
    """Six cubbyholes: blocks, a bear, a drum, a car, a ball, books."""
    w, h = 48, 44
    s = Sprite(w, h)
    s.box(0, 6, w - 1, h - 1, lambda x, y: WHITE[1], WHITE_OUT)
    for j in range(2):
        for i in range(3):
            x0, y0 = 2 + i * 15, 9 + j * 17
            s.box(x0, y0, x0 + 13, y0 + 15, lambda x, y: (196, 176, 214) if y < y0 + 4 else (216, 200, 230), WHITE_OUT)
    def block(x0, y0, c, k=5):
        s.box(x0, y0, x0 + k, y0 + k, lambda x, y: c[0] if x + y < x0 + y0 + 3 else c[1], mix(c[2], (50, 30, 70), .45))
    block(4, 18, RED); block(9, 18, YEL); block(6, 13, GREEN)
    s.part(lambda x, y: ell(x, y, 24, 19.5, 4.4, 4.6), lambda x, y: WICKER[2], WICKER_OUT)                          # the bear
    s.part(lambda x, y: ell(x, y, 24, 14.5, 3.8, 3.4) or ell(x, y, 21, 12, 1.6, 1.6) or ell(x, y, 27, 12, 1.6, 1.6), lambda x, y: WICKER[1], WICKER_OUT)
    s.put(22, 14, (50, 34, 40)); s.put(25, 14, (50, 34, 40)); s.put(24, 16, (50, 34, 40))
    s.box(35, 15, 44, 23, lambda x, y: RED[1] if y > 16 and (x + y) % 4 else CREAMY[0], RED_OUT)                     # the drum
    s.box(4, 34, 14, 39, lambda x, y: BLUE[1], BLUE_OUT); s.box(7, 31, 12, 35, lambda x, y: BLUE[0], BLUE_OUT)        # the car
    for x in (6, 12):
        s.put(x, 40, (50, 40, 60)); s.put(x, 39, (90, 80, 100)); s.put(x + 1, 40, (50, 40, 60))
    s.part(lambda x, y: ell(x, y, 24, 36, 5, 5), lambda x, y: PINK[1] if (x // 3) % 2 else CREAMY[0], PINK_OUT)
    for i, c in enumerate((YEL, GREEN, LILAC, RED)):
        s.box(34 + i * 3, 31, 36 + i * 3, 40, lambda x, y, c=c: c[1], mix(c[2], (50, 30, 70), .5))
    s.box(0, 4, w - 1, 8, lambda x, y: WHITE[0] if y < 6 else WHITE[1], WHITE_OUT)
    s.part(lambda x, y: ell(x, y, 11, 2.5, 3, 2.4), lambda x, y: YEL[1], YEL_OUT)                                    # a duck and a rocket, on top
    s.box(33, 0, 36, 5, lambda x, y: RED[1] if y < 2 else WHITE[0], RED_OUT)
    return s.img


BALLOONS = {"red": RED, "yellow": YEL, "blue": BLUE, "green": GREEN, "lilac": LILAC}


def balloon(ramp, out):
    w, h = 15, 26
    s = Sprite(w, h)
    for y in range(18, 26):
        s.put(7 + (1 if y % 4 > 1 else 0), y, (236, 226, 240))
    s.part(lambda x, y: ell(x, y, 7.5, 8, 7.4, 8), lambda x, y: ramp[0] if ell(x, y, 5, 5, 3.4, 3.4) else ramp[1] if x + y < 19 else ramp[2], out)
    s.put(4, 4, (255, 255, 255)); s.put(4, 5, (255, 255, 255)); s.put(5, 3, (255, 255, 255))
    s.part(lambda x, y: 16 <= y <= 18 and abs(x - 7) <= y - 15.5, lambda x, y: ramp[2], out)
    return s.img


def bunch():
    """A weighted bunch of balloons by the wall."""
    s = Sprite(44, 66)
    im = s.img
    for i, (x, y, k) in enumerate(((2, 8, "red"), (26, 6, "blue"), (14, 0, "yellow"), (6, 22, "green"), (22, 20, "lilac"))):
        for yy in range(y + 17, 60):
            f = (yy - y - 17) / (60 - y - 17)
            s.put(int(x + 7 + (21 - x - 7) * f), yy, (228, 214, 232))
    for x, y, k in ((2, 8, "red"), (26, 6, "blue"), (14, 0, "yellow"), (6, 22, "green"), (22, 20, "lilac")):
        r = BALLOONS[k]
        b = balloon(r, mix(r[3] if len(r) > 3 else r[2], (40, 26, 60), .4)).crop((0, 0, 15, 19))
        im.alpha_composite(b, (x, y))
    s.box(16, 58, 27, 64, lambda x, y: PINK[1] if x < 23 else PINK[2], PINK_OUT)
    s.box(20, 57, 22, 64, lambda x, y: YEL[1], YEL_OUT)
    return s.img


def playroom():
    H, front = 300, 266
    def sprig(u, v):                                   # clouds and stars, on blue
        x, y = (u + (17 if (v // 16) % 2 else 0)) % 34, v % 16
        if ell(x, y, 8, 9, 5, 2.6) or ell(x, y, 7, 7.4, 2.8, 2.6) or ell(x, y, 11, 8, 2.4, 2):
            return (255, 255, 255)
        return (255, 240, 170) if (x, y) in ((25, 5), (24, 6), (25, 6), (26, 6), (25, 7)) else None
    g = shell(H, lambda px: paper(px, [(200, 226, 250), (184, 216, 246)], sprig, 32, [(255, 246, 214), (252, 232, 184), (238, 210, 156), (206, 172, 120)]), lambda px, *a: C.planks(px, *a, seed=21), ("left", 160, 188), front)
    px = g.load()
    for i, c in enumerate([PINK, YEL, GREEN, BLUE, LILAC, RED] * 4):       # bunting
        x0 = 10 + i * 8
        if x0 > W - 16:
            break
        for y in range(6):
            for x in range(7):
                if abs(x - 3) <= 3 - y * .6:
                    px[x0 + x, TOP + 3 + y + (1 if i % 3 == 1 else 0)] = rgba(c[1] if x < 4 else c[2])
        for x in range(8):
            px[x0 + x, TOP + 2 + (1 if i % 3 == 1 else 0)] = rgba((255, 250, 240))
    # foam mats, jigsawed together, a letter on each
    cols = [PINK, YEL, GREEN, BLUE, LILAC, RED]
    letters = {"E": ["#####", "##...", "####.", "##...", "##...", "#####"], "V": ["##.##", "##.##", "##.##", "##.##", ".###.", "..#.."], "R": ["####.", "##.##", "##.##", "####.", "##.##", "##.##"],
               "B": ["####.", "##.##", "####.", "##.##", "##.##", "####."], "L": ["##...", "##...", "##...", "##...", "##...", "#####"], "O": [".###.", "##.##", "##.##", "##.##", "##.##", ".###."],
               "M": ["#...#", "##.##", "#####", "#.#.#", "#...#", "#...#"], "*": ["..#..", "..#..", "#####", ".###.", ".###.", "#...#"]}
    word = "EVER*BLOOM"
    for n in range(10):
        i, j = n % 5, n // 5
        c = cols[(n * 5 + j) % 6]
        x0, y0 = 62 + i * 23, 150 + j * 21
        for y in range(y0, y0 + 20):
            for x in range(x0, x0 + 22):
                e = x in (x0, x0 + 21) or y in (y0, y0 + 19)
                px[x, y] = rgba(mix(c[2], (90, 60, 100), .3) if e else c[0] if y < y0 + 2 or x < x0 + 2 else mix(c[0], c[1], .5))
        for q, row in enumerate(letters[word[n]]):
            for p, ch in enumerate(row):
                if ch == "#":
                    for a in range(2):
                        for b in range(2):
                            px[x0 + 6 + p * 2 + a, y0 + 4 + q * 2 + b] = rgba(mix(c[2], (90, 50, 90), .15))
    mat(g, SIDE + 3, 163, SIDE + 20, 185, YEL, YEL_OUT, MARKS["playroom"])
    sp = {"rm_tepee": tepee(), "rm_pit": ballpit(), "rm_tower": cattree(), "rm_toys": toyshelf(), "rm_bunch": bunch(), "rm_win": C.window(), "rm_win_n": C.window(True)}
    P, B = [], []
    put = putter(sp, P, B)
    put("rm_win", 132, F0 - 4, base=F0 - 1, night="rm_win_n", shade=False)
    put("rm_tepee", 36, F0 + 34, 24, 16, glow=[[36, 98, 34, .5], [36, 62, 24, .3]])
    put("rm_toys", 90, F0 + 12, 24, 12)
    put("rm_tower", 170, F0 + 30, 15, 9)
    put("rm_pit", 144, 256, 30, 20)
    put("rm_bunch", 32, 254, 7, 5)
    return dict(id="playroom", name="The Playroom", title="mind the balls,<br>and mind the cat", size=(W, H), front=front, door=("left", 160, 188), g=g, sp=sp, P=P, B=B, wall=[8, 187, 41, 62],
                spots=[["balloons", [32, 214], 26, [52, 256], "Balloons."], ["pit", [144, 240], 28, [104, 250], "The ball pit."]])


# ------------------------------------------------------------------ the dressing room, with the studio in it
def rail():
    """A brass rail of clothes, and shoes under it."""
    w, h = 62, 56
    s = Sprite(w, h)
    for x0 in (2, w - 5):
        s.box(x0, 3, x0 + 2, h - 3, lambda x, y, x0=x0: BRASS[0] if x == x0 + 1 else BRASS[2], BRASS_OUT)
        s.box(x0 - 2, h - 4, x0 + 4, h - 2, lambda x, y: BRASS[2], BRASS_OUT)
    s.box(2, 3, w - 3, 5, lambda x, y: BRASS[0], BRASS_OUT)
    for i, (c, o, ln) in enumerate(((RED, RED_OUT, 32), (BLUE, BLUE_OUT, 26), (YEL, YEL_OUT, 30), (LILAC, LILAC_OUT, 34), (GREEN, GREEN_OUT, 27), (PINK, PINK_OUT, 33), (AQUA, AQUA_OUT, 25))):
        cx = 10 + i * 7
        s.put(cx, 6, (150, 150, 170)); s.put(cx, 7, (150, 150, 170))
        s.part(lambda x, y: 8 <= y <= 8 + ln and abs(x - cx) <= min(4, 1.5 + (y - 8) * .8) + (max(0, y - 24) * .06), lambda x, y: c[0] if x < cx - 1 else c[1] if x < cx + 2 else c[2], o)
        if i % 2:
            for y in range(12, 8 + ln, 4):
                s.put(cx, y, CREAMY[0])
        else:
            for x in range(cx - 3, cx + 4):
                s.put(x, 8 + ln - 3, c[0] if c is not YEL else RED[1])
    for x0, c, o in ((12, RED, RED_OUT), (28, WICKER, WICKER_OUT), (42, NIGHT, (24, 26, 62))):
        for d in (0, 6):
            s.part(lambda x, y: x0 + d <= x <= x0 + d + 5 and h - 6 <= y <= h - 2 and not (x > x0 + d + 3 and y < h - 4), lambda x, y: c[1], o)
    return s.img


def mirror():
    """A tall mirror with a gilt frame, tilted in its stand."""
    w, h = 30, 60
    s = Sprite(w, h)
    s.part(lambda x, y: 4 <= x <= w - 5 and 2 <= y <= h - 8 and (y > 12 or ell(x, y, 15, 13, 11, 11.5)), lambda x, y: BRASS[0] if x + y < 26 else BRASS[1] if x < 20 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: 7 <= x <= w - 8 and 5 <= y <= h - 11 and (y > 13 or ell(x, y, 15, 13.5, 8, 9)), lambda x, y: (244, 252, 255) if (x * 2 + y) % 34 in (0, 1, 2, 3, 6, 7) else (206, 228, 244) if y < 30 else (190, 214, 238), BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 15, 2, 3, 2.4), lambda x, y: PINK[1], PINK_OUT)
    for x0 in (1, w - 4):
        s.box(x0, 26, x0 + 2, h - 3, lambda x, y: WOOD[1], WOOD_OUT)
        s.box(x0 - 1, h - 4, x0 + 3, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    return s.img


def hatwall():
    """Pegs with hats on."""
    w, h = 48, 22
    s = Sprite(w, h)
    s.box(0, 6, w - 1, 9, lambda x, y: WOOD[0] if y == 7 else WOOD[2], WOOD_OUT)
    def hat(cx, top, c, o, band, tall=0):
        s.part(lambda x, y: ell(x, y, cx, top + 9, 7, 2.6), lambda x, y: c[1] if y < top + 9 else c[2], o)
        s.part(lambda x, y: abs(x - cx) <= 4 and top + 2 - tall <= y <= top + 9 and not (abs(x - cx) == 4 and y == top + 2 - tall), lambda x, y: c[0] if x < cx - 1 else c[1], o)
        for x in range(cx - 3, cx + 4):
            s.put(x, top + 7, band)
    hat(8, 5, YEL, YEL_OUT, RED[1]); hat(24, 5, NIGHT, (24, 26, 62), LILAC[1], 3); hat(40, 5, PINK, PINK_OUT, (255, 255, 255))
    return s.img


def backdrop():
    """The studio: a roll of painted paper on two poles, a hill and a sunny sky on it, and it runs out over the floor."""
    w, h = 82, 78
    s = Sprite(w, h)
    for x0 in (1, w - 4):
        s.box(x0, 2, x0 + 2, 58, lambda x, y, x0=x0: (150, 150, 170) if x == x0 + 1 else (110, 108, 130), (56, 52, 74))
    s.part(lambda x, y: 6 <= x <= w - 7 and 4 <= y <= h - 2 and (y < 58 or abs(x + .5 - w / 2) <= 35 + (y - 58) * .25), lambda x, y:
           (250, 222, 232) if y >= 60 else GREEN[1] if y > 48 - 7 * math.sin(x * .05 + .4) else GREEN[0] if y > 46 - 7 * math.sin(x * .05 + .4) else
           (255, 255, 255) if ell(x, y, 24, 20, 8, 3.4) or ell(x, y, 21, 17, 4, 3.4) or ell(x, y, 58, 27, 9, 3) or ell(x, y, 61, 24, 4, 3.4) else
           YEL[0] if ell(x, y, 60, 14, 5, 5) else (176, 218, 250) if y < 26 else (206, 232, 252), (96, 104, 140))
    for x in range(8, w - 8):
        s.put(x, 59, (236, 196, 212))
    s.box(3, 1, w - 4, 5, lambda x, y: CREAMY[0] if y < 3 else CREAMY[2], CREAMY_OUT)
    return s.img


def camera():
    """A big old camera on three wooden legs, with a cloth over the back."""
    w, h = 24, 44
    s = Sprite(w, h)
    for x0, x1 in ((8, 1), (15, 22), (11, 11)):
        for y in range(18, h):
            x = int(x0 + (x1 - x0) * (y - 18) / (h - 19))
            s.put(x - 1, y, WOOD_OUT); s.put(x, y, WOOD[1]); s.put(x + 1, y, WOOD_OUT)
    s.box(3, 5, 20, 20, lambda x, y: RED[2] if x < 17 else RED[3], RED_OUT)
    for y in (7, 18):
        for x in range(5, 19):
            s.put(x, y, BRASS[1])
    s.part(lambda x, y: ell(x, y, 11.5, 13, 5.5, 5.5), lambda x, y: BRASS[1] if x + y < 25 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 11.5, 13, 3.6, 3.6), lambda x, y: (120, 150, 210) if x + y < 24 else (60, 74, 130), (30, 34, 70))
    s.put(10, 11, (255, 255, 255))
    s.box(14, 0, 20, 5, lambda x, y: WHITE[0] if x < 18 else WHITE[2], WHITE_OUT)                         # the flash
    return s.img


def pouffe():
    s = Sprite(22, 16)
    s.part(lambda x, y: ell(x, y, 11, 6, 10.8, 5.6) or (1 <= x <= 20 and 6 <= y <= 14), lambda x, y: PINK[0] if y < 6 else PINK[1] if x < 13 else PINK[2], PINK_OUT)
    for x in range(3, 20, 4):
        for y in range(10, 15):
            s.put(x, y, PINK[2])
    s.put(11, 5, YEL[1]); s.put(10, 5, YEL[2])
    return s.img


def dressing():
    H, front = 306, 272
    def sprig(u, v):
        if u % 14 in (0, 1):
            return LILAC[0]
        x, y = u % 14, (v + (7 if (u // 14) % 2 else 0)) % 14
        return {(7, 5): PINK[1], (8, 6): PINK[1], (6, 6): PINK[1], (7, 7): PINK[2], (7, 6): YEL[1], (8, 9): GREEN[1], (7, 9): GREEN[2]}.get((x, y))
    g = shell(H, lambda px: paper(px, [(252, 246, 255), (244, 234, 250)], sprig, 32, [(250, 232, 240), (242, 212, 226), (226, 186, 206), (190, 146, 174)]), lambda px, *a: C.planks(px, *a, seed=33), ("left", 150, 178), front)
    C.rug_oval(g, 100, 136, 50, 20, [(PINK[2], PINK[1]), (CREAMY[1], CREAMY[0]), (LILAC[1], LILAC[0]), (CREAMY[1], CREAMY[0]), (PINK[1], PINK[0])])
    mat(g, SIDE + 3, 153, SIDE + 20, 175, LILAC + [LILAC[3]], LILAC_OUT, MARKS["dressing"])
    sp = {"rm_rail": rail(), "rm_mirror": mirror(), "rm_hats": hatwall(), "rm_backdrop": backdrop(), "rm_camera": camera(), "rm_pouffe": pouffe(), "rm_trunk": C.chest(), "rm_plant": C.plant(True)}
    P, B = [], []
    put = putter(sp, P, B)
    put("rm_rail", 42, F0 + 14, 30, 10)
    put("rm_mirror", 92, F0 + 12, 14, 7, glow=[[92, 62, 48, .42]])
    put("rm_hats", 145, F0 - 26, base=F0 - 1, shade=False)
    put("rm_trunk", 145, F0 + 10, 16, 9)
    put("rm_plant", 178, F0 + 12, 8, 6)
    put("rm_backdrop", 134, 250, None, base=228)
    B.append(("rect", 94, 220, 174, 229))
    put("rm_camera", 68, 262, 10, 6)
    put("rm_pouffe", 32, 246, 10, 9)
    return dict(id="dressing", name="The Dressing Room", title="something for every head,<br>and a chair for everybody else", size=(W, H), front=front, door=("left", 150, 178), g=g, sp=sp, P=P, B=B, wall=[8, 187, 33, 62],
                spots=[["mirror", [92, 70], 18, [92, 106], "A very honest mirror."], ["rail", [42, 72], 26, [42, 108], "Your clothes, and Pearl’s best hangers."], ["studio", [134, 206], 36, [86, 246], "The studio."], ["camera", [68, 238], 13, [86, 256], "The studio."]])


# ------------------------------------------------------------------ the attic
def scope():
    """The telescope, brass and blue, on its tripod."""
    w, h = 46, 54
    s = Sprite(w, h)
    for x0, x1 in ((24, 12), (25, 38), (24, 25)):
        for y in range(26, h):
            x = int(x0 + (x1 - x0) * (y - 26) / (h - 27))
            s.put(x - 1, y, WOOD_OUT); s.put(x, y, WOOD[1]); s.put(x + 1, y, WOOD[2]); s.put(x + 2, y, WOOD_OUT)
    ax, ay, bx, by = 40, 2, 10, 32                       # up and to the right
    L = math.hypot(bx - ax, by - ay)
    ux, uy = (bx - ax) / L, (by - ay) / L
    def tube(a, b, r, ramp, out):
        def inside(x, y):
            t = (x + .5 - ax) * ux + (y + .5 - ay) * uy
            d = (x + .5 - ax) * -uy + (y + .5 - ay) * ux
            return a <= t <= b and abs(d) <= r
        def col(x, y):
            d = (x + .5 - ax) * -uy + (y + .5 - ay) * ux
            return ramp[0] if d > r * .3 else ramp[1] if d > -r * .35 else ramp[2]
        s.part(inside, col, out)
    tube(28, L, 3.2, BRASS, BRASS_OUT)
    tube(2, 30, 5.4, NIGHT, (24, 26, 62))
    tube(0, 5, 6.6, BRASS, BRASS_OUT)
    tube(26, 30, 6.4, BRASS, BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 25, 25, 3.6, 3.6), lambda x, y: BRASS[1], BRASS_OUT)
    return s.img


def rooflight(night=False):
    """The big round window in the gable."""
    w, h = 46, 46
    s = Sprite(w, h)
    s.part(lambda x, y: ell(x, y, 23, 23, 22.6, 22.6), lambda x, y: WOOD[0] if x + y < 38 else WOOD[1] if x + y < 54 else WOOD[2], WOOD_OUT)
    rnd = random.Random(8)
    stars = {(rnd.randint(6, 39), rnd.randint(6, 39)) for _ in range(26)}
    def sky(x, y):
        if x in (22, 23) or y in (22, 23):
            return WOOD[1] if x == 22 or y == 22 else WOOD[2]
        if night:
            if ell(x, y, 32, 13, 4.6, 4.6) and not ell(x, y, 34.4, 11.6, 4, 4):
                return (255, 246, 204)
            return (255, 252, 226) if (x, y) in stars else (40, 46, 104) if y < 17 else (54, 62, 128) if y < 31 else (76, 80, 150)
        if ell(x, y, 14, 30, 7, 2.6) or ell(x, y, 12, 28, 3, 2.6) or ell(x, y, 32, 15, 6, 2.2):
            return (255, 255, 255)
        return (164, 212, 248) if y < 17 else (188, 224, 250) if y < 31 else (212, 236, 252)
    s.part(lambda x, y: ell(x, y, 23, 23, 18.6, 18.6), sky, WOOD_OUT)
    return s.img


def crates():
    w, h = 40, 40
    s = Sprite(w, h)
    def crate(x0, y0, ww, hh, c=C.CARD, o=C.CARD_OUT):
        s.box(x0, y0, x0 + ww, y0 + hh, lambda x, y: c[0] if y < y0 + 4 else c[1] if x < x0 + ww - 4 else c[2], o)
        for y in range(y0 + 1, y0 + hh):
            s.put(x0 + ww // 2, y, PINK[1])
    crate(0, 18, 22, 21); crate(18, 22, 21, 17); crate(5, 3, 18, 15)
    s.part(lambda x, y: ell(x, y, 30, 17, 6, 5.4), lambda x, y: BLUE[1] if (x + y) % 5 else GREEN[1], BLUE_OUT)              # a globe
    s.box(27, 21, 33, 23, lambda x, y: BRASS[1], BRASS_OUT)
    return s.img


def cushions():
    """A heap of cushions and a blanket, for looking up from."""
    w, h = 56, 28
    s = Sprite(w, h)
    s.part(lambda x, y: ell(x, y, 28, 18, 27.5, 9.4), lambda x, y: NIGHT[1] if (x + y * 2) % 9 else YEL[1], (24, 26, 62))
    for cx, cy, rx, ry, c, o in ((13, 11, 11, 8, PINK, PINK_OUT), (42, 11, 11, 8, YEL, YEL_OUT), (28, 9, 11, 8, LILAC, LILAC_OUT)):
        s.part(lambda x, y: ell(x, y, cx, cy, rx, ry), lambda x, y: c[0] if x + y < cx + cy - 3 else c[1] if x + y < cx + cy + 6 else c[2], o)
        s.put(cx, cy, c[2]); s.put(cx - 1, cy, c[2])
    return s.img


def hatch():
    """The way down: a square hole in the floor and the top of the ladder."""
    w, h = 34, 30
    s = Sprite(w, h)
    s.box(0, 0, w - 1, h - 1, lambda x, y: DARK[0] if y < 3 or x < 3 else DARK[1], DARK_OUT)
    s.box(3, 3, w - 4, h - 4, lambda x, y: mix((250, 214, 150), (80, 50, 60), min(1, (h - y) / 26)), DARK_OUT)
    for x0 in (9, 22):
        s.box(x0, 1, x0 + 2, h - 4, lambda x, y, x0=x0: WOOD[0] if x == x0 + 1 else WOOD[2], WOOD_OUT)
    for y0 in (8, 15, 22):
        s.box(10, y0, 23, y0 + 2, lambda x, y: WOOD[1], WOOD_OUT)
    return s.img


def attic():
    H, front = 300, 266
    boards = [(176, 128, 96), (158, 112, 84), (138, 96, 74), (108, 74, 62)]
    def face(px):
        for y in range(TOP, TOP + WALL):
            for x in range(SIDE, W - SIDE):
                v, u = y - TOP, x - SIDE
                k = u % 11
                c = boards[3] if k == 10 else boards[0] if k == 0 else boards[1] if (u // 11 + v // 23) % 3 else mix(boards[1], boards[2], .5)
                if (u * 13 + v * 5) % 61 == 0:
                    c = boards[2]
                if v >= WALL - 3:
                    c = DARK[1] if v == WALL - 3 else DARK[2] if v == WALL - 2 else DARK[3]
                px[x, y] = rgba(c)
        for side in (0, 1):                            # the slope of the roof, coming down each side
            for v in range(WALL):
                reach = int(46 - v * .92)
                for i in range(max(0, reach)):
                    x = SIDE + i if side == 0 else W - SIDE - 1 - i
                    e = reach - i
                    k = (i + v) % 13
                    c = WOOD_OUT if e == 1 else WOOD[1] if e < 5 else WOOD[2] if e == 5 else mix(DARK[2], DARK[3], .4 if k else .9)
                    px[x, TOP + v] = rgba(c)
    def floor(px, *a):
        C.planks(px, *a, seed=41)
        x0, y0, x1, y1 = a
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px[x, y] = rgba(mix(px[x, y][:3], (120, 70, 80), .3))
    g = shell(H, face, floor, None, front)
    px = g.load()
    for y in range(150, 215):                          # a round rug with the night on it
        for x in range(34, 152):
            d = ((x + .5 - 93) / 56) ** 2 + ((y + .5 - 182) / 28) ** 2
            if d <= 1:
                px[x, y] = rgba(BRASS[2] if d > .94 else NIGHT[3] if d > .88 else NIGHT[2] if d > .8 else NIGHT[1])
    pts = [(62, 176), (74, 168), (88, 172), (98, 164), (114, 170), (122, 184), (106, 194), (88, 198), (70, 192)]
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
        n = max(abs(ax - bx), abs(ay - by))
        for k in range(n):
            if k % 3 == 0:
                px[int(ax + (bx - ax) * k / n), int(ay + (by - ay) * k / n)] = rgba(NIGHT[0])
    for x, y in pts:
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            px[x + dx, y + dy] = rgba(YEL[0] if dx == dy == 0 else YEL[1])
    for x in range(52, 144):                           # lights along the beam
        y = int(TOP + 5 + 4 * math.sin((x - 52) / 92 * math.pi * 4) ** 2)
        px[x, y] = rgba((70, 46, 50))
        if (x - 52) % 8 == 4:
            for dx, dy in ((0, 1), (0, 2), (1, 1), (-1, 1)):
                px[x + dx, y + dy] = rgba((255, 238, 160) if dy == 1 and dx == 0 else (255, 206, 110))
    sp = {"rm_round": rooflight(), "rm_round_n": rooflight(True), "rm_scope": scope(), "rm_crates": crates(), "rm_cushions": cushions(), "rm_hatch": hatch(), "rm_trunk": C.chest(), "rm_globe": toy_moon()}
    P, B = [], []
    put = putter(sp, P, B)
    put("rm_round", 97, F0 - 3, base=F0 - 1, night="rm_round_n", shade=False, glow=[[x, y, 11, .5] for x, y in ((52, 36), (65, 38), (78, 38), (112, 38), (127, 38), (141, 36))])      # the string of lights
    put("rm_scope", 110, 150, 12, 8)
    put("rm_crates", 32, F0 + 26, 19, 14)
    put("rm_trunk", 164, F0 + 24, 16, 10)
    put("rm_cushions", 50, 244, 26, 13)
    put("rm_globe", 172, 172, 7, 6, glow=[[172, 149, 46, .55]])
    P.append({"sprite": "rm_hatch", "x": 126, "y": 228, "base": 1})
    B.append(("rect", 126, 228, 160, 246))
    return dict(id="attic", name="The Attic", title="under the roof,<br>and nearer the stars", size=(W, H), front=front, door=None, g=g, sp=sp, P=P, B=B, wall=[58, 140, 36, 60],
                spots=[["scope", [110, 122], 24, [92, 152], "The telescope."]])


def toy_moon():
    """A paper-moon lamp on a stool."""
    s = Sprite(18, 32)
    s.box(2, 20, 15, 23, lambda x, y: WOOD[0], WOOD_OUT)
    for x0 in (3, 12):
        s.box(x0, 23, x0 + 2, 31, lambda x, y: WOOD[2], WOOD_OUT)
    s.part(lambda x, y: ell(x, y, 9, 11, 8.6, 9), lambda x, y: (255, 252, 232) if x + y < 20 else (250, 236, 196), (170, 140, 110))
    for x, y in ((6, 8), (7, 8), (11, 13), (12, 13), (12, 12), (8, 15), (10, 6)):
        s.put(x, y, (236, 214, 168))
    return s.img


# ------------------------------------------------------------------ putting things about
def putter(sp, P, B):
    def put(name, cx, foot, half=None, deep=6, base=None, shade=True, **kw):
        w, h = sp[name].size
        P.append(dict({"sprite": name, "x": int(cx - w // 2), "y": foot - h + 1, "base": base if base is not None else foot}, **kw))
        if not shade:
            P[-1]["_flat"] = 1
        if half:
            B.append(("rect", cx - half, foot - deep, cx + half, foot))
    return put


# ------------------------------------------------------------------ in the cabin: a doorway in each wall that's got one, and what's chalked there before
def way(side, mark, ramp, out):
    """A doorway in a side wall, seen from above: boards going through, a white frame, and a mat this side. 30 x 34, the wall's strip at the outer edge."""
    im = Image.new("RGBA", (30, 34), (0, 0, 0, 0))
    px = im.load()
    C.H, was = 34, C.H
    x0 = 0 if side == "left" else 24
    C.planks(px, x0, 3, x0 + 5, 30, seed=5)
    C.H = was
    for x in range(x0, x0 + 6):
        k = x0 + 5 - x if side == "left" else x - x0
        for y in range(3, 31):
            px[x, y] = rgba(mix(px[x, y][:3], (255, 226, 160), .1 + k * .07))
        px[x, 3] = rgba(mix(px[x, 3][:3], (60, 40, 50), .35))
        for y, c in ((1, R.TRIM[0]), (2, R.TRIM[1]), (31, R.TRIM[0]), (32, R.TRIM[2])):
            px[x, y] = rgba(c)
        px[x, 0] = px[x, 33] = rgba(R.TRIM_OUT)
    mat(im, *((8, 6, 23, 27) if side == "left" else (6, 6, 21, 27)), ramp, out, mark)
    return im


def chalk(side):
    """The same, before it's there: Alec's chalk line."""
    im = Image.new("RGBA", (30, 34), (0, 0, 0, 0))
    px = im.load()
    x0, x1 = (0, 5) if side == "left" else (24, 29)
    c, d = (255, 255, 255, 235), (255, 255, 255, 120)
    for y in range(1, 33):
        if y % 4 < 3:
            px[x1 if side == "left" else x0, y] = c
    for x in range(x0, x1 + 1):
        px[x, 1] = px[x, 32] = c
    hinge = (5, 32) if side == "left" else (24, 32)      # the way it'll open, like on a plan
    for a in range(0, 91, 2):
        t = math.radians(a)
        x = hinge[0] + (1 if side == "left" else -1) * math.sin(t) * 20
        y = hinge[1] - math.cos(t) * 30
        if a % 8 < 5:
            px[int(x), max(0, int(y))] = c
    for k in range(20):
        if k % 5 < 4:
            px[hinge[0] + (k if side == "left" else -k), 32] = d
    im.alpha_composite(blueprint(), (9, 13) if side == "left" else (5, 13))
    return im


def blueprint():
    """One of Alec's plans: white lines on blue, with a corner that won't lie flat."""
    s = Sprite(16, 13)
    s.box(0, 0, 15, 12, lambda x, y: (92, 142, 226) if (x + y) % 9 else (112, 160, 236), (44, 70, 140))
    for x in range(3, 12):
        for y in range(3, 10):
            if (x in (3, 11) or y in (3, 9)) and not (y == 9 and 5 <= x <= 7) or x == 8 and y < 7:
                s.put(x, y, (246, 250, 255))
    for x, y in ((13, 1), (14, 1), (14, 2)):
        s.put(x, y, (214, 228, 250))
    s.put(13, 2, (150, 182, 236))
    return s.img


def ladder(up=True):
    """Up to the attic: a ladder against the wall, and the hatch over it. Or only chalk."""
    s = Sprite(13, 58)
    if up:
        s.box(0, 0, 12, 7, lambda x, y: (56, 40, 60) if y < 5 else DARK[1], DARK_OUT)
        for x0 in (0, 10):
            s.box(x0, 2, x0 + 2, 57, lambda x, y, x0=x0: WOOD[0], WOOD_OUT)
        for y0 in range(9, 54, 7):
            s.box(1, y0, 11, y0 + 2, lambda x, y: WOOD[1], WOOD_OUT)
        return s.img
    px = s.img.load()
    for y in range(0, 57):
        if y % 4 < 3:
            px[1, y] = px[11, y] = (255, 255, 255, 235)
    for y0 in range(6, 56, 7):
        for x in range(2, 11):
            px[x, y0] = (255, 255, 255, 190)
    s.img.alpha_composite(blueprint().crop((0, 0, 16, 13)).rotate(90, expand=True), (0, 19))
    return s.img


# ------------------------------------------------------------------ bath time (roombath.js): the big bath in two halves, for somebody to sit between, and what she washes them with
BW, BH = 62, 46
def _bath():
    """The whole bath, and the hole in it: 62 x 46, the rim's middle at (31, 11)."""
    s = Sprite(BW, BH)
    for x0 in (9, BW - 16):
        s.part(lambda x, y, x0=x0: x0 <= x <= x0 + 6 and BH - 9 <= y <= BH - 1 and abs(x - x0 - 3) <= 1.5 + abs(y - BH + 4) * .5, lambda x, y: BRASS[1] if y < BH - 4 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: 11 <= y <= BH - 6 and ((x + .5 - 31) / (29 - max(0, y - 20) * .5)) ** 2 + max(0, (y - 22) / 21) ** 4 <= 1,
           lambda x, y: WHITE[0] if x < 17 and y < 30 else WHITE[1] if x < 38 else WHITE[2] if y < 33 else WHITE[3], WHITE_OUT)
    s.part(lambda x, y: ell(x, y, 31, 11.5, 30.5, 8), lambda x, y: WHITE[0] if y < 13 else WHITE[1] if y < 17 else WHITE[2], WHITE_OUT)
    for x in range(12, 17):
        s.put(x, 27, (255, 255, 255)); s.put(x - 1, 28, (255, 255, 255))
    return s


def bath_back():
    s = _bath()
    s.part(lambda x, y: ell(x, y, 31, 11.5, 26.5, 5.6), lambda x, y: WHITE[3] if y < 9 else WHITE[2], WHITE_OUT)
    for x0 in (47, 53):                                # the taps, on the far edge
        s.part(lambda x, y, x0=x0: ell(x, y, x0, 4, 2.4, 2.2), lambda x, y: BRASS[0] if y < 4 else BRASS[1], BRASS_OUT)
    for y in range(12, BH):
        for x in range(BW):
            if not ell(x, y, 31, 11.5, 26.5, 5.6):
                s.img.putpixel((x, y), (0, 0, 0, 0))
    return s.img


def bath_front():
    s = _bath()
    for y in range(BH):
        for x in range(BW):
            if y < 11 or ell(x, y, 31, 11.5, 25.6, 4.9):
                s.img.putpixel((x, y), (0, 0, 0, 0))
    return s.img


def sponge():
    s = Sprite(15, 11)
    s.part(lambda x, y: 1 <= x <= 13 and 1 <= y <= 9 and not (x in (1, 13) and y in (1, 9)), lambda x, y: YEL[0] if y < 4 else YEL[1] if y < 7 else YEL[2], YEL_OUT)
    for x, y in ((4, 3), (8, 5), (11, 3), (5, 7), (10, 7), (3, 5)):
        s.put(x, y, YEL[3])
    for x, y, r in ((3, 1, 2), (7, 0, 2.4), (12, 1, 2)):
        s.part(lambda a, b: ell(a, b, x + .5, y + 1.5, r, r), lambda a, b: (255, 255, 255) if a <= x else (222, 238, 252), (160, 192, 226))
    return s.img


def shower():
    s = Sprite(20, 21)
    s.part(lambda x, y: 9 <= x <= 19 and 0 <= y <= 14 and abs((x - 9) - (14 - y) * .75) <= 1.7, lambda x, y: BRASS[1] if x < 14 else BRASS[2], BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 8, 14, 7.6, 4.6), lambda x, y: BRASS[0] if y < 13 else BRASS[1], BRASS_OUT)
    s.part(lambda x, y: ell(x, y, 8, 16.4, 6, 2.6), lambda x, y: WHITE[1] if (x + y) % 2 else WHITE[3], BRASS_OUT)
    return s.img


def towel():
    s = Sprite(22, 17)
    s.part(lambda x, y: 1 <= x <= 20 and 1 <= y <= 15 - (x % 5 == 0) and not (x in (1, 20) and y < 3), lambda x, y: PINK[0] if (x + y) % 9 < 2 else PINK[1] if x < 13 else PINK[2], PINK_OUT)
    for x in range(2, 20):
        s.put(x, 11, (255, 255, 255)); s.put(x, 13, (255, 255, 255))
    return s.img


def burr(k):
    """Something stuck in somebody's coat: a sprig, a burr, a bit of weed."""
    s = Sprite(9, 9)
    if k == 0:
        s.part(lambda x, y: abs(x - 4) + abs(y - 4) <= 3 or (x in (0, 8) and y == 4) or (y in (0, 8) and x == 4) or (x, y) in ((1, 1), (7, 1), (1, 7), (7, 7)), lambda x, y: (190, 140, 86) if x + y < 8 else (150, 102, 66), (90, 56, 46))
    elif k == 1:
        s.part(lambda x, y: ell(x, y, 3, 6, 3, 2.4) or ell(x, y, 6, 3, 2.6, 3), lambda x, y: GREEN[1] if x + y < 9 else GREEN[2], GREEN_OUT)
    else:
        for x, y in ((1, 0), (1, 1), (2, 2), (2, 3), (3, 4), (3, 5), (2, 6), (2, 7), (5, 1), (6, 2), (6, 3), (5, 4), (5, 5), (6, 6), (6, 7)):
            s.put(x, y, GREEN[2]); s.put(x + 1, y, GREEN[3])
    return s.img


SALTS = {"plain": AQUA, "rose": PINK, "mint": GREEN, "honey": YEL, "lavender": LILAC, "starry": NIGHT}
def salts(k):
    r = SALTS[k]
    s = Sprite(14, 20)
    s.box(5, 0, 8, 4, lambda x, y: WICKER[1] if x < 7 else WICKER[2], WICKER_OUT)
    s.part(lambda x, y: 1 <= x <= 12 and 5 <= y <= 18 and (y > 8 or abs(x - 6.5) <= 1 + (y - 4) * 1.2), lambda x, y: r[0] if x < 4 else r[1] if x < 9 else r[2], mix(r[3] if len(r) > 3 else r[2], (40, 26, 60), .55))
    for x in range(3, 11):
        for y in range(10, 15):
            s.put(x, y, (255, 250, 238))
    c = mix(r[2], (60, 40, 80), .25)
    for x, y in ((6, 11), (7, 11), (5, 12), (8, 12), (6, 13), (7, 13)):
        s.put(x, y, c)
    if k == "starry":
        for x, y in ((3, 8), (10, 7), (11, 16), (4, 16)):
            s.put(x, y, YEL[0])
    return s.img


def shadowed(r):
    for p in r["P"]:
        if not p.pop("_flat", 0) and p["base"] > 1:
            im = r["sp"][p["sprite"]]
            shade(r["g"], (p["x"] + 1, p["base"] - 3, p["x"] + im.width - 1, p["base"] + 2), (.82, .8, .86))
    return r


ALL = (bath, playroom, dressing, attic)


def small():
    """Everything the games want that isn't furniture (rooms.js and the four games)."""
    out = {"rm_duck": duck(), "way_bath": way("left", MARKS["bath"], AQUA, AQUA_OUT), "way_dressing": way("right", MARKS["dressing"], LILAC, LILAC_OUT), "way_playroom": way("right", MARKS["playroom"], YEL, YEL_OUT),
           "way_attic": ladder(), "plan_bath": chalk("left"), "plan_dressing": chalk("right"), "plan_playroom": chalk("right"), "plan_attic": ladder(False)}
    out.update(bt_back=bath_back(), bt_front=bath_front(), bt_sponge=sponge(), bt_shower=shower(), bt_towel=towel())
    for k in range(3):
        out["bt_burr%d" % k] = burr(k)
    for k, r in BALLOONS.items():
        out["bl_" + k] = balloon(r, mix(r[3] if len(r) > 3 else r[2], (40, 26, 60), .4))
    return out


def icons():
    """One for each room, for the plans, the leaf and the journal."""
    b = Sprite(24, 24)                                 # a duck in a bubble
    b.part(lambda x, y: ell(x, y, 12, 12, 11.6, 11.6), lambda x, y: (240, 250, 255) if x + y < 14 else (212, 238, 250), (120, 170, 210))
    b.img.alpha_composite(duck(), (6, 8))
    b.put(6, 5, (255, 255, 255)); b.put(5, 6, (255, 255, 255)); b.put(7, 5, (255, 255, 255)); b.put(5, 7, (255, 255, 255))
    p = Sprite(24, 26)
    for x, y, k in ((9, 0, "blue"), (0, 2, "yellow"), (5, 6, "red")):
        r = BALLOONS[k]
        p.img.alpha_composite(balloon(r, mix(r[3] if len(r) > 3 else r[2], (40, 26, 60), .4)).crop((0, 0, 15, 20)), (x, y))
    d = Sprite(24, 21)
    d.img.alpha_composite(camera().crop((0, 0, 24, 21)), (0, 0))
    a = Sprite(24, 24)
    a.part(lambda x, y: ell(x, y, 11, 12, 10.6, 11.4) and not ell(x, y, 16, 9, 8.6, 9), lambda x, y: YEL[0] if x < 5 else YEL[1], YEL_OUT)
    a.part(lambda x, y: abs(x - 17) + abs(y - 8) <= 5 and min(abs(x - 17), abs(y - 8)) <= 1 + (abs(x - 17) + abs(y - 8) <= 2), lambda x, y: (255, 252, 226), YEL_OUT)
    out = {"room_bath": b.img, "room_playroom": p.img, "room_dressing": d.img, "room_attic": a.img, "bt_sponge": sponge(), "bt_shower": shower(), "bt_towel": towel(), "bt_duck": small()["rm_duck"]}
    for k in SALTS:
        out["salt_" + k] = salts(k)
    return out


def look(out):
    rs = [shadowed(f()) for f in ALL]
    k = 3
    S = Image.new("RGBA", ((W + 8) * k * 4, 310 * k), (60, 50, 70, 255))
    for i, r in enumerate(rs):
        g = r["g"]
        for p in sorted(r["P"], key=lambda p: p["base"]):
            g.alpha_composite(r["sp"][p["sprite"]], (max(0, p["x"]), p["y"]))
        S.alpha_composite(g.resize((g.width * k, g.height * k), 0), (i * (W + 8) * k, 0))
    S.convert("RGB").save(out)


def main():
    if "--look" in sys.argv:
        look(sys.argv[sys.argv.index("--look") + 1]); return
    from world import zone_export as ZE
    for f in ALL:
        r = shadowed(f())
        h, front, door = r["size"][1], r["front"], r["door"]

        def solid(x, y):
            if door and door[1] + 4 < y < door[2] - 1 and (x < 12 if door[0] == "left" else x > W - 12):
                return False
            return x < 11 or x > W - 11 or y < F0 + 4 or y > front - 3
        grid = ZE.walk_grid(W, h, r["B"], solid)
        if door:
            side, y0, y1 = door
            mid = (y0 + y1) // 2 + 3
            x = 0 if side == "left" else W - 6
            exits = [{"box": [x, y0, x + 6, y1], "to": "cabin", "entry": r["id"], "name": "The farmhouse"}]
            at = {"witch": [24 if side == "left" else W - 24, mid], "pup": [40 if side == "left" else W - 40, mid + 8], "dir": "side", "flip": side == "left"}
        else:
            exits = [{"box": [130, 221, 156, 227], "to": "cabin", "entry": r["id"], "name": "Down the ladder"}]
            at = {"witch": [143, 212], "pup": [120, 218], "dir": "up"}
        zone = {"id": r["id"], "name": r["name"], "title": r["title"], "indoor": True, "size": [W, h], "screen": [W, h], "areas": [[r["name"]]], "areaBoxes": [[0, 0, W, h, r["name"]]], "cell": ZE.CELL,
                "grid": grid, "props": r["P"], "water": ZE.water_grid(W, h, []), "spots": [{"id": i, "at": a, "r": rr, "stand": st, "text": t} for i, a, rr, st, t in r["spots"]],
                "exits": exits, "entries": {"door": at, "start": at}, "wall": r["wall"], "lit": [5, 28, W - 10, h - 33]}
        for p in r["P"]:                                # the weather, through the window
            if p["sprite"] == "rm_win":
                zone["pane"] = [p["x"] + 10, p["y"] + 3, p["x"] + 23, p["y"] + 25, p["x"] + 16, p["y"] + 14]
        ZE.write(ZONE, r["id"], r["g"], r["sp"], zone)
    S, rects = DC.pack(small(), 200)
    S.save(os.path.join(ZONE, "wild", "rooms.png"), optimize=True)
    json.dump(rects, open(os.path.join(ZONE, "wild", "rooms.json"), "w"), separators=(",", ":"))
    sizes = json.load(open(os.path.join(ZONE, "icons", "sizes.json")))
    for n, i in icons().items():
        i = i.resize((i.width * 2, i.height * 2), 0)
        i.save(os.path.join(ZONE, "icons", f"{n}.png"), optimize=True)
        sizes[n] = [i.width, i.height]
    json.dump(sizes, open(os.path.join(ZONE, "icons", "sizes.json"), "w"), separators=(",", ":"))


if __name__ == "__main__":
    main()
