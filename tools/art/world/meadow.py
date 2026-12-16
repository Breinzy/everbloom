"""Clover Meadow: down the road south of Bramblebrook. Rolling grass thick
with clover and wildflowers, a windmill on the hill, skeps of bees, an old
dry-stone wall with a gate, and in the south a bramble corner (where a bunny
is caught in old garden netting) and a long hawthorn hedgerow (where a
hedgehog curls up in the leaves after dark). Also a wishing well on the lane,
a duck pond with a jetty, a mown hay field with wild carrots at its edge,
and a fairy ring with a toadstool house. Three screens wide and three tall
(585 x 800).

    build() -> ground, sprites, props, blockers, extra    (like lakeside)
    windmill() sails(i) stone_wall(w) gatepost() berry_net() scarecrow()
    leaf_pile() swing() -> sprites for checking at zoom
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, shore as SH, ranch as R
from world.paint import rgba, mix, shade, puffs
from world.town import Sprite, CREAM, PLANK, PLANK_OUT, BERRY, BERRY_OUT, BLUE, BLUE_OUT
from world import town as T

W, H = 585, 800
SW, SH_ = 195, 267
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 44, H - 30, 12
AREAS = [["Skep Meadow", "Meadow Lane", "Windmill Hill"],
         ["Duck Pond", "The Old Wall", "Hay Field"],
         ["Bramble Corner", "Fairy Ring", "The Hedgerow"]]

ROAD_X = 292                                # where the road comes down from town
SIGN_N = (318, 66)
WELL = (226, 104)                           # the wishing well sprite's top left
MILL = (440, 46)                            # the windmill sprite's top left
SKEPS = (36, 104)                           # the hive stumps, top left
PICNIC = (118, 204)                         # the picnic blanket, top left
WALL_Y = 300                                # the dry-stone wall's foot
GATE = (278, 306)                           # the gap in the wall
POND = (100, 404, 66, 38)                   # the duck pond: centre, radii
JETTY = (112, 124, 396, 450)                # its jetty, out from the south bank: x0, x1, y0, y1
CROW = (220, 474)                           # the scarecrow's foot
FIELD = (400, 322, 572, 520)                # the hay field
CARROTS = (408, 498, 470, 516)              # the wild carrots at the field's edge
CART = (486, 420)                           # the hay cart, top left
NET = (50, 606)                             # the old berry net, top left
BUNNY = (80, 643)                           # where the bunny sits, feet
RING = (292, 664, 28, 14)                   # the fairy ring: centre, radii
TOADHOUSE = (330, 614)                      # the toadstool house, top left
STUMP = (236, 622)                          # the stump with the fairy door, top left
HEDGE = (410, 620)                          # the hedgerow: west end, foot
LEAVES = (476, 614)                         # the leaf pile at its foot, top left
HOG = (480, 654)                            # where the hedgehog curls up, feet
OAK = (500, 742)                            # the swing oak's foot
BENCH = (156, 466)                          # a bench by the pond
PATHS = [
    [(292, -6), (292, 40), (286, 80), (280, 120), (284, 160), (294, 200), (300, 240), (296, 276), (292, 310),
     (288, 350), (282, 400), (286, 450), (294, 500), (296, 550), (292, 600), (292, 640)],
    [(284, 160), (250, 168), (210, 178), (172, 192), (146, 208), (134, 224)],            # to the picnic
    [(150, 206), (120, 188), (96, 172), (76, 160)],                                       # and the skeps
    [(294, 200), (330, 196), (370, 194), (410, 192), (450, 190), (480, 192)],             # up to the mill
    [(288, 350), (250, 364), (210, 380), (176, 404), (150, 440), (128, 456), (118, 452)],  # to the pond's jetty
    [(288, 350), (330, 358), (380, 366), (420, 376), (452, 392)],                          # into the hay field
    [(286, 450), (256, 466), (240, 480)],                                                  # the scarecrow's plot
    [(294, 560), (256, 574), (214, 592), (170, 614), (136, 636), (112, 656)],             # to the bramble corner
    [(296, 556), (334, 582), (380, 610), (420, 640), (452, 664), (486, 668), (500, 666)],  # round the hedge's end
]

STONE = [(226, 224, 216), (198, 196, 190), (164, 162, 160), (126, 124, 128)]
STONE_OUT = (84, 82, 92)
MOSS = F.MOSS
SAIL = [(255, 252, 244), (236, 228, 214), (206, 196, 182)]
NET_C = [(118, 168, 132), (78, 128, 100)]


# ------------------------------------------------------------------ the windmill
def windmill():
    """A round plaster tower with a stone foot and a red cap. The sails are
    their own sprite (sails(i)), turning in front of it. info: hub, door,
    ground."""
    w, h = 80, 138
    s = Sprite(w, h)
    cx, top, gy = 40, 56, 134
    hw = lambda y: 15 + (y - top) * 8 / (gy - top)
    s.part(lambda x, y: top <= y <= gy and abs(x + .5 - cx) <= hw(y),
           lambda x, y: (CREAM[0] if x + .5 - cx < -hw(y) * .45 else CREAM[1] if x + .5 - cx < hw(y) * .4 else CREAM[2]),
           T.PLASTER_OUT)
    for y in range(gy - 11, gy + 1):                   # a foot of fieldstone
        for x in range(w):
            u = x + .5 - cx
            if abs(u) <= hw(y) - 1:
                sx = (x + ((gy - y) // 4) * 3) % 7
                c = STONE[1] if u < -hw(y) * .4 else STONE[2]
                if sx == 0 or (gy - y) % 4 == 0:
                    c = STONE[3]
                elif (gy - y) % 4 == 3 and sx in (1, 2):
                    c = STONE[0]
                s.put(x, y, c)
    for x in range(w):
        if abs(x + .5 - cx) <= hw(gy - 12) - 1:
            s.put(x, gy - 12, T.PLASTER_OUT)
    for y in range(top + 4, gy - 14, 9):               # faint courses in the plaster
        for x in range(w):
            u = x + .5 - cx
            if abs(u) < hw(y) - 2 and (x + y // 9) % 5 == 0:
                s.put(x, y, CREAM[3] if u > 0 else CREAM[2])
    roof = T.Roof(cx, 28, 62, 9, 22, power=2.4, curl=2, round_top=8)
    roof.paint(s, BERRY, BERRY_OUT, texture=T.tiles, moss=False, seed=4)
    T.round_window(s, cx, 78, 5, False)
    T.flower_box(s, cx - 8, 89, 17, random.Random(5))
    T.door(s, cx - 7, 104, 14, gy, BLUE, BLUE_OUT, window="round")
    s.info = {"hub": (cx, 47), "door": (cx, gy + 2), "ground": gy}
    return s


def sails(i, n=4):
    """The four sails at a quarter of a quarter turn: frame i of n. Each a
    spar with a lattice frame of sailcloth on its trailing side."""
    R_ = 39
    w = h = R_ * 2 + 5
    s = Sprite(w, h)
    hx = hy = R_ + 2
    a0 = math.pi / 4 + i * (math.pi / 2) / n
    cloth, spar = {}, {}
    for y in range(h):
        for x in range(w):
            dx, dy = x + .5 - hx, y + .5 - hy
            for b in range(4):
                a = a0 + b * math.pi / 2
                u = dx * math.cos(a) + dy * math.sin(a)
                v = -dx * math.sin(a) + dy * math.cos(a)
                if 2 <= u <= R_ + .5 and abs(v) < .75:
                    spar[(x, y)] = u
                elif 10 <= u <= R_ and .75 <= v <= 7.5:
                    edge = u < 11 or u > R_ - 1 or v > 6.5
                    bar = int(u) % 6 == 0 or (3.4 < v < 4.4)
                    cloth[(x, y)] = 2 if edge else 1 if bar else 0
    for (x, y), k in cloth.items():
        s.put(x, y, PLANK[2] if k == 2 else SAIL[2] if k == 1 else SAIL[0] if (x + y) % 2 else SAIL[1])
    for (x, y), u in spar.items():
        s.put(x, y, PLANK_OUT if u > R_ - 1 else PLANK[3])
    for dy in range(-2, 3):                             # the hub
        for dx in range(-2, 3):
            if dx * dx + dy * dy <= 5:
                s.put(hx + dx, hy + dy, PLANK_OUT if dx * dx + dy * dy > 2 else PLANK[1])
    s.put(hx - 1, hy - 1, PLANK[0])
    s.info = {"hub": (hx, hy)}
    return s


# ------------------------------------------------------------------ walls, gates, the old net
def stone_wall(w, seed=1, h=13):
    """A dry-stone wall: courses of rounded fieldstones, moss and the odd
    flower along the top."""
    rnd = random.Random(seed)
    s = Sprite(w, h + 3)
    top = 3
    rows = [(top, top + 4), (top + 4, top + 8), (top + 8, h + 2)]
    for r, (y0, y1) in enumerate(rows):
        x = -rnd.randrange(0, 5)
        while x < w:
            sw = rnd.randrange(5, 10)
            x0, x1 = x, min(w - 1, x + sw - 1)
            cx_, cy_, rx, ry = (x0 + x1) / 2 + .5, (y0 + y1) / 2 + .5, (x1 - x0) / 2 + .9, (y1 - y0) / 2 + .9
            tone = rnd.choice((0, 0, 1))
            s.part(lambda px, py, cx_=cx_, cy_=cy_, rx=rx, ry=ry: ((px + .5 - cx_) / rx) ** 2 + ((py + .5 - cy_) / ry) ** 2 <= 1.15,
                   lambda px, py, cy_=cy_, ry=ry, cx_=cx_, tone=tone: STONE[tone] if py + .5 < cy_ - ry * .25 and px < cx_ + 1 else STONE[tone + 1] if py + .5 < cy_ + ry * .45 else STONE[tone + 2],
                   STONE_OUT)
            x += sw - 1
    for x in range(w):                                  # moss and flowers along the top
        if rnd.random() < .55:
            for y in range(top - 1, top + 2):
                if s.get(x, y)[3]:
                    s.put(x, y - 1, MOSS[1] if rnd.random() < .6 else MOSS[0])
                    s.put(x, y, MOSS[2] if rnd.random() < .5 else MOSS[1])
                    break
        if rnd.random() < .05:
            s.put(x, top - 2, rnd.choice(((255, 255, 255), (255, 214, 112), (246, 150, 180))))
    return s.img


def gatepost():
    """A squared stone gatepost with a cap stone, to end the wall at the gate."""
    s = Sprite(11, 24)
    s.box(1, 5, 9, 23, lambda x, y: STONE[1] if x < 4 else STONE[2] if (y // 4) % 2 or x < 7 else STONE[1], STONE_OUT)
    for y in range(9, 23, 4):
        for x in range(2, 9):
            s.put(x, y, STONE[3])
    s.box(0, 2, 10, 6, lambda x, y: STONE[0] if y < 4 else STONE[1], STONE_OUT)
    for x in range(1, 10):
        if x % 3:
            s.put(x, 2, MOSS[1])
    return s.img


def berry_net():
    """An old berry cage fallen to bits: two leaning posts, and a green net
    sagging between them, snagged on the brambles and piled at the foot."""
    w, h = 56, 34
    s = Sprite(w, h)
    lpost, rpost = (6, 6), (49, 9)
    gy = h - 2
    sag = lambda x: lpost[1] + 2 + (rpost[1] - lpost[1]) * (x - lpost[0]) / (rpost[0] - lpost[0]) + 9 * math.sin(math.pi * (x - lpost[0]) / (rpost[0] - lpost[0]))
    hem = lambda x: gy - 2 - 3 * math.sin(x * .5) - (5 if x > 30 else 0) * max(0, 1 - abs(x - 40) / 10)
    for x in range(lpost[0] + 1, rpost[0]):
        y0, y1 = int(sag(x)), int(hem(x))
        for y in range(y0, y1 + 1):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                s.put(x, y, NET_C[0] if y - y0 < 3 or (x + y) % 8 == 0 else NET_C[1])
        s.put(x, y0, NET_C[1])
    for x in range(26, 50):                             # a heap of net on the ground, bottom right
        for y in range(gy - 5, gy + 1):
            d = ((x - 38) / 12) ** 2 + ((y - gy) / 5) ** 2
            if d <= 1 and ((x + y) % 3 == 0 or (x - y) % 3 == 0):
                s.put(x, y, NET_C[0] if y < gy - 3 else NET_C[1])
    for (px, py), lean in ((lpost, 1), (rpost, -1)):     # leaning posts
        for y in range(py, gy + 1):
            x = px + round(lean * (gy - y) * .12)
            for dx, c in ((-1, PLANK_OUT), (0, PLANK[1]), (1, PLANK[2]), (2, PLANK_OUT)):
                s.put(x + dx, y, c)
        x = px + round(lean * (gy - py) * .12)
        for dx in range(-1, 3):
            s.put(x + dx, py - 1, PLANK_OUT)
    return s.img


SCARECROW = check([
    "......kkkkk........",
    ".....kHHHHhk.......",
    ".....kHHHHhk.......",
    "....kkrrrrrkk......",
    "..kkHHHHHHHHHkk....",
    ".kHHHHHHHHHHHHhk...",
    "..kkkkkkkkkkkkk....",
    "....kSSSSSSSsk.....",
    "....kSeSSSSesk.....",
    "....kSSSSSSSsk.....",
    "....kSsSsSsSsk.....",
    ".....kSSSSSsk......",
    "tkkkkkkCkCkkkkkkt..",
    "ttPPPPPCCCPPPPPtt..",
    "tkPPpPPPPPPPpPPkt..",
    ".kkkkkPPPPPkkkkk...",
    ".....kPPpPPk.......",
    ".....kPPPPPk.......",
    ".....ktttttk.......",
    "......tkWkt........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kWk.........",
    ".......kkk.........",
], "scarecrow")
SCARECROW_PAL = {"k": (70, 52, 46), "H": (244, 204, 120), "h": (214, 164, 90), "r": (226, 96, 110),
                 "S": (226, 200, 160), "s": (196, 166, 128), "e": (60, 44, 44), "C": (255, 240, 220),
                 "P": (120, 164, 222), "p": (246, 150, 180), "t": (250, 220, 130), "W": (176, 128, 86)}


def scarecrow():
    return render([r[:17] for r in SCARECROW], SCARECROW_PAL)


def leaf_pile(w=26, h=12, seed=3):
    """A heap of fallen hawthorn and oak leaves at the foot of the hedge."""
    rnd = random.Random(seed)
    circles = [(6, 8, 5), (13, 6, 6), (20, 8, 5)]
    img, _ = puffs(circles, R.AUTUMN, R.AUTUMN_OUT, seed=seed, ticks=.2)
    for _ in range(26):
        x, y = rnd.randrange(img.width), rnd.randrange(img.height)
        if img.getpixel((x, y))[3] and rnd.random() < .7:
            img.putpixel((x, y), rgba(rnd.choice(R.AUTUMN[:2] + [(250, 214, 120), (214, 92, 70)])))
    return img


def hedge(w, seed=8):
    """A long hawthorn hedge seen from the side: a wall of leafy puffs with a
    bumpy top, a dark foot, and white and pink may blossom all over."""
    rnd = random.Random(seed)
    circles = []
    x = 10
    while x < w - 8:
        r = rnd.uniform(9, 12.5)
        circles.append((x, 13 + rnd.uniform(-2, 1.5), r))
        x += rnd.uniform(9, 13)
    x = 8
    while x < w - 6:
        circles.append((x, 23 + rnd.uniform(-1, 1), rnd.uniform(7, 9)))
        x += rnd.uniform(7, 10)
    img, _ = puffs(circles, F.BUSH, F.LEAF_OUT, seed=seed, ticks=.08)
    for _ in range(w // 2):
        x, y = rnd.randrange(2, img.width - 3), rnd.randrange(2, img.height - 8)
        if all(img.getpixel((x + dx, y + dy))[3] for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
            c = rnd.choice(((255, 255, 255), (255, 255, 255), (255, 220, 234)))
            img.putpixel((x, y), rgba(c))
            if rnd.random() < .6:
                img.putpixel((x + 1, y), rgba(mix(c, (240, 150, 180), .45)))
    return img


def swing():
    """A plank swing on two ropes, to hang from the oak's lowest bough."""
    s = Sprite(14, 30)
    for y in range(0, 26):
        s.put(2, y, (226, 200, 150) if y % 3 else (196, 164, 116))
        s.put(11, y, (226, 200, 150) if y % 3 else (196, 164, 116))
    s.box(0, 25, 13, 28, lambda x, y: PLANK[0] if y == 26 else PLANK[1], PLANK_OUT)
    return s.img


