"""Whisperwood, grown to nine phone screens: a 3 x 3 map (585 x 1266) the
camera scrolls over. The old one-screen clearing is the middle screen; every
other screen is a new part of the same wood with its own landmark.

    build() -> ground, sprites, props, blockers, extra

ground   RGBA image of everything flat: grass, flowers, paths, water, the
         far forest along the top, prop shadows, paw prints
sprites  name -> image, for the atlas
props    dicts: sprite, x, y, base (sort line), optional wind (how it sways), fade
blockers ("ellipse", cx, cy, rx, ry) | ("rect", x0, y0, x1, y1) in feet space
extra    water (stream banks, crossings, pond), spots, areas, clue data
"""
import math
import random

from PIL import Image

from pixel import render
from world import forest as F
from world.paint import rgba, shade, mix

SW, SH = F.W, F.H                 # one phone screen: 195 x 422
W, H = 3 * SW, 3 * SH             # 585 x 1266
OX, OY = SW, SH                   # the middle screen is the old clearing


def C(x, y):
    """Old clearing coordinates -> world."""
    return (x + OX, y + OY)


AREAS = [["Old Oak", "North Trail", "Bee Meadow"],
         ["Bramble Bend", "The Clearing", "Lily Pond"],
         ["Fern Hollow", "Forest Gate", "Old Wall"]]
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 74, H - 56, 14

# ------------------------------------------------------------------ water
STREAM_Y, STREAM_D = 212 + OY, 18
STREAM_END = 446                  # where it runs into the pond
STONES = [C(84, 217), C(95, 223), C(86, 229)]
CROSSING = (82 + OX, 104 + OX)    # the stepping stones' columns
BRIDGE = (94, 113)                # the plank bridge's columns, in Bramble Bend
POND = (494, 650, 64, 46)         # centre and radii


def banks():
    """The stream's top and bottom water rows per column, across the map.
    In the clearing it is exactly the old stream; in Bramble Bend it bends
    north."""
    top, bot = [], []
    for x in range(W):
        lx = x - OX
        m = round(-24 * math.sin(math.pi * x / SW)) if x < SW else 0
        top.append(STREAM_Y + m + round(2.5 * math.sin(lx / 13.0) + 1.5 * math.sin(lx / 5.3 + 1)))
        bot.append(STREAM_Y + STREAM_D + m + round(2 * math.sin(lx / 11.0 + 2) + 1.2 * math.sin(lx / 4.7)))
    return top, bot


def paint_stream(img, top, bot):
    for x in range(STREAM_END):
        for y in range(top[x], bot[x] + 1):
            k = (y - top[x]) / max(1, bot[x] - top[x])
            c = F.WATER[2] if k < .55 else F.WATER[3]
            if y - top[x] < 2:
                c = F.WATER[4]
            F.px(img, x, y, c)
        F.px(img, x, top[x] - 1, F.BANK)
        F.px(img, x, top[x] - 2, F.mix(F.BANK, F.GRASS[3], .5))
        F.px(img, x, bot[x] + 1, F.mix(F.WATER[1], F.GRASS[1], .5))


# ------------------------------------------------------------------ paths
MAIN = [(292, 1272), (296, 1200), (302, 1120), (296, 1040), (300, 950), C(104, 440), C(100, 380),
        C(92, 318), C(86, 270), C(90, 236)]
HIGH = [C(92, 202), C(86, 176), C(70, 140), C(58, 96), C(62, 60), (266, 430), (282, 370), (296, 300),
        (300, 230), (294, 160), (290, 96), (290, 40), (290, -8)]
WEST_LOW = [(281, 700), (240, 718), (190, 720), (150, 706), (120, 682), (106, 650)]
WEST_HIGH = [(104, 596), (102, 566), (110, 520), (122, 460), (132, 404), (148, 362), (186, 338),
             (236, 332), (290, 326)]
TO_HIVE = [(298, 244), (340, 250), (390, 252), (430, 250), (466, 262)]
TO_POND = [(292, 770), (340, 774), (388, 752), (430, 726), (470, 714), (505, 706)]
TO_WALL = [(300, 1070), (350, 1062), (398, 1046), (436, 1024)]
TO_FERNS = [(298, 1004), (250, 1010), (200, 1002), (150, 1006), (118, 1018)]
PATHS = [(MAIN, 16), (HIGH, 13), (WEST_LOW, 11), (WEST_HIGH, 11), (TO_HIVE, 9), (TO_POND, 9),
         (TO_WALL, 9), (TO_FERNS, 9)]

