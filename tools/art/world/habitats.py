"""Habitats: what a patch of woods becomes once she clears it. She picks one
of seven for each patch, for whichever friends she'd like more of, and the
same kind can be picked twice:

    glade    woodland friends: fox kit, bunny, hedgehog, owl, red panda, fawn
    pond     duckling, otter pup, capybara
    pups     corgi, dalmatian, beagle, husky
    paddock  lamb, alpaca cria, goat kid
    frost    seal pup, penguin chick: a snow charm keeps it cold
    sunny    sloth, fennec kit: a sun charm keeps it warm
    grotto   the bat pup and the mole from the mine: a mossy rock garden with a
             cool, dark hollow and a dripping pool (once the bat pup is home)

    Region(box, face, seed, map_w, edge_y)   the open shape inside a cleared patch
    paint(kind, ground, props, region, seed) paints one habitat into a map:
        ground is the map's ground image, props a list of (img, x, y, base)

Layouts are drawn for a patch whose way in faces east, and mirrored for one
that faces west. Positions are fractions of the region's radii, so the same
habitat fits a wide patch and a narrow one.
"""
import math
import random

from PIL import Image

from pixel import render
from world import forest as F, ranch as R, shore as SH, ridge as RG, meadow as M, newfriends as NF, critters as CR
from world import fox as FX, homestead as HS, town as T
from world.paint import rgba, mix, shade

Sprite, Roof = T.Sprite, T.Roof
KINDS = ["glade", "pond", "pups", "paddock", "frost", "sunny", "grotto"]
NAMES = {"glade": "Woodland glade", "pond": "Lily pond", "pups": "Pup yard", "paddock": "Paddock",
         "frost": "Frost pool", "sunny": "Sunny grove", "grotto": "Grotto"}
WHO = {"glade": ["cottontail", "hoglet"], "pond": ["duckling", "capybara"],
       "pups": ["corgi", "dalmatian", "beagle", "husky", "shiba", "golden"], "paddock": ["alpaca", "kid"],
       "frost": ["seal", "penguin"], "sunny": ["sloth"], "grotto": []}
# the friends from the mine (minefriends.py): each has its own spot in the habitat it loves
MINE = {"batpup": "grotto", "mole": "grotto", "axolotl": "pond", "tortoise": "sunny", "snowleopard": "frost"}

SNOW = RG.SNOW
SAND = SH.SAND
ICE = [(236, 248, 252), (186, 226, 242), (150, 204, 232), (118, 178, 218), (96, 150, 200)]
CRYSTAL = {"frost": [(240, 252, 255), (170, 222, 250), (110, 176, 236), (70, 120, 196)],
           "sunny": [(255, 248, 200), (255, 214, 110), (246, 160, 70), (206, 110, 60)]}
PLANK = T.PLANK
PLANK_OUT = T.PLANK_OUT
OUT = (58, 40, 44)
MAX_R = (90, 100)                  # the biggest a habitat gets, so every one is as full as the next


class Region:
    """The open shape inside a cleared patch, a rounded square with a gently
    wobbling edge, kept clear of the deep forest round the map's border."""

    def __init__(self, box, face=1, seed=0, map_w=975, edge_y=836):
        x0, y0, x1, y1 = box
        l = x0 + (34 if x0 <= 12 else 16)
        r = x1 - (34 if x1 >= map_w - 12 else 16)
        t = y0 + (44 if y0 <= 50 else 16)
        b = y1 - (34 if y1 >= edge_y else 16)
        self.cx, self.cy = (l + r) / 2, (t + b) / 2
        self.rx, self.ry = (r - l) / 2, (b - t) / 2
        if self.rx > MAX_R[0]:                         # a big patch: the habitat keeps to the side she comes in
            self.cx += (self.rx - MAX_R[0]) * .55 * face  # from, and woods-edge meadow fills the rest
            self.rx = MAX_R[0]
        self.ry = min(self.ry, MAX_R[1])
        self.face, self.seed = face, seed
        l, r, t, b = self.cx - self.rx, self.cx + self.rx, self.cy - self.ry, self.cy + self.ry
        self.bbox = (int(l) - 4, int(t) - 4, int(r) + 5, int(b) + 5)

    def depth(self, x, y):
        """How far (x, y) is inside the region, in pixels: <= 0 outside."""
        u, v = (x + .5 - self.cx) / self.rx, (y + .5 - self.cy) / self.ry
        a = math.atan2(v, u)
        k = 1 + .05 * math.sin(3 * a + self.seed) + .035 * math.sin(5 * a + self.seed * 1.7)
        s = (abs(u) ** 3 + abs(v) ** 3) ** (1 / 3)
        return (k - s) * min(self.rx, self.ry)

    def at(self, u, v):
        """The point u, v of the way out from the centre (east is the way in)."""
        return int(round(self.cx + u * self.face * self.rx)), int(round(self.cy + v * self.ry))

    def pixels(self):
        x0, y0, x1, y1 = self.bbox
        for y in range(y0, y1):
            for x in range(x0, x1):
                yield x, y


# ------------------------------------------------------------------ ground

