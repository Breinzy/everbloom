"""The things that make Bramblebrook a village rather than a box of houses:
Ada's mill and its turning wheel, the stone bridge, the bunting, the cafe's
pergola of lights, the market stall, washing on the line, chickens, ducks,
a cat on a wall, the painter's easel, Pearl's rocking chair, Ada's sawhorse.

Everything here is a Sprite (town.Sprite: .img, .info) or paints straight
into the ground.
"""
import math
import random

from pixel import check, render
from world import forest as F, town as T
from world.town import Sprite, Roof, wall, door, steps, chimney, arched_window, hanging_sign, tiles, scales
from world.paint import mix

TERRACOTTA = [(246, 170, 128), (226, 128, 96), (188, 96, 78), (146, 70, 64)]
TERRACOTTA_OUT = (96, 46, 48)
MILLSTONE = [(222, 214, 200), (198, 188, 176), (170, 160, 152), (136, 126, 124)]
MILLSTONE_OUT = (86, 78, 84)

SAW = [
    "kkkkkkk..",
    "kWWWWWWkk",
    "kWWWWWWWk",
    "kwwwwwwkk",
    "kkkkkkk..",
    "..kBBk...",
    "..kBBk...",
    "...kk....",
]
SAW_PAL = {"k": (70, 56, 60), "W": (226, 230, 238), "w": (170, 176, 192), "B": (196, 132, 84)}


def mill(glow=False):
    """Ada's workshop in the old mill: a stone base, a timber upper floor, a
    terracotta roof, wide plank doors, a hoist beam with a sack on its rope,
    and a sign with a saw on it. The wheel turns beside it (waterwheel)."""
    rnd = random.Random(61)
    s = Sprite(96, 112)
    gy = 104
    wl = (6, 52, 84, gy)
    chimney(s, 20, 10, 40, lean=.1)
    roof = Roof(46, 12, 58, 10, 46, power=1.45, curl=4)
    wall(s, wl, T.PLANK, T.PLANK_OUT, "planks", seed=12)
    wall(s, (6, 80, 84, gy), MILLSTONE, MILLSTONE_OUT, "stone", seed=13)
    roof.paint(s, TERRACOTTA, TERRACOTTA_OUT, tiles, seed=14, wall=wl)
    arched_window(s, 30, 28, 12, 13, glow)                   # a dormer in the roof
    arched_window(s, 54, 62, 12, 12, glow, arch=False)      # the loft window
    # the big plank doors, one ajar
    s.box(12, 80, 33, gy, lambda x, y: T.PLANK[3] if (x - 12) % 5 == 4 else T.PLANK[0] if (x - 12) % 5 == 0 else T.PLANK[1], T.PLANK_OUT)
    s.box(22, 81, 23, gy, lambda x, y: T.PLANK_OUT, T.PLANK_OUT)
    for y in (85, 97):                                        # iron straps
        for x in range(13, 33):
            if x != 22 and x != 23:
                s.put(x, y, (96, 90, 100))
    s.box(24, 82, 32, gy, lambda x, y: (60, 46, 52) if y > 83 else (84, 64, 66), T.PLANK_OUT)   # the dark through the gap
    if glow:
        for y in range(86, gy):
            for x in range(25, 31):
                s.put(x, y, (255, 214, 140) if (x + y) % 3 else (250, 190, 110))
    steps(s, 12, 21, gy)
    # the hoist: a beam out of the loft, a rope, a sack
    s.box(66, 54, 92, 56, lambda x, y: T.PLANK[0] if y == 55 else T.PLANK[2], T.PLANK_OUT)
    for y in range(57, 70):
        s.put(89, y, (214, 196, 150))
    s.box(85, 69, 93, 78, lambda x, y: (246, 236, 212) if x < 90 else (222, 208, 182), (150, 128, 104))
    s.put(88, 72, (196, 160, 110)); s.put(89, 72, (196, 160, 110))
    hanging_sign(s, 40, 74, SAW, SAW_PAL, w=13, h=10)
    s.info = {"door": (22, gy + 6), "ground": gy + 2, "glow": [(28, 92, 14), (60, 68, 12), (36, 34, 10)]}
    return s


