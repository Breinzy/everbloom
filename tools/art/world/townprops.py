"""Bramblebrook's street furniture, in the same storybook style as the
buildings (every part outlined in a dark shade of its own colour):

    fountain()  flower_cart()  notice_board()  street_lamp()
    barrel()  crate()  mailbox()  planter(seed)  well_bucket()
"""
import math
import random

from pixel import check, render
from world import forest as F
from world.paint import mix
from world.town import (Sprite, TSTONE, TSTONE_OUT, PLANK, PLANK_OUT, BERRY, BERRY_OUT, SAGE, SAGE_OUT,
                        WHITE, WHITE_OUT, TEAL, TEAL_OUT, HONEY, HONEY_OUT, CREAM, LEAVES)

WATER = F.WATER
IRON = [(110, 128, 122), (78, 96, 94), (56, 70, 72)]
IRON_OUT = (34, 44, 50)
LAMP = [(255, 250, 220), (255, 226, 140), (246, 180, 90)]
LAMP_OFF = [(236, 244, 246), (196, 220, 226), (160, 190, 204)]


def _ellipse(cx, cy, rx, ry):
    return lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1


def fountain():
    """A round stone basin with a pedestal bowl in the middle, water
    spilling from the bowl into the basin."""
    s = Sprite(52, 44)
    cx, rim, rx, ry, wall_h = 26, 27, 24, 9, 7
    top = _ellipse(cx, rim, rx, ry)

    def body(x, y):                                   # the basin: a squat cylinder
        return top(x, y) or _ellipse(cx, rim + wall_h, rx, ry)(x, y) or (cx - rx <= x + .5 <= cx + rx and rim <= y <= rim + wall_h)

    def stone(x, y):
        if top(x, y):
            return TSTONE[0] if y < rim - 2 else TSTONE[1]
        row = (y - rim) // 4
        k = (x + (row % 2) * 4) % 8
        if k == 0 or (y - rim) % 4 == 3:
            return TSTONE[3]
        return TSTONE[1] if x < cx - 6 else TSTONE[2]
    s.part(body, stone, TSTONE_OUT)
    inner = _ellipse(cx, rim + 1, rx - 4, ry - 3)

    def water(x, y):
        if y < rim - ry + 5:
            return WATER[4]
        d = math.hypot((x + .5 - cx) / (rx - 4), (y + .5 - rim - 1) / (ry - 3))
        if (y - rim) in (0, 3) and (x * 7 + y) % 9 < 3:
            return WATER[1]
        return WATER[3] if d < .55 else WATER[2]
    s.part(inner, water, mix(TSTONE_OUT, WATER[4], .4))
    # the pedestal and its bowl
    s.box(cx - 2, 14, cx + 2, rim + 1, lambda x, y: TSTONE[0] if x == cx - 1 else TSTONE[1] if x <= cx else TSTONE[2], TSTONE_OUT)
    bowl = _ellipse(cx, 13, 9, 3.5)
    s.part(lambda x, y: bowl(x, y) or (cx - 6 <= x <= cx + 6 and 13 <= y <= 16 and abs(x + .5 - cx) <= 9 - (y - 13) * 1.2),
           lambda x, y: TSTONE[0] if y <= 11 else TSTONE[1] if x < cx + 3 else TSTONE[2], TSTONE_OUT)
    for x in range(cx - 6, cx + 7):                   # the water in the bowl
        for y in (11, 12):
            if bowl(x, y) and abs(x - cx) < 7 - (y == 11) * 2:
                s.put(x, y, WATER[1] if (x + y) % 4 else WATER[0])
    # a little spout with its jet
    s.box(cx - 1, 5, cx + 1, 10, lambda x, y: TSTONE[1], TSTONE_OUT)
    for y, c in ((1, WATER[0]), (2, WATER[0]), (3, WATER[1]), (4, WATER[1])):
        s.put(cx, y, c)
    for dx, y in ((-1, 2), (1, 2), (-2, 3), (2, 3)):
        s.put(cx + dx, y, WATER[0])
    # water spilling over the bowl's lip
    for side in (-1, 1):
        for i, y in enumerate(range(14, rim - 1)):
            x = cx + side * (9 + (1 if i > 2 else 0) + (1 if i > 6 else 0))
            s.put(x, y, WATER[0] if i % 3 else WATER[1])
        s.put(cx + side * 11, rim - 1, (255, 255, 255))
        s.put(cx + side * 12, rim - 2, WATER[0])
    for x in range(cx - 4, cx + 5, 2):                # drips off the front of the bowl
        s.put(x, 17 + (x % 3), WATER[0])
    s.info = {"water": (cx, rim + 1, rx - 4, ry - 3), "jet": (cx, 1)}
    return s