# ------------------------------------------------------------------ the well, the ducks, the hay
def wishing_well():
    """A round fieldstone well under a little tiled roof on two posts, a
    crank, a rope and a bucket. info: ground."""
    w, h = 32, 46
    s = Sprite(w, h)
    cx, rim, gy = 16, 31, 44
    hw = 12

    def body(x, y):
        u = x + .5 - cx
        if y < rim or abs(u) > hw:
            return False
        return y <= gy - 3 or (u / hw) ** 2 + ((y - (gy - 3)) / 3.2) ** 2 <= 1
    def stone(x, y):
        u = x + .5 - cx
        row = (y - rim) // 4
        sx = (x + row * 3) % 6
        c = STONE[1] if u < -hw * .35 else STONE[2] if u < hw * .5 else STONE[3]
        if sx == 0 or (y - rim) % 4 == 0:
            c = STONE_OUT if u > hw * .5 else STONE[3]
        elif (y - rim) % 4 == 1 and sx in (1, 2) and u < hw * .5:
            c = STONE[0]
        return c
    s.part(body, stone, STONE_OUT)
    s.part(lambda x, y: ((x + .5 - cx) / (hw + .5)) ** 2 + ((y + .5 - rim) / 4.2) ** 2 <= 1,
           lambda x, y: STONE[0] if y < rim else STONE[1], STONE_OUT)
    for y in range(rim - 3, rim + 3):                          # dark water inside the rim
        for x in range(w):
            if ((x + .5 - cx) / 9.2) ** 2 + ((y + .5 - rim - .3) / 2.4) ** 2 <= 1:
                s.put(x, y, (40, 62, 86) if y < rim else (58, 92, 120))
    s.put(cx + 3, rim, (150, 200, 230))
    for x in range(cx - 7, cx + 8):                            # moss along the front of the rim
        if (x * 5) % 7 < 3:
            s.put(x, rim + 4, MOSS[1])
    for px_ in (cx - 12, cx + 10):                             # two posts
        s.box(px_, 9, px_ + 2, rim + 1, lambda x, y, px_=px_: PLANK[1] if x == px_ + 1 else PLANK[2], PLANK_OUT)
    roof = lambda x, y: 1 <= y <= 11 and abs(x + .5 - cx) <= 2 + (y - 1) * 1.45
    s.part(roof, lambda x, y: BERRY[2] if (y - 1) % 3 == 2 else BERRY[0] if x + .5 < cx else BERRY[1], BERRY_OUT)
    for x in range(w):                                         # eaves
        if s.get(x, 11)[3]:
            s.put(x, 12, BERRY_OUT)
    for x in range(cx - 10, cx + 11):                          # the crank's axle
        s.put(x, 15, PLANK[1]); s.put(x, 16, PLANK_OUT)
    s.put(cx + 12, 14, PLANK_OUT); s.put(cx + 13, 15, PLANK[1]); s.put(cx + 13, 16, PLANK[1]); s.put(cx + 13, 17, PLANK_OUT)
    for y in range(17, 22):                                    # rope and bucket
        s.put(cx, y, (214, 190, 140))
    s.box(cx - 3, 22, cx + 3, 27, lambda x, y: PLANK[0] if y == 23 else (150, 152, 170) if y == 25 else PLANK[1], PLANK_OUT)
    s.info = {"ground": gy}
    return s