def waterwheel(i, n=4, r=17, cut=8):
    """The mill wheel, face on, turned a little further in each of n frames:
    a wooden rim, six spokes, twelve paddles, its bottom `cut` rows under the
    water with foam where it dips in."""
    size = 2 * r + 7
    water_y = size - cut
    s = Sprite(size, water_y + 2)
    cx = cy = size / 2
    a0 = i / n * (math.pi / 6)
    wood = [(226, 182, 130), (192, 142, 96), (154, 108, 74), (112, 78, 58)]
    out = (70, 46, 42)

    def adist(a, step, off):
        k = (a - off) % step
        return min(k, step - k)
    for y in range(water_y):
        for x in range(size):
            dx, dy = x + .5 - cx, y + .5 - cy
            d, a = math.hypot(dx, dy), math.atan2(dy, dx)
            c = None
            if r - 1.5 <= d <= r + 3 and adist(a, math.pi / 6, a0) * d < 1.6:          # paddles
                lead = ((a - a0) % (math.pi / 6)) < math.pi / 12
                c = out if d > r + 2.2 else wood[0] if lead else wood[2]
            elif r - 5.5 <= d <= r - .5:                                                # the rim
                c = out if d > r - 1.4 or d < r - 4.6 else wood[1] if d > r - 2.6 else wood[0] if dy < 0 else wood[2]
            elif d < r - 5.5 and adist(a, math.pi / 3, a0) * d < 1.0 and d > 2.5:       # spokes
                c = wood[2]
            elif d <= 3:                                                                # the hub
                c = out if d > 2.4 else wood[3] if dx + dy > 0 else wood[1]
            if c:
                s.put(x, y, c)
    rnd = random.Random(90 + i)
    for x in range(int(cx - r - 2), int(cx + r + 3)):                                  # foam where it dips in
        if rnd.random() < .75:
            s.put(x, water_y - (1 if rnd.random() < .35 else 0), (255, 255, 255) if rnd.random() < .6 else F.WATER[0])
        if rnd.random() < .45:
            s.put(x, water_y + 1, F.WATER[0])
    return s


def stone_bridge(img, x0, x1, y0, y1):
    """A humped stone bridge running north to south over the brook: a cobbled
    deck between two low parapets, its shadow on the water downstream."""
    mid = (y0 + y1) / 2
    for y in range(y0, y1 + 1):
        hump = 1 - abs(y - mid) / max(1, (y1 - y0) / 2)
        for x in range(x0, x1 + 1):
            if x in (x0, x1):
                c = MILLSTONE_OUT
            elif x in (x0 + 1, x0 + 2, x1 - 1, x1 - 2):     # the parapets' tops
                c = MILLSTONE[0] if x in (x0 + 1, x1 - 2) else MILLSTONE[1]
                if (y - y0) % 6 == 5:
                    c = MILLSTONE[3]
            elif x in (x0 + 3, x1 - 3):
                c = MILLSTONE[3]
            else:
                row = (y - y0) // 3
                lx = (x - x0 + (row % 2) * 2) % 5
                c = MILLSTONE[3] if (y - y0) % 3 == 2 or lx == 4 else (MILLSTONE[0] if hump > .55 else MILLSTONE[1])
            F.px(img, x, y, c)
        F.px(img, x1 + 1, y, F.WATER[4])                    # shadow on the water
        F.px(img, x1 + 2, y, mix(F.WATER[4], F.WATER[3], .5))


def bridge_post():
    """A round-capped stone post at each corner of the bridge."""
    rows = check([
        ".oooo.",
        "oLLlso",
        "oLlsso",
        "oossoo",
        "olllso",
        "olllso",
        "olllso",
        "oooooo",
    ])
    return render(rows, {"o": MILLSTONE_OUT, "L": MILLSTONE[0], "l": MILLSTONE[1], "s": MILLSTONE[2]})


# ------------------------------------------------------------------ the cafe's pergola, strung with lights
BULB_DAY = [(255, 244, 214), (236, 214, 170)]
BULB_LIT = [(255, 252, 226), (255, 214, 120)]