def fill(ground, reg, col, edge=4, spill=True):
    """Paint the region's ground with col(x, y), dithered at the edge so it
    melts into the grass round it."""
    for x, y in reg.pixels():
        if not (0 <= x < ground.width and 0 <= y < ground.height):
            continue
        d = reg.depth(x, y)
        if d > edge:
            F.px(ground, x, y, col(x, y))
        elif d > edge / 2:
            if (x + y) % 2 == 0 or (x * 3 + y) % 5 == 0:
                F.px(ground, x, y, col(x, y))
        elif d > 0:
            if (x + y) % 2 == 0 and (x // 2 + y) % 3:
                F.px(ground, x, y, col(x, y))
        elif spill and d > -2 and (x * 7 + y * 3) % 6 == 0:
            F.px(ground, x, y, col(x, y))


def snow_col(rnd):
    def col(x, y):
        n = math.sin(x * .05 + y * .035) + math.sin(x * .023 - y * .07 + 2) + .3 * math.sin(x * .17 + y * .11)
        d = .1 if (x + y) % 2 else -.1
        c = SNOW[0] if n + d > .2 else SNOW[1] if n + d > -1.5 else (212, 222, 240)
        return (255, 255, 255) if rnd.random() < .003 else c
    return col


def snow_cap(img):
    """Snow settled on the top of a rock (or anything): two or three rows of
    white under its outline along the top."""
    img = img.copy()
    w, h = img.size
    for x in range(w):
        top = next((y for y in range(h) if img.getpixel((x, y))[3]), None)
        if top is None:
            continue
        for k, c in ((1, SNOW[0]), (2, SNOW[0]), (3, SNOW[1] if x % 3 else None)):
            y = top + k
            if c and y < h - 2 and img.getpixel((x, y))[3]:
                below = img.getpixel((x, min(h - 1, y + 1)))
                if below[3]:
                    img.putpixel((x, y), rgba(c))
    return img


def sand_col(rnd):
    def col(x, y):
        n = math.sin(x * .06 + y * .02) + .6 * math.sin(x * .02 - y * .08 + 1)
        r = rnd.random()
        if n < -1.1:                                   # the dips between little dunes
            return SAND[2] if r < .8 else SAND[1]
        return SAND[1] if r < .8 else SAND[0] if r < .92 else SAND[2]
    return col


def moss_col(ground):
    """The glade: the grass that's there, a little cooler and deeper, flecked."""
    def col(x, y):
        r, g, b, _ = ground.getpixel((x, y))
        n = math.sin(x * .09 + y * .05) + math.sin(x * .04 - y * .1)
        k = .22 if n > .3 else .14
        c = mix((r, g, b), (84, 150, 96), k)
        return mix(c, (196, 232, 150), .35) if (x * 13 + y * 7) % 23 == 0 else c
    return col


def ice_pool(ground, cx, cy, rx, ry):
    """A pool of icy water: snow-rimmed, a darker lip on the far bank,
    floes of ice afloat in it. Returns the water pixels."""
    def inside(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        f = 1 + .07 * math.sin(3 * a + 1) + .05 * math.sin(5 * a)
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= f * f
    water = {(x, y) for y in range(int(cy - ry * 1.2), int(cy + ry * 1.2) + 1)
             for x in range(int(cx - rx * 1.2), int(cx + rx * 1.2) + 1) if inside(x, y)}
    for (x, y) in water:
        d = math.hypot((x - cx) / rx, (y - cy) / ry)
        c = ICE[4] if d < .45 else ICE[3] if d < .8 else ICE[2]
        if (x, y - 1) not in water or (x, y - 2) not in water:
            c = mix(ICE[4], (70, 96, 140), .4)
        F.px(ground, x, y, c)
    for (x, y) in water:                               # the snowy rim
        if (x, y - 1) not in water:
            F.px(ground, x, y - 1, (210, 222, 240)); F.px(ground, x, y - 2, SNOW[0])
        if (x, y + 1) not in water:
            F.px(ground, x, y + 1, SNOW[0]); F.px(ground, x, y, ICE[1])
    rnd = random.Random(int(cx * 7 + cy))
    for i in range(max(2, int(rx * ry / 300))):        # floes
        fx, fy = rnd.uniform(cx - rx * .6, cx + rx * .6), rnd.uniform(cy - ry * .4, cy + ry * .5)
        fw, fh = rnd.uniform(3, 6), rnd.uniform(1.6, 2.6)
        for y in range(int(fy - fh) - 1, int(fy + fh) + 2):
            for x in range(int(fx - fw) - 1, int(fx + fw) + 2):
                q = ((x + .5 - fx) / fw) ** 2 + ((y + .5 - fy) / fh) ** 2
                if q <= 1 and (x, y) in water and (x, y + 2) in water:
                    F.px(ground, x, y, ICE[0] if y < fy else (214, 232, 246))
                    if (x, y + 1) in water and ((x + .5 - fx) / fw) ** 2 + ((y + 1.5 - fy) / fh) ** 2 > 1:
                        F.px(ground, x, y + 1, ICE[3])
    for i in range(int(rx * 1.4)):                     # glints
        x, y = rnd.randint(int(cx - rx), int(cx + rx)), rnd.randint(int(cy - ry), int(cy + ry))
        if (x, y) in water and (x - 1, y) in water and (x + 1, y) in water and ground.getpixel((x, y))[:3] != ICE[0]:
            F.px(ground, x, y, ICE[1])
    return water


def warm_spring(ground, cx, cy, rx=11, ry=6):
    """The capybara's warm spring: a small round pool of teal water."""
    teal = [(214, 246, 240), (140, 214, 210), (96, 184, 190), (74, 150, 168)]
    pts = {(x, y) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) for x in range(int(cx - rx) - 1, int(cx + rx) + 2)
           if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
    for (x, y) in pts:
        c = teal[3] if (x, y - 1) not in pts or (x, y - 2) not in pts else teal[2] if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 < .45 else teal[1]
        F.px(ground, x, y, c)
        if (x, y - 1) not in pts:
            F.px(ground, x, y - 1, F.BANK)
    for x in range(int(cx - rx * .5), int(cx + rx * .4), 3):
        F.px(ground, x, int(cy), teal[0])


def dock(ground, x0, x1, y, w=7):
    """A little wooden jetty painted onto the ground and water, boards across."""
    for x in range(min(x0, x1), max(x0, x1) + 1):
        for k in range(w):
            c = PLANK[0] if k == 0 else PLANK_OUT if k == w - 1 else PLANK[1] if (x // 1) % 4 else PLANK[2]
            if (x - x0) % 4 == 0 and 0 < k < w - 1:
                c = PLANK[2]
            F.px(ground, x, y + k, c)
        F.px(ground, x, y + w, mix(PLANK_OUT, F.WATER[3], .5))


def sandpit(ground, cx, cy, rx, ry):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            q = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if q <= 1:
                c = SAND[3] if q > .78 and y < cy else SAND[1] if (x * 5 + y * 3) % 7 else SAND[2]
                F.px(ground, x, y, c)


# ------------------------------------------------------------------ new props

def kennel(roof=None, roof_out=None):
    """A dog kennel: plank walls, a curly roof, an arched door, a bone on a
    little plaque over it."""
    roof, roof_out = roof or R.RED, roof_out or R.RED_OUT
    W, Hh = 28, 27
    s = Sprite(W, Hh)
    s.box(3, 11, 24, 25, lambda x, y: PLANK[0] if y == 12 else PLANK[2] if (y - 11) % 4 == 0 else PLANK[1] if x < 19 else PLANK[2], PLANK_OUT)
    door = lambda x, y: 9 <= x <= 18 and 16 <= y <= 25 and (y >= 20 or (x + .5 - 14) ** 2 + (y + .5 - 20.5) ** 2 <= 22)
    s.part(door, lambda x, y: (56, 40, 48) if x < 13 or y > 23 else (76, 56, 62), (44, 30, 38))
    for x in range(9, 19):
        s.put(x, 25, PLANK_OUT)
    roof_ = Roof(14, 1, 15, 2, 14, power=1.1, curl=2, round_top=2)
    roof_.paint(s, roof, roof_out, T.tiles, moss=False)
    for i, (x, y) in enumerate(((11, 12), (12, 12), (13, 12), (14, 12), (15, 12), (16, 12))):   # the bone plaque
        s.put(x, y, (255, 250, 240) if 0 < i < 5 else (230, 222, 210))
    for x, y in ((10, 11), (10, 13), (17, 11), (17, 13)):
        s.put(x, y, (255, 250, 240))
    return s.img


BALL = [".kkk.", "kWrrk", "krrrk", "krRrk", ".kkk."]
BALL_PAL = {"k": (120, 40, 56), "r": (236, 88, 100), "R": (196, 60, 80), "W": (255, 200, 200)}
BONE = ["kk...kk", "kWkkkWk", ".kWWWk.", "kWkkkWk", "kk...kk"]
BONE_PAL = {"k": (150, 132, 120), "W": (255, 250, 238)}
BOWL = [".kkkkkkk.", "kbbbbbbbk", "kBBBBBBBk", ".kBBBBBk."]
BOWL_PAL = {"k": (60, 70, 120), "b": (170, 220, 246), "B": (110, 140, 220)}


def jump():
    """A little agility jump: two striped posts and a bar."""
    s = Sprite(24, 16)
    stripe = lambda x, y: (255, 255, 255) if (y // 2) % 2 else (236, 92, 104)
    for x0 in (1, 19):
        s.box(x0, 2, x0 + 3, 15, stripe, (110, 44, 60))
    s.box(4, 6, 19, 8, lambda x, y: (255, 255, 255) if (x // 3) % 2 else (96, 150, 230), (50, 70, 130))
    return s.img


def tunnel():
    """A play tunnel lying on the grass, its open end on the left."""
    s = Sprite(26, 13)
    ribs = lambda x, y: (126, 176, 240) if (x // 3) % 2 else (96, 140, 220) if y > 3 else (170, 206, 250)
    s.part(lambda x, y: 4 <= x <= 24 and 1 <= y <= 11 and not (x > 21 and ((x - 21) / 4) ** 2 + ((y - 6) / 5.5) ** 2 > 1),
           lambda x, y: ribs(x, y) if y < 9 else (70, 110, 190), (40, 60, 120))
    s.part(lambda x, y: ((x + .5 - 5) / 4.2) ** 2 + ((y + .5 - 6.5) / 5.8) ** 2 <= 1,
           lambda x, y: (44, 40, 64) if ((x + .5 - 5.5) / 2.6) ** 2 + ((y + .5 - 7) / 4) ** 2 <= 1 else (170, 206, 250), (40, 60, 120))
    return s.img


def igloo():
    """A snow-block igloo with a little arched tunnel for a door."""
    W, Hh = 36, 22
    s = Sprite(W, Hh)
    cx, base = 19.5, 21

    def blocks(x, y):
        row = (base - y) // 4
        off = 3 if row % 2 else 0
        right = x > cx + 6
        if (base - y) % 4 == 0 or (x + off) % 7 == 0:
            return SNOW[2] if not right else (176, 190, 214)
        if y < base - 14:
            return SNOW[0]
        return SNOW[1] if right else SNOW[0] if (x + y) % 9 else SNOW[1]
    s.part(lambda x, y: y <= base and ((x + .5 - cx) / 16.5) ** 2 + ((y + .5 - base) / 19.5) ** 2 <= 1, blocks, (128, 144, 178))
    tun = lambda x, y: 2 <= x <= 14 and 11 <= y <= base and (y >= 15 or (x + .5 - 8.5) ** 2 + (y + .5 - 15.5) ** 2 <= 36)
    s.part(tun, lambda x, y: SNOW[0] if (y - 11) % 4 else SNOW[2], (128, 144, 178))
    s.part(lambda x, y: 5 <= x <= 11 and 14 <= y <= base - 1 and (y >= 17 or (x + .5 - 8.5) ** 2 + (y + .5 - 17.5) ** 2 <= 10),
           lambda x, y: (52, 62, 96) if x < 9 else (72, 84, 122), (52, 62, 96))
    return s.img


def charm(kind):
    """A charm on a post: a glowing crystal that keeps the habitat cold (or warm)."""
    ramp = CRYSTAL[kind]
    s = Sprite(13, 30)
    s.box(5, 12, 7, 29, lambda x, y: R.POST[0] if x == 5 else R.POST[1], R.POST_OUT)
    s.box(3, 27, 9, 29, lambda x, y: R.POST[1], R.POST_OUT)
    gem = (lambda x, y: abs(x + .5 - 6.5) / 4.2 + abs(y + .5 - 7) / 6.2 <= 1) if kind == "frost" else \
        (lambda x, y: (x + .5 - 6.5) ** 2 + (y + .5 - 7) ** 2 <= 14)
    if kind == "sunny":
        for a in range(8):                                # the sun's rays
            for r_ in (4.6, 5.6):
                s.put(int(round(6 + math.cos(a * math.pi / 4) * r_)), int(round(6.5 + math.sin(a * math.pi / 4) * r_)), ramp[1])
    s.part(gem, lambda x, y: ramp[0] if x < 6 and y < 7 else ramp[1] if x < 7 or y < 6 else ramp[2], ramp[3])
    s.put(5, 5, (255, 255, 255)); s.put(5, 4, (255, 255, 255))
    for x, y in ((0, 3), (12, 6), (1, 11), (11, 1)):
        s.put(x, y, ramp[1])
    return s.img


def palm(seed=0, h=50):
    """A palm: a curved trunk in rings, and a crown of long fronds arching
    out and drooping at the tips, lit on top, shaded underneath."""
    rnd = random.Random(seed)
    W = 52
    s = Sprite(W, h + 2)
    lean = rnd.choice((-1, 1)) * rnd.uniform(4, 7)
    top = (W / 2 + lean, 15)
    base = (W / 2, h)

    def trunk_x(y):
        t = (base[1] - y) / (base[1] - top[1])
        return base[0] + (top[0] - base[0]) * t * t

    def tw(y):
        return 2.2 + 1.2 * (y - top[1]) / (base[1] - top[1])
    s.part(lambda x, y: top[1] - 2 <= y <= base[1] and abs(x + .5 - trunk_x(y)) <= tw(y),
           lambda x, y: (150, 104, 70) if (y + int(x * .5)) % 4 == 0 else (226, 186, 128) if x + .5 < trunk_x(y) - .6
           else (196, 150, 100) if x + .5 < trunk_x(y) + 1 else (164, 118, 80), (96, 64, 50))
    leaf = [(168, 222, 120), (110, 186, 96), (72, 146, 86), (40, 98, 70)]
    cx, cy = top
    angles = [math.pi + .25, math.pi * .8, math.pi * .62, -math.pi * .5 - .35, -math.pi * .5 + .35, math.pi * .38, -.25,
              math.pi * 1.2 - .1, -math.pi * .2 + .15]
    fronds = [(a + rnd.uniform(-.1, .1), rnd.uniform(17, 22)) for a in angles]
    # back fronds (pointing up) first, then the long drooping side ones in front
    for ang, L in sorted(fronds, key=lambda f: math.sin(f[0])):
        dx, dy = math.cos(ang), math.sin(ang)
        pts = []
        for k in range(30):
            t = k / 29
            pts.append((cx + dx * L * t, cy + dy * L * t * .7 + L * .55 * t * t, t))

        def inside(x, y, pts=pts):
            for px_, py_, t in pts:
                w = 3.2 * (1 - t) ** .8 + .7
                if (x + .5 - px_) ** 2 + (y + .5 - py_) ** 2 <= w * w:
                    return True
            return False

        def col(x, y, pts=pts):
            best = min(pts, key=lambda p: (x + .5 - p[0]) ** 2 + (y + .5 - p[1]) ** 2)
            above = y + .5 < best[1] - .4
            if above:
                return leaf[0] if best[2] < .75 else leaf[1]
            return leaf[2] if (x + y) % 3 else leaf[1]
        s.part(inside, col, leaf[3])
        for px_, py_, t in pts[6::5]:                     # nicks between the leaflets along the underside
            s.put(int(px_), int(py_ + 3.2 * (1 - t) + .5), (0, 0, 0, 0))
    for dx, dy in ((-3, 2), (0, 4), (3, 2)):              # coconuts
        s.part(lambda x, y, dx=dx, dy=dy: (x + .5 - cx - dx) ** 2 + (y + .5 - cy - dy) ** 2 <= 3.2,
               lambda x, y, dx=dx: (176, 120, 70) if x < cx + dx else (130, 86, 56), (80, 52, 40))
    return s.img


def hibiscus(seed=0):
    """A round tropical bush in flower: big pink blooms with yellow hearts."""
    rnd = random.Random(seed)
    img = F.bush(seed, 0, size=.8)
    pinks = [((255, 150, 186), (232, 92, 140)), ((255, 120, 120), (214, 70, 92)), ((255, 196, 120), (236, 140, 70))]
    pk = pinks[seed % len(pinks)]
    spots = []
    for _ in range(60):
        x, y = rnd.randrange(3, img.width - 3), rnd.randrange(3, img.height - 4)
        if all(img.getpixel((x + dx, y + dy))[3] for dx in (-1, 0, 1) for dy in (-1, 0, 1)) and \
                all(abs(x - a) > 4 or abs(y - b) > 3 for a, b in spots):
            spots.append((x, y))
        if len(spots) == 5:
            break
    for x, y in spots:
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            img.putpixel((x + dx, y + dy), rgba(pk[0]))
        img.putpixel((x + 1, y + 1), rgba(pk[1])); img.putpixel((x - 1, y - 1), rgba(pk[0]))
        img.putpixel((x, y), rgba((255, 226, 110)))
    return img


def steam(seed=0):
    """Three wisps of steam rising off warm water."""
    img = Image.new("RGBA", (16, 14), (0, 0, 0, 0))
    for i, x0 in enumerate((3, 8, 12)):
        for y in range(1 + i % 2 * 2, 13 - i % 2):
            x = int(round(x0 + 1.3 * math.sin(y * .7 + seed + i)))
            a = int(150 * (y / 13))
            if 0 <= x < 16:
                img.putpixel((x, y), (255, 255, 255, a))
    return img


def cactus(kind=0):
    """A cactus: a round barrel with a pink flower, or a tall one with arms."""
    g = [(150, 206, 120), (104, 170, 96), (76, 134, 84)]
    out = (40, 84, 60)
    if kind == 0:
        s = Sprite(13, 13)
        s.part(lambda x, y: ((x + .5 - 6.5) / 6) ** 2 + ((y + .5 - 8) / 5) ** 2 <= 1,
               lambda x, y: g[0] if x in (3, 6) else g[2] if x in (5, 8, 10) else g[1], out)
        for x, y, c in ((5, 2, (255, 170, 200)), (6, 2, (255, 214, 230)), (7, 2, (255, 170, 200)), (6, 3, (240, 120, 160)),
                        (5, 3, (240, 120, 160)), (7, 3, (240, 120, 160)), (6, 1, (240, 120, 160))):
            s.put(x, y, c)
        return s.img
    s = Sprite(17, 24)
    body = lambda x, y: (6 <= x <= 10 and 2 <= y <= 23 and not ((x in (6, 10)) and y == 2)) or \
        (1 <= x <= 4 and 8 <= y <= 15 and not (x in (1, 4) and y == 8)) or (2 <= x <= 6 and 13 <= y <= 15) or \
        (12 <= x <= 15 and 5 <= y <= 12 and not (x in (12, 15) and y == 5)) or (10 <= x <= 14 and 10 <= y <= 12)
    s.part(body, lambda x, y: g[0] if x in (2, 7, 13) else g[2] if x in (10, 4, 15) else g[1], out)
    for x, y in ((8, 5), (8, 9), (8, 13), (8, 17), (3, 11), (14, 8)):
        s.put(x, y, (232, 240, 200))
    s.put(13, 4, (255, 170, 200)); s.put(14, 4, (240, 120, 160)); s.put(13, 3, (240, 120, 160))
    return s.img


def hammock():
    """A striped hammock slung between two posts."""
    s = Sprite(42, 22)
    for x0 in (1, 37):
        s.box(x0, 2, x0 + 3, 21, lambda x, y: R.POST[0] if x == x0 + 1 else R.POST[1], R.POST_OUT)
    sag = lambda x: 7 + 7 * math.sin(math.pi * (x - 5) / 32)
    cloth = lambda x, y: 6 <= x <= 36 and sag(x) - 1.6 <= y <= sag(x) + 1.6
    s.part(cloth, lambda x, y: (255, 236, 220) if ((x - 6) // 4) % 2 else (240, 140, 170), (150, 76, 100))
    for x in range(4, 7):
        s.put(x, 5 + (x - 4), (150, 120, 100))
    for x in range(36, 39):
        s.put(x, 7 - (x - 36), (150, 120, 100))
    return s.img


def burrow():
    """The fennec's burrow: a sandy mound with a round dark doorway."""
    s = Sprite(30, 15)
    s.part(lambda x, y: ((x + .5 - 15) / 14) ** 2 + ((y + .5 - 14.5) / 11) ** 2 <= 1 and y < 15,
           lambda x, y: SAND[0] if y < 8 and x < 15 else SAND[1] if y < 11 else SAND[2], SH.SAND_OUT)
    s.part(lambda x, y: ((x + .5 - 14) / 5) ** 2 + ((y + .5 - 14.5) / 5.5) ** 2 <= 1 and y < 15,
           lambda x, y: (70, 50, 46) if x < 15 else (92, 68, 60), (60, 42, 40))
    return s.img


def duck_house():
    """A duck house on its own little raft, a round door and a blue roof."""
    s = Sprite(26, 26)
    s.box(1, 20, 24, 24, lambda x, y: PLANK[0] if y == 21 else PLANK[1] if (x - 1) % 5 else PLANK[2], PLANK_OUT)
    s.box(6, 11, 19, 20, lambda x, y: R.CREAM[1] if x < 16 else R.CREAM[2], R.CREAM_OUT)
    s.part(lambda x, y: (x + .5 - 12.5) ** 2 + (y + .5 - 17) ** 2 <= 7.5, lambda x, y: (60, 46, 56), (60, 46, 56))
    for x in range(10, 16):
        s.put(x, 20, PLANK[0])
    roof = Roof(12.5, 2, 13, 2, 11, power=1.1, curl=2, round_top=2)
    roof.paint(s, R.SKY_ROOF, R.SKY_ROOF_OUT, T.tiles, moss=False)
    for x in range(0, 26, 3):
        s.put(x, 25, (208, 236, 246))
    return s.img


# ------------------------------------------------------------------ painting

def put(props, img, x, base, ground=None, sh=None):
    """A prop with its foot centred on x at base, a soft shadow under it."""
    img = getattr(img, "img", img)
    if ground is not None and sh:
        shade(ground, (x - sh, base - 2, x + sh, base + 2))
    props.append((img, int(x - img.width // 2), int(base - img.height + 1), int(base)))


def animal(name, mood="open"):
    """A friend's sprite, tagged with who it is so a map export can lift it
    out and put the friend there only once it lives here."""
    if name in MINE:
        from world import minefriends as MF
        img = MF.slot_sprite(name)
    elif name in NF.BREEDS:
        img = render(NF.pup(name, mood), NF.pup_pal(name))
    elif name == "duckling":
        img = M.duck("duckling", 1)
    else:
        img = {"fox": lambda: render(FX.sit(), FX.PALETTE), "bunny": lambda: render(CR.bunny(mood), CR.BUNNY_PAL),
               "hedgehog": lambda: render(CR.hedgehog(mood), CR.HEDGE_PAL),
               "redpanda": lambda: render(CR.redpanda(mood), CR.PANDA_PAL),
               "goat": lambda: render(CR.goat(mood), CR.GOAT_PAL), "kid": lambda: render(CR.goat(mood), KID_PAL),
               "cottontail": lambda: render(cottontail(mood), COTTON_PAL),
               "hoglet": lambda: render(CR.hedgehog(mood), HOGLET_PAL),
               "alpaca": lambda: render(NF.alpaca(mood), NF.ALPACA_PAL),
               "seal": lambda: render(NF.seal(mood), NF.SEAL_PAL), "penguin": lambda: render(NF.penguin(mood), NF.PENGUIN_PAL),
               "capybara": lambda: render(NF.capybara(mood), NF.CAPY_PAL),
               "sloth": lambda: render(NF.sloth(mood), NF.SLOTH_PAL)}[name]()
    img.who = name
    return img


# a second goat kid for the paddock: black and white, where Pip is caramel
KID_PAL = dict(CR.GOAT_PAL, B=(84, 78, 92), b=(60, 54, 68))
# the glade's newcomers: a wild cottontail, warm brown with a cream muzzle and
# tummy, and a hoglet as pale as a snowflake
COTTON_PAL = dict(CR.BUNNY_PAL, W=(204, 166, 128), w=(172, 134, 102), s=(140, 106, 82), P=(244, 182, 176),
                  p=(240, 156, 150), n=(196, 100, 116), C=(252, 240, 224))
HOGLET_PAL = dict(CR.HEDGE_PAL, S=(234, 220, 204), s=(180, 156, 142), t=(255, 252, 246), F=(255, 222, 210),
                  f=(240, 200, 188), n=(206, 100, 124), h=(232, 168, 156), p=(248, 150, 160))


def cottontail(mood="open"):
    """The sitting bunny, cream round the nose, down the tummy and on the toes."""
    g = [list(r) for r in CR.bunny(mood)]
    for y, xs in ((10, range(6, 9)), (11, range(5, 10)), (13, range(6, 9)), (14, range(5, 10)), (15, range(5, 10)),
                  (16, list(range(5, 10)) + [3, 11]), (17, list(range(5, 10)) + [3, 11])):
        for x in xs:
            if g[y][x] == "W":
                g[y][x] = "C"
    return ["".join(r) for r in g]


def tag(img, like):
    """Carry who and pose over from the sprite this one was made from."""
    for k in ("who", "pose", "flipped"):
        if hasattr(like, k):
            setattr(img, k, getattr(like, k))
    return img


def flip(img, reg):
    img = getattr(img, "img", img)
    if reg.face > 0:
        return img
    out = tag(img.transpose(Image.FLIP_LEFT_RIGHT), img)
    if hasattr(img, "who"):
        out.flipped = True
    return out


def frost(ground, props, reg, rnd):
    fill(ground, reg, snow_col(rnd), edge=6)
    px, py = reg.at(.12, .1)
    prx, pry = max(18, reg.rx * .48), max(12, min(reg.ry * .24, reg.rx * .4))
    water = ice_pool(ground, px, py, prx, pry)
    for i, (u, v, h) in enumerate(((-.78, -.78, 46), (-.3, -.9, 40), (.3, -.84, 44), (.78, -.72, 38), (-.9, -.2, 42),
                                   (-.86, .5, 36), (-.55, -.55, 34), (-.62, .82, 40))):
        x, b = reg.at(u, v)
        t = SH.pine(400 + i * 7 + reg.seed, h, snow=True)
        put(props, t, x, b, ground, 8)
    x, b = reg.at(-.42, -.32)
    put(props, igloo(), x, b, ground, 15)
    for i, (dx, dy, w) in enumerate(((-prx - 6, 2, 16), (prx + 4, -4, 14), (prx * .4, pry + 6, 12))):
        put(props, snow_cap(RG.rock(510 + i, w, int(w * .7), moss=False)), px + dx, py + dy, ground, w // 2)
    x, b = reg.at(.5, .66)
    put(props, RG.snowman(), x, b, ground, 7)
    x, b = reg.at(.8, .38)
    put(props, charm("frost"), x, b, ground, 4)
    put(props, flip(animal("seal"), reg), px - prx * .35, py + pry + 8)
    x, b = reg.at(-.2, -.2)
    put(props, animal("penguin"), x + 18 * reg.face, b + 2)
    x, b = reg.at(-.6, .2)
    put(props, flip(animal("snowleopard"), reg), x, b)              # the snow leopard cub from the mine
    return water


def bath(props, ground, sx, sy, who="capybara"):
    """A friend sitting in warm water up to its chest, steam drifting off."""
    teal = (214, 246, 240)
    img = animal(who)
    img = tag(img.crop((0, 0, img.width, img.height - 6)), img)
    img.pose = "bath"
    for x in range(img.width):
        if img.getpixel((x, img.height - 1))[3]:
            img.putpixel((x, img.height - 1), rgba(teal if x % 3 else (170, 226, 222)))
    props.append((img, int(sx - img.width // 2), int(sy + 1 - img.height), int(sy + 1)))
    st = steam(sx)
    props.append((st, int(sx + 6), int(sy - img.height - 6), int(sy + 2)))


def pond(ground, props, reg, rnd):
    px, py = reg.at(-.08, -.12)
    prx, pry = max(24, reg.rx * .66), max(16, min(reg.ry * .44, reg.rx * .6))
    water = F.pond(ground, px, py, prx, pry)
    ws = sorted(water)
    for i in range(int(prx * pry / 80)):
        x, y = rnd.choice(ws)
        if all((x + dx, y + dy) in water for dx, dy in ((-6, 0), (6, 0), (0, -4), (0, 5))):
            ground.alpha_composite(F.lily_pad(i % 3 == 0, flip=i % 2 == 1), (x - 5, y - 3))
    dx0 = int(px + prx * .55 * reg.face)                   # the jetty, out from the near side
    dx1 = int(px + prx * 1.08 * reg.face)
    dock(ground, dx0, dx1, int(py - 2), 7)
    for i in range(11):
        a = math.pi * (1.05 + i / 10 * .9) + rnd.uniform(-.1, .1)
        x, y = px + math.cos(a) * prx * 1.0, py + math.sin(a) * pry * 1.0
        put(props, F.reeds(700 + i + reg.seed, 13, 20), x, y + 2)
    for i, a in enumerate((.35, .55, 2.6)):                 # and a few on the near bank
        x, y = px + math.cos(a) * prx, py + math.sin(a) * pry
        if abs(x - (dx0 + dx1) / 2) > prx * .3:
            put(props, F.reeds(760 + i + reg.seed, 11, 16), x, y + 3)
    wl = SH.willow(21 + reg.seed)                           # the willow leans over the far bank
    put(props, wl, px - prx * .78 * reg.face, py - pry * .55, ground, 16)
    x, b = reg.at(-.82, .78)
    put(props, F.tree(820 + reg.seed, size=.96), x, b, ground, 14)
    put(props, duck_house(), px - prx * .3 * reg.face, py + pry * .3)
    put(props, flip(animal("duckling"), reg), px + .32 * prx * reg.face, py - .12 * pry)   # the pond waits for its duckling
    put(props, flip(animal("axolotl"), reg), px + .02 * prx * reg.face, py + .62 * pry)    # and the axolotl from the mine
    sx, sy = reg.at(.5, .7)
    warm_spring(ground, sx, sy, 15, 8)
    for i, (dx, dy) in enumerate(((-15, -3), (14, -4), (-17, 4), (16, 4), (0, -9))):
        put(props, RG.rock(3300 + i, 10 + i % 2 * 3, 8, moss=i % 2 == 0), sx + dx, sy + dy)
    bath(props, ground, sx - 2, sy + 1)
    for i, (u, v) in enumerate(((-.55, .62), (.1, .82), (.78, .1), (-.3, .9))):
        x, b = reg.at(u, v)
        put(props, F.flower_patch(910 + i + reg.seed, w=15, n=6), x, b)
    F.flowers(ground, rnd, reg.bbox, int(reg.rx * reg.ry / 200))
    return water


RECT = {"block": "rect"}            # what a map export should block: a fence's run along its foot
SIDE = {"block": "side"}            # a fence's side: its whole height


def fenced(props, ground, reg, x0, y0, x1, y1, kind, gap=18):
    """A fence round x0..x1, y0..y1 with a gap on the side she comes in from."""
    gy0, gy1 = int((y0 + y1) / 2 - gap / 2), int((y0 + y1) / 2 + gap / 2)
    face_x = x1 if reg.face > 0 else x0
    if kind == "picket":
        n = int((x1 - x0) // 7)
        props.append((F.picket_fence(n), x0, y0, y0 + 11, RECT))
        props.append((F.picket_fence(n), x0, y1 - 11, y1, RECT))
        for sx in (x0 - 2, x0 + n * 7 - 1):
            runs = [(y0 + 6, y1 - 4)]
            if (sx > (x0 + x1) / 2) == (reg.face > 0):
                runs = [(y0 + 6, gy0), (gy1, y1 - 4)]
            for a, b in runs:
                m = max(1, (b - a - 12) // 6)
                sf = HS.side_fence(m)
                props.append((sf, sx, a, a + sf.height - 1, SIDE))
    else:
        w = int(x1 - x0)
        props.append((R.rail_fence(w), x0, y0 - 10, y0 + 6, RECT))
        props.append((R.rail_fence(w), x0, y1 - 16, y1, RECT))
        for sx in (x0 - 1, x1 - 6):
            runs = [(y0 - 4, y1)]
            if (sx > (x0 + x1) / 2) == (reg.face > 0):
                runs = [(y0 - 4, gy0), (gy1, y1)]
            for a, b in runs:
                rs = R.rail_side(int(b - a))
                props.append((rs, sx, a, b, SIDE))


def pups(ground, props, reg, rnd):
    x0, y0 = reg.at(-.86, -.66)
    x1, y1 = reg.at(.86, .74)
    x0, x1 = min(x0, x1), max(x0, x1)
    for i, (u, v, rx_, ry_) in enumerate(((-.05, .1, .32, .16), (.32, .38, .22, .1), (.25, -.3, .24, .09))):
        cx, cy = reg.at(u, v)
        HS.worn(ground, cx, cy, reg.rx * rx_, reg.ry * ry_, seed=31 + i)
    cx, cy = reg.at(-.45, .45)
    sandpit(ground, cx, cy, min(16, reg.rx * .3), 7)
    fenced(props, ground, reg, x0, y0, x1, y1, "picket")
    roofs = [(R.RED, R.RED_OUT), (R.SKY_ROOF, R.SKY_ROOF_OUT), (F.LILAC, F.LILAC_OUT)]
    rnd.shuffle(roofs)
    for i, (u, v, roof) in enumerate(((-.5, -.3, roofs[0]), (-.5, .12, roofs[1]))):
        x, b = reg.at(u, v)
        put(props, flip(kennel(*roof), reg), x, b, ground, 12)
    x, b = reg.at(.25, -.2)
    put(props, jump(), x, b, ground, 10)
    x, b = reg.at(.32, .36)
    put(props, flip(tunnel(), reg), x, b, ground, 11)
    for img_, (u, v) in ((render(BALL, BALL_PAL), (.05, .55)), (render(BONE, BONE_PAL), (-.1, -.05)),
                         (render(BOWL, BOWL_PAL), (-.2, -.36)), (render(BALL, dict(BALL_PAL, r=(120, 170, 240), R=(80, 120, 210), k=(40, 60, 120), W=(220, 236, 255))), (.5, -.45))):
        x, b = reg.at(u, v)
        put(props, img_, x, b)
    names = ["corgi", "dalmatian", "beagle", "husky"]
    rnd.shuffle(names)
    for name, (u, v) in zip(names, ((.0, .22), (.55, .1), (-.2, .62), (.6, .62))):
        x, b = reg.at(u, v)
        put(props, flip(animal(name), reg), x, b)
    F.flowers(ground, rnd, reg.bbox, int(reg.rx * reg.ry / 400))


def paddock(ground, props, reg, rnd):
    x0, y0 = reg.at(-.86, -.62)
    x1, y1 = reg.at(.86, .76)
    x0, x1 = min(x0, x1), max(x0, x1)
    M.clover(ground, rnd, (x0, y0, x1, y1), int(reg.rx * reg.ry / 170))
    F.flowers(ground, rnd, (x0, y0, x1, y1), int(reg.rx * reg.ry / 200))
    cx, cy = reg.at(.3, .35)
    HS.worn(ground, cx, cy, reg.rx * .3, reg.ry * .14, seed=7)
    fenced(props, ground, reg, x0, y0, x1, y1, "rail")
    x, b = reg.at(-.42, -.22)
    sh_ = getattr(R.fawn_shelter(), "img", R.fawn_shelter())
    put(props, flip(sh_, reg), x, b, ground, sh_.width // 2 - 2)
    x, b = reg.at(.4, -.3)
    put(props, M.haycock(), x, b, ground, 9)
    x, b = reg.at(-.55, .5)
    put(props, R.hay_bale(), x, b, ground, 8)
    put(props, R.hay_bale(), x + 12 * reg.face, b + 3, ground, 8)
    put(props, R.trough(), cx, cy + 4, ground, 12)
    for name, (u, v) in (("alpaca", (.05, .1)), ("kid", (.55, .55)), ("alpaca", (-.2, .52))):
        x, b = reg.at(u, v)
        put(props, flip(animal(name), reg), x, b)
    for i, (u, v) in enumerate(((-.94, -.86), (.9, -.9), (-.95, .9))):
        x, b = reg.at(u, v)
        put(props, F.round_tree(860 + i + reg.seed, r=10, trunk_h=12), x, b, ground, 8)


def sunny(ground, props, reg, rnd):
    fill(ground, reg, sand_col(rnd), edge=6)
    for i, (u, v, h) in enumerate(((-.62, -.6, 50), (.4, -.78, 44), (-.78, .3, 46), (.72, .62, 40))):
        x, b = reg.at(u, v)
        put(props, palm(950 + i + reg.seed, h), x, b, ground, 8)
    x, b = reg.at(-.1, -.12)
    hm = hammock()
    put(props, hm, x, b, ground, 18)
    sl = animal("sloth")
    props.append((sl, int(x - sl.width // 2), int(b - hm.height + 8 - sl.height + 6), int(b - 1)))
    for i, (u, v, k) in enumerate(((.55, .05, 1), (-.45, .62, 0), (.15, .7, 0), (.82, -.25, 0))):
        x, b = reg.at(u, v)
        put(props, cactus(k), x, b, ground, 5)
    for i, (u, v) in enumerate(((-.78, -.12), (.12, -.6), (-.35, .36), (.6, .82))):
        x, b = reg.at(u, v)
        put(props, hibiscus(i + reg.seed), x, b, ground, 10)
    for i, (u, v) in enumerate(((.35, -.2), (-.55, -.3), (-.1, .62), (.7, -.05), (-.7, .62), (.0, -.85))):
        x, b = reg.at(u, v)
        put(props, SH.beach_grass(i + 30 + reg.seed), x, b)
    x, b = reg.at(.3, .32)
    put(props, burrow(), x, b, ground, 12)
    x, b = reg.at(.08, .44)
    put(props, flip(animal("tortoise"), reg), x, b)                 # the tortoise hatchling from the mine, basking
    x, b = reg.at(.82, .3)
    put(props, charm("sunny"), x, b, ground, 4)
    for i, (u, v) in enumerate(((.5, -.45), (-.1, .45))):
        x, b = reg.at(u, v)
        put(props, RG.rock(3400 + i, 12, 8, moss=False), x, b)


def glade(ground, props, reg, rnd):
    pts = [reg.at(1.1, .05), reg.at(.55, -.05), reg.at(.1, .12), reg.at(-.18, -.1), reg.at(-.3, -.24)]
    F.path(ground, rnd, pts, 6, box=F.path_box(pts, 6))
    F.flowers(ground, rnd, reg.bbox, int(reg.rx * reg.ry / 60))
    for i, (u, v, kind) in enumerate(((-.7, -.7, "tree"), (-.2, -.88, "pink"), (.5, -.82, "tree"), (-.88, .1, "round"),
                                      (-.8, .7, "tree"), (.75, .8, "lilac"), (.85, -.5, "round"))):
        x, b = reg.at(u, v)
        if kind == "pink":
            t = F.blossom_tree(880 + reg.seed, F.PINK, F.PINK_OUT, 1.0)
        elif kind == "lilac":
            t = F.blossom_tree(890 + reg.seed, F.LILAC, F.LILAC_OUT, .9)
        elif kind == "round":
            t = F.round_tree(870 + i + reg.seed, r=12)
        else:
            t = F.tree(870 + i + reg.seed, size=1.0)
        put(props, t, x, b, ground, 14)
    x, b = reg.at(-.3, -.3)
    put(props, flip(R.fox_den(), reg), x, b, ground, 14)
    x, b = reg.at(.3, .42)
    put(props, flip(R.hutch(), reg), x, b, ground, 14)
    x, b = reg.at(-.38, .4)
    put(props, flip(F.log(), reg), x, b, ground, 18)
    for i, (u, v) in enumerate(((.45, -.42), (-.6, .12), (.05, .72), (.62, .1))):
        x, b = reg.at(u, v)
        put(props, F.big_fern(40 + i), x, b)
    for i, (u, v, c) in enumerate(((.15, -.55, "pink"), (-.12, .6, "blue"), (.58, .6, "red"))):
        x, b = reg.at(u, v)
        put(props, F.mushroom_cluster(60 + i, c), x, b)
    for i, (u, v) in enumerate(((-.05, -.45), (.4, -.12), (-.6, -.05), (.1, .32), (-.25, .78))):
        x, b = reg.at(u, v)
        put(props, F.flower_patch(930 + i + reg.seed, w=15, n=6), x, b)
    x, b = reg.at(.6, -.22)
    put(props, F.boulder(77, 20, 14), x, b, ground, 10)
    for name, (u, v) in (("cottontail", (.05, .02)), ("hoglet", (.42, .7)), ("fox", (-.05, -.2))):
        x, b = reg.at(u, v)
        put(props, flip(animal(name), reg), x, b)

# ------------------------------------------------------------------ the grotto
# Cool grey-green stone, darker and mossier than the ridge's granite.
GSTONE = {(206, 208, 216): (172, 184, 178), (170, 172, 186): (138, 152, 150), (136, 138, 156): (108, 120, 126),
          (104, 106, 128): (82, 92, 106), (62, 62, 84): (44, 50, 64)}
HOLLOW = [(22, 20, 32), (34, 30, 46), (50, 44, 62)]
EARTH = [(152, 112, 80), (124, 88, 64), (96, 66, 52), (70, 48, 42)]


def recolour(img, table):
    img = img.copy()
    p = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = p[x, y]
            if a and (r, g, b) in table:
                p[x, y] = rgba(table[(r, g, b)])
    return img


def grotto_rock():
    """The grotto: a mossy heap of boulders round a cool, dark hollow, roots
    hanging over its mouth. info["hang"]: the top middle of the hollow, where
    the bat pup hooks its toes."""
    W, H = 78, 58
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    stone = lambda seed, w, h, moss=True: recolour(RG.rock(seed, w, h, moss=moss), GSTONE)
    for seed, x, y, w, h, moss in ((1, 4, 6, 36, 28, True), (2, 36, 0, 40, 32, True), (3, 20, 2, 34, 22, True)):
        img.alpha_composite(stone(5200 + seed, w, h, moss), (x, y))
    # the hollow: a tall round-topped mouth, dark all the way in, a little lighter at its floor
    hx0, hx1, top, base = 25, 53, 24, H - 1
    cx, r = (hx0 + hx1) / 2, (hx1 - hx0) / 2
    p = img.load()
    mouth = {(x, y) for y in range(top, base + 1) for x in range(hx0, hx1 + 1)
             if y >= top + r or (x + .5 - cx) ** 2 + (y + .5 - top - r) ** 2 <= r * r}
    for (x, y) in mouth:
        edge = any((x + a, y + b) not in mouth for a, b in ((1, 0), (-1, 0), (0, -1)))
        k = (y - top) / (base - top)
        c = (44, 50, 64) if edge else HOLLOW[0] if k < .55 else HOLLOW[1] if k < .85 else HOLLOW[2]
        if not edge and abs(x + .5 - cx) > r - 3 and k < .9:           # the inside of the rim, in shadow
            c = HOLLOW[1]
        p[x, y] = rgba(c)
    # the boulders either side of the mouth, and the lintel over it
    for seed, x, y, w, h in ((4, 0, 26, 30, 32), (5, 48, 24, 30, 34)):
        img.alpha_composite(stone(5200 + seed, w, h), (x, y))
    lintel = stone(5206, 38, 16)
    img.alpha_composite(lintel, (20, 14))
    # roots and ivy trailing down over the top of the mouth
    leaf = [(108, 164, 88), (78, 132, 76), (150, 196, 104)]
    for i, (x, n) in enumerate(((27, 7), (31, 4), (46, 6), (50, 9))):
        for k in range(n):
            y = 27 + k
            if 0 <= y < H and p[x, y][3]:
                p[x, y] = rgba(leaf[(k + i) % 2] if k % 3 else leaf[2])
        p[x + (1 if i % 2 else -1), 27 + n - 1] = rgba(leaf[0])
    # moss along the boulders' tops and in the cracks low down
    for x in range(W):
        col = [y for y in range(H) if p[x, y][3] and p[x, y][:3] in (rgba(GSTONE[(206, 208, 216)])[:3], rgba(GSTONE[(170, 172, 186)])[:3])]
        if col and (x * 7) % 5 < 3:
            y = col[-1]
            if y > 40 and p[x, y][3]:
                p[x, y] = rgba(leaf[1])
    info = {"hang": (int(cx), top + 3)}
    return img, info


def molehill(seed=0, w=13, h=7):
    """A little dome of fresh dark earth, lit on top, crumbs round its foot."""
    rnd = random.Random(seed)
    s = Sprite(w + 4, h + 1)
    cx = (w + 4) / 2
    dome = lambda x, y: ((x + .5 - cx) / (w / 2)) ** 2 + ((y + .5 - h - .2) / h) ** 2 <= 1 and y <= h
    s.part(dome, lambda x, y: EARTH[0] if y < h * .45 and x < cx + 1 else EARTH[1] if x < cx + 2 else EARTH[2], EARTH[3])
    for i in range(3):                                   # clods
        x, y = rnd.randint(int(cx - w / 3), int(cx + w / 4)), rnd.randint(2, h - 2)
        if s.get(x, y)[3]:
            s.put(x, y, EARTH[2]); s.put(x - 1, y - 1, EARTH[0])
    for x in (0, 1, w + 2, w + 3):
        if rnd.random() < .7:
            s.put(x, h, EARTH[2])
    return s.img


def cairn(seed=0):
    """Three flat stones stacked up: a rock garden's little tower."""
    s = Image.new("RGBA", (14, 17), (0, 0, 0, 0))
    for i, (w, h, y) in enumerate(((14, 7, 10), (11, 6, 5), (8, 5, 0))):
        st = recolour(RG.rock(5300 + seed * 3 + i, w, h, moss=i == 2), GSTONE)
        s.alpha_composite(st, ((14 - w) // 2 + (i == 1), y))
    return s


def drip_pool(ground, cx, cy, rx, ry):
    """A small still pool, dark and cool, a mossy stone lip round it and a
    ring where a drip just fell. Returns the water pixels."""
    deep = [(196, 232, 236), (104, 168, 182), (68, 126, 148), (48, 92, 118)]
    pts = {(x, y) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) for x in range(int(cx - rx) - 1, int(cx + rx) + 2)
           if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 + .08 * math.sin(x * .7)}
    for (x, y) in pts:
        q = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
        c = deep[3] if (x, y - 1) not in pts or (x, y - 2) not in pts else deep[2] if q < .5 else deep[1]
        F.px(ground, x, y, c)
    for (x, y) in pts:
        if (x, y - 1) not in pts:
            F.px(ground, x, y - 1, (96, 104, 112)); F.px(ground, x, y - 2, (126, 150, 120))
        if (x, y + 1) not in pts:
            F.px(ground, x, y + 1, (140, 160, 150))
    for a in range(16):                                # the ring
        x, y = cx - 2 + math.cos(a / 16 * 2 * math.pi) * 4, cy + .5 + math.sin(a / 16 * 2 * math.pi) * 2
        if (int(x), int(y)) in pts:
            F.px(ground, int(x), int(y), deep[0] if a % 3 else deep[1])
    return pts


def grotto_col(ground, rnd):
    """Moss over cool stone: the grass that's there, deeper and cooler, flecked."""
    def col(x, y):
        n = math.sin(x * .11 + y * .07) + math.sin(x * .05 - y * .12 + 1.3)
        r, g, b, _ = ground.getpixel((x, y))
        c = mix((r, g, b), (70, 124, 92), .34 if n > .2 else .24)
        return mix(c, (170, 210, 140), .4) if (x * 13 + y * 7) % 29 == 0 else c
    return col


def flagstones(ground, reg, rnd, n):
    """Flat stepping stones half sunk in the moss: lit along the top, a dark lip below."""
    placed = []
    for _ in range(n * 6):
        if len(placed) >= n:
            break
        u, v = rnd.uniform(-.8, .85), rnd.uniform(-.1, .9)
        cx, cy = reg.at(u, v)
        rx, ry = rnd.uniform(3.5, 6), rnd.uniform(2.2, 3.4)
        if any(abs(cx - a) < rx + b + 3 and abs(cy - c) < ry + d + 3 for a, c, b, d in placed) or reg.depth(cx, cy) < 10:
            continue
        placed.append((cx, cy, rx, ry))
        pts = {(x, y) for y in range(int(cy - ry) - 1, int(cy + ry) + 2) for x in range(int(cx - rx) - 1, int(cx + rx) + 2)
               if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1}
        for (x, y) in pts:
            c = (156, 166, 162)
            if (x, y - 1) not in pts or ((x - 1, y) not in pts and y < cy):
                c = (184, 194, 186)
            if (x, y + 1) not in pts or ((x + 1, y) not in pts and y > cy - 1):
                c = (112, 122, 124)
            F.px(ground, x, y, c)
        for x in range(int(cx - rx) + 1, int(cx + rx)):           # moss creeping onto the lower edge
            if (x, int(cy + ry)) in pts and (x * 5) % 7 < 2:
                F.px(ground, x, int(cy + ry), (96, 150, 98))


def grotto(ground, props, reg, rnd):
    fill(ground, reg, grotto_col(ground, rnd), edge=6)
    flagstones(ground, reg, rnd, 11)
    # the rock with its hollow, at the back, and the bat pup hanging just inside
    x, b = reg.at(-.32, -.28)
    rock, info = grotto_rock()
    rock = flip(rock, reg) if reg.face < 0 else rock
    put(props, rock, x, b, ground, 30)
    hx = x - rock.width // 2 + (info["hang"][0] if reg.face > 0 else rock.width - 1 - info["hang"][0])
    bat = animal("batpup")
    bat.pose = "hang"
    props.append((bat, int(hx - bat.width // 2), int(b - rock.height + 1 + info["hang"][1]), int(b - rock.height + 1 + info["hang"][1] + bat.height - 1)))
    # ferns and glowcaps along its foot
    for i, (dx, dy) in enumerate(((-36, 2), (35, 3), (-22, 6), (24, 7))):
        put(props, F.big_fern(70 + i + reg.seed), x + dx * reg.face, b + dy)
    for i, (dx, dy) in enumerate(((-30, 9), (31, 10))):
        put(props, F.mushroom_cluster(80 + i, "blue"), x + dx * reg.face, b + dy)
    # the dripping pool, with a mossy stone leaning over it
    px_, py_ = reg.at(.3, .3)
    water = drip_pool(ground, px_, py_, 15, 8)
    put(props, recolour(RG.rock(5310, 20, 15, moss=True), GSTONE), px_ + 16 * reg.face, py_ - 6, ground, 9)
    put(props, recolour(RG.rock(5311, 13, 10, moss=True), GSTONE), px_ - 17 * reg.face, py_ + 3, ground, 6)
    for i, (dx, dy) in enumerate(((-8, -9), (6, 11))):
        put(props, F.reeds(790 + i + reg.seed, 9, 12), px_ + dx * reg.face, py_ + dy)
    # the molehills, on a patch of soft earth, and the mole by the middle one
    mx, mb = reg.at(.52, -.42)
    for i, (dx, dy) in enumerate(((-14, -3), (0, 4), (13, -6))):
        put(props, molehill(i + reg.seed, 12 - i, 6 + (i == 1)), mx + dx * reg.face, mb + dy)
    put(props, flip(animal("mole"), reg), mx + 1 * reg.face, mb + 9)
    # a cairn or two, boulders, and a few trees at the back
    for i, (u, v) in enumerate(((.05, -.75), (-.72, .42))):
        x2, b2 = reg.at(u, v)
        put(props, cairn(i + reg.seed), x2, b2, ground, 6)
    for i, (u, v, w) in enumerate(((.7, .15, 18), (-.15, .72, 22), (.2, -.42, 14))):
        x2, b2 = reg.at(u, v)
        put(props, F.boulder(5400 + i + reg.seed, w, int(w * .7)), x2, b2, ground, w // 2)
    for i, (u, v) in enumerate(((-.85, -.8), (.55, -.92), (-.9, .05), (.8, .75))):
        x2, b2 = reg.at(u, v)
        t = F.round_tree(940 + i + reg.seed, ramp=F.LEAF[1:] + [F.LEAF[3]], r=11) if i % 2 else F.tree(950 + i + reg.seed, size=.9)
        put(props, t, x2, b2, ground, 12)
    for i, (u, v) in enumerate(((-.5, .2), (.1, .5), (.45, .78), (-.2, -.62))):
        x2, b2 = reg.at(u, v)
        put(props, F.big_fern(60 + i + reg.seed), x2, b2)
    return water


PAINT = {"glade": glade, "pond": pond, "pups": pups, "paddock": paddock, "frost": frost, "sunny": sunny, "grotto": grotto}


def paint(kind, ground, props, reg, seed=0):
    return PAINT[kind](ground, props, reg, random.Random(seed))