def flower_cart():
    """June's cart: a planked box on two wheels, full of buckets of flowers,
    under a little scalloped canopy."""
    rnd = random.Random(7)
    s = Sprite(46, 46)
    # canopy poles
    for x in (6, 39):
        s.box(x, 9, x + 1, 32, lambda xx, y: PLANK[1] if xx % 2 == 0 else PLANK[2], PLANK_OUT)
    # flowers heaped up behind the front plank
    blooms = [((255, 150, 186), (226, 96, 146)), ((255, 220, 120), (236, 166, 70)), ((200, 176, 255), (150, 120, 222)),
              ((255, 255, 255), (220, 220, 236)), ((255, 176, 140), (230, 110, 90))]
    heap = {}
    spots = [(7 + i * 2.6 + rnd.uniform(-1, 1), 21 - rnd.uniform(0, 2) - 5 * math.sin(i / 12 * math.pi), rnd.uniform(2.6, 3.6))
             for i in range(13)]
    spots += [(9 + i * 3.3 + rnd.uniform(-1, 1), 24 - rnd.uniform(0, 1.5), rnd.uniform(2.4, 3.2)) for i in range(10)]
    for bx, by, r in spots:
        c = blooms[rnd.randrange(len(blooms))]
        for y in range(int(by - r) - 1, int(by + r) + 2):
            for x in range(int(bx - r) - 1, int(bx + r) + 2):
                if (x + .5 - bx) ** 2 + (y + .5 - by) ** 2 <= r * r:
                    heap[(x, y)] = (c, x + .5 - bx + y + .5 - by < -1)
    for i in range(10):                                # leaves poking out
        x, y = 8 + i * 3 + rnd.randrange(2), 26 - rnd.randrange(2)
        heap[(x, y)] = ((LEAVES[1], LEAVES[2]), True)
        heap[(x, y - 1)] = ((LEAVES[0], LEAVES[1]), True)
    for (x, y), (c, lit) in heap.items():
        edge = any((x + a, y + b) not in heap for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1)))
        s.put(x, y, mix(c[1], (0, 0, 0), .35) if edge else c[0] if lit else c[1])
    for (x, y), (c, lit) in heap.items():             # flower centres
        if (x * 5 + y * 3) % 11 == 0 and c[0] != LEAVES[1]:
            s.put(x, y, (255, 236, 150))
    # the cart's box
    s.box(4, 26, 41, 36, lambda x, y: PLANK[0] if y == 27 else PLANK[2] if y in (31,) else PLANK[1] if x < 36 else PLANK[2], PLANK_OUT)
    s.box(4, 25, 41, 26, lambda x, y: PLANK[0], PLANK_OUT)
    for x in (12, 22, 32):                             # plank seams
        for y in range(28, 36):
            s.put(x, y, PLANK[3])
    s.box(14, 29, 29, 33, lambda x, y: CREAM[0] if y == 30 else CREAM[1], PLANK_OUT)       # a little label
    for x, c in ((17, (226, 96, 146)), (18, (226, 96, 146)), (21, (80, 150, 90)), (25, (226, 96, 146)), (26, (226, 96, 146))):
        s.put(x, 31, c)
    # wheels
    for wx in (11, 33):
        ring = _ellipse(wx, 39, 5.2, 5.2)
        s.part(ring, lambda x, y, wx=wx: PLANK[3] if math.hypot(x + .5 - wx, y + .5 - 39) < 3.2 else PLANK[1], PLANK_OUT)
        for dx, dy in ((0, 0), (-2, 0), (2, 0), (0, -2), (0, 2)):
            s.put(wx + dx, 39 + dy, PLANK[0] if (dx, dy) == (0, 0) else PLANK[2])
    # the handle
    for x in range(41, 46):
        s.put(x, 30, PLANK_OUT)
        s.put(x, 31, PLANK[1])
        s.put(x, 32, PLANK_OUT)
    # the canopy: pink and white stripes, scalloped edge
    def canopy(x, y):
        if not (2 <= x <= 43 and 3 <= y):
            return False
        if y < 9:
            return abs(x - 22.5) <= 14 + (y - 3) * 1.25
        k = (x - 2) % 6
        return y - 9 <= (0, 1, 2, 2, 1, 0)[k]

    def stripes(x, y):
        c = (255, 250, 246) if ((x - 2) // 6) % 2 == 0 else (240, 136, 160)
        return mix(c, (0, 0, 0), .1) if y >= 9 else c
    s.part(canopy, stripes, BERRY_OUT)
    s.info = {"ground": 44}
    return s


PAPER = [(255, 252, 244), (232, 224, 214)]


def notice_board():
    """A wooden notice board under a little shingle roof, with notes pinned up."""
    s = Sprite(34, 36)
    for x in (4, 27):                                  # posts
        s.box(x, 6, x + 2, 35, lambda xx, y, x=x: PLANK[1] if xx == x + 1 else PLANK[2], PLANK_OUT)
    s.box(2, 9, 31, 28, lambda x, y: PLANK[1] if y > 10 else PLANK[0], PLANK_OUT)      # the board
    s.box(4, 11, 29, 26, lambda x, y: (198, 156, 112) if (x + y * 3) % 7 else (186, 144, 102), PLANK_OUT)   # cork
    notes = ((6, 12, 9, 9, PAPER, (2,)), (16, 13, 7, 7, ((255, 214, 226), (238, 180, 200)), ()), (24, 12, 4, 8, PAPER, (3, 5)),
             (15, 21, 9, 4, ((214, 236, 196), (180, 210, 160)), ()), (6, 22, 7, 4, PAPER, ()))
    for x0, y0, w, h, pc, lines in notes:
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                s.put(x, y, pc[1] if x == x0 + w - 1 or y == y0 + h - 1 else pc[0])
        for ly in range(y0 + 2, y0 + h - 1, 2):
            for x in range(x0 + 1, x0 + w - 2):
                s.put(x, ly, (150, 150, 170))
        s.put(x0 + w // 2, y0, (226, 80, 96))       # a pin
    # the roof
    def roof(x, y):
        return 0 <= y <= 8 and abs(x + .5 - 17) <= 10 + y * 1.0
    s.part(roof, lambda x, y: (196, 104, 96) if (x + (y // 2) % 2 * 2) % 4 == 0 or y % 2 == 0 and y > 1 else (226, 128, 112) if y < 4 else (206, 112, 100),
           (120, 56, 60))
    s.info = {"ground": 35}
    return s


def street_lamp(lit=False):
    """A green iron lamp post with a glass lantern."""
    s = Sprite(11, 34)
    s.box(4, 10, 6, 31, lambda x, y: IRON[0] if x == 4 else IRON[1], IRON_OUT)
    s.box(2, 30, 8, 33, lambda x, y: IRON[1] if y == 31 else IRON[2], IRON_OUT)
    s.box(3, 14, 7, 15, lambda x, y: IRON[0], IRON_OUT)
    glass = LAMP if lit else LAMP_OFF
    s.box(2, 3, 8, 10, lambda x, y: glass[0] if x == 3 and y < 7 else glass[1] if x < 6 else glass[2], IRON_OUT)
    s.box(1, 1, 9, 3, lambda x, y: IRON[0] if y == 2 else IRON[1], IRON_OUT)
    s.put(5, 0, IRON_OUT)
    s.box(3, 10, 7, 11, lambda x, y: IRON[1], IRON_OUT)
    s.info = {"ground": 33, "light": (5, 6)}
    return s


BARREL = check([
    "..ooooooo..",
    ".oLLLLLlso.",
    "oLlllllllso",
    "oiiiiiiiiio",
    "owwWwwwwwso",
    "owwWwwwwwso",
    "oiiiiiiiiio",
    "owwWwwwwwso",
    "owwWwwwwwso",
    "owwWwwwwwso",
    "oiiiiiiiiio",
    ".owwwwwwso.",
    "..ooooooo..",
])
BARREL_PAL = {"o": PLANK_OUT, "L": PLANK[0], "l": PLANK[1], "s": PLANK[3], "w": PLANK[1], "W": PLANK[0],
              "i": IRON[1]}

CRATE = check([
    "oooooooooooo",
    "oLLLLLLLLLLo",
    "osssssssssso",
    "oLwwwwwwwwso",
    "oswLwwwwwLso",
    "oswwLwwwLwso",
    "oswwwLwLwwso",
    "oswwwwLwwwso",
    "oswwwLwLwwso",
    "oswwLwwwLwso",
    "oLwwwwwwwwso",
    "oooooooooooo",
])
CRATE_PAL = {"o": PLANK_OUT, "L": PLANK[0], "w": PLANK[1], "s": PLANK[2]}

MAILBOX = check([
    "..ooooo..",
    ".oRRRRro.",
    "oRRRRRrro",
    "oRkkkkkro",
    "oRRRRRrro",
    "oRRYYRrro",
    "oRRYYRrro",
    "oRRRRRrro",
    "oRRRRRrro",
    "ooooooooo",
    "..oiiio..",
    "...oio...",
    "...oio...",
    "...oio...",
    "..ooioo..",
])
MAILBOX_PAL = {"o": (96, 36, 52), "R": (236, 96, 96), "r": (196, 62, 74), "k": (70, 30, 44), "Y": (255, 220, 120),
               "i": IRON[1]}


def barrel():
    return render(BARREL, BARREL_PAL)


def crate():
    return render(CRATE, CRATE_PAL)


def mailbox():
    return render(MAILBOX, MAILBOX_PAL)


def planter(seed, w=22):
    """A long wooden planter box spilling over with flowers."""
    rnd = random.Random(seed)
    s = Sprite(w, 15)
    blooms = [((255, 150, 186), (226, 96, 146)), ((255, 220, 120), (236, 166, 70)), ((200, 176, 255), (150, 120, 222)),
              ((255, 255, 255), (220, 220, 236))]
    leaf = {}
    for i in range(w // 3):
        bx, by, r = 2 + i * 3 + rnd.uniform(-.5, .5), 5 + rnd.uniform(-1, 1), rnd.uniform(2.2, 3)
        for y in range(int(by - r) - 1, int(by + r) + 2):
            for x in range(int(bx - r) - 1, int(bx + r) + 2):
                if (x + .5 - bx) ** 2 + (y + .5 - by) ** 2 <= r * r:
                    leaf[(x, y)] = x + y < bx + by - 1
    for (x, y), lit in leaf.items():
        edge = any((x + a, y + b) not in leaf for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1)))
        s.put(x, y, F.LEAF_OUT if edge else LEAVES[0] if lit else LEAVES[1])
    for i in range(w // 2):
        x, y = rnd.randrange(1, w - 1), rnd.randrange(2, 8)
        c = rnd.choice(blooms)
        s.put(x, y, c[0]); s.put(x + 1, y, c[1]); s.put(x, y + 1, c[1])
    s.box(0, 8, w - 1, 14, lambda x, y: PLANK[0] if y == 9 else PLANK[1] if x < w - 3 else PLANK[2], PLANK_OUT)
    for x in range(4, w - 2, 6):
        s.put(x, 11, PLANK[3]); s.put(x, 12, PLANK[3])
    return s


def sack():
    """A flour sack, slumped."""
    s = Sprite(11, 12)
    body = lambda x, y: (2 <= y <= 11 and abs(x + .5 - 5.5) <= 3.5 + min(2, (y - 2) * .6)) or (0 <= y <= 2 and abs(x + .5 - 5.5) <= 2)
    s.part(body, lambda x, y: CREAM[0] if x < 5 and y < 8 else CREAM[1] if x < 8 else CREAM[2], (150, 120, 96))
    for x in range(4, 8):
        s.put(x, 2, (150, 120, 96))
    s.put(5, 6, (226, 166, 90)); s.put(6, 6, (226, 166, 90)); s.put(5, 7, (226, 166, 90))
    return s


def jetty_post():
    """A mooring post with a coil of rope."""
    s = Sprite(7, 14)
    s.box(1, 1, 5, 13, lambda x, y: PLANK[0] if y == 2 else PLANK[1] if x < 4 else PLANK[2], PLANK_OUT)
    for x in range(0, 7):
        s.put(x, 6, (226, 206, 160) if x % 2 else (196, 170, 120))
    return s


def boat():
    """A little rowing boat, top down at three-quarters, for the pond."""
    s = Sprite(34, 15)
    hull = lambda x, y: ((x + .5 - 17) / 16) ** 2 + ((y + .5 - 7) / 6.5) ** 2 <= 1 and x > 1
    s.part(hull, lambda x, y: (98, 150, 220) if y > 8 else (255, 252, 244) if y == 8 else (120, 172, 236), (40, 52, 110))
    inner = lambda x, y: ((x + .5 - 17) / 12.5) ** 2 + ((y + .5 - 6) / 3.6) ** 2 <= 1
    s.part(inner, lambda x, y: PLANK[1] if (x % 5) else PLANK[2], PLANK_OUT)
    for x in (12, 21):
        for y in range(3, 9):
            s.put(x, y, PLANK[0] if y > 3 else PLANK_OUT)
    return s