def pergola(w=80, h=46, lit=False):
    """Two posts and a beam over the cafe tables, a vine along it, and two
    strings of bulbs swagged underneath (lit after dark)."""
    s = Sprite(w, h)
    wood = T.PLANK
    for x0 in (4, w - 9):                                     # posts
        s.box(x0, 8, x0 + 4, h - 1, lambda x, y, x0=x0: wood[0] if x == x0 + 1 else wood[1] if x < x0 + 3 else wood[2], T.PLANK_OUT)
    for x in range(8, w - 8, 9):                              # joists running back, seen end on above the beam
        s.box(x, 1, x + 2, 5, lambda xx, y: wood[0] if y < 3 else wood[2], T.PLANK_OUT)
    s.box(0, 4, w - 1, 9, lambda x, y: wood[0] if y == 5 else wood[1] if y < 8 else wood[2], T.PLANK_OUT)   # the beam
    rnd = random.Random(5)
    for x in range(1, w - 1):                                 # the vine along the top, with roses
        if rnd.random() < .8:
            s.put(x, 4 - (rnd.random() < .4), F.LEAF[1] if rnd.random() < .6 else F.LEAF[0])
        if rnd.random() < .12:
            s.put(x, 3, (246, 150, 180)); s.put(x + 1, 3, (255, 214, 232))
    for x, n in ((3, 9), (5, 5), (w - 6, 12), (w - 4, 6), (30, 3), (52, 4)):   # trailing down
        for k in range(n):
            s.put(x + (k % 3 == 2), 9 + k, F.LEAF[1 + (k % 2)])
    bulbs = BULB_LIT if lit else BULB_DAY
    for (y0, sag, step) in ((11, 7, 6), (10, 4, 5)):          # two strings, the far one higher and tighter
        for x in range(7, w - 7):
            u = (x - 7) / (w - 14)
            y = y0 + round(sag * math.sin(math.pi * u))
            s.put(x, y, (96, 76, 70))
            if (x - 7) % step == 3 and 8 < x < w - 8:
                s.put(x, y + 1, bulbs[0]); s.put(x, y + 2, bulbs[1])
    s.info = {"bulbs": [(x, 11 + round(7 * math.sin(math.pi * (x - 7) / (w - 14))) + 1) for x in range(7, w - 7) if (x - 7) % 6 == 3 and 8 < x < w - 8]}
    return s


# ------------------------------------------------------------------ bunting
FLAGS = [(255, 168, 196), (150, 220, 190), (255, 220, 120), (200, 176, 246), (255, 196, 150)]