# ------------------------------------------------------------------ the old clearing (middle screen)
LOG_AT = C(130, 150)
BRAMBLE_AT = C(10, 256)
STRIPPED = [C(130, 262), C(158, 276)]
BERRY_AT = C(16, 300)
PRINTS = [C(*p) for p in [(150, 296), (140, 286), (133, 276), (124, 266), (118, 254), (110, 244),
                          (106, 198), (113, 190), (118, 182), (124, 176), (128, 170)]]
BITTEN = [C(*p) for p in [(136, 284), (150, 290), (171, 296)]]

# ------------------------------------------------------------------ landmarks
OAK = (66, 270)                   # trunk centre, base
RING = (70, 336, 19, 8)           # the fairy ring: centre and radii
HIVE = (468, 252)                 # stump-and-skep: centre x, base
SIGN_N = (316, 132)               # centre x, base
TRAIL = (278, 302)                # the North Trail's columns, through the far forest
NORTH_BRAMBLES = [(262, 64), (290, 66)]                # across the trail till Bram cuts it back, top left
GLADE = (61, 77)                  # a deer path through the far forest above the Old Oak, to the Moonlit Glade
MOONSTONES = [(50, 84), (88, 84)]  # the star stones either side of it: base centre
SIGN_S = (328, 1214)
GATE = (299, 1150)               # the arch over the path: centre x, base
DOCK = (498, 511, 668, 703)       # x0, x1, y0, y1
STUMP = (92, 1010)
WALLS = [(3, 58, 428, 990), (9, 34, 504, 1062), (12, 40, 440, 1090)]   # seed, width, left x, base
PICK = [(54, 690), (126, 752), (26, 770)]             # berry bushes to pick, top left
BRAMBLES = [(16, 508), (138, 536), (150, 800)]
LILIES = [(462, 626, False), (512, 632, True), (532, 664, False), (474, 666, False), (500, 690, False),
          (538, 618, False)]
FROG_PAD = (474, 666)
REEDS = [(426, 606), (440, 598), (456, 594), (544, 606), (558, 628), (560, 662), (548, 690), (436, 688), (476, 700)]

# storybook touches: (centre x, base, width, colour, has a door)
TOADSTOOLS = [(130, 1134, 21, "red", True), (156, 1142, 11, "blue", False), (114, 350, 13, "pink", False),
              (522, 318, 13, "red", False), (418, 652, 11, "blue", False), (206, 792, 15, "pink", False)]
LANTERNS = [(313, 1196), (274, 1188), (314, 1046), (281, 972), (315, 900), (330, 812)]   # post foot x, y
FAIRY = (STUMP[0] + 1, STUMP[1])  # a tiny door in the mossy stump