DUCK = check([
    "......kkk...",
    ".....kWWWk..",
    ".....kWkWOO.",
    ".....kWWWkk.",
    "..kk..kWWk..",
    ".kWWk.kWWk..",
    "kWWWWkWWWWk.",
    "kwWWWWWWWWWk",
    ".kwwWWWWWwk.",
    "..kkkkkkkk..",
], "duck")
DUCKLING = check([
    "..kkk..",
    ".kYYYk.",
    ".kYkYOO",
    "kkYYYk.",
    "kYYYYYk",
    ".kyyyk.",
    "..kkk..",
], "duckling")
DUCK_PAL = {"k": (74, 70, 92), "W": (255, 255, 250), "w": (214, 216, 228), "O": (255, 168, 60),
            "Y": (255, 226, 96), "y": (236, 184, 64)}


def duck(kind="duck", i=0, flip=False):
    """A duck (or a duckling) afloat, frame i of two: bobbing on a ring of
    ripples."""
    rows = DUCK if kind == "duck" else DUCKLING
    body = render(rows, DUCK_PAL)
    w, h = body.width + 4, body.height + 3
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    img.alpha_composite(body, (2, i))
    ring = (208, 236, 246) if i == 0 else (170, 214, 232)
    for x in range(1, w - 1):                                  # ripples round the waterline
        if (x + i) % 3:
            img.putpixel((x, h - 2), rgba(ring))
    img.putpixel((0, h - 3 + i), rgba((170, 214, 232)))
    img.putpixel((w - 1, h - 3 + (1 - i)), rgba((170, 214, 232)))
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img