def bunting(w, sag=8, seed=0, step=6):
    """A string of little triangle flags hung between two posts."""
    s = Sprite(w, sag + 7)
    for x in range(w):
        y = 1 + round(sag * math.sin(math.pi * x / (w - 1)))
        s.put(x, y, (120, 84, 80))
        k = x % step
        if 1 <= k <= 3 and 2 < x < w - 3:
            c = FLAGS[(x // step + seed) % len(FLAGS)]
            for dy in range(1, 5 - abs(k - 2) * 2 + (k == 2)):
                s.put(x, y + dy, c if k != 3 else mix(c, (90, 60, 70), .25))
    return s


# ------------------------------------------------------------------ the market stall
def market_stall(seed=1, stripe=((255, 250, 244), (240, 120, 140)), out=(130, 52, 72)):
    """A wooden stall under a scalloped striped awning, crates of fruit and veg on it."""
    s = Sprite(46, 44)
    wood = T.PLANK
    for x0 in (4, 38):                                        # posts
        s.box(x0, 10, x0 + 3, 42, lambda x, y, x0=x0: wood[0] if x == x0 + 1 else wood[2], T.PLANK_OUT)
    s.box(2, 27, 43, 42, lambda x, y: wood[3] if (x - 2) % 6 == 5 else wood[0] if y == 28 else wood[1], T.PLANK_OUT)   # the counter
    s.box(2, 25, 43, 28, lambda x, y: wood[0] if y == 26 else wood[1], T.PLANK_OUT)                  # its top
    crates = [(5, (236, 84, 84), (196, 52, 64)), (15, (255, 170, 70), (220, 120, 40)), (25, (150, 206, 104), (96, 160, 80)),
              (34, (190, 120, 220), (140, 80, 180))]
    rnd = random.Random(seed)
    for x0, c, d in crates:                                   # crates heaped with fruit
        s.box(x0, 20, x0 + 8, 25, lambda x, y: wood[1] if y > 21 else wood[0], T.PLANK_OUT)
        for k in range(9):
            fx, fy = x0 + 1 + (k % 4) * 2, 17 + (k // 4) * 2 - (k % 4 in (1, 2))
            s.put(fx, fy, c); s.put(fx + 1, fy, c); s.put(fx, fy + 1, d); s.put(fx + 1, fy + 1, d)
            if rnd.random() < .3:
                s.put(fx, fy, mix(c, (255, 255, 255), .5))
    s.box(17, 30, 28, 36, lambda x, y: (250, 244, 226), (110, 84, 70))              # a little price card
    for x in (19, 20, 22, 24, 25):
        s.put(x, 33, (196, 90, 90))

    def awning_in(x, y):
        if not (0 <= x <= 45 and 2 <= y):
            return False
        scallop = 13 + (1 if (x % 6) in (0, 5) else 0) + (2 if (x % 6) in (2, 3) else 1)
        return y <= scallop - (1 if y < 5 and (x < 2 or x > 43) else 0)
    s.part(awning_in, lambda x, y: stripe[(x // 6) % 2] if y > 3 else mix(stripe[(x // 6) % 2], (255, 255, 255), .3), out)
    return s


# ------------------------------------------------------------------ washing on the line
def washing_line():
    """Two posts, a sagging line, and the washing: a sheet, a little dress,
    a shirt, socks. The clothes are the top rows, to sway in the breeze."""
    s = Sprite(58, 30)
    wood = T.PLANK
    for x0 in (1, 53):
        s.box(x0, 2, x0 + 2, 29, lambda x, y, x0=x0: wood[0] if x == x0 else wood[2], T.PLANK_OUT)
        s.box(x0 - 1, 1, x0 + 3, 3, lambda x, y: wood[1], T.PLANK_OUT)

    def line_y(x):
        return 4 + round(4 * math.sin(math.pi * (x - 3) / 50))
    for x in range(3, 54):
        s.put(x, line_y(x), (236, 230, 220))
    pieces = [(6, 10, 13, (250, 250, 255), (210, 216, 236)),       # a sheet
              (19, 8, 11, (246, 150, 180), (214, 104, 146)),         # a little dress
              (30, 10, 9, (150, 196, 236), (100, 150, 210)),         # a shirt
              (43, 3, 6, (255, 214, 120), (226, 170, 80)), (47, 3, 6, (190, 230, 200), (130, 196, 150))]   # socks
    for x0, w, h, c, d in pieces:
        y0 = max(line_y(x) for x in range(x0, x0 + w)) + 0
        for x in range(x0, x0 + w):
            top = line_y(x) + 1
            for y in range(top, y0 + h):
                edge = x in (x0, x0 + w - 1) or y == y0 + h - 1
                col = d if edge or (x - x0) % 4 == 3 else c
                if w == 8 and y > y0 + 4 and (x - x0) in (0, 7):      # the dress flares
                    col = d
                s.put(x, y, col)
        for x in (x0, x0 + w - 1):                                     # pegs
            s.put(x, line_y(x), (196, 146, 100))
    s.info = {"bend": 20}
    return s


# ------------------------------------------------------------------ a hen, pecking about
HEN = [[
    "...rr......",
    "..rWWw.....",
    ".yWkWw.....",
    "..WWWw..WW.",
    "..WWWWWWWWw",
    "..wWWWWWWw.",
    "...wwwwww..",
    "....o..o...",
    "...oo.oo...",
], [
    "...........",
    "...........",
    "........WW.",
    "..WWWWWWWWw",
    ".rWWWWWWWWw",
    "ykWWWWWWWw.",
    ".rwwwwwww..",
    "....o..o...",
    "...oo.oo...",
]]


def hen(i, brown=False):
    pal = {"r": (226, 64, 72), "y": (255, 196, 80), "k": (40, 30, 40), "o": (236, 150, 60)}
    pal.update({"W": (196, 128, 82), "w": (150, 94, 66)} if brown else {"W": (255, 252, 244), "w": (214, 208, 214)})
    return render(check(HEN[i]), pal)


# ------------------------------------------------------------------ a ginger cat asleep in the sun
CAT = [[
    "..k...k.........",
    ".kOk.kOk........",
    ".kOOkOOOkkkk....",
    "kOOOOOOOOOOOkk..",
    "kOiiOiiOOoOOOOk.",
    "kOOwwOOOOOOoOOOk",
    ".kwwwkOOOoOOOOOk",
    "..kkkOOOOwwwwOk.",
    "....kkkkkkkkkk..",
], [
    "................",
    "..k...k.........",
    ".kOk.kOkkkkk....",
    "kOOOkOOOOOOOkk..",
    "kOiiOiiOOoOOOOk.",
    "kOOwwOOOOOOoOOOk",
    ".kwwwkOOOoOOOOOk",
    "..kkkOOOOwwwwOk.",
    "....kkkkkkkkkk..",
]]
CAT_PAL = {"k": (110, 60, 50), "O": (246, 170, 96), "o": (214, 124, 66), "w": (255, 240, 226), "i": (110, 60, 50)}


def cat(i):
    return render(check(CAT[i]), CAT_PAL)


# ------------------------------------------------------------------ Basil's easel, a painting of the pond on it
def easel():
    s = Sprite(20, 32)
    wood = T.PLANK
    for (x0, x1) in ((5, 2), (14, 17)):                        # the front legs, splayed
        for y in range(10, 32):
            x = round(x0 + (x1 - x0) * (y - 10) / 21)
            s.put(x, y, wood[1]); s.put(x + 1, y, wood[2])
    for y in range(2, 28):                                      # the back leg, behind
        s.put(10, y, wood[2])
    s.box(2, 3, 17, 16, lambda x, y: (250, 248, 240), (90, 70, 64))     # the canvas
    for y in range(4, 16):                                      # the pond, painted
        for x in range(3, 17):
            c = (176, 220, 246) if y < 8 else (150, 206, 110) if y < 11 else (110, 184, 216) if y < 14 else (120, 176, 96)
            if y == 8 and x % 4 == 0:
                c = (246, 170, 200)
            if 9 <= y <= 10 and 11 <= x <= 13:
                c = (255, 236, 150)
            s.put(x, y, c)
    s.box(1, 17, 18, 18, lambda x, y: wood[0] if y == 17 else wood[2], T.PLANK_OUT)   # the ledge
    s.put(4, 16, (236, 84, 84)); s.put(5, 16, (236, 84, 84))           # a brush and a dab of paint on it
    s.put(12, 16, (110, 160, 230))
    return s


# ------------------------------------------------------------------ Pearl's rocking chair
def rocker():
    """A rocking chair facing us: a tall slatted back with a knitted throw
    over it, arms, a cushion, and the rockers' curled toes."""
    s = Sprite(22, 30)
    wood = [(196, 138, 92), (164, 108, 72), (128, 82, 58), (96, 60, 46)]
    out = (66, 40, 36)
    s.box(3, 0, 18, 3, lambda x, y: wood[0] if y == 1 else wood[1], out)                # the top rail
    for x in (3, 7, 11, 14, 18):                                                         # slats and stiles
        s.box(x, 3, x + (1 if x in (3, 18) else 0), 17, lambda xx, y: wood[1] if xx == x else wood[2], out)
    s.box(4, 5, 17, 11, lambda x, y: (204, 190, 236) if (x + y) % 3 else (170, 150, 214), (120, 100, 160))   # the throw
    for x in range(5, 17, 2):
        s.put(x, 12, (204, 190, 236))
    s.box(0, 14, 4, 16, lambda x, y: wood[0] if y == 14 else wood[2], out)              # arms
    s.box(17, 14, 21, 16, lambda x, y: wood[0] if y == 14 else wood[2], out)
    s.box(3, 17, 18, 20, lambda x, y: (240, 150, 170) if y < 19 else (214, 112, 140), (150, 70, 96))      # cushion
    for x in (2, 18):                                                                    # legs
        s.box(x, 17, x + 1, 26, lambda xx, y: wood[1], out)
    for x0 in (0, 16):                                                                   # rockers, curling up at the toes
        s.box(x0, 26, x0 + 5, 27, lambda x, y: wood[2], out)
        s.put(x0, 25, wood[1])
    return s


def yarn_basket():
    rows = check([
        "..nNn.mMm..",
        ".nnNnmmMmm.",
        "kkkkkkkkkkk",
        "kBbBbBbBbBk",
        "kbBbBbBbBbk",
        ".kkkkkkkkk.",
    ])
    return render(rows, {"k": (110, 74, 50), "B": (214, 164, 104), "b": (176, 126, 80),
                         "n": (246, 150, 180), "N": (214, 104, 146), "m": (150, 196, 236), "M": (100, 150, 210)})


# ------------------------------------------------------------------ Ada's yard: sawhorse, timber, workbench
def sawhorse():
    s = Sprite(26, 14)
    wood = T.PLANK
    s.box(0, 2, 25, 4, lambda x, y: wood[0] if y == 3 else wood[1], T.PLANK_OUT)      # a plank laid across
    for x0 in (3, 19):                                                                 # the horses' legs, splayed
        for y in range(5, 14):
            d = (y - 5) // 3
            s.put(x0 - d, y, wood[2]); s.put(x0 + 3 + d, y, wood[2])
        s.box(x0 - 1, 4, x0 + 4, 5, lambda x, y: wood[1], T.PLANK_OUT)
    for x in range(9, 15):                                                             # sawdust
        s.put(x, 13, (246, 226, 180) if x % 2 else (232, 204, 150))
    return s


def timber_pile():
    """Logs stacked end on: rings showing, a tarp over the back."""
    s = Sprite(30, 20)
    ends = [(4, 14), (11, 14), (18, 14), (25, 14), (7.5, 8), (14.5, 8), (21.5, 8), (11, 2.5), (18, 2.5)]
    for cx, cy in ends:
        r = 3.4
        s.part(lambda x, y, cx=cx, cy=cy: (x + .5 - cx) ** 2 + (y + .5 - cy - 2) ** 2 <= r * r,
               lambda x, y, cx=cx, cy=cy: (236, 206, 150) if (x + .5 - cx) ** 2 + (y + .5 - cy - 2) ** 2 > 2 else (212, 174, 118),
               (120, 80, 56))
    return s


def workbench():
    s = Sprite(30, 20)
    wood = T.PLANK
    s.box(0, 5, 29, 8, lambda x, y: wood[0] if y == 6 else wood[1], T.PLANK_OUT)       # the top
    for x in (2, 25):
        s.box(x, 9, x + 2, 19, lambda xx, y: wood[2], T.PLANK_OUT)
    s.box(2, 14, 27, 15, lambda x, y: wood[2], T.PLANK_OUT)                              # a shelf
    s.stamp(["kkkk.....", "kHHkkkkkk", "kkkk....."], {"k": (70, 60, 66), "H": (176, 180, 194)}, 3, 2)   # a hammer
    s.stamp(["kkkkkkk..", "kWWWWWWkk", "kwwwwwkBk", "kkkkkkkkk"], {"k": (70, 60, 66), "W": (226, 230, 238), "w": (170, 176, 192), "B": (196, 132, 84)}, 16, 1)
    for x in (8, 10, 12):
        s.put(x, 13, (226, 230, 238))                                                     # nails in a tin
    return s


# ------------------------------------------------------------------ a bench that curls round the oak's trunk
def ring_bench():
    s = Sprite(40, 12)
    wood = T.PLANK
    for x in range(40):
        u = (x - 19.5) / 20
        y = round(5 - 4 * (1 - u * u))
        for dy in range(3):
            s.put(x, y + dy, wood[0] if dy == 0 else wood[1] if dy == 1 else wood[3])
        if x % 9 == 4:
            for dy in range(3, 7):
                s.put(x, y + dy, wood[2])
    return s


# ------------------------------------------------------------------ the little cottage by the pond (Basil's)
LAVENDER_WALL = [(246, 238, 252), (232, 220, 246), (206, 192, 230), (178, 162, 208)]
BRUSH = [
    "......kk",
    ".....kRk",
    "....kBk.",
    "...kBk..",
    "..kBk...",
    ".kWk....",
    "kWk.....",
    "kk......",
]
BRUSH_PAL = {"k": (70, 56, 60), "R": (236, 84, 84), "B": (196, 132, 84), "W": (230, 230, 236)}


def lark_cottage(glow=False):
    """Lark Cottage, where Basil lodges: lilac-washed walls under a fat
    thatch, a sky-blue door spattered with paint, a round window, a brush
    on the sign."""
    rnd = random.Random(71)
    s = Sprite(88, 96)
    gy = 88
    wl = (8, 46, 79, gy)
    chimney(s, 60, 8, 32, lean=.08)
    roof = Roof(44, 10, 52, 12, 42, power=1.5, curl=5)
    wall(s, wl, LAVENDER_WALL, (120, 100, 140), "plaster", seed=21)
    roof.paint(s, F.STRAW, F.STRAW_OUT, T.thatch, moss=True, seed=22, wall=wl)
    T.window(s, 15, 62, 13, 14, glow, rnd, shutter=(T.SAGE, T.SAGE_OUT))
    T.round_window(s, 44, 28, 5, glow)
    door(s, 52, 64, 15, gy, T.BLUE, T.BLUE_OUT, glow)
    for x, y, c in ((54, 80, (236, 84, 84)), (63, 76, (255, 214, 110)), (57, 84, (150, 206, 104)), (61, 70, (246, 150, 180))):
        s.put(x, y, c)                                        # paint spatters on the door
    steps(s, 52, 15, gy)
    hanging_sign(s, 70, 60, BRUSH, BRUSH_PAL, w=12, h=11)
    s.info = {"door": (59, gy + 6), "ground": gy + 2, "glow": [(21, 70, 12), (59, 74, 12), (44, 28, 8)]}
    return s


# ------------------------------------------------------------------ painted into the ground
def veg_patch(img, x0, y0, w, h):
    """Tilled rows with cabbages and carrot tops coming up."""
    rnd = random.Random(8)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            row = (y - y0) % 8
            edge = x in (x0, x0 + w - 1) or y in (y0, y0 + h - 1)
            c = F.DIRT[3] if edge or row in (0, 7) else F.DIRT[2] if (x + row) % 5 else F.DIRT[3]
            if row == 1 and not edge:
                c = F.DIRT[1]
            F.px(img, x, y, c)
    for r, y in enumerate(range(y0 + 3, y0 + h - 3, 8)):
        for x in range(x0 + 4, x0 + w - 4, 7):
            if r % 2 == 0:                                     # a cabbage
                for dx, dy in ((0, 0), (1, 0), (2, 0), (0, 1), (1, 1), (2, 1), (1, -1)):
                    F.px(img, x + dx, y + dy, (150, 206, 120) if dy < 1 else (104, 170, 96))
                F.px(img, x + 1, y, (196, 236, 160))
            else:                                              # carrot tops
                for dx, dy in ((0, 0), (1, -1), (2, 0), (1, 0)):
                    F.px(img, x + dx, y + dy, (96, 170, 80))
                F.px(img, x + 1, y + 1, (240, 140, 60))


def cascade(img, water, x0, x1):
    """Where the brook tumbles in from the hills: foamy streaks across it."""
    rnd = random.Random(12)
    for (x, y) in water:
        if x0 <= x <= x1 and (x + y * 2) % 7 < 2 and rnd.random() < .7:
            F.px(img, x, y, (255, 255, 255) if rnd.random() < .5 else F.WATER[0])


def terrace_tiles(img, x0, y0, w, h):
    """The cafe terrace: warm terracotta tiles in a rounded patch, grass at the corners."""
    cx, cy = x0 + w / 2, y0 + h / 2
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            u, v = abs(x + .5 - cx) / (w / 2), abs(y + .5 - cy) / (h / 2)
            if u ** 4 + v ** 4 > 1:
                continue
            row, col = (y - y0) // 6, (x - x0 + ((y - y0) // 6 % 2) * 3) // 6
            lx, ly = (x - x0 + row % 2 * 3) % 6, (y - y0) % 6
            if lx == 5 or ly == 5:
                c = (176, 120, 96)
            else:
                k = (col * 7 + row * 3) % 5
                c = TERRACOTTA[0] if ly == 0 and lx < 3 else (232, 150, 112) if k < 2 else (220, 136, 102) if k < 4 else (206, 124, 96)
            edge = u ** 4 + v ** 4 > .86
            F.px(img, x, y, mix(c, (150, 96, 80), .35) if edge else c)


def allotment(img, x0, y0, w, h):
    """A little allotment by the road: bean poles and lettuces in tilled rows."""
    veg_patch(img, x0, y0, w, h)
    for x in range(x0 + 3, x0 + w - 3, 6):                      # bean poles along the back row
        for y in range(y0 - 6, y0 + 3):
            F.px(img, x, y, (160, 120, 80))
        for y in range(y0 - 4, y0 + 2, 2):
            F.px(img, x - 1, y, (110, 180, 90)); F.px(img, x + 1, y + 1, (90, 160, 80))