# (seed, trunk x, base, ramp): the trees inside the wood
LIGHT = [(170, 214, 112), (124, 180, 92), (90, 146, 80), (62, 112, 70)]
TEAL = [(110, 184, 128), (72, 144, 106), (52, 112, 88), (38, 84, 70)]
BOULDERS = [(1, 120, 1100), (2, 34, 990), (4, 150, 420), (5, 404, 200), (6, 548, 1010), (7, 516, 1112)]
BLOOMS = [(452, 1006), (216, 600), (548, 330), (24, 1210), (376, 690)]   # flowering bushes, top left
PATCHES = [(150, 260), (370, 200), (90, 760), (250, 1060), (420, 1210), (560, 880), (40, 1060), (330, 580)]
TREES = [
    # Old Oak
    (301, 160, 150, F.LEAF), (302, 176, 236, TEAL), (303, 112, 118, F.LEAF), (304, 26, 410, TEAL),
    # North Trail
    (311, 232, 160, F.LEAF), (312, 352, 150, TEAL), (313, 216, 272, F.LILAC), (314, 374, 330, F.LEAF),
    (315, 230, 408, F.LEAF),
    # Bee Meadow
    (321, 432, 132, F.PINK), (322, 542, 402, LIGHT), (323, 410, 380, F.LEAF), (324, 530, 150, F.LILAC),
    # Bramble Bend
    (331, 40, 470, F.LEAF), (332, 168, 486, TEAL), (333, 64, 566, F.LEAF), (334, 168, 846, F.PINK),
    (335, 80, 838, TEAL),
    # The Clearing (37 is the tree she walks behind in the first video)
    (37, *C(32, 126), F.LEAF), (341, 380, 548, F.PINK), (342, 384, 470, TEAL), (343, 398, 810, F.LEAF),
    # Lily Pond
    (351, 438, 540, TEAL), (352, 560, 520, F.PINK), (353, 556, 790, F.LILAC), (354, 470, 806, F.LEAF),
    # Fern Hollow
    (361, 40, 912, TEAL), (362, 162, 892, F.LILAC), (363, 60, 1150, F.LEAF), (364, 170, 1180, TEAL),
    (365, 140, 1080, F.LEAF),
    # Forest Gate
    (371, 230, 924, F.LEAF), (372, 366, 934, TEAL), (373, 222, 1100, F.PINK), (374, 382, 1124, F.LILAC),
    # Old Wall
    (381, 520, 902, F.LILAC), (382, 560, 1130, F.LEAF), (383, 452, 1176, TEAL), (384, 420, 880, F.LEAF),
    # groves to close up the open stretches
    (391, 352, 1010, F.LEAF), (392, 372, 1186, TEAL), (394, 548, 982, F.LEAF),
    (395, 420, 792, TEAL), (396, 540, 560, F.PINK), (397, 360, 236, LIGHT), (398, 250, 1170, TEAL),
    (399, 218, 1010, F.LEAF), (390, 410, 1240, F.LEAF), (389, 130, 1236, TEAL), (388, 30, 1050, F.LEAF),
]


def back_forest(img):
    """Darker trees behind the edge, painted into the ground: the wood goes on."""
    for y in range(H):
        for x in list(range(0, 8)) + list(range(W - 8, W)):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for y in range(H - 12, H):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(60, H + 30, 30)):
        for k, x in enumerate((-16, W + 16)):
            t = F.tree(600 + i * 2 + k, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x - t.width // 2, y - t.height))
    for i, x in enumerate(range(-10, W + 20, 28)):
        t = F.tree(700 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 14 - t.height + (i % 2) * 4))


def border_trees():
    """The wood's edge: trees down both sides and along the bottom."""
    out = []
    for i, y in enumerate(range(112, H + 10, 44)):
        out.append((400 + i, -2 if i % 2 else 10, y, TEAL if i % 3 == 0 else F.LEAF))
        out.append((440 + i, W + 2 if i % 2 == 0 else W - 10, y + 18, F.LEAF if i % 3 else TEAL))
    for i, x in enumerate(range(20, W, 36)):
        if 262 < x < 334:
            continue
        out.append((480 + i, x, H - 2 + (i % 2) * 10, TEAL if i % 2 else F.LEAF))
    return out


def forest_top(img):
    """The far forest along the top of the map: a dark mass with rows of
    trees, opening where the North Trail goes on."""
    for y in range(0, 52):
        for x in range(W):
            mid = (TRAIL[0] + TRAIL[1]) / 2
            hw = 8 + (y * 7 + 3) % 5 // 2 + (y > 40) * (y - 40) // 3
            if abs(x + .5 - mid) <= hw and y >= 6:           # the North Trail goes on, into the shade
                r, g, b, _ = img.getpixel((x, y))
                if (r, g, b) in [tuple(c) for c in F.DIRT] or r > g:
                    k = .6 + .4 * y / 52
                    img.putpixel((x, y), (int(r * k * .92), int(g * k * .96), int(b * k), 255))
                else:
                    img.putpixel((x, y), rgba(F.DEEP[1] if y > 30 else F.DEEP[2]))
                continue
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 34 else F.DEEP[2]))
    deer_path(img)
    for i, x in enumerate(range(-24, W + 20, 30)):
        if GLADE[0] - 8 < x < GLADE[1] + 8:
            continue
        t = F.tree(100 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -30 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 38)):
        if 262 < x < 322 or GLADE[0] - 8 < x < GLADE[1] + 8:
            continue
        t = F.tree(150 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -12 + (i % 3) * 4))


