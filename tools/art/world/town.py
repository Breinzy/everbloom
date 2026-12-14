"""Bramblebrook's buildings, in the cottage's storybook style: every part on
its own layer, outlined in a dark shade of its own colour; plump roofs of
fish-scale or clay tiles with curled eaves, round-topped windows with
shutters and flower boxes, striped awnings and hanging signs.

    bakery(glow) clinic(glow) store(glow) glasshouse(glow) cottage_small(glow)
    boathouse()  -> RGBA sprites; each has .info: {"door": (x, y), "ground": y}
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F
from world import cottage as Cot
from world.paint import rgba, mix

PLASTER, PLASTER_OUT = Cot.PLASTER, Cot.PLASTER_OUT
TSTONE, TSTONE_OUT = Cot.TSTONE, Cot.TSTONE_OUT
TIMBER, TIMBER_OUT = Cot.TIMBER, Cot.TIMBER_OUT
GLASS, GLOW, GOLD, LEAVES, BLOOMS = Cot.GLASS, Cot.GLOW, Cot.GOLD, Cot.LEAVES, Cot.BLOOMS

HONEY = [(255, 226, 150), (246, 190, 92), (214, 146, 64), (170, 104, 50)]
HONEY_OUT = (110, 64, 40)
TEAL = [(176, 232, 226), (110, 196, 196), (72, 156, 164), (50, 118, 132)]
TEAL_OUT = (30, 78, 92)
BLUE = [(176, 206, 246), (120, 164, 226), (86, 124, 196), (62, 90, 160)]
BLUE_OUT = (40, 52, 110)
BERRY = [(255, 182, 182), (236, 120, 126), (198, 80, 100), (150, 56, 82)]
BERRY_OUT = (96, 36, 60)
SAGE = [(214, 236, 196), (170, 208, 156), (126, 170, 122), (94, 132, 100)]
SAGE_OUT = (54, 88, 70)
CREAM = [(255, 250, 236), (250, 238, 214), (232, 214, 186), (206, 182, 156)]
BRICK = [(236, 156, 126), (214, 122, 100), (182, 94, 84), (140, 70, 70)]
BRICK_OUT = (96, 50, 56)
PLANK = [(222, 176, 126), (196, 146, 100), (162, 114, 80), (124, 84, 62)]
PLANK_OUT = (80, 52, 44)
WHITE = [(255, 255, 255), (240, 244, 248), (214, 222, 232), (184, 194, 210)]
WHITE_OUT = (120, 128, 150)


class Sprite:
    """A sprite being painted: parts are composited onto it in order."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        self.info = {}

    def part(self, inside, color, outline):
        layer = Image.new("RGBA", (self.w, self.h), (0, 0, 0, 0))
        p = layer.load()
        m = {(x, y) for y in range(self.h) for x in range(self.w) if inside(x, y)}
        for (x, y) in m:
            edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            c = outline if edge else color(x, y)
            if c is not None:
                p[x, y] = rgba(c)
        self.img.alpha_composite(layer)

    def box(self, x0, y0, x1, y1, color, outline):
        """A part filling x0..x1, y0..y1 inclusive."""
        self.part(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, color, outline)

    def put(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.img.putpixel((int(x), int(y)), rgba(c))

    def get(self, x, y):
        return self.img.getpixel((x, y)) if 0 <= x < self.w and 0 <= y < self.h else (0, 0, 0, 0)

    def stamp(self, rows, pal, x, y):
        self.img.alpha_composite(render(check(rows), pal), (x, y))

    def darken(self, x, y, k=(.8, .78, .84)):
        if 0 <= x < self.w and 0 <= y < self.h:
            r, g, b, a = self.img.getpixel((x, y))
            if a:
                self.img.putpixel((x, y), (int(r * k[0]), int(g * k[1]), int(b * k[2]), a))


# ------------------------------------------------------------------ roofs
def scales(x, y, top, cx, ramp, hw, out):
    """Fish-scale shingles (the cottage's), lit as a whole by the roof's curve."""
    r, yy = (y - top) // 6, (y - top) % 6
    sx = (x - cx + 800 + (r % 2) * 4) % 8
    u = (x - sx + 4 - cx) / hw
    lit = 1 if u < -.4 else 0 if u < .42 else -1
    curve = (3, 4, 5, 5, 5, 5, 4, 3)[sx]
    base, under, line, hi = ((ramp[0], ramp[1], ramp[2], mix(ramp[0], (255, 255, 255), .45)) if lit > 0 else
                             (ramp[1], ramp[2], ramp[3], ramp[0]) if lit == 0 else
                             (ramp[2], ramp[3], mix(ramp[3], out, .5), ramp[1]))
    if yy == curve:
        return line
    if yy > curve:
        return under
    if (yy == 1 and sx in (2, 3)) or (yy == 2 and sx == 2):
        return hi
    return base


def tiles(x, y, top, cx, ramp, hw, out):
    """Rows of round clay tiles (barrel tiles seen end-on): each tile a little
    arch 5 wide, rows 5 tall."""
    r, yy = (y - top) // 5, (y - top) % 5
    sx = (x - cx + 800 + (r % 2) * 2) % 5
    u = (x - cx) / hw
    lit = 1 if u < -.35 else 0 if u < .45 else -1
    shade = ramp[1 - min(0, lit) * 1] if lit <= 0 else ramp[0]
    if yy == 4:
        return mix(ramp[3], out, .3) if lit < 0 else ramp[3]
    if sx == 4:
        return ramp[2] if lit >= 0 else ramp[3]
    if sx == 0 and yy < 3:
        return mix(ramp[0], (255, 255, 255), .3) if lit > 0 else ramp[0 if lit == 0 else 1]
    return shade if lit >= 0 else ramp[2]


def thatch(x, y, top, cx, ramp, hw, out):
    k = (x * 7 + (y // 3) * 13) % 11
    u = (x - cx) / hw
    lit = 0 if u < -.3 else 1 if u < .4 else 2
    if (y - top) % 6 == 5:
        return ramp[min(3, lit + 1)]
    return ramp[min(3, lit + (1 if k < 2 else 0))]


class Roof:
    """A plump roof: ridge half-width hw0 at the top, hw1 at the eaves, a bell
    curve between (power), eaves that curl up at the ends (curl)."""

    def __init__(self, cx, top, bot, hw0, hw1, power=1.7, curl=6, round_top=5):
        self.cx, self.top, self.bot, self.hw0, self.hw1 = cx, top, bot, hw0, hw1
        self.power, self.curl, self.round_top = power, curl, round_top

    def hw(self, y):
        k = (y - self.top) / max(1, self.bot - self.top)
        hw = self.hw0 + (self.hw1 - self.hw0) * (1 - (1 - k) ** self.power)
        rt = self.round_top
        if y < self.top + rt:
            d = self.top + rt - y
            hw -= rt - math.sqrt(max(0, rt * rt - d * d))
        return hw

    def bottom(self, x):
        u = abs(x + .5 - self.cx)
        tip = self.hw1 - 16
        return self.bot - (self.curl * ((u - tip) / 16) ** 2 if u > tip else 0)

    def inside(self, x, y):
        return self.top <= y <= self.bottom(x) and abs(x + .5 - self.cx) <= self.hw(y)

    def paint(self, s, ramp, out, texture=scales, moss=True, seed=1, wall=None):
        rnd = random.Random(seed)

        def col(x, y):
            if y <= self.top + 1:
                return ramp[0]
            if y >= self.bottom(x) - 2:
                return ramp[3] if y >= self.bottom(x) - 1 else ramp[2]
            return texture(x, y, self.top + 2, self.cx, ramp, self.hw(y), out)
        s.part(self.inside, col, out)
        if wall:                                   # the eaves' shadow on the wall
            x0, y0, x1, y1 = wall
            for x in range(x0 + 1, x1):
                for y in range(int(self.bottom(x)) + 1, int(self.bottom(x)) + 4):
                    if y0 <= y < y1:
                        s.darken(x, y)
        if moss:
            for x in range(int(self.cx - self.hw1) + 6, int(self.cx + self.hw1) - 5):
                yb = int(self.bottom(x))
                if rnd.random() < .5:
                    s.put(x, yb - 2, F.MOSS[1])
                    if rnd.random() < .4:
                        s.put(x, yb - 3, F.MOSS[0])
                if rnd.random() < .05:
                    s.put(x, yb - 3, rnd.choice(BLOOMS)[0])


# ------------------------------------------------------------------ walls
def wall(s, box, ramp, out, style="plaster", trim=None, seed=1):
    x0, y0, x1, y1 = box
    rnd = random.Random(seed)
    trim = trim or TIMBER

    def plaster(x, y):
        if y < y0 + 3:
            return ramp[3]
        if y < y0 + 5:
            return ramp[2]
        return ramp[1] if x > x1 - 12 else ramp[0]

    def brick(x, y):
        if y < y0 + 3:
            return ramp[3]
        row = (y - y0) // 4
        bx = (x - x0 + (row % 2) * 4) % 8
        if (y - y0) % 4 == 3 or bx == 7:
            return mix(ramp[2], out, .35)
        k = ((x - x0 + (row % 2) * 4) // 8 * 5 + row * 3) % 4
        c = ramp[0] if k == 0 else ramp[1]
        return mix(c, ramp[2], .5) if x > x1 - 10 else c

    def planks(x, y):
        if y < y0 + 3:
            return ramp[3]
        bx = (x - x0) % 6
        if bx == 5:
            return ramp[3]
        return ramp[0] if bx == 0 else ramp[1] if x < x1 - 10 else ramp[2]

    def stone(x, y):
        if y < y0 + 3:
            return ramp[3]
        row = (y - y0) // 5
        bx = (x - x0 + (row % 3) * 3) % 9
        if (y - y0) % 5 == 4 or bx == 8:
            return ramp[3]
        return ramp[0] if (y - y0) % 5 == 0 and bx < 5 else ramp[1] if x < x1 - 10 else ramp[2]

    fill = {"plaster": plaster, "timber": plaster, "brick": brick, "planks": planks, "stone": stone}[style]
    s.box(x0, y0, x1, y1, fill, out)
    if style == "timber":                          # half-timbered: posts, a beam, braces
        for x in (x0 + 1, x1 - 3):
            s.part(lambda xx, yy, x=x: x <= xx <= x + 2 and y0 + 2 <= yy <= y1 - 1,
                   lambda xx, yy, x=x: trim[0] if xx == x + 1 else trim[1], TIMBER_OUT)
        by = y0 + (y1 - y0) // 2 - 6
        s.part(lambda xx, yy: x0 + 1 <= xx <= x1 - 1 and by <= yy <= by + 2,
               lambda xx, yy: trim[0] if yy == by + 1 else trim[1], TIMBER_OUT)
    if style in ("plaster", "timber"):            # stones peeking through
        for _ in range(3):
            sx, sy = rnd.randrange(x0 + 4, x1 - 8), rnd.randrange(y0 + 10, y1 - 10)
            for dx in range(4):
                for dy in range(3):
                    e = dx in (0, 3) or dy in (0, 2)
                    s.put(sx + dx, sy + dy, ramp[3] if e else TSTONE[1] if dx < 2 else TSTONE[2])
    foundation(s, x0, x1, y1)


def foundation(s, x0, x1, y1):
    for x in range(x0, x1 + 1, 7):
        w = 7 if x + 7 <= x1 + 1 else x1 + 1 - x
        for dy in range(5):
            for dx in range(w):
                if dx in (0, w - 1) and dy in (0, 4):
                    continue
                edge = dx in (0, w - 1) or dy in (0, 4)
                c = TSTONE_OUT if edge else TSTONE[0] if dy == 1 and dx < 3 else TSTONE[1] if dx < w - 2 else TSTONE[2]
                s.put(x + dx, y1 - 4 + dy, c)


# ------------------------------------------------------------------ windows and doors
def arched_window(s, x0, y0, w, h, glow, frame=TIMBER, frame_out=TIMBER_OUT, arch=True):
    cx, r = x0 + w / 2, w / 2

    def inside(x, y):
        if y < y0 or y >= y0 + h or x < x0 or x >= x0 + w:
            return False
        return not arch or y >= y0 + r or (x + .5 - cx) ** 2 + (y + .5 - (y0 + r)) ** 2 <= r * r
    mid_x, mid_y = x0 + w // 2, y0 + (int(r) + 1 if arch else h // 2)

    def col(x, y):
        if (x in (mid_x - 1, mid_x) and w >= 12) or (x == mid_x and w < 12) or y == mid_y:
            return frame[1]
        if glow:
            return GLOW[1] if y < mid_y else GLOW[2]
        d = (x - x0) - (y - y0) * .6
        return GLASS[0] if 1 <= d <= 3 else GLASS[1] if (x - x0) < w * .6 else GLASS[2]
    s.part(inside, col, frame_out)


def round_window(s, cx, cy, r, glow, frame_out=TIMBER_OUT):
    def inside(x, y):
        return (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r

    def col(x, y):
        if abs(x + .5 - cx) < 1 or abs(y + .5 - cy) < 1:
            return TIMBER[1]
        if glow:
            return GLOW[1]
        return GLASS[0] if (x - cx) + (y - cy) < -2 else GLASS[1]
    s.part(inside, col, frame_out)


def shutters(s, x0, y0, w, h, ramp, out):
    for sx in (x0 - 5, x0 + w):
        def col(x, y, sx=sx):
            if x - sx == 2 and y0 + 3 < y < y0 + h - 2:
                return ramp[2]
            return ramp[0] if x == sx + 1 else ramp[1]
        s.part(lambda x, y, sx=sx: sx <= x < sx + 5 and y0 + 2 <= y < y0 + h, col, out)
        for dx, dy in ((1, 0), (3, 0), (1, 1), (2, 1), (3, 1), (2, 2)):    # a heart cut in each
            s.put(sx + dx, y0 + 6 + dy, out)


def flower_box(s, x0, y0, w, rnd, box=TIMBER, box_out=TIMBER_OUT):
    s.part(lambda x, y: x0 <= x < x0 + w and y0 <= y < y0 + 5, lambda x, y: box[0] if y == y0 + 1 else box[1], box_out)
    for x in range(x0 + 1, x0 + w - 1):
        s.put(x, y0 - 1, LEAVES[1 + (x % 2)])
        if rnd.random() < .5:
            s.put(x, y0 - 2, LEAVES[0])
        if rnd.random() < .25:
            s.put(x, y0 + 5, LEAVES[2])
            s.put(x, y0 + 6, LEAVES[1])
    x = x0 + 2
    while x < x0 + w - 3:
        a, b = rnd.choice(BLOOMS)
        for dx, dy, c in ((0, 0, a), (1, 0, a), (0, 1, a), (1, 1, b)):
            s.put(x + dx, y0 - 3 + dy, c)
        x += rnd.choice((3, 4))


def window(s, x0, y0, w, h, glow, rnd, shutter=None, box=True, arch=True):
    if shutter:
        shutters(s, x0, y0, w, h, *shutter)
    arched_window(s, x0, y0, w, h, glow, arch=arch)
    if box:
        flower_box(s, x0 - 2, y0 + h, w + 4, rnd)


def door(s, x0, top, w, gy, ramp, out, glow=False, window="round"):
    cx, r = x0 + w / 2, w / 2

    def ring_in(x, y):
        if y > gy or x < x0 - 2 or x >= x0 + w + 2 or y < top - 2:
            return False
        return y >= top + r or (x + .5 - cx) ** 2 + (y + .5 - (top + r)) ** 2 <= (r + 2) ** 2
    s.part(ring_in, lambda x, y: TSTONE[0] if (x + y) % 4 < 2 else TSTONE[1], TSTONE_OUT)

    def inside(x, y):
        if y > gy or x < x0 or x >= x0 + w or y < top:
            return False
        return y >= top + r or (x + .5 - cx) ** 2 + (y + .5 - (top + r)) ** 2 <= r * r

    def col(x, y):
        if (x - x0) % 5 == 0:
            return ramp[3]
        return ramp[0] if (x - x0) % 5 == 1 else ramp[1] if x < cx + 2 else ramp[2]
    s.part(inside, col, out)
    if window == "round":
        round_window(s, cx, top + r + 2, 3.2, glow, out)
    kx, ky = x0 + w - 4, top + r + 9
    for dx, dy, c in ((0, 0, GOLD[0]), (1, 0, GOLD[1]), (0, 1, GOLD[1]), (1, 1, GOLD[2])):
        s.put(kx + dx, ky + dy, c)


def steps(s, x0, w, gy):
    for dx, dy, ww in ((-3, gy + 1, w + 6), (-5, gy + 4, w + 10)):
        s.part(lambda x, y, dx=dx, dy=dy, ww=ww: x0 + dx <= x < x0 + dx + ww and dy <= y < dy + 4,
               lambda x, y, dy=dy: TSTONE[0] if y == dy + 1 else TSTONE[1], TSTONE_OUT)


def awning(s, x0, y0, w, h, c1, c2, out):
    """A striped shop awning with a scalloped edge, sloping out from the wall."""
    def inside(x, y):
        if x < x0 or x >= x0 + w or y < y0:
            return False
        if y < y0 + h - 3:
            return True
        k = (x - x0) % 6                              # scallops
        return y - (y0 + h - 3) <= (0, 1, 2, 2, 1, 0)[k]

    def col(x, y):
        stripe = ((x - x0) // 6) % 2
        base = c1 if stripe == 0 else c2
        if y < y0 + 2:
            return mix(base, (0, 0, 0), .12)
        if y >= y0 + h - 4:
            return mix(base, (0, 0, 0), .1)
        return base
    s.part(inside, col, out)


def hanging_sign(s, x, y, icon, pal, board=PLANK, board_out=PLANK_OUT, w=15, h=11, left=False):
    """A wooden board hung on two chains from an iron bracket on the wall."""
    arm = range(x - 3, x + w + 2) if not left else range(x - 1, x + w + 4)
    for ax in arm:
        s.put(ax, y, (70, 60, 74))
    s.put(x + w + 1 if not left else x - 1, y + 1, (70, 60, 74))
    for cx in (x + 2, x + w - 3):
        s.put(cx, y + 1, (120, 110, 120))
        s.put(cx, y + 2, (90, 80, 96))
    s.box(x, y + 3, x + w - 1, y + 3 + h - 1, lambda xx, yy: board[0] if yy == y + 4 else board[1] if xx < x + w - 3 else board[2], board_out)
    ih, iw = len(icon), len(icon[0])
    s.stamp(icon, pal, x + (w - iw) // 2, y + 3 + (h - ih) // 2)


def chimney(s, x, top, bottom, lean=.14):
    def lx(y):
        return round((bottom - y) * lean)

    def inside(xx, y):
        return top <= y <= bottom and x + lx(y) <= xx <= x + 8 + lx(y)

    def col(xx, y):
        k = xx - lx(y) - x
        row = (y - top) // 4
        if (y - top) % 4 == 3 or (k + (row % 2) * 3) % 6 == 0:
            return TSTONE[3]
        return TSTONE[1] if k < 5 else TSTONE[2]
    s.part(inside, col, TSTONE_OUT)
    s.part(lambda xx, y: top - 2 <= y <= top + 1 and x - 2 + lx(y) <= xx <= x + 10 + lx(y),
           lambda xx, y: TSTONE[0] if y == top - 1 else TSTONE[2], TSTONE_OUT)


def smoke_puffs(s, x, y):
    puffs = ((x, y, 2.6), (x + 3, y - 4, 3.4), (x + 9, y - 7, 3.6), (x + 14, y - 8, 2.6))
    own = {}
    for i, (cx, cy, r) in enumerate(puffs):
        for yy in range(int(cy - r) - 1, int(cy + r) + 2):
            for xx in range(int(cx - r) - 1, int(cx + r) + 2):
                if math.hypot(xx + .5 - cx, yy + .5 - cy) <= r:
                    own[(xx, yy)] = i
    for (xx, yy), i in own.items():
        cx, cy, r = puffs[i]
        dx, dy = (xx + .5 - cx) / r, (yy + .5 - cy) / r
        edge = any((xx + a, yy + b) not in own for a, b in ((1, 0), (0, 1)))
        s.put(xx, yy, (206, 200, 226) if edge else (230, 226, 244) if dx + dy > .55 else (255, 253, 255))


# ------------------------------------------------------------------ little pictures for the signs
BUN = [
    "..kkkkk..",
    ".kYYyYYk.",
    "kYWYYyYYk",
    "kYYyYYYyk",
    "kyYYYyYyk",
    ".kkkkkkk.",
]
BUN_PAL = {"k": (120, 70, 40), "Y": (246, 196, 110), "y": (214, 150, 74), "W": (255, 236, 190)}
PAW_HEART = [
    ".k.k.k.",
    "kpkpkpk",
    ".k.k.k.",
    ".kpppk.",
    "kpppppk",
    ".kpppk.",
    "..kkk..",
]
PAW_PAL = {"k": (40, 96, 104), "p": (120, 210, 200)}
LETTER = [
    "kkkkkkkkk",
    "kWwWWWwWk",
    "kWWwWwWWk",
    "kWWWwWWWk",
    "kWWWWWWWk",
    "kkkkkkkkk",
]
LETTER_PAL = {"k": (60, 70, 120), "W": (255, 252, 244), "w": (226, 90, 96)}
TULIP = [
    ".p.p.p.",
    ".ppppp.",
    ".ppppp.",
    "..ppp..",
    "...g...",
    ".g.g.g.",
    "..ggg..",
]
TULIP_PAL = {"p": (240, 120, 160), "g": (80, 150, 90)}


# ------------------------------------------------------------------ the buildings
def bakery(glow=False):
    """The Honey Bun: cream plaster under a honey roof, a pink-and-white
    awning over a big bread window, a bun on the sign, a smoking chimney."""
    rnd = random.Random(11)
    s = Sprite(112, 124)
    gy = 116
    wl = (10, 60, 101, gy)
    chimney(s, 74, 14, 46)
    # (its smoke curls up in the game: zone "smoke")
    roof = Roof(56, 22, 66, 14, 54, power=1.6, curl=5)
    wall(s, wl, CREAM, PLASTER_OUT, "plaster", seed=3)
    roof.paint(s, HONEY, HONEY_OUT, scales, seed=4, wall=wl)
    # the shop window under its awning
    arched_window(s, 16, 84, 34, 22, glow, arch=False)
    for i, x in enumerate(range(19, 48, 7)):         # loaves and buns on the sill
        s.stamp(BUN[1:], BUN_PAL, x, 100)
    flower_box(s, 14, 106, 38, rnd)
    awning(s, 12, 74, 42, 11, (255, 250, 246), (240, 136, 160), BERRY_OUT)
    door(s, 66, 82, 18, gy, BERRY, BERRY_OUT, glow)
    steps(s, 66, 18, gy)
    hanging_sign(s, 88, 70, BUN, BUN_PAL, w=15, h=10)
    arched_window(s, 44, 40, 12, 14, glow)            # a little attic window in the roof
    s.info = {"door": (75, gy + 6), "ground": gy + 2, "glow": [(33, 96, 30), (75, 100, 16)]}
    return s


def clinic(glow=False):
    """The Critter Clinic: white walls, a tall teal roof with a round window,
    a mint door, and a paw-and-heart sign."""
    rnd = random.Random(21)
    s = Sprite(104, 128)
    gy = 120
    wl = (10, 64, 93, gy)
    roof = Roof(52, 8, 70, 6, 50, power=1.25, curl=4, round_top=3)
    wall(s, wl, WHITE, WHITE_OUT, "timber", trim=TEAL, seed=5)
    roof.paint(s, TEAL, TEAL_OUT, tiles, seed=6, wall=wl)
    round_window(s, 52, 38, 7, glow, TEAL_OUT)
    window(s, 20, 84, 14, 18, glow, rnd, shutter=(Cot.MINT, Cot.MINT_OUT))
    window(s, 70, 84, 14, 18, glow, rnd, shutter=(Cot.MINT, Cot.MINT_OUT))
    door(s, 43, 86, 18, gy, Cot.MINT, Cot.MINT_OUT, glow)
    steps(s, 43, 18, gy)
    s.box(41, 72, 63, 80, lambda x, y: (255, 252, 244) if y > 73 else (236, 228, 222), TEAL_OUT)
    s.stamp(PAW_HEART, PAW_PAL, 48, 73)
    s.info = {"door": (52, gy + 6), "ground": gy + 2, "glow": [(27, 93, 16), (77, 93, 16), (52, 38, 10)]}
    return s


def store(glow=False):
    """The General Store & Post: brick and timber under a blue tiled roof, a
    green door, a striped awning over the counter, a letter on the sign."""
    rnd = random.Random(31)
    s = Sprite(124, 118)
    gy = 110
    wl = (10, 54, 113, gy)
    chimney(s, 90, 10, 40)
    roof = Roof(62, 18, 62, 34, 60, power=1.3, curl=5)
    wall(s, wl, BRICK, BRICK_OUT, "brick", seed=7)
    roof.paint(s, BLUE, BLUE_OUT, tiles, seed=8, wall=wl)
    for wx in (40, 70):                               # two dormer windows
        arched_window(s, wx, 30, 12, 13, glow)
    arched_window(s, 18, 76, 30, 22, glow, arch=False)
    awning(s, 14, 66, 38, 11, (255, 250, 240), (98, 150, 220), BLUE_OUT)
    s.box(16, 98, 50, 104, lambda x, y: PLANK[0] if y == 99 else PLANK[1], PLANK_OUT)   # the counter
    for i, (x, c) in enumerate(((19, (236, 96, 96)), (26, (255, 214, 110)), (33, (140, 200, 110)), (40, (255, 160, 90)))):
        for dx in range(5):                           # jars and parcels on the counter
            for dy in range(4):
                s.put(x + dx, 94 + dy, mix(c, (0, 0, 0), .15) if dx in (0, 4) or dy == 3 else c)
    door(s, 72, 78, 18, gy, SAGE, SAGE_OUT, glow)
    steps(s, 72, 18, gy)
    hanging_sign(s, 94, 64, LETTER, LETTER_PAL, w=15, h=10)
    s.info = {"door": (81, gy + 6), "ground": gy + 2, "glow": [(33, 87, 26), (81, 96, 14)]}
    return s


def glasshouse(glow=False):
    """June's glasshouse: white iron frames, glass panes, plants pressing on
    the glass, a pointed roof with a little weathervane flower."""
    rnd = random.Random(41)
    s = Sprite(96, 100)
    gy = 94
    x0, x1, wy = 8, 87, 52

    def body_in(x, y):
        return x0 <= x <= x1 and wy <= y <= gy
    roof = Roof(48, 16, 54, 4, 44, power=1.15, curl=0, round_top=2)

    plants = {}                                       # leafy shapes pressed against the glass
    for i in range(14):
        cx, r = x0 + 4 + i * 6 + rnd.randrange(-2, 3), rnd.uniform(5, 9)
        cy = gy - 4 - rnd.uniform(0, 10)
        for y in range(int(cy - r), gy):
            for x in range(int(cx - r), int(cx + r) + 1):
                if (x + .5 - cx) ** 2 + ((y + .5 - cy) * 1.1) ** 2 <= r * r:
                    lit = (x - cx) + (y - cy) < -r * .3
                    plants[(x, y)] = 0 if lit else 1 if (x * 3 + y * 5) % 9 else 2
    for _ in range(26):
        x, y = rnd.choice(list(plants))
        if plants[(x, y)] < 2:
            plants[(x, y)] = 3

    def pane(x, y):
        fx = (x - x0) % 10 == 0 or x == x1
        fy = (y - wy) % 12 == 0 and y < gy - 3
        if fx or fy:
            return WHITE[1] if x < 60 else WHITE[2]
        if y > gy - 3:
            return TSTONE[1]
        k = plants.get((x, y))
        if k is not None:
            if k == 3:
                return (255, 200, 220) if (x + y) % 2 else (255, 236, 150)
            c = (LEAVES[0], LEAVES[1], LEAVES[2])[k]
            return mix(c, GLOW[1], .35) if glow else mix(c, (200, 236, 240), .22)
        if glow:
            return GLOW[1] if (x + y) % 7 else GLOW[0]
        d = (x - y * .5) % 14
        return (226, 246, 248) if d < 2 else (176, 220, 222) if x < 60 else (150, 196, 204)

    def roof_pane(x, y):
        if (x - 48) % 8 == 0 or y % 9 == 0:
            return WHITE[1]
        return (196, 232, 236) if (x - y) % 13 < 2 else (164, 210, 220)
    s.part(body_in, pane, WHITE_OUT)
    s.part(roof.inside, roof_pane, WHITE_OUT)
    # the door: glass too, with a frame
    s.box(40, 66, 55, gy, lambda x, y: WHITE[1] if x in (40, 47, 48, 55) or y == 66 else (190, 228, 232) if not glow else GLOW[1], WHITE_OUT)
    for dx, dy, c in ((0, 0, (246, 150, 190)), (1, -1, (246, 150, 190)), (-1, -1, (246, 150, 190)), (0, -2, (246, 150, 190)),
                      (0, 1, (80, 150, 90)), (0, 2, (80, 150, 90))):
        s.put(48 + dx, 12 + dy, c)                   # a flower vane on the tip
    s.put(48, 15, WHITE_OUT)
    s.put(48, 14, WHITE_OUT)
    s.info = {"door": (48, gy + 4), "ground": gy + 1, "glow": [(48, 70, 30)]}
    return s


def cottage_small(glow=False):
    """Theo's family's cottage: yellow walls, a berry-red roof, a round door."""
    rnd = random.Random(51)
    s = Sprite(92, 100)
    gy = 92
    wl = (8, 48, 83, gy)
    chimney(s, 62, 8, 34)
    roof = Roof(46, 14, 54, 10, 44, power=1.6, curl=5)
    wall(s, wl, [(255, 240, 180), (252, 226, 150), (230, 196, 120), (200, 164, 100)], (140, 104, 70), "plaster", seed=9)
    roof.paint(s, BERRY, BERRY_OUT, scales, seed=10, wall=wl)
    window(s, 16, 64, 13, 15, glow, rnd, shutter=(BLUE, BLUE_OUT))
    door(s, 54, 66, 16, gy, BLUE, BLUE_OUT, glow)
    steps(s, 54, 16, gy)
    s.info = {"door": (62, gy + 6), "ground": gy + 2, "glow": [(22, 72, 14), (62, 76, 12)]}
    return s


def boathouse():
    """Bram's little boathouse at the water's edge: planks and a thatched roof."""
    s = Sprite(64, 64)
    gy = 58
    wl = (8, 28, 55, gy)
    roof = Roof(32, 6, 34, 8, 30, power=1.4, curl=3)
    wall(s, wl, PLANK, PLANK_OUT, "planks", seed=11)
    roof.paint(s, F.STRAW, F.STRAW_OUT, thatch, moss=False, wall=wl)
    s.box(22, 40, 41, gy, lambda x, y: (60, 50, 60) if y > 42 else (90, 74, 80), PLANK_OUT)
    for x in range(24, 40, 3):                         # a net hung up to dry
        s.put(x, 44, (220, 210, 190))
    s.info = {"ground": gy + 1}
    return s