HAY_C = [(255, 236, 150), (240, 204, 104), (210, 164, 70), (170, 124, 52)]
HAY_OUT = (110, 74, 40)


def haycock(seed=1, w=24, h=21):
    """A round field haystack: a fat dome of straw, combed down the sides,
    a little twisted knot on top."""
    rnd = random.Random(seed)
    s = Sprite(w, h)
    cx, gy = w / 2, h - 2
    def inside(x, y):
        u = (x + .5 - cx) / (w / 2 - .5)
        top = 2 + (gy - 2) * (1 - (1 - u * u) ** .55) if abs(u) <= 1 else 99
        return top <= y <= gy and abs(u) <= 1
    def straw(x, y):
        u = (x + .5 - cx) / (w / 2)
        c = 0 if u < -.25 else 1 if u < .35 else 2
        if y > gy - 3:
            c = min(3, c + 1)
        if (x * 3 + y * 7 + seed) % 11 == 0:
            c = min(3, c + 1)
        return HAY_C[c]
    s.part(inside, straw, HAY_OUT)
    for _ in range(w):                                         # combed strands
        x = rnd.randrange(2, w - 2)
        y0 = rnd.randrange(4, gy - 3)
        for k in range(rnd.randrange(2, 4)):
            if s.get(x, y0 + k)[3] and s.get(x, y0 + k)[:3] != HAY_OUT:
                s.put(x, y0 + k, HAY_C[0] if x < cx - 2 else HAY_C[2])
    x0 = int(cx)
    for y in range(0, 3):                                      # the knot
        s.put(x0 - 1, y, HAY_OUT); s.put(x0, y, HAY_C[1]); s.put(x0 + 1, y, HAY_OUT)
    return s.img


def hay_cart():
    """A two-wheeled farm cart heaped with hay, its shafts down on the grass."""
    w, h = 48, 30
    s = Sprite(w, h)
    s.box(4, 13, 35, 20, lambda x, y: PLANK[0] if y == 14 else PLANK[2] if y == 19 else PLANK[1], PLANK_OUT)
    for x in range(8, 35, 7):
        for y in range(14, 20):
            s.put(x, y, PLANK[2])
    img, _ = puffs([(10, 10, 7), (19, 7, 8), (28, 9, 7), (33, 12, 5)], HAY_C, HAY_OUT, seed=7, ticks=.15)
    s.img.alpha_composite(img.crop((0, 0, 42, 15)), (2, 0))
    for i in range(14):                                        # shafts down to the right
        x, y = 35 + i, 17 + i // 2
        s.put(x, y, PLANK[1]); s.put(x, y + 1, PLANK_OUT)
    cxw, cyw, r = 17, 23, 6                                    # the wheel
    for y in range(h):
        for x in range(w):
            d = math.hypot(x + .5 - cxw, y + .5 - cyw)
            if r - 1.6 <= d <= r + .4:
                s.put(x, y, PLANK_OUT if d > r - .6 else PLANK[1])
            elif d < r - 1.6 and (abs(x + .5 - cxw) < .8 or abs(y + .5 - cyw) < .8 or abs(abs(x + .5 - cxw) - abs(y + .5 - cyw)) < .7):
                s.put(x, y, PLANK[2])
    s.put(cxw, cyw, PLANK_OUT)
    return s.img


GINGHAM = [(255, 250, 246), (246, 170, 176), (222, 104, 120)]


def picnic(img, x0, y0, w=30, h=16):
    """A gingham picnic blanket, painted flat on the grass, a little askew."""
    for y in range(h):
        for x in range(w):
            sx = x + (y * 3) // h
            cx_, cy_ = sx // 4, y // 4
            c = GINGHAM[(cx_ % 2) + (cy_ % 2)]
            if y in (0, h - 1) or x in (0, w - 1):
                c = mix(GINGHAM[2], (120, 60, 70), .35)
            F.px(img, x0 + sx, y0 + y, c)
    for x in range(w):
        F.px(img, x0 + x + 3, y0 + h, F.GRASS[3])