def deer_path(img):
    """The deer path to the Moonlit Glade: a mossy way between the far trees,
    cool and dim, going on into the dark. A silver mist hangs in it (stag.js)."""
    mid = (GLADE[0] + GLADE[1]) / 2
    moss = [(126, 174, 136), (104, 152, 124), (84, 128, 112)]
    for y in range(8, 74):
        hw = 5 + (y * 5 + 1) % 3 // 2 + (y > 44) * (y - 44) // 5
        for x in range(int(mid - hw - 1), int(mid + hw + 2)):
            d = abs(x + .5 - mid) / hw
            if d > 1.1 or (d > 1 and (x + y) % 2):
                continue
            c = moss[0] if d < .4 and (x * 3 + y) % 5 else moss[1] if d < .8 else moss[2]
            k = min(1, max(0, (y - 8) / 50))
            img.putpixel((x, y), rgba(mix(F.DEEP[3], c, .25 + .75 * k * k)))


TINTS = [  # (cx, cy, rx, ry, multiply): a little shade in the hollow, sun on the meadow
    (96, 1060, 190, 240, (.86, .92, .95)),
    (70, 250, 150, 190, (.94, .97, .98)),
    (490, 270, 170, 200, (1.06, 1.04, .94)),
]


def region_tint(img, cx, cy, rx, ry, mul):
    p = img.load()
    for y in range(max(0, cy - ry), min(img.height, cy + ry)):
        for x in range(max(0, cx - rx), min(img.width, cx + rx)):
            d = math.hypot((x - cx) / rx, (y - cy) / ry)
            if d >= 1:
                continue
            k = 1 - d
            k = k * k * (3 - 2 * k)
            r, g, b, a = p[x, y]
            p[x, y] = (min(255, round(r * (1 + (mul[0] - 1) * k))), min(255, round(g * (1 + (mul[1] - 1) * k))),
                       min(255, round(b * (1 + (mul[2] - 1) * k))), a)


# ------------------------------------------------------------------ small things, scattered
def is_grass(img, x, y):
    if not (0 <= x < img.width and 0 <= y < img.height):
        return False
    return img.getpixel((x, y))[:3] in [tuple(c) for c in F.GRASS]


