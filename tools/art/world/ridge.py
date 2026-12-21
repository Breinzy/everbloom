"""Mistpine Ridge: east of Lakeside, up into the hills. Grey granite cliffs
along the top with a waterfall spilling into a cold plunge pool, tall blue
pines in the mist, a snowy tarn up in the north-east with a snowman by it,
a lookout over the misty valley with a telescope, a ranger's hut by a
steaming hot spring, a mossy hollow with a little cave and dewberries, and
two friends in trouble: Mari's goat kid, stuck up on a heap of rocks it
hopped up and daren't hop down, and a red panda clinging to a branch of the
giant old pine. Three screens wide and three tall (585 x 800).

    build() -> ground, sprites, props, blockers, extra    (like lakeside)
    goat_rocks() old_pine() cairn() ranger_hut() telescope() snowman() cave()
    -> sprites for checking at zoom
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, shore as SH, ranch as R
from world import town as T
from world import townprops as TP
from world.paint import rgba, mix, shade, puffs
from world.town import Sprite, PLANK, PLANK_OUT

W, H = 585, 800
SW, SH_ = 195, 267
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 100, H - 24, 12
AREAS = [["The Falls", "High Pines", "Snowcap Tarn"],
         ["Trailhead", "Old Pine", "Lookout Point"],
         ["Mossy Hollow", "Ranger's Hut", "Goat Rocks"]]

ENTRY_Y = 420                               # the trail in from Lakeside, on the west edge
FALLS = (78, 100, 26, 132)                  # the waterfall: x0, x1, top, foot
POOL = (90, 162, 46, 24)                    # the plunge pool: centre, radii
STREAM = [(64, 176), (48, 200), (36, 226), (22, 250), (6, 268), (-8, 280)]
BENCH = (150, 214)                          # a bench facing the falls
SIGN_W = (40, 396)
TRAILMAP = (84, 352)                        # the trail map board, top left
CAIRN = (300, 178)
TARN = (484, 186, 60, 27)                   # the snowy tarn: centre, radii
SNOWMAN = (412, 252)                        # its foot
PINE = (330, 352)                           # the giant old pine's foot
DROP = (300, 500, 526)                      # the lookout's drop: y0, y1, and how far east the land reaches
TELESCOPE = (506, 398)                      # its foot
PLATFORM = (486, 372, 522, 428)             # planks at the lookout
HUT = (176, 466)                            # the ranger's hut, top left
SPRING = (352, 694, 30, 15)                 # the hot spring: centre, radii
ROCKS = (456, 578)                          # the goat rocks sprite's top left
CAVE = (22, 604)                            # the cave outcrop, top left
DEWBERRY = (112, 650)                       # the dewberry bush, top left
PATH = [(-8, 420), (30, 418), (70, 414), (110, 408), (150, 400), (190, 394), (230, 396), (270, 400), (310, 404),
        (350, 406), (390, 404), (430, 400), (470, 400), (500, 402)]
PATHS = [
    [(150, 400), (156, 360), (152, 320), (146, 280), (140, 248), (136, 224), (134, 204)],      # up to the falls
    [(230, 396), (238, 350), (250, 300), (266, 252), (282, 214), (296, 192)],                  # the cairn
    [(266, 252), (310, 250), (350, 252), (390, 256), (418, 246), (432, 228)],                  # the tarn
    [(270, 400), (274, 440), (270, 480), (264, 516), (252, 544), (232, 552), (218, 548)],      # the hut
    [(232, 552), (196, 566), (160, 588), (128, 614), (106, 640), (90, 664)],                   # the hollow
    [(264, 516), (300, 548), (328, 580), (344, 618), (350, 664)],                              # the spring
    [(328, 580), (370, 594), (410, 610), (446, 632), (474, 662)],                              # the goat rocks
]

GRANITE = [(222, 222, 228), (190, 192, 202), (158, 160, 176), (126, 128, 148), (96, 98, 120)]
GRANITE_OUT = (66, 66, 88)
MOSS = F.MOSS
PINE_BLUE = [(132, 186, 164), (88, 150, 138), (60, 116, 112), (42, 86, 88)]
PINE_BLUE_OUT = (24, 54, 60)
HOT = [(240, 252, 250), (186, 236, 230), (138, 214, 214), (104, 190, 200), (82, 164, 186), (66, 140, 170)]
FALL = [(255, 255, 255), (222, 242, 250), (176, 220, 238), (130, 190, 222)]
SNOW = [(250, 252, 255), (226, 234, 246), (196, 208, 228)]


# ------------------------------------------------------------------ the cliffs and the falls
def cliff_foot(x):
    """Where the cliff meets the grass, x by x: a ragged line, lower round
    the falls."""
    return int(96 + 10 * math.sin(x * .031 + .6) + 5 * math.sin(x * .093 + 2) - (8 if 60 < x < 120 else 0))


def drop_edge(y):
    """How far east the land reaches at the lookout, row by row: past it, the
    ground falls away to the valley. Off the lookout, past the map."""
    y0, y1, x = DROP
    if not y0 < y < y1:
        return W + 20
    s = math.sin(math.pi * (y - y0) / (y1 - y0)) ** .6
    return int(W - (W - x) * s + 3 * math.sin(y * .21) + 2 * math.sin(y * .5))


def snowy(x, y):
    """The snowfield round the tarn, up in the north-east."""
    return x > 376 + 14 * math.sin(y * .045) + 5 * math.sin(y * .17) and y < 300 + 14 * math.sin(x * .045 + 1) + 4 * math.sin(x * .19)


def cliffs(img, rnd):
    """Granite: big irregular blocks (cells round scattered seeds, squashed
    tall), each lit on its top left and shaded bottom right, dark cracks
    between, moss on the ledges (snow up in the east), rubble at the foot,
    and pines along the top."""
    seeds = [(rnd.uniform(-10, W + 10), rnd.uniform(-10, 140), rnd.random()) for _ in range(int(150 * W / 390))]
    cell = {}
    for y in range(0, 132):
        for x in range(W):
            if y > cliff_foot(x):
                continue
            near = [(i, s) for i, s in enumerate(seeds) if abs(s[0] - x) < 60]
            best = sorted(((x - sx) ** 2 + ((y - sy) * 1.15) ** 2, i) for i, (sx, sy, _) in near)[:2]
            cell[(x, y)] = (best[0][1], math.sqrt(best[1][0]) - math.sqrt(best[0][0]))
    for (x, y), (i, gap) in cell.items():
        sx, sy, tone = seeds[i]
        dx, dy = x - sx, (y - sy) * 1.15
        lit = dx + dy * .8
        k = 1 if lit < -6 else 2 if lit < 5 else 3
        if tone > .7:
            k = min(4, k + 1)
        c = GRANITE[k]
        east = x > 380 + 12 * math.sin(y * .1)
        if gap < 1.6:
            c = GRANITE_OUT
        elif gap < 3 and cell.get((x, y - 1), (i,))[0] != i and cell.get((x, y - 2), (i,))[0] != i:
            c = SNOW[0] if east or ((x * 7 + y) % 5 < 2 and y < 70) else MOSS[1]
        elif east and lit < -2 and (x + y) % 3:
            c = mix(c, SNOW[1], .55)
        if y < 18:
            c = mix(c, (214, 224, 238), .3)
        F.px(img, x, y, c)
    for x in range(W):                                  # a shadowed foot, then the grass
        foot = cliff_foot(x)
        F.px(img, x, foot, GRANITE_OUT)
        F.px(img, x, foot + 1, mix(GRANITE_OUT, F.GRASS[3], .4))
        F.px(img, x, foot + 2, mix(GRANITE_OUT, F.GRASS[3], .75))
    for _ in range(int(180 * W / 390)):                 # rubble at the foot
        x = rnd.randrange(W)
        y = cliff_foot(x) + rnd.randrange(2, 9)
        F.px(img, x, y, rnd.choice(GRANITE[1:4]))
        F.px(img, x + 1, y, GRANITE[3])
        F.px(img, x, y + 1, GRANITE_OUT)
    for i, x in enumerate(range(-8, W + 16, 15)):        # pines along the top of the cliff, snowy in the east
        t = SH.pine(3000 + i, 30 + (i * 7) % 12, ramp=PINE_BLUE, out=PINE_BLUE_OUT, snow=i % 3 == 0 or x > 370)
        img.alpha_composite(t, (x - t.width // 2, 4 - t.height + 16 + (i % 2) * 5))


def falls(img):
    """The waterfall: a curtain of water over the cliff, streaked, with spray
    at its foot. The game makes the streaks run."""
    x0, x1, top, foot = FALLS
    for y in range(top, foot + 1):
        for x in range(x0, x1 + 1):
            u = (x - x0) / (x1 - x0)
            edge = x in (x0, x1)
            c = FALL[3] if edge else FALL[1] if (x * 7 + y // 3) % 5 else FALL[0]
            if not edge and (x * 3) % 7 == 0:
                c = FALL[2]
            if u < .12 or u > .88:
                c = mix(c, FALL[3], .5)
            F.px(img, x, y, c)
        F.px(img, x0 - 1, y, GRANITE_OUT)
        F.px(img, x1 + 1, y, GRANITE_OUT)
    for x in range(x0 - 3, x1 + 4):                     # the lip at the top
        F.px(img, x, top - 1, FALL[2])
        F.px(img, x, top - 2, GRANITE_OUT)


def blob_path(pts, r):
    def inside(x, y):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            dx, dy = bx - ax, by - ay
            t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
            if (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r * r:
                return True
        return False
    return inside


# ------------------------------------------------------------------ sprites
ROCK = [(206, 208, 216), (170, 172, 186), (136, 138, 156), (104, 106, 128)]
ROCK_OUT = (62, 62, 84)


def rock(seed, w, h, moss=True, snow=False, plane=.38):
    """A chunky granite boulder: a flat lit top (where moss or snow sits, and
    where a goat could stand), a mid-grey left side, a shaded right side,
    a crisp edge between top and sides."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx, cy, rx, ry = (w - 1) / 2, (h - 1) / 2 + .5, w / 2 - .3, h / 2 - .2
    wob = [rnd.uniform(-.08, .08) for _ in range(8)]
    def inside(x, y):
        dx, dy = (x - cx) / rx, (y - cy) / ry
        a = math.atan2(dy, dx)
        r = 1 + wob[int((a + math.pi) / (2 * math.pi) * 8) % 8]
        return abs(dx) ** 2.6 + abs(dy) ** 2.6 <= r
    pix = {(x, y) for y in range(h) for x in range(w) if inside(x, y)}
    tops = {}
    for (x, y) in pix:
        tops[x] = min(tops.get(x, y), y)
    ph = max(2, int(h * plane))
    for (x, y) in pix:
        dx = (x - cx) / rx
        top = tops[x]
        if y < top + ph - abs(dx) * 2:
            c = ROCK[0] if dx < .3 else ROCK[1]
        elif y < top + ph - abs(dx) * 2 + 1:
            c = ROCK[2] if dx < .2 else ROCK[3]
        else:
            c = ROCK[1] if dx < -.25 else ROCK[2] if dx < .45 else ROCK[3]
            if (x * 3 + y * 5) % 17 == 0:
                c = ROCK[3]
        img.putpixel((x, y), rgba(c))
    for (x, y) in pix:
        if any((x + a, y + b) not in pix for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            img.putpixel((x, y), rgba(ROCK_OUT))
    if moss or snow:
        for x, y in tops.items():
            if abs(x - cx) < rx * .7 and rnd.random() < .8 and (x, y + 1) in pix:
                img.putpixel((x, y + 1), rgba(SNOW[0] if snow else MOSS[0]))
                if rnd.random() < .5 and (x, y + 2) in pix:
                    img.putpixel((x, y + 2), rgba(SNOW[1] if snow else MOSS[1]))
    return img


def goat_rocks():
    """A heap of boulders that steps up, right to left, to a flat ledge on
    top: where the goat kid stands, bleating. info: ledges, top to bottom,
    where the kid's feet go as it hops down."""
    w, h = 90, 70
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    parts = [(1, 44, 0, 38, 30, False), (2, 58, 26, 30, 28, True), (3, 24, 22, 34, 26, True), (4, 2, 42, 30, 22, True),
             (5, 34, 44, 36, 26, False), (6, 62, 46, 28, 24, True)]
    for seed, x, y, rw, rh, moss in parts:
        img.alpha_composite(rock(3100 + seed, rw, rh, moss=moss), (x, y))
    out = Sprite(w, h)
    out.img = img
    out.info = {"ledges": [(63, 8), (41, 29), (17, 49), (4, 74)]}
    return out


def big_pine(seed, h, ramp=PINE_BLUE, out=PINE_BLUE_OUT, tiers=6):
    """shore.pine, grown huge: more tiers, a thicker trunk, room to spare."""
    rnd = random.Random(seed)
    w = int(h * .56) | 1
    trunk, pad = 10, 4
    img = Image.new("RGBA", (w + 2 * pad, h + 2), (0, 0, 0, 0))
    inside = {}
    cx = w / 2 + pad
    for i in range(tiers):
        apex = 1 + i * (h - trunk - 8) / (tiers + .4)
        th = min((h - trunk) * (.26 + i * .03), h - trunk + 2 - apex)
        half = (w / 2 - 1) * (.34 + i * .66 / (tiers - 1))
        for y in range(int(apex), int(apex + th) + 1):
            k = (y - apex) / th
            hw = half * min(1, k * 1.05)
            hw += 1 if (y - int(apex)) % 3 == 0 and k > .6 else 0
            for x in range(int(cx - hw), int(cx + hw) + 1):
                dx = (x - cx) / max(1, half)
                c = 0 if dx < -.35 and k < .85 else 1 if dx < .2 else 2
                if k > .88:
                    c = 3 if dx > -.2 else 2
                inside[(x, y)] = ramp[c]
    tx = int(cx)
    for y in range(h - trunk, h + 1):
        for x in range(tx - 3, tx + 3):
            if (x, y) not in inside:
                inside[(x, y)] = F.BARK[1] if x < tx - 1 else F.BARK[2]
    for (x, y), c in inside.items():
        img.putpixel((x, y), rgba(c))
    for (x, y) in list(inside):
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p = (x + a, y + b)
            if p not in inside and 0 <= p[0] < img.width and 0 <= p[1] < img.height:
                img.putpixel(p, rgba(out if y < h - trunk or b == 1 else F.BARK_OUT))
    for _ in range(int(h * .8)):
        x, y = rnd.randrange(img.width), rnd.randrange(img.height)
        if inside.get((x, y)) == ramp[1] and inside.get((x + 1, y)) == ramp[1]:
            img.putpixel((x, y), rgba(ramp[0]))
    return img


def old_pine():
    """The giant old pine: twice as tall as the rest, a bare bough sticking
    out to the left where something small could get stuck. info: bough,
    the end of the bough where a red panda sits."""
    t = big_pine(3200, 140)
    w, h = t.width + 24, t.height
    s = Sprite(w, h)
    s.img.alpha_composite(t, (24, 0))
    tx = 24 + t.width // 2
    by = 82                                             # a bare bough, out to the left
    edge = next(x for x in range(w) if s.get(x, by)[3])
    for x in range(4, edge + 3):
        y = by - (edge + 3 - x) // 8
        thick = 3 if x > 16 else 2
        if s.get(x, y)[3] and x > edge:
            continue
        s.put(x, y - 1, F.BARK_OUT)
        s.put(x, y, F.BARK[0] if x % 5 else F.BARK[1])
        for k in range(1, thick):
            s.put(x, y + k, F.BARK[2])
        s.put(x, y + thick, F.BARK_OUT)
    s.put(3, by - (edge - 1) // 8, F.BARK_OUT)
    s.put(3, by - (edge - 1) // 8 + 1, F.BARK_OUT)
    rnd = random.Random(9)
    for x0 in (22, 30):                                 # tufts of needles along it
        for dx in range(-3, 4):
            for dy in range(0, 3 - abs(dx) // 2):
                y = by - (edge + 3 - x0 - dx) // 8 - 2 - dy
                s.put(x0 + dx, y, PINE_BLUE[0] if dy == 2 - abs(dx) // 2 else PINE_BLUE[1] if dx < 1 else PINE_BLUE[2])
        s.put(x0 - 4, by - (edge + 3 - x0) // 8 - 2, PINE_BLUE_OUT)
        s.put(x0 + 4, by - (edge + 3 - x0) // 8 - 2, PINE_BLUE_OUT)
    # two shorter bare boughs lower down, a staircase for a red panda to come
    # down by (rescues.js); info: boughs, where it sits on each
    steps = []
    for by2, reach in ((100, 13), (116, 10)):
        edge2 = next(x for x in range(w) if s.get(x, by2)[3])
        x0 = edge2 - reach
        for x in range(x0, edge2 + 3):
            y = by2 - (edge2 + 3 - x) // 8
            if s.get(x, y)[3] and x > edge2:
                continue
            s.put(x, y - 1, F.BARK_OUT)
            s.put(x, y, F.BARK[0] if x % 5 else F.BARK[1])
            s.put(x, y + 1, F.BARK[2])
            s.put(x, y + 2, F.BARK_OUT)
        ty = by2 - (edge2 + 3 - x0) // 8
        s.put(x0 - 1, ty, F.BARK_OUT)
        s.put(x0 - 1, ty + 1, F.BARK_OUT)
        x1 = x0 + reach // 2 + 2                          # a tuft of needles
        for dx in range(-2, 3):
            for dy in range(0, 2 - abs(dx) // 2):
                y = by2 - (edge2 + 3 - x1 - dx) // 8 - 2 - dy
                s.put(x1 + dx, y, PINE_BLUE[0] if dy == 1 - abs(dx) // 2 else PINE_BLUE[1] if dx < 1 else PINE_BLUE[2])
        steps.append((x0 + 2, ty - 1))
    s.info = {"bough": (14, by - 3), "trunk": tx, "boughs": steps}
    return s


def cairn():
    """Flat stones stacked up by walkers, smallest on top."""
    s = Sprite(16, 22)
    for i, (y, hw, hh) in enumerate(((17, 7, 3), (12, 6, 2.6), (8, 5, 2.2), (4, 3.4, 2))):
        cy = y
        s.part(lambda x, yy, cy=cy, hw=hw, hh=hh: ((x + .5 - 8) / hw) ** 2 + ((yy + .5 - cy) / hh) ** 2 <= 1,
               lambda x, yy, cy=cy, i=i: GRANITE[0 + i % 2] if yy < cy else GRANITE[2 + i % 2], GRANITE_OUT)
    return s


def steam_rocks(seed, n=7):
    return [rock(3300 + seed + i, 12 + i % 3 * 3, 9 + i % 2 * 2, moss=i % 2 == 0) for i in range(n)]


LOG = [(204, 158, 108), (172, 124, 84), (140, 96, 66), (104, 70, 54)]
LOG_OUT = (68, 44, 42)
BRASS = [(255, 234, 160), (232, 186, 96), (184, 134, 66)]
BRASS_OUT = (104, 70, 46)
COAL = (48, 46, 62)
SCARF = [(240, 96, 104), (196, 60, 80)]
DEW = ((96, 104, 214), (60, 62, 160), (190, 200, 255))            # dewberries: blue-violet, with a bloom


def ranger_hut():
    """The ranger's log cabin: round logs stacked with their ends sticking
    out at the corners, a mossy red roof, a stone chimney, a lamp-lit window
    and a green door. info: door, ground, chimney (the top, for smoke),
    glow."""
    rnd = random.Random(61)
    s = Sprite(78, 76)
    gy = 70
    x0, y0, x1, y1 = wl = (12, 40, 65, gy)
    T.chimney(s, 54, 6, 32)
    s.box(x0, y0, x1, y1, lambda x, y: LOG[0] if (y - y0) % 5 == 0 else LOG[1] if (y - y0) % 5 < 3 and x < x1 - 9
          else LOG[2] if (y - y0) % 5 < 4 else mix(LOG[3], LOG_OUT, .4), LOG_OUT)
    for y in range(y0 + 2, y1 - 1, 5):                   # the log ends at the corners
        for cx in (x0 - 1, x1 + 1):
            for dx in range(-2, 3):
                for dy in range(-2, 3):
                    d = dx * dx + dy * dy
                    if d <= 5:
                        s.put(cx + dx, y + dy, LOG_OUT if d > 2 else F.WOOD[0] if d == 0 else F.WOOD[1])
    roof = T.Roof(39, 6, 44, 8, 37, power=1.5, curl=4)
    roof.paint(s, T.BERRY, T.BERRY_OUT, T.scales, seed=4, wall=wl)
    T.window(s, 18, 50, 12, 12, False, rnd, shutter=(T.BLUE, T.BLUE_OUT))
    green = [(150, 196, 140), (112, 162, 112), (84, 128, 92), (60, 96, 72)]
    T.door(s, 42, 46, 14, gy, green, (40, 70, 52))
    T.steps(s, 42, 14, gy)
    s.box(8, gy, 69, gy + 2, lambda x, y: PLANK[1] if y == gy else PLANK[2], PLANK_OUT)       # a little porch
    # the honey jar on the step, for walkers
    s.box(33, gy - 7, 38, gy - 1, lambda x, y: (255, 196, 80) if x < 36 else (228, 156, 52), (140, 86, 40))
    s.box(33, gy - 9, 38, gy - 8, lambda x, y: (236, 232, 226), (150, 140, 140))
    s.info = {"door": (49, gy + 4), "ground": gy + 2, "chimney": (59, 4), "glow": [(24, 56, 14), (49, 58, 10)]}
    return s


def telescope():
    """A brass telescope on a wooden tripod, pointed out over the valley."""
    s = Sprite(22, 26)
    for (ax, ay), (bx, by) in (((11, 12), (4, 25)), ((11, 12), (18, 25)), ((11, 12), (11, 25))):
        n = max(abs(bx - ax), abs(by - ay))
        for i in range(n + 1):
            x, y = round(ax + (bx - ax) * i / n), round(ay + (by - ay) * i / n)
            s.put(x, y, F.BARK[1] if bx <= ax else F.BARK[2])
            s.put(x + 1, y, F.BARK_OUT)
    for i in range(16):                                  # the tube, angled up to the east
        x, y = 3 + i, 12 - i * 6 // 15
        r = 2 if i < 11 else 3
        for k in range(-r, r + 1):
            c = BRASS[0] if k < 0 else BRASS[1] if k < r - 1 else BRASS[2]
            if i in (5, 11):
                c = BRASS_OUT
            s.put(x, y + k, c)
        s.put(x, y - r - 1, BRASS_OUT)
        s.put(x, y + r + 1, BRASS_OUT)
    for k in range(-2, 3):
        s.put(2, 12 + k, BRASS_OUT)
    for k in range(-3, 4):
        s.put(19, 6 + k, (176, 216, 236) if abs(k) < 3 else BRASS_OUT)
    s.put(11, 12, BRASS_OUT)
    return s


def snowman():
    """Three snowballs, coal eyes, a carrot nose, a red scarf and twig arms."""
    s = Sprite(24, 30)
    out = (150, 164, 196)
    for cx, cy, r in ((12, 22.5, 7), (12, 13.5, 5.2), (12, 6, 4.2)):
        s.part(lambda x, y, cx=cx, cy=cy, r=r: (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r,
               lambda x, y, cx=cx, cy=cy, r=r: SNOW[0] if (x + .5 - cx) + (y + .5 - cy) < r * .2
               else SNOW[1] if (x + .5 - cx) + (y + .5 - cy) < r * .9 else SNOW[2], out)
    for x, y in ((10, 5), (13, 5), (12, 13), (12, 16), (12, 21)):
        s.put(x, y, COAL)
    s.put(14, 7, (255, 150, 60)); s.put(15, 7, (236, 112, 44)); s.put(16, 7, (236, 112, 44))
    for x in range(8, 17):                               # the scarf, and its tail
        s.put(x, 9, SCARF[0]); s.put(x, 10, SCARF[1])
    for y in range(10, 15):
        s.put(15, y, SCARF[0] if y % 2 else SCARF[1]); s.put(16, y, SCARF[1])
    for i in range(6):                                   # twig arms
        s.put(6 - i, 13 - i // 2, F.BARK[2]); s.put(17 + i, 13 - i // 2, F.BARK[2])
    s.put(1, 9, F.BARK[2]); s.put(22, 9, F.BARK[2])
    return s


def cave():
    """A mossy granite outcrop with a little cave in its foot: dark and
    cool inside, moss draped over the lip. info: mouth (its foot)."""
    w, h = 88, 62
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for seed, x, y, rw, rh in ((1, 12, 0, 62, 46), (2, 0, 20, 30, 34), (3, 58, 16, 30, 40), (4, 4, 42, 24, 20),
                               (5, 62, 44, 24, 18)):
        img.alpha_composite(rock(3900 + seed, rw, rh, moss=True), (x, y))
    s = Sprite(w, h)
    s.img = img
    cx, top, hw = 44, 34, 13
    def mouth(x, y):
        return top <= y <= h - 3 and ((x + .5 - cx) / hw) ** 2 + ((y + .5 - (h - 3)) / (h - 3 - top)) ** 2 <= 1
    for y in range(top - 2, h):
        for x in range(cx - hw - 2, cx + hw + 3):
            if mouth(x, y):
                d = ((x + .5 - cx) / hw) ** 2 + ((y + .5 - (h - 3)) / (h - 3 - top)) ** 2
                s.put(x, y, (30, 32, 50) if d < .55 else (44, 46, 68) if d < .85 else (64, 64, 90))
            elif any(mouth(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) and s.get(x, y)[3]:
                s.put(x, y, ROCK_OUT)
    for x in range(cx - hw + 2, cx + hw - 1):           # the cave floor, and moss hanging over the lip
        s.put(x, h - 3, (70, 70, 92))
    rnd = random.Random(5)
    for x in range(cx - hw + 1, cx + hw):
        n = rnd.choice((0, 1, 1, 2, 3))
        for k in range(n):
            yy = top + 1 + k + int(abs(x - cx) ** 1.6 / 6)
            if mouth(x, yy):
                s.put(x, yy, MOSS[0] if k == 0 else MOSS[1])
    for x, y in ((36, 54), (39, 56), (52, 55), (49, 57)):   # tiny glowing mushrooms just inside
        s.put(x, y, (150, 230, 255)); s.put(x, y + 1, (90, 150, 200))
    s.info = {"mouth": (cx, h - 2)}
    return s


def dewberry_bush(seed=4000):
    return F.bush(seed, berries=9, size=1.0, bloom=DEW)


# ------------------------------------------------------------------ painting the ground
def snowfield(img, rnd, grass):
    """Snow over the north-east: soft drifts, lit and shaded, a dithered
    edge where it melts into the grass, and trodden snow on the path."""
    gset = {tuple(c) for c in grass}
    trod = blob_path(PATHS[2], 4.5)
    for y in range(100, 340):
        for x in range(340, W):
            if not snowy(x, y):
                edge = snowy(x + 3, y) or snowy(x, y - 3)
                if edge and (x + y) % 2 and img.getpixel((x, y))[:3] in gset:
                    F.px(img, x, y, SNOW[2])
                continue
            if trod(x, y):
                F.px(img, x, y, (206, 214, 232) if (x * 5 + y * 3) % 7 else SNOW[2])
                continue
            n = math.sin(x * .05 + y * .03) + math.sin(x * .021 - y * .07 + 2) + .35 * math.sin(x * .2 + y * .13)
            d = .12 if (x + y) % 2 else -.12
            c = SNOW[0] if n + d > .8 else SNOW[1] if n + d > -1.0 else SNOW[2]
            if rnd.random() < .004:
                c = (255, 255, 255)
            F.px(img, x, y, c)


def valley(img, rnd):
    """Past the lookout's edge: the valley far below, treetops and a river
    in the mist, and the granite lip of the drop."""
    y0, y1, _ = DROP
    MIST = (222, 234, 238)
    tops = [(rnd.uniform(500, W + 6), rnd.uniform(y0, y1), rnd.uniform(2.5, 4.2), rnd.randrange(4)) for _ in range(300)]
    river = lambda y: 562 + 9 * math.sin(y * .045) + 4 * math.sin(y * .11)
    for y in range(y0, y1 + 1):
        e = drop_edge(y)
        for x in range(e, W):
            c = mix((70, 112, 108), MIST, .28)
            if abs(x - river(y)) < 2.6:
                c = mix((168, 210, 230), MIST, .2) if abs(x - river(y)) < 1.6 else mix((120, 170, 190), MIST, .25)
            F.px(img, x, y, c)
    for tx, ty, r, k in sorted(tops, key=lambda t: t[1]):
        if abs(tx - river(ty)) < r + 2:
            continue
        for y in range(int(ty - r), int(ty + r) + 1):
            for x in range(int(tx - r), int(tx + r) + 1):
                if y0 <= y <= y1 and x >= drop_edge(y) + 4 and x < W and (x + .5 - tx) ** 2 + (y + .5 - ty) ** 2 <= r * r:
                    u = (x + .5 - tx) + (y + .5 - ty)
                    c = PINE_BLUE[0] if u < -r * .6 else PINE_BLUE[1] if u < r * .3 else PINE_BLUE[2 + (k == 0)]
                    if (x + .5 - tx) ** 2 + (y + .5 - ty) ** 2 > (r - 1) ** 2 and u > 0:
                        c = PINE_BLUE[3]
                    F.px(img, x, y, mix(c, MIST, .3))
    for y in range(y0, y1 + 1):                          # wisps of mist drifting over it
        for x in range(drop_edge(y), W):
            m = math.sin(y * .16 + x * .05) * math.sin(y * .043 - 1) + .15 * math.sin(x * .7 + y)
            if m > .45:
                F.px(img, x, y, mix(img.getpixel((x, y))[:3], (244, 248, 250), .55 if m > .62 else .3))
    for y in range(y0 + 1, y1):                          # the lip: rough granite, then a deep shadow under it
        e = drop_edge(y)
        if e >= W:
            continue
        lip = 3 + int(1.5 + 1.5 * math.sin(y * .37))
        for k in range(-1, lip):
            c = GRANITE[0] if k == -1 else GRANITE[1] if k < lip // 2 else GRANITE[2] if k < lip - 1 else GRANITE[3]
            if (y * 7 + k * 3) % 11 == 0:
                c = GRANITE_OUT
            F.px(img, e + k, y, c)
        F.px(img, e + lip, y, GRANITE_OUT)
        for k in range(1, 4):
            if e + lip + k < W:
                F.px(img, e + lip + k, y, mix(img.getpixel((e + lip + k, y))[:3], (40, 60, 70), .5 - k * .12))
    for y in range(y0 + 1, y1):
        e = drop_edge(y)
        if drop_edge(y - 1) > e:                         # the lip's top edge, where it turns
            F.px(img, e - 1, y - 1, GRANITE_OUT)


def railing(pts):
    """A post-and-rail fence along the drop: one sprite per post, each with
    the rails running on to the next post. Returns [(img, x, y, base)]."""
    out = []
    ph = 13
    for (ax, ay), (bx, by) in zip(pts, pts[1:] + [pts[-1]]):
        x0 = min(ax, bx) - 2
        w = abs(bx - ax) + 6
        h = by - ay + ph + 2
        s = Sprite(max(w, 6), max(h, ph + 2))
        def at(x, y):
            return x - x0, y - (ay - ph)
        if (bx, by) != (ax, ay):
            n = max(1, by - ay)
            for i in range(n + 1):
                x = round(ax + (bx - ax) * i / n)
                y = ay + i
                for ry, c in ((-ph + 3, R.POST[0]), (-ph + 4, R.POST[2]), (-ph + 8, R.POST[1]), (-ph + 9, R.POST[2])):
                    s.put(*at(x + 1, y + ry), c)
                s.put(*at(x + 2, y - ph + 3), R.POST_OUT)
                s.put(*at(x + 2, y - ph + 8), R.POST_OUT)
        for y in range(ay - ph, ay + 1):                 # the post
            for x in range(ax, ax + 3):
                c = R.POST_OUT if x in (ax, ax + 2) or y in (ay - ph, ay) else R.POST[1]
                if y == ay - ph + 1 and x == ax + 1:
                    c = R.POST[0]
                s.put(*at(x, y), c)
        out.append((s.img, x0, ay - ph, ay))
    return out


def planks(img, box):
    x0, y0, x1, y1 = box
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            edge = y in (y0, y1) or x in (x0, x1)
            k = (y - y0) % 5
            c = PLANK_OUT if edge else PLANK[2] if k == 4 else PLANK[0] if k == 0 else PLANK[1]
            if k != 4 and not edge and (x * 7 + (y - y0) // 5 * 11) % 23 == 0:
                c = PLANK[2]
            F.px(img, x, y, c)
    for x in range(x0, x1 + 1):
        F.px(img, x, y1 + 1, mix(PLANK_OUT, img.getpixel((x, y1 + 2))[:3], .5))


# ------------------------------------------------------------------ the map
def build():
    rnd = random.Random(73)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    # a cooler, mistier green up here
    for y in range(H):
        for x in range(W):
            r, g, b, a = ground.getpixel((x, y))
            ground.putpixel((x, y), rgba(mix((r, g, b), (150, 190, 170), .22)))
    grass = [mix(c, (150, 190, 170), .22) for c in F.GRASS]
    for pts, wd in [(PATH, 13)] + [(p, 10) for p in PATHS]:
        F.path(ground, rnd, pts, wd, box=F.path_box(pts, wd))
    F.flowers(ground, rnd, (14, 140, W - 14, H - 20), 80)
    # scree: grey gravel at the cliff foot, round the goat rocks and the cave
    for (gx, gy, grx, gry, n) in ((290, 120, 290, 26, 1000), (500, 640, 64, 28, 460), (90, 200, 50, 20, 160),
                                  (66, 664, 56, 18, 260), (352, 694, 48, 24, 200)):
        for _ in range(n):
            a, r = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
            x, y = int(gx + math.cos(a) * grx * r), int(gy + math.sin(a) * gry * r)
            if 0 <= x < W and 0 <= y < H:
                F.px(ground, x, y, rnd.choice(GRANITE[1:4]))
                if rnd.random() < .3:
                    F.px(ground, x, y + 1, mix(GRANITE_OUT, grass[2], .5))
    # alpine flowers: tiny blue, violet and white stars in drifts
    for _ in range(90):
        cx_, cy_ = rnd.randrange(14, W - 14), rnd.randrange(130, H - 30)
        col = rnd.choice(((150, 170, 246), (196, 150, 236), (255, 255, 255), (255, 226, 120)))
        for _ in range(rnd.randrange(4, 10)):
            x, y = int(cx_ + rnd.gauss(0, 6)), int(cy_ + rnd.gauss(0, 3))
            if 0 <= x < W and 0 <= y < H and ground.getpixel((x, y))[:3] in [tuple(c) for c in grass]:
                F.px(ground, x, y, col)
                F.px(ground, x, y + 1, grass[3])
    # the mossy hollow: deep green moss and little ferny tufts round the cave
    for _ in range(900):
        a, r = rnd.uniform(0, math.tau), math.sqrt(rnd.random())
        x, y = int(90 + math.cos(a) * 90 * r), int(690 + math.sin(a) * 70 * r)
        if 0 <= x < W and 0 <= y < H and ground.getpixel((x, y))[:3] in [tuple(c) for c in grass]:
            F.px(ground, x, y, rnd.choice((MOSS[1], MOSS[2], grass[2])))
    snowfield(ground, rnd, grass)
    planks(ground, PLATFORM)
    cliffs(ground, rnd)
    falls(ground)
    px_, py_, prx, pry = POOL
    pool_in = SH.wobbly(px_, py_, prx, pry, seed=5)
    stream_in = blob_path(STREAM, 7)
    water = SH.water(ground, lambda x, y: pool_in(x, y) or (stream_in(x, y) and y > 160), pal=SH.LAKE,
                     bands=(4, 10, 20), seed=11, grass=grass)
    tx_, ty_, trx, try_ = TARN
    ice = [mix(c, (236, 246, 252), .22) for c in SH.LAKE]
    tarn = SH.water(ground, SH.wobbly(tx_, ty_, trx, try_, seed=3), pal=ice, bands=(4, 10, 18), seed=13,
                    bank=(168, 180, 206), grass=SNOW + [SNOW[2]])
    for (x, y) in tarn:                                  # a rim of ice round the edge
        if any((x + a, y + b) not in tarn for a in (-3, 0, 3) for b in (-2, 0, 2)) and (x * 3 + y) % 4:
            F.px(ground, x, y, (236, 244, 252) if (x + y) % 3 else (206, 224, 242))
    sx, sy, srx, sry = SPRING
    spring = SH.water(ground, SH.wobbly(sx, sy, srx, sry, seed=8), pal=HOT, bands=(3, 7, 99), seed=12, grass=grass)
    for x in range(FALLS[0] - 4, FALLS[1] + 5):         # foam where the falls hit the pool
        for y in range(FALLS[3] - 1, FALLS[3] + 5):
            if (x, y) in water and (x + y) % 3:
                F.px(ground, x, y, FALL[0] if (x * 5 + y) % 4 else FALL[1])
    # stepping stones across the stream, down by the west edge
    for i, (x, y) in enumerate(((28, 236), (20, 246), (14, 256))):
        for dy in range(-2, 2):
            for dx in range(-3, 4):
                if (dx / 3.3) ** 2 + (dy / 2.2) ** 2 <= 1:
                    F.px(ground, x + dx, y + dy, GRANITE[1] if dy < 0 else GRANITE[2])
        F.px(ground, x - 1, y - 2, GRANITE[0])
    # pine needles and cones scattered on the ground
    for _ in range(500):
        x, y = rnd.randrange(8, W - 8), rnd.randrange(110, H - 10)
        if ground.getpixel((x, y))[:3] in [tuple(c) for c in grass]:
            F.px(ground, x, y, mix(F.BARK[1], grass[2], .4))
    valley(ground, rnd)
    # the far side: forest down the edges and along the bottom
    for y in range(H):
        for x in list(range(0, 5)) + list(range(W - 5, W)):
            if not (x < 5 and ENTRY_Y - 16 < y < ENTRY_Y + 16) and not (x >= W - 5 and drop_edge(y) < W):
                ground.putpixel((x, y), rgba(F.DEEP[2]))
    for y in range(H - 12, H):
        for x in range(W):
            ground.putpixel((x, y), rgba(F.DEEP[2] if y > H - 6 else F.DEEP[1]))
    for i, x in enumerate(range(-10, W + 20, 22)):
        t = SH.pine(3400 + i, 40 + (i * 5) % 12, ramp=PINE_BLUE, out=PINE_BLUE_OUT)
        ground.alpha_composite(t, (x - t.width // 2, H + 6 - t.height + (i % 2) * 5))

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

    # the giant old pine, the red panda's
    op = old_pine()
    ox, ob = PINE
    tx = op.info["trunk"]
    shade(ground, (ox - 26, ob - 5, ox + 26, ob + 5))
    pine_p = prop("old_pine", op.img, ox - tx, ob - op.img.height + 1, ob, wind=(op.img.height - 30, .35, 5.2), fade=True)
    blockers.append(("ellipse", ox, ob - 1, 7, 3))
    bough = (pine_p["x"] + op.info["bough"][0], pine_p["y"] + op.info["bough"][1])
    steps = [(pine_p["x"] + x, pine_p["y"] + y) for x, y in op.info["boughs"]]

    # the goat rocks
    gr = goat_rocks()
    rx, ry = ROCKS
    shade(ground, (rx - 2, ry + gr.img.height - 12, rx + gr.img.width + 2, ry + gr.img.height + 2))
    prop("goat_rocks", gr.img, rx, ry)
    blockers.append(("rect", rx + 6, ry + 40, rx + 80, ry + 60))
    blockers.append(("rect", rx + 46, ry + 22, rx + 80, ry + 40))
    ledges = [(rx + x, ry + y) for x, y in gr.info["ledges"]]

    # the hot spring, ringed with rocks
    ring = steam_rocks(0, 8)
    for i in range(8):
        a = math.pi * (1.05 + i * .135) if i < 5 else math.pi * (.15 + (i - 5) * .32)
        r_ = ring[i]
        x = int(sx + math.cos(a) * (srx + 5)) - r_.width // 2
        y = int(sy + math.sin(a) * (sry + 4)) - r_.height + 3
        prop(f"srock{i}", r_, x, y)
        blockers.append(("ellipse", x + r_.width // 2, y + r_.height - 3, r_.width // 2 - 1, 2))

    # the ranger's hut, its woodpile and a fire ring out front
    hut = ranger_hut()
    hx, hy = HUT
    hg = hy + hut.info["ground"]
    shade(ground, (hx + 6, hg - 4, hx + 72, hg + 3))
    prop("hut", hut.img, hx, hy, hg, glow=[[hx + gx, hy + gy, r, .45] for gx, gy, r in hut.info["glow"]])
    blockers.append(("rect", hx + 8, hy + 46, hx + 70, hg - 3))
    wp = R.woodpile()
    prop("woodpile", wp.img if hasattr(wp, "img") else wp, hx + 74, hg - 22, hg - 2)
    blockers.append(("rect", hx + 75, hg - 8, hx + 102, hg - 3))
    fp = SH.firepit()
    fx, fy = hx + 6, hg + 26
    prop("firepit", fp, fx, fy, fy + 8)
    blockers.append(("ellipse", fx + 11, fy + 7, 9, 4))
    ls = SH.log_seat(18)
    prop("logseat0", ls, fx - 20, fy + 4)
    prop("logseat1", ls, fx + 24, fy + 6)
    blockers.append(("rect", fx - 19, fy + 7, fx - 4, fy + 10))
    blockers.append(("rect", fx + 25, fy + 9, fx + 40, fy + 12))

    # the lookout: a railing along the drop, the telescope, a log to sit on
    y0, y1, _ = DROP
    posts = [(drop_edge(y) - 6 - (2 if drop_edge(y) > drop_edge(y + 6) else 0), y) for y in range(y0 + 26, y1 - 24, 12)]
    posts = [(min(drop_edge(y + d) for d in range(-6, 7)) - 6, y) for _, y in posts]
    for i, (img_, x, y, b) in enumerate(railing(posts)):
        prop(f"rail{i}", img_, x, y, b)
        blockers.append(("rect", posts[i][0], b - 3, posts[i][0] + 2, b))
    ts = telescope()
    tx2, tb = TELESCOPE
    prop("telescope", ts.img, tx2 - 11, tb - ts.img.height + 1, tb)
    blockers.append(("ellipse", tx2, tb - 1, 5, 2))
    ls2 = SH.log_seat(20)
    prop("logseat2", ls2, 470, 440)
    blockers.append(("rect", 471, 443, 488, 446))

    # the snowman by the tarn
    sm = snowman()
    smx, smb = SNOWMAN
    shade(ground, (smx - 7, smb - 2, smx + 8, smb + 2), (.86, .88, .94))
    prop("snowman", sm.img, smx - 12, smb - sm.img.height + 2, smb)
    blockers.append(("ellipse", smx, smb - 2, 6, 2))

    # the mossy hollow: the cave, dewberries, ferns and glowing mushrooms
    cv = cave()
    cx_, cy_ = CAVE
    cb = cy_ + cv.img.height - 1
    shade(ground, (cx_ + 2, cb - 4, cx_ + cv.img.width - 2, cb + 3))
    prop("cave", cv.img, cx_, cy_, cb, glow=[[cx_ + cv.info["mouth"][0], cb - 6, 18, .35]])
    blockers.append(("rect", cx_ + 2, cb - 16, cx_ + cv.img.width - 2, cb - 2))
    db = dewberry_bush()
    dx_, dy_ = DEWBERRY
    shade(ground, (dx_, dy_ + db.height - 4, dx_ + db.width, dy_ + db.height + 2))
    prop("dewberry", db, dx_, dy_)
    blockers.append(("ellipse", dx_ + db.width // 2, dy_ + db.height - 3, db.width // 2 - 2, 3))
    db2 = dewberry_bush(4001)
    prop("dewberry2", db2, 150, 706)
    blockers.append(("ellipse", 150 + db2.width // 2, 706 + db2.height - 3, db2.width // 2 - 2, 3))

    # the cairn and a bench by the falls, the sign and the trail map at the trailhead
    c = cairn().img
    prop("cairn", c, CAIRN[0] - 8, CAIRN[1] - c.height + 1, CAIRN[1])
    blockers.append(("ellipse", CAIRN[0], CAIRN[1] - 2, 6, 2))
    from world.homestead import BENCH as BENCH_ROWS
    bench = render(BENCH_ROWS, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    shade(ground, (BENCH[0] - 2, BENCH[1] + 3, BENCH[0] + 18, BENCH[1] + 9))
    prop("bench", bench, BENCH[0], BENCH[1])
    blockers.append(("rect", BENCH[0] + 1, BENCH[1] + 4, BENCH[0] + 14, BENCH[1] + 6))
    s = F.sign("left")
    prop("sign_w", s, SIGN_W[0] - s.width // 2, SIGN_W[1] - s.height + 1, SIGN_W[1])
    blockers.append(("ellipse", SIGN_W[0], SIGN_W[1] - 1, 3, 2))
    nb = TP.notice_board()
    nb = nb.img if hasattr(nb, "img") else nb
    mx, my = TRAILMAP
    shade(ground, (mx + 2, my + nb.height - 3, mx + nb.width - 2, my + nb.height + 2))
    prop("trailmap", nb, mx, my)
    blockers.append(("rect", mx + 4, my + nb.height - 4, mx + nb.width - 4, my + nb.height - 1))
    lp = F.lantern_post(7)
    for lx, lb in ((60, 432), (214, 384), (286, 532), (446, 390), (330, 236)):
        shade(ground, (lx - 3, lb - 1, lx + 4, lb + 2))
        prop("lantern", lp, lx - 3, lb - lp.height + 1, lb, glow=[[lx + 1, lb - lp.height + 6, 26, .3]])
        blockers.append(("ellipse", lx, lb - 1, 2, 1))

    # pines, lots of them (snowy in the snow), a few boulders, ferns and mushrooms
    pines = [(1, 18, 150, 44), (2, 34, 166, 36), (3, 168, 132, 48), (4, 214, 140, 50), (5, 236, 166, 40),
             (6, 340, 134, 54), (7, 362, 160, 40), (8, 214, 230, 44), (9, 346, 222, 52), (10, 196, 196, 36),
             (11, 22, 316, 50), (12, 60, 304, 38), (13, 104, 326, 46), (14, 26, 470, 48), (15, 72, 482, 54),
             (16, 120, 466, 38), (17, 176, 448, 42), (18, 196, 316, 40), (19, 384, 318, 50), (20, 400, 350, 38),
             (21, 300, 476, 48), (22, 336, 488, 40), (23, 380, 470, 52), (24, 420, 488, 40), (25, 566, 566, 50),
             (26, 20, 560, 46), (27, 16, 744, 52), (28, 60, 766, 44), (29, 190, 746, 40), (30, 236, 700, 48),
             (31, 300, 764, 52), (32, 420, 760, 46), (33, 562, 616, 50), (34, 570, 712, 54), (35, 520, 756, 40),
             (36, 410, 700, 38), (37, 186, 640, 40), (38, 140, 260, 36), (39, 276, 330, 36), (40, 120, 760, 36),
             (41, 500, 562, 36), (42, 470, 520, 40)]
    snow_pines = [(1, 392, 140, 46), (2, 566, 148, 50), (3, 562, 236, 44), (4, 398, 196, 36), (5, 536, 270, 40),
                  (6, 450, 132, 34), (7, 440, 286, 36), (8, 568, 300, 40)]
    for seed, x, b, hh in pines:
        t = SH.pine(3500 + seed, hh, ramp=PINE_BLUE if seed % 3 else SH.PINE, out=PINE_BLUE_OUT if seed % 3 else SH.PINE_OUT)
        shade(ground, (x - 11, b - 3, x + 11, b + 3))
        prop(f"pine{seed}", t, x - t.width // 2, b - t.height + 1, b, wind=(t.height - 12, .6, 4.0), fade=True)
        blockers.append(("ellipse", x, b - 1, 5, 3))
    for seed, x, b, hh in snow_pines:
        t = SH.pine(3700 + seed, hh, ramp=PINE_BLUE, out=PINE_BLUE_OUT, snow=True)
        shade(ground, (x - 11, b - 3, x + 11, b + 3), (.86, .88, .94))
        prop(f"spine{seed}", t, x - t.width // 2, b - t.height + 1, b, wind=(t.height - 12, .6, 4.0), fade=True)
        blockers.append(("ellipse", x, b - 1, 5, 3))
    for i, (x, y, w_, h_) in enumerate(((150, 156, 22, 15), (250, 252, 18, 13), (90, 266, 20, 14), (470, 328, 20, 14),
                                         (160, 520, 22, 15), (40, 360, 18, 12), (372, 222, 20, 13), (520, 220, 16, 11),
                                         (410, 560, 22, 15), (270, 640, 18, 12), (546, 740, 22, 15))):
        b = rock(3600 + i, w_, h_, snow=i in (0, 6, 7))
        prop(f"boulder{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 4, b.width // 2 - 1, 3))
    fern = F.big_fern(3700)
    for x, y in ((110, 440), (262, 300), (172, 180), (40, 280), (334, 520), (230, 420), (100, 220), (6, 640), (112, 600),
                 (40, 690), (176, 680), (84, 720), (130, 640), (200, 600), (460, 470), (520, 680)):
        prop("bigfern", fern, x, y, wind=(fern.height - 1, .8, 2.3))
    for i, (x, y, kind) in enumerate(((20, 440, "red"), (282, 270, "blue"), (178, 300, "pink"), (60, 700, "blue"),
                                      (124, 720, "blue"), (16, 676, "blue"), (380, 540, "red"), (260, 600, "pink"))):
        prop(f"shrooms_{kind}", F.mushroom_cluster(40 + i, kind), x, y,
             **({"glow": [[x + 6, y + 6, 10, .3]]} if kind == "blue" and y > 600 else {}))
    for i, (x, y) in enumerate(((132, 230), (320, 520), (110, 520), (250, 330), (500, 470), (420, 620), (360, 440))):
        g = F.tall_grass(3800 + i)
        prop(f"grass{i % 4}", g, x, y, wind=(g.height - 1, 1.0, 1.9))

    hut_smoke = [hx + hut.info["chimney"][0], hy + hut.info["chimney"][1]]
    extra = {"water": water, "tarn": tarn, "spring": spring, "bough": bough, "steps": steps, "ledges": ledges,
             "steam": [[sx - 10, sy - 2], [sx + 4, sy - 4], [sx + 14, sy], hut_smoke]}
    return ground, sprites, props, blockers, extra