BASKET_ROWS = check([
    "...kkkkk...",
    "..k.....k..",
    ".k.......k.",
    "kkkkkkkkkkk",
    "kBbBbBbBbBk",
    "kbBbBbBbBbk",
    ".kBbBbBbBk.",
    "..kkkkkkk..",
], "picnic basket")
BASKET_PAL = {"k": (110, 70, 48), "B": (226, 180, 112), "b": (196, 146, 86)}


# ------------------------------------------------------------------ the map
def clover(img, rnd, area, n):
    """Clover: little clumps of round three-leaf sprigs, some with a white or
    pink flower head."""
    x0, y0, x1, y1 = area
    leaf, dark = (112, 176, 84), (84, 146, 72)
    for _ in range(n):
        cx, cy = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        if img.getpixel((cx, cy))[:3] not in [tuple(c) for c in F.GRASS]:
            continue
        for _ in range(rnd.randrange(3, 7)):
            x, y = cx + rnd.randrange(-5, 6), cy + rnd.randrange(-3, 4)
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                F.px(img, x + dx, y + dy, leaf if (dx + dy) % 2 == 0 else dark)
        if rnd.random() < .55:
            x, y = cx + rnd.randrange(-3, 4), cy + rnd.randrange(-3, 2)
            head = rnd.choice(((255, 255, 255), (255, 214, 230), (250, 180, 206)))
            F.px(img, x, y, head)
            F.px(img, x + 1, y, mix(head, (200, 150, 170), .4))
            F.px(img, x, y - 1, mix(head, (255, 255, 255), .5))


def drifts(img, rnd, area, n, cols):
    """Drifts of one kind of wildflower: dots clustered in soft swathes."""
    x0, y0, x1, y1 = area
    for _ in range(n):
        cx, cy = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        main, dark = rnd.choice(cols)
        for _ in range(rnd.randrange(6, 14)):
            x, y = int(cx + rnd.gauss(0, 7)), int(cy + rnd.gauss(0, 4))
            if 0 <= x < W and 0 <= y < H and img.getpixel((x, y))[:3] in [tuple(c) for c in F.GRASS]:
                F.px(img, x, y + 1, F.GRASS[3])
                F.px(img, x, y, main)
                if rnd.random() < .4:
                    F.px(img, x + 1, y, dark)


POPPY = ((236, 72, 72), (190, 44, 60))
CORNFLOWER = ((112, 150, 236), (76, 104, 196))
BUTTERCUP = ((255, 220, 80), (230, 170, 40))
DAISY = ((255, 255, 255), (255, 226, 120))


def edges(img):
    """Trees across the top (opening for the road north), down the sides,
    and a dark hedge-wood along the bottom."""
    for y in range(0, 34):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 22 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(1700 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -34 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 34)):
        if ROAD_X - 28 < x < ROAD_X + 28:
            continue
        t = F.tree(1730 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -22 + (i % 3) * 4))
    for y in range(H):
        for x in list(range(0, 6)) + list(range(W - 6, W)):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(60, H + 30, 34)):
        for k, x in enumerate((-14, W + 14)):
            t = F.tree(1760 + i * 2 + k, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x - t.width // 2, y - t.height))
    for y in range(H - 16, H):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[2] if y > H - 8 else F.DEEP[1]))
    for i, x in enumerate(range(-10, W + 20, 28)):
        t = F.tree(1800 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 14 - t.height + (i % 2) * 4))


def _hills(img):
    """Gentle rolls in the grass: soft bands of the light green where the
    ground lifts toward the sun, so the meadow isn't flat."""
    for y in range(34, H - 16):
        for x in range(W):
            u = math.sin(x * .021 + 1.3) * 26 + math.sin(x * .047) * 9
            band = (y - 120 - u) % 150
            if band < 22 and (x * 3 + y * 7) % 5 < (2 if band < 8 else 1):
                r, g, b, a = img.getpixel((x, y))
                if (r, g, b) in [tuple(c) for c in F.GRASS[1:]]:
                    img.putpixel((x, y), rgba(F.GRASS[0]))


STUBBLE = [(222, 214, 132), (200, 194, 112), (174, 168, 94), (150, 144, 84)]