def scatter(ground, rnd, n, box, size, taken, gap=10):
    """n spots in box whose footprint (size) sits on plain grass, apart from
    what's already taken."""
    out = []
    x0, y0, x1, y1 = box
    w, h = size
    for _ in range(n * 30):
        if len(out) >= n:
            break
        x, y = rnd.randrange(x0, x1), rnd.randrange(y0, y1)
        if not all(is_grass(ground, x + dx, y + h + dy) for dx in (0, w // 2, w - 1) for dy in (-2, 1)):
            continue
        if any(abs(x - a) < gap + w // 2 and abs(y + h - b) < gap // 2 + 3 for a, b in taken):
            continue
        out.append((x, y))
        taken.append((x, y + h))
    return out


# ------------------------------------------------------------------ build
def build():
    rnd = random.Random(11)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    for c in range(3):
        for r in range(3):
            x0, y0 = c * SW, r * SH
            F.flowers(ground, rnd, (x0 + 4, y0 + 60, x0 + SW - 4, y0 + SH - 10), 40)
    F.flowers(ground, rnd, (396, 160, 576, 410), 150)                 # the meadow
    for x, y in PATCHES:                                               # little flower patches
        F.flowers(ground, rnd, (x - 14, y - 6, x + 14, y + 6), 22)
    for pts, wd in PATHS:
        F.path(ground, rnd, pts, wd, box=F.path_box(pts, wd))
    top, bot = banks()
    paint_stream(ground, top, bot)
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in STONES:
        shade(ground, (x - 1, y + 3, x + 9, y + 7), (.8, .85, .9))
        ground.alpha_composite(stone, (x, y))
    by0 = min(top[BRIDGE[0]:BRIDGE[1] + 1]) - 4
    by1 = max(bot[BRIDGE[0]:BRIDGE[1] + 1]) + 3
    F.bridge(ground, BRIDGE[0], BRIDGE[1], by0, by1)
    pond = F.pond(ground, *POND)
    F.bridge(ground, DOCK[0], DOCK[1], DOCK[2], DOCK[3])
    for x, y, fl in LILIES:
        ground.alpha_composite(F.lily_pad(fl, flip=(x // 7) % 2 == 1), (x, y))
    back_forest(ground)
    forest_top(ground)
    for x, y in PRINTS:
        F.paw(ground, x, y, (92, 74, 58))
    for x, y in BITTEN:
        F.px(ground, x, y, F.LEAF[1]); F.px(ground, x + 1, y, F.LEAF[2])

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        """wind: (rows from the top that bend, how far the top moves in art
        pixels, seconds per sway). The game bends them smoothly."""
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = [wind[0], wind[1], wind[2]]
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    taken = []                                     # feet spots of everything placed

    def tree_at(seed, x, base, ramp, size=None):
        name = f"tree{seed}"
        size = size or random.Random(seed * 7).choice((.86, .92, 1.0, 1.0, 1.08, 1.16))
        if ramp in (F.PINK, F.LILAC):
            t = F.blossom_tree(seed, ramp, F.PINK_OUT if ramp is F.PINK else F.LILAC_OUT, size)
            prnd = random.Random(seed)
            for _ in range(26):                    # petals fallen round its foot
                a, d = prnd.uniform(0, math.tau), prnd.uniform(8, 26)
                px_, py_ = round(x + math.cos(a) * d), round(base + 2 + math.sin(a) * d * .45)
                if is_grass(ground, px_, py_):
                    F.px(ground, px_, py_, prnd.choice((ramp[0], ramp[1], (255, 250, 252))))
        else:
            t = F.tree(seed, size=size, ramp=ramp, trunk_h=round(16 * max(1, size)))
        shade(ground, (x - 15, base - 4, x + 15, base + 3))
        p = prop(name, t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .9, 3.6), fade=True)
        if ramp in (F.PINK, F.LILAC):
            p["petals"] = ["#%02x%02x%02x" % c for c in (ramp[0], ramp[1], (255, 250, 252))]
        blockers.append(("ellipse", x, base - 1, 9, 3))
        taken.append((x, base))

    for seed, x, base, ramp in TREES:
        tree_at(seed, x, base, ramp)
    for seed, x, base, ramp in border_trees():
        tree_at(seed, x, base, ramp, 1.0)
    # the old oak
    oak = F.old_oak()
    ox, ob = OAK
    shade(ground, (ox - 30, ob - 6, ox + 30, ob + 4))
    prop("oak", oak, ox - oak.width // 2, ob - oak.height + 1, ob, wind=(oak.height - 18, .7, 4.6), fade=True)
    blockers.append(("ellipse", ox, ob - 2, 15, 4))
    taken.append((ox, ob))
    # the fairy ring
    mush = render(F.MUSHROOM, F.MUSH_PAL)
    cx, cy, rx, ry = RING
    for k in range(11):
        a = k / 11 * math.tau
        x, y = round(cx + rx * math.cos(a)) - 3, round(cy + ry * math.sin(a)) - 4
        prop("mushroom", mush, x, y)
    taken.append((cx, cy))
    # the hive on its stump
    hv = F.hive_stand()
    hx, hb = HIVE
    shade(ground, (hx - 12, hb - 3, hx + 12, hb + 2))
    prop("hive", hv, hx - hv.width // 2, hb - hv.height + 1, hb)
    blockers.append(("ellipse", hx, hb - 2, 9, 3))
    taken.append((hx, hb))
    # signs
    for name, (sx, sb), arrow in (("sign_n", SIGN_N, "up"), ("sign_s", SIGN_S, "down")):
        s = F.sign(arrow)
        prop(name, s, sx - s.width // 2, sb - s.height + 1, sb)
        blockers.append(("ellipse", sx, sb - 1, 3, 2))
        taken.append((sx, sb))
    # the gate arch over the path
    ga = F.gate_arch()
    gx, gb = GATE
    x0 = gx - ga.width // 2
    for px_ in (x0 + 10, x0 + ga.width - 11):
        shade(ground, (px_ - 6, gb - 2, px_ + 6, gb + 2))
        blockers.append(("rect", px_ - 3, gb - 3, px_ + 3, gb))
    prop("gate", ga, x0, gb - ga.height + 1, gb)
    # boulders
    for seed, bx_, bb in BOULDERS:
        bo = F.boulder(seed, *( (22, 15) if seed % 2 else (18, 13) ))
        shade(ground, (bx_ - 2, bb - 3, bx_ + bo.width + 2, bb + 2))
        prop(f"boulder{seed}", bo, bx_, bb - bo.height + 1, bb)
        blockers.append(("ellipse", bx_ + bo.width // 2, bb - 3, bo.width // 2, 3))
        taken.append((bx_ + bo.width // 2, bb))
    # the mossy stump in Fern Hollow
    st = F.stump(2, w=24)
    F.fairy_door(st, st.width // 2 - 1, st.height - 9)
    sx, sb = STUMP
    shade(ground, (sx - 14, sb - 3, sx + 14, sb + 2))
    prop("stump", st, sx - st.width // 2, sb - st.height + 1, sb)
    blockers.append(("ellipse", sx, sb - 3, 11, 3))
    taken.append((sx, sb))
    # the old walls
    for seed, ww, wx, wb in WALLS:
        wl = F.ruin_wall(seed, ww)
        shade(ground, (wx - 2, wb - 3, wx + ww + 2, wb + 3))
        prop(f"wall{seed}", wl, wx, wb - wl.height + 1, wb)
        blockers.append(("rect", wx, wb - 5, wx + ww - 1, wb))
        taken.append((wx + ww // 2, wb))
    # toadstools, one with a door; lantern posts along the main path
    for i, (tx, tb, tw, kind, door) in enumerate(TOADSTOOLS):
        cap, out = {"red": (F.TOAD_RED, F.TOAD_OUT), "pink": (F.TOAD_PINK, F.TOAD_PINK_OUT),
                    "blue": (F.TOAD_BLUE, F.TOAD_BLUE_OUT)}[kind]
        ts = F.toadstool(40 + i, tw, cap, out, door=door)
        shade(ground, (tx - tw // 2 - 1, tb - 2, tx + tw // 2 + 1, tb + 2))
        prop(f"toadstool{i}", ts, tx - ts.width // 2, tb - ts.height + 1, tb)
        blockers.append(("ellipse", tx, tb - 1, max(3, tw // 4), 2))
        taken.append((tx, tb))
    lp = F.lantern_post(1)
    for lx_, lb in LANTERNS:
        shade(ground, (lx_ - 3, lb - 1, lx_ + 4, lb + 2))
        prop("lantern", lp, lx_ - 3, lb - lp.height + 1, lb)
        blockers.append(("ellipse", lx_, lb - 1, 2, 1))
        taken.append((lx_, lb))
    # the hollow log, and the clearing's clue props
    lx, ly = LOG_AT
    shade(ground, (lx + 2, ly + 14, lx + 42, ly + 22))
    prop("log", F.log(), lx, ly)
    blockers.append(("rect", lx + 1, ly + 7, lx + 40, ly + 18))
    taken.append((lx + 20, ly + 18))
    bx, by = BRAMBLE_AT
    shade(ground, (bx, by + 16, bx + 36, by + 23))
    prop("bramble_fur", F.bramble(5, fur=True), bx, by)
    sprites["bramble"] = F.bramble(5, fur=False)
    blockers.append(("ellipse", bx + 18, by + 17, 17, 4))
    taken.append((bx + 18, by + 20))
    for i, (x, y) in enumerate(BRAMBLES):
        b = F.bramble(20 + i)
        shade(ground, (x, y + 16, x + 36, y + 23))
        prop(f"bramble{i}", b, x, y)
        blockers.append(("ellipse", x + 18, y + 17, 17, 4))
        taken.append((x + 18, y + 20))
    gate = []
    for i, (x, y) in enumerate(NORTH_BRAMBLES):
        prop(f"bramble_n{i}", F.bramble(70 + i), x, y)
        gate.append(("ellipse", x + 18, y + 17, 17, 4))
    blockers += gate
    bush_full = F.bush(7, berries=6)
    shade(ground, (BERRY_AT[0], BERRY_AT[1] + 16, BERRY_AT[0] + 34, BERRY_AT[1] + 23))
    prop("berry_bush", bush_full, *BERRY_AT)
    blockers.append(("ellipse", BERRY_AT[0] + bush_full.width // 2, BERRY_AT[1] + bush_full.height - 5, bush_full.width // 2, 4))
    taken.append((BERRY_AT[0] + 17, BERRY_AT[1] + 20))
    for i, (x, y) in enumerate(PICK):
        b = F.bush(60 + i, berries=7)
        shade(ground, (x, y + b.height - 5, x + b.width, y + b.height + 2))
        prop(f"pick{i}", b, x, y)
        sprites[f"pick{i}_bare"] = F.bush(60 + i, berries=0)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 5, b.width // 2, 4))
        taken.append((x + b.width // 2, y + b.height))
    for i, (x, y) in enumerate(STRIPPED):
        s = F.stripped_bush(8 + i)
        shade(ground, (x, y + s.height - 5, x + s.width, y + s.height + 2))
        prop(f"stripped{i}", s, x, y)
        blockers.append(("ellipse", x + s.width // 2, y + s.height - 5, s.width // 2, 4))
        taken.append((x + s.width // 2, y + s.height))
    # reeds at the pond's edge, and the frog
    for i, (x, y) in enumerate(REEDS):
        r = F.reeds(70 + i, 13, 20)
        prop(f"reeds{i}", r, x, y - r.height + 1, y, wind=(r.height - 3, 1.3, 2.7))
    sprites["frog"] = render(F.FROG, F.FROG_PAL)
    # rocks, the clearing's mushrooms and ferns where they were
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in [(LOG_AT[0] + 40, LOG_AT[1] + 12), (LOG_AT[0] + 45, LOG_AT[1] + 15), (LOG_AT[0] - 4, LOG_AT[1] + 16),
                 C(30, 182), C(178, 196)]:
        prop("mushroom", mush, x, y)
    for x, y in [(LOG_AT[0] + 26, LOG_AT[1] + 16), C(30, 112), C(150, 100), C(46, 190), C(150, 196), C(172, 318)]:
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))
        taken.append((x + 4, y + 6))
    for x, y in [C(112, 128), C(176, 236), C(54, 310), C(186, 162)]:
        prop("rock", stone, x, y)
        blockers.append(("ellipse", x + 4, y + 4, 5, 2))
        taken.append((x + 4, y + 6))

    for i, (x, y) in enumerate(BLOOMS):
        b = F.bush(120 + i, berries=7, bloom=((255, 236, 244), (240, 170, 200), (255, 255, 255)) if i % 2 == 0
                   else ((255, 226, 140), (236, 176, 70), (255, 250, 220)))
        shade(ground, (x, y + b.height - 5, x + b.width, y + b.height + 2))
        prop(f"bloom{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 5, b.width // 2, 4))
        taken.append((x + b.width // 2, y + b.height))
    # scattered: ferns thick in Fern Hollow, flowers thick in the meadow
    srnd = random.Random(23)
    for i, (x, y) in enumerate(scatter(ground, srnd, 22, (8, 870, 196, 1220), (21, 11), taken, gap=4)):
        f = F.big_fern(30 + i % 6)
        prop(f"bigfern{i % 6}", f, x, y, wind=(f.height - 2, .9, 2.5))
    for i, (x, y) in enumerate(scatter(ground, srnd, 10, (8, 90, W - 8, H - 70), (21, 11), taken, gap=14)):
        f = F.big_fern(30 + i % 6)
        prop(f"bigfern{i % 6}", f, x, y, wind=(f.height - 2, .9, 2.5))
    for x, y in scatter(ground, srnd, 18, (8, 880, 190, 1200), (9, 6), taken, gap=8):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))
    for x, y in scatter(ground, srnd, 26, (8, 80, W - 8, H - 60), (9, 6), taken, gap=12):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))
    for i, (x, y) in enumerate(scatter(ground, srnd, 26, (396, 150, 576, 412), (9, 11), taken, gap=6)):
        f = F.tall_flowers(200 + i % 9)
        prop(f"flowers{i % 9}", f, x, y, wind=(f.height - 1, 1.1, 2.1))
    for i, (x, y) in enumerate(scatter(ground, srnd, 14, (8, 80, W - 8, H - 60), (9, 11), taken, gap=10)):
        f = F.tall_flowers(220 + i % 5)
        prop(f"flowers_b{i % 5}", f, x, y, wind=(f.height - 1, 1.1, 2.1))
    for i, (x, y) in enumerate(scatter(ground, srnd, 70, (8, 80, W - 8, H - 60), (11, 8), taken, gap=10)):
        g = F.tall_grass(i % 14)
        prop(f"grass{i % 14}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    for x, y in scatter(ground, srnd, 16, (8, 80, W - 8, H - 60), (8, 6), taken, gap=14):
        prop("rock", stone, x, y)
        blockers.append(("ellipse", x + 4, y + 4, 5, 2))
    for x, y in scatter(ground, srnd, 8, (8, 880, 190, 1200), (6, 5), taken, gap=6) + \
            scatter(ground, srnd, 8, (8, 120, 190, 420), (6, 5), taken, gap=6):
        prop("mushroom", mush, x, y)
    for i, (x, y) in enumerate(scatter(ground, srnd, 9, (8, 880, 190, 1210), (16, 11), taken, gap=8)):
        prop(f"shrooms_blue{i % 2}", F.mushroom_cluster(i % 2, "blue"), x, y)
    for i, (x, y) in enumerate(scatter(ground, srnd, 10, (8, 90, W - 8, H - 70), (16, 11), taken, gap=16)):
        kind = ("pink", "red")[i % 2]
        prop(f"shrooms_{kind}{i % 4 // 2}", F.mushroom_cluster(i % 4 // 2 + 3, kind), x, y)
    for i, (x, y) in enumerate(scatter(ground, srnd, 40, (8, 80, W - 8, H - 60), (15, 9), taken, gap=10)):
        f = F.flower_patch(300 + i % 10, w=15, n=6)
        prop(f"patch{i % 10}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(scatter(ground, srnd, 16, (396, 150, 576, 412), (15, 9), taken, gap=6) +
                               scatter(ground, srnd, 12, (200, 1060, 400, 1230), (15, 9), taken, gap=8)):
        f = F.flower_patch(300 + i % 10, w=15, n=7)
        prop(f"patch{i % 10}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(scatter(ground, srnd, 16, (20, 90, W - 20, H - 70), (34, 18), taken, gap=20)):
        b = F.bush(90 + i, berries=0)
        shade(ground, (x, y + b.height - 5, x + b.width, y + b.height + 2))
        prop(f"bush{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 5, b.width // 2, 4))

    # the two star stones either side of the deer path (the same stones as the Moonlit Glade's)
    from world import glade as GL
    gx0, gx1 = GLADE[0] - 6, GLADE[1] + 6
    props[:] = [p for p in props if not (p["x"] + sprites[p["sprite"]].width > gx0 - 12 and p["x"] < gx1 + 12 and p["base"] < 104
                                         and not p.get("fade"))]
    ms = render(GL.STONE_ROWS, GL.STONE_PAL)
    sprites["moonstone_lit"] = render(GL.STONE_ROWS, GL.LIT_PAL)
    for i, (x, b) in enumerate(MOONSTONES):
        shade(ground, (x - 7, b - 2, x + 7, b + 2), (.76, .8, .86))
        prop(f"moonstone{i}", ms, x - ms.width // 2, b - ms.height + 1, b)
        blockers.append(("ellipse", x, b - 1, 5, 2))

    # characters and items
    from world import fox, items
    for mood in ("open", "teary", "joy", "closed"):
        sprites[f"fox_{mood}"] = render(fox.sit(mood), fox.PALETTE)
    sprites["fox_tail"] = render(fox.TAIL, fox.PALETTE)
    sprites["fox_curl"] = render(fox.CURL, fox.PALETTE)
    sprites["tart"] = items.tart()
    sprites["blanket"] = items.blanket()

    for t in TINTS:
        region_tint(ground, *t)
    extra = {"top": top, "bot": bot, "pond": pond, "gate": gate}
    return ground, sprites, props, blockers, extra


def compose(ground, sprites, props, actors=()):
    """Everything drawn in sort order onto a copy of the ground: for previews."""
    img = ground.copy()
    items = [(p["base"], "p", p) for p in props] + [(a[0], "a", a) for a in actors]
    for base, kind, p in sorted(items, key=lambda i: i[0]):
        if kind == "p":
            img.alpha_composite(sprites[p["sprite"]], (p["x"], p["y"]))
        else:
            p[1](img)
    return img