def hay_field(img, rnd):
    """The mown hay field: rows of cut stubble, gold and green-gold in turn,
    straw dropped here and there, the edges ragged into the grass."""
    x0, y0, x1, y1 = FIELD
    for y in range(y0, y1):
        for x in range(x0, x1):
            ex = min(x - x0, x1 - 1 - x, (y - y0) * 1.4, (y1 - 1 - y) * 1.4)
            if ex < 5 and (x * 7 + y * 3) % 6 >= ex + 1:
                continue
            band = ((y - y0 + int(2 * math.sin(x * .05))) // 7) % 2
            c = STUBBLE[0] if band else STUBBLE[1]
            if (x * 5 + y * 3) % 9 == 0:
                c = STUBBLE[2]
            if band == 0 and (y - y0 + int(2 * math.sin(x * .05))) % 7 == 6:
                c = STUBBLE[3] if x % 2 else STUBBLE[2]
            F.px(img, x, y, c)
    for _ in range(160):
        x, y = rnd.randrange(x0 + 4, x1 - 4), rnd.randrange(y0 + 4, y1 - 4)
        F.px(img, x, y, HAY_C[0]); F.px(img, x + 1, y, HAY_C[1])


def wild_carrots(img):
    """A few rows of carrots gone wild at the field's edge: feathery tops,
    orange shoulders peeking out."""
    x0, y0, x1, y1 = CARROTS
    for y in range(y0 + 2, y1, 6):
        for x in range(x0 + 2, x1 - 2, 5):
            for dx in range(-3, 4):                           # a little row of soil
                F.px(img, x + dx, y + 1, F.DIRT[1] if (x + dx) % 3 else F.DIRT[2])
            F.px(img, x, y, (236, 128, 52)); F.px(img, x + 1, y, (206, 96, 40))
            for dx, dy, c in ((0, -1, F.LEAF[1]), (-1, -2, F.LEAF[0]), (1, -2, F.LEAF[1]), (0, -3, F.LEAF[0]),
                              (-2, -3, F.LEAF[2]), (2, -3, F.LEAF[1]), (-1, -1, F.LEAF[2])):
                F.px(img, x + dx, y + dy, c)


def fairy_ring(img):
    """A ring of tiny pale mushrooms in a circle of lusher grass."""
    cx, cy, rx, ry = RING
    grass = [tuple(c) for c in F.GRASS]
    for y in range(cy - ry - 2, cy + ry + 3):
        for x in range(cx - rx - 2, cx + rx + 3):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d <= .8 and img.getpixel((x, y))[:3] in grass:
                F.px(img, x, y, F.GRASS[0] if (x + y) % 2 == 0 or d < .4 else F.GRASS[1])
            elif .8 < d <= 1.25 and img.getpixel((x, y))[:3] in grass and (x * 3 + y) % 4 == 0:
                F.px(img, x, y, F.GRASS[3])
    n = 20
    for i in range(n):
        a = i / n * math.tau + .18 * math.sin(i * 1.7)
        x, y = round(cx + math.cos(a) * rx), round(cy + math.sin(a) * ry)
        cap, shade_ = ((255, 240, 222), (222, 194, 170)) if i % 3 else ((248, 182, 204), (212, 128, 158))
        F.px(img, x - 1, y + 1, F.GRASS[3]); F.px(img, x + 1, y + 1, F.GRASS[3])
        F.px(img, x, y, (255, 255, 246))
        F.px(img, x - 1, y - 1, cap); F.px(img, x, y - 1, cap); F.px(img, x + 1, y - 1, shade_)
        F.px(img, x, y - 2, mix(cap, (255, 255, 255), .5))


def build():
    rnd = random.Random(61)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    clover(ground, rnd, (10, 40, W - 10, H - 20), 900)
    drifts(ground, rnd, (14, 60, 270, 290), 40, [POPPY, BUTTERCUP, DAISY])
    drifts(ground, rnd, (300, 200, 570, 290), 22, [CORNFLOWER, DAISY, POPPY])
    drifts(ground, rnd, (190, 320, 390, 560), 26, [POPPY, CORNFLOWER, BUTTERCUP, DAISY])
    drifts(ground, rnd, (14, 470, 200, 560), 14, [BUTTERCUP, DAISY])
    drifts(ground, rnd, (200, 560, 570, 790), 40, [POPPY, CORNFLOWER, BUTTERCUP, DAISY])
    drifts(ground, rnd, (14, 680, 190, 790), 12, [BUTTERCUP, DAISY])
    F.flowers(ground, rnd, (14, 40, W - 14, H - 20), 170)
    hay_field(ground, rnd)
    for i, pts in enumerate(PATHS):
        F.path(ground, rnd, pts, 13 if i == 0 else 10, box=F.path_box(pts, 13))
    picnic(ground, *PICNIC)
    wild_carrots(ground)
    fairy_ring(ground)
    # the duck pond, lily pads, and the jetty out from the south bank
    pond = F.pond(ground, *POND)
    pcx, pcy = POND[:2]
    pads = [(-44, -10, False), (-30, 8, True), (20, -16, False), (36, 4, False), (-8, 18, True), (6, -26, False)]
    for k, (dx, dy, fl) in enumerate(pads):
        ground.alpha_composite(F.lily_pad(fl, flip=k % 2 == 1), (pcx + dx, pcy + dy))
    F.bridge(ground, *JETTY)
    # rabbit holes, each with a fan of fresh-dug earth below it
    for hx, hy in ((30, 690), (54, 706), (150, 690), (86, 732)):
        for dy in range(0, 5):
            for dx in range(-6, 7):
                if (dx / 6.2) ** 2 + ((dy - 1) / 3.6) ** 2 <= 1:
                    F.px(ground, hx + dx, hy + 2 + dy, F.DIRT[1] if (dx * 3 + dy) % 5 else F.DIRT[2])
        for dy in range(-3, 3):
            for dx in range(-4, 5):
                d = (dx / 4.3) ** 2 + (dy / 3.1) ** 2
                if d <= 1:
                    F.px(ground, hx + dx, hy + dy, F.BANK if dy == -3 or (d > .55 and dy < 0) else F.HOLE)
        F.px(ground, hx - 2, hy + 4, F.DIRT[0])
        F.px(ground, hx + 3, hy + 5, F.DIRT[0])
    # the scarecrow's old vegetable patch, gone to seed
    cx_, cy_ = CROW
    for y in range(cy_ - 18, cy_ + 10):
        for x in range(cx_ - 30, cx_ + 28):
            edge = x in (cx_ - 30, cx_ + 27) or y in (cy_ - 18, cy_ + 9)
            furrow = (y - cy_) % 6 in (0, 1)
            c = F.DIRT[3] if furrow else F.DIRT[1] if (x + y) % 7 else F.DIRT[2]
            if edge and (x + y) % 2:
                c = F.GRASS[2]
            F.px(ground, x, y, c)
    for i in range(16):
        x, y = cx_ - 26 + (i * 23) % 52, cy_ - 15 + (i * 7) % 22
        if abs(x - cx_) < 5:
            continue
        for dx, dy, c in ((0, 0, F.LEAF[1]), (1, 0, F.LEAF[0]), (-1, 0, F.LEAF[2]), (0, -1, F.LEAF[0]), (0, 1, F.LEAF[3])):
            F.px(ground, x + dx, y + dy, c)
    edges(ground)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False, **kw):
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        p.update(kw)
        props.append(p)
        return p

    # the windmill on its hill, sails turning in front
    mx, my = MILL
    mill = windmill()
    gy = mill.info["ground"]
    shade(ground, (mx + 12, my + gy - 5, mx + 70, my + gy + 6))
    base = my + gy
    prop("windmill", mill.img, mx, my, base)
    blockers.append(("rect", mx + 22, my + 92, mx + 58, base - 1))
    hx, hy = mill.info["hub"]
    for i in range(4):
        sprites[f"sails{i}"] = sails(i).img
    sp = sails(0)
    sx, sy = mx + hx - sp.info["hub"][0], my + hy - sp.info["hub"][1]
    props.append({"sprite": "sails0", "x": sx, "y": sy, "base": base + 1,
                  "anim": ["sails0", "sails1", "sails2", "sails3"], "period": .6})
    hs = R.hay_stack()                                          # flour and straw by the mill door
    prop("haystack", hs, mx + 64, base - hs.height + 4, base + 4)
    blockers.append(("rect", mx + 66, base - 6, mx + 64 + hs.width - 4, base + 2))

    # skeps on their stumps
    bx, by = SKEPS
    stand = F.hive_stand()
    for i, x in enumerate((bx, bx + 22, bx + 44)):
        y = by + (4 if i == 1 else 0)
        shade(ground, (x - 1, y + stand.height - 5, x + 21, y + stand.height + 2))
        prop(f"skep{i}", stand, x, y)
        blockers.append(("rect", x + 3, y + stand.height - 7, x + 17, y + stand.height - 3))

    # a picnic: a basket on the blanket
    px_, py_ = PICNIC
    prop("picnic_basket", render(BASKET_ROWS, BASKET_PAL), px_ + 18, py_ + 2)
    blockers.append(("rect", px_ + 18, py_ + 6, px_ + 28, py_ + 9))

    # the wishing well by the lane
    wl = wishing_well()
    wx, wy = WELL
    shade(ground, (wx + 2, wy + wl.info["ground"] - 3, wx + 30, wy + wl.info["ground"] + 3))
    prop("well", wl.img, wx, wy, wy + wl.info["ground"])
    blockers.append(("ellipse", wx + 16, wy + 38, 12, 5))

    # the dry-stone wall, right across, with a gate at the road
    gx0, gx1 = GATE
    for i, (x0, x1) in enumerate(((6, gx0 - 4), (gx1 + 4, W - 6))):
        wall = stone_wall(x1 - x0, seed=3 + i)
        shade(ground, (x0, WALL_Y - 3, x1, WALL_Y + 4), (.84, .86, .9))
        prop(f"wall{i}", wall, x0, WALL_Y - wall.height + 1, WALL_Y)
        blockers.append(("rect", x0, WALL_Y - 6, x1, WALL_Y - 1))
    gp = gatepost()
    for x in (gx0 - 9, gx1 - 1):
        prop("gatepost", gp, x, WALL_Y - gp.height + 1, WALL_Y)
        blockers.append(("rect", x + 1, WALL_Y - 6, x + 9, WALL_Y - 1))

    # the duck pond: ducks, reeds, the frog, a willow and a bench
    for name, kind, i, fl in (("duck0", "duck", 0, False), ("duck1", "duck", 1, False), ("duckL0", "duck", 0, True),
                              ("duckL1", "duck", 1, True), ("duckling0", "duckling", 0, True), ("duckling1", "duckling", 1, True)):
        sprites[name] = duck(kind, i, fl)
    for x, y, a in ((62, 384, ["duckL0", "duckL1"]), (80, 391, ["duckling0", "duckling1"]), (92, 394, ["duckling1", "duckling0"]),
                    (136, 404, ["duck1", "duck0"])):
        props.append({"sprite": a[0], "x": x, "y": y, "base": y + 12, "anim": a, "period": .55})
    for i, (dx, dy) in enumerate(((-58, -22), (-50, -30), (-22, -38), (30, -36), (52, -26), (-64, 4), (60, 16))):
        r = F.reeds(90 + i, 13, 20)
        prop(f"reeds{i}", r, pcx + dx, pcy + dy - r.height + 1, pcy + dy, wind=(r.height - 3, 1.3, 2.7))
    sprites["frog"] = render(F.FROG, F.FROG_PAL)
    wil = SH.willow(41)
    wb = pcy + 70
    shade(ground, (2, wb - 4, 50, wb + 4))
    prop("willow", wil, 26 - wil.width // 2, wb - wil.height + 1, wb, wind=(wil.height - 10, .7, 4.4), fade=True)
    blockers.append(("ellipse", 26, wb - 1, 6, 3))
    from world.homestead import BENCH as BENCH_ROWS
    bench = render(BENCH_ROWS, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    shade(ground, (BENCH[0] - 2, BENCH[1] + 3, BENCH[0] + 18, BENCH[1] + 9))
    prop("bench", bench, BENCH[0], BENCH[1])
    blockers.append(("rect", BENCH[0] + 1, BENCH[1] + 4, BENCH[0] + 14, BENCH[1] + 6))

    # the hay field: haycocks, and the cart, half loaded
    for i, (x, y, w_) in enumerate(((410, 330, 24), (452, 344, 20), (520, 332, 24), (548, 372, 20), (414, 440, 22),
                                     (540, 470, 24), (470, 486, 20))):
        hc = haycock(i + 1, w_, w_ - 3)
        shade(ground, (x - 1, y + hc.height - 4, x + hc.width + 1, y + hc.height + 2))
        prop(f"haycock{i}", hc, x, y)
        blockers.append(("ellipse", x + hc.width // 2, y + hc.height - 4, hc.width // 2 - 1, 3))
    hcart = hay_cart()
    cx0, cy0 = CART
    shade(ground, (cx0 + 2, cy0 + hcart.height - 4, cx0 + 46, cy0 + hcart.height + 2))
    prop("haycart", hcart, cx0, cy0)
    blockers.append(("rect", cx0 + 6, cy0 + 18, cx0 + 34, cy0 + 28))

    # the bramble corner: brambles, the old berry net, the scarecrow
    for i, (x, y) in enumerate(((14, 580), (58, 574), (6, 626), (108, 600))):
        b = F.bramble(1900 + i)
        shade(ground, (x, y + 16, x + 36, y + 23))
        prop(f"bramble{i}", b, x, y)
        blockers.append(("ellipse", x + 18, y + 17, 17, 4))
    nx, ny = NET
    net = berry_net()
    prop("berry_net", net, nx, ny)
    blockers.append(("rect", nx + 4, ny + net.height - 5, nx + 20, ny + net.height - 2))
    cr = scarecrow()
    shade(ground, (CROW[0] - 6, CROW[1] - 2, CROW[0] + 7, CROW[1] + 2))
    prop("scarecrow", cr, CROW[0] - 8, CROW[1] - cr.height + 1, CROW[1], wind=(14, .5, 3.1))
    blockers.append(("ellipse", CROW[0], CROW[1] - 1, 2, 1))

    # the fairy ring: a toadstool house and a stump with a door in it
    th = F.toadstool(7, w=21, door=True)
    tx, ty = TOADHOUSE
    shade(ground, (tx + 2, ty + th.height - 3, tx + th.width - 2, ty + th.height + 2))
    prop("toadhouse", th, tx, ty, glow=[[tx + th.width // 2, ty + th.height - 6, 16, .35]])
    blockers.append(("ellipse", tx + th.width // 2, ty + th.height - 3, 5, 2))
    st = F.stump(11, w=22)
    st = F.fairy_door(st.copy(), 6, st.height - 10)
    sx_, sy_ = STUMP
    shade(ground, (sx_, sy_ + st.height - 3, sx_ + st.width, sy_ + st.height + 2))
    prop("fairystump", st, sx_, sy_, glow=[[sx_ + 13, sy_ + st.height - 6, 12, .3]])
    blockers.append(("ellipse", sx_ + st.width // 2, sy_ + st.height - 3, st.width // 2 - 2, 2))
    for i, (x, y, kind) in enumerate(((262, 690, "pink"), (318, 698, "blue"), (360, 640, "red"))):
        prop(f"shrooms_{kind}", F.mushroom_cluster(60 + i, kind), x, y)

    # the hedgerow, west to east across the bottom right, the leaf pile at its foot
    hx0, hfoot = HEDGE
    hdg = hedge(W - hx0 + 6)
    shade(ground, (hx0 - 2, hfoot - 5, W + 4, hfoot + 5), (.8, .84, .86))
    prop("hedge", hdg, hx0, hfoot - hdg.height + 3, hfoot)
    blockers.append(("rect", hx0 + 3, hfoot - 12, W, hfoot - 1))
    lp = leaf_pile()
    lx, ly = LEAVES
    prop("leaf_pile", lp, lx, ly, ly + lp.height + 2)
    blockers.append(("ellipse", lx + 13, ly + lp.height - 3, 10, 2))

    # the swing oak
    ox, ob = OAK
    oak = F.tree(1960, size=1.35)
    shade(ground, (ox - 26, ob - 4, ox + 26, ob + 5))
    prop("oak", oak, ox - oak.width // 2, ob - oak.height + 1, ob, wind=(oak.height - 22, .6, 4.2), fade=True)
    blockers.append(("ellipse", ox, ob - 1, 7, 3))
    sw = swing()
    prop("swing", sw, ox + 10, ob - sw.height - 4, ob - 3, wind=(sw.height, .8, 2.4))

    # signs, lanterns, trees, flowers
    s = F.sign("up")
    prop("sign_n", s, SIGN_N[0] - s.width // 2, SIGN_N[1] - s.height + 1, SIGN_N[1])
    blockers.append(("ellipse", SIGN_N[0], SIGN_N[1] - 1, 3, 2))
    lp_ = F.lantern_post(5)
    for lx_, lb in ((270, 196), (310, 352), (272, 520), (310, 610)):
        shade(ground, (lx_ - 3, lb - 1, lx_ + 4, lb + 2))
        prop("lantern", lp_, lx_ - 3, lb - lp_.height + 1, lb, glow=[[lx_ + 1, lb - lp_.height + 6, 26, .3]])
        blockers.append(("ellipse", lx_, lb - 1, 2, 1))
    trees = [(1, 24, 92, "round"), (2, 132, 76, "pink"), (3, 196, 66, "round"), (4, 372, 118, "lilac"), (5, 562, 214, "round"),
             (6, 404, 262, "round"), (7, 190, 268, "pink"), (8, 26, 268, "pink"), (9, 236, 262, "round"), (12, 360, 260, "round"),
             (13, 24, 340, "round"), (14, 380, 470, "lilac"), (15, 178, 540, "round"), (16, 26, 540, "pink"),
             (17, 562, 548, "round"), (18, 386, 540, "pink"), (19, 190, 770, "round"), (20, 64, 792, "pink"),
             (21, 380, 716, "lilac"), (22, 572, 792, "round"), (23, 244, 772, "pink"), (24, 330, 780, "round"),
             (25, 420, 768, "round"), (26, 168, 690, "lilac"), (27, 216, 344, "pink"), (28, 560, 296, "lilac")]
    for seed, x, b, kind in trees:
        if kind == "round":
            t = F.round_tree(2000 + seed, r=12 + seed % 3)
        else:
            ramp, out = (F.PINK, F.PINK_OUT) if kind == "pink" else (F.LILAC, F.LILAC_OUT)
            t = F.blossom_tree(2000 + seed, ramp, out, .9)
        shade(ground, (x - 14, b - 3, x + 14, b + 3))
        p = prop(f"tree{seed}", t, x - t.width // 2, b - t.height + 1, b, wind=(t.height - 14, .7, 3.8), fade=True)
        if kind != "round":
            p["petals"] = [list(ramp[0]), list(ramp[1])]
        blockers.append(("ellipse", x, b - 1, 6, 3))
    flowers = [(70, 186), (250, 236), (30, 280), (118, 270), (330, 330), (120, 520), (200, 506), (520, 250),
               (230, 560), (90, 344), (160, 236), (400, 214), (40, 186), (176, 470), (350, 760), (430, 700),
               (260, 610), (60, 640), (540, 690), (200, 720), (370, 590), (24, 470), (350, 420), (560, 600)]
    for i, (x, y) in enumerate(flowers):
        f = F.flower_patch(2100 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    centres = [(60, 250), (236, 236), (340, 420), (170, 520), (40, 480), (130, 140), (400, 230), (360, 600), (220, 730),
               (540, 600), (60, 760)]
    for i in range(40):                                   # tall meadow flowers, in drifts
        cx_, cy_ = centres[i % len(centres)]
        x, y = cx_ + rnd.randrange(-26, 26), cy_ + rnd.randrange(-14, 14)
        f = F.tall_flowers(2160 + i)
        prop(f"tallf{i % 10}", f, x, y, wind=(f.height - 1, 1.1, 2.0))
    for i, (x, y) in enumerate(((60, 262), (330, 230), (160, 446), (420, 540), (40, 770), (560, 120), (110, 286),
                                (230, 690), (460, 720), (330, 500), (180, 330))):
        g = F.tall_grass(2120 + i)
        prop(f"grass{i % 6}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    for i, (x, y) in enumerate(((170, 596), (380, 400), (80, 262), (536, 676), (150, 760), (420, 160))):
        b = F.bush(2140 + i, berries=0, size=.8, bloom=((255, 255, 255), (230, 214, 230), (255, 255, 255)))
        shade(ground, (x, y + b.height - 4, x + b.width, y + b.height + 2))
        prop(f"bush{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 3, b.width // 2 - 2, 2))

    extra = {"hive": (bx + 32, by - 2), "pond": pond, "frog": (pcx - 8 + 2, pcy + 18 + 4)}
    return ground, sprites, props, blockers, extra
