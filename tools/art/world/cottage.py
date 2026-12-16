"""The witch's cottage, storybook style: a round stone tower wearing a witch's
hat, a plump roof of rose fish-scale shingles with curled eaves, a dormer, a
crooked chimney, round-topped windows with mint shutters and flower boxes, a
heart window in the door, a lantern, a broom, and roses climbing the corner.

    cottage(glow=False) -> RGBA sprite; DOOR_AT is where the door step is.

Every part is painted on its own layer and outlined in a dark shade of its
own colour, like the rest of the world.
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F
from world.paint import rgba, mix

CW, CH = 164, 172          # sprite size
GY = 160                   # ground line under the walls

ROSE = [(255, 206, 196), (240, 160, 160), (212, 116, 132), (168, 80, 108)]
ROSE_OUT = (104, 46, 78)
HAT = [(176, 140, 222), (138, 100, 196), (104, 72, 162), (76, 50, 128)]
HAT_OUT = (46, 28, 80)
BAND = [(255, 214, 120), (232, 164, 76)]
PLASTER = [(255, 248, 230), (247, 232, 206), (228, 206, 178), (204, 178, 152)]
PLASTER_OUT = (150, 112, 100)
TSTONE = [(232, 222, 214), (204, 192, 194), (170, 156, 170), (132, 118, 140)]
TSTONE_OUT = (92, 78, 104)
TIMBER = [(196, 140, 96), (160, 108, 74), (122, 80, 58)]
TIMBER_OUT = (78, 48, 44)
MINT = [(190, 236, 206), (144, 206, 178), (104, 170, 150), (74, 132, 122)]
MINT_OUT = (44, 88, 86)
GLASS = [(230, 246, 252), (178, 218, 238), (132, 178, 214), (104, 146, 190)]
GLOW = [(255, 246, 200), (255, 226, 140), (250, 188, 100), (226, 150, 80)]
GOLD = [(255, 236, 150), (246, 196, 82), (196, 136, 52)]
LEAVES = [(132, 196, 110), (86, 154, 92), (56, 116, 80)]
BLOOMS = [((255, 176, 200), (232, 108, 150)), ((255, 250, 250), (232, 214, 232)), ((255, 226, 120), (240, 176, 70)),
          ((206, 190, 255), (150, 128, 222))]


def layer():
    return Image.new("RGBA", (CW, CH), (0, 0, 0, 0))


def part(inside, color, outline, box=(0, 0, CW, CH)):
    """A layer: pixels where inside(x, y), coloured by color(x, y), with a
    one-pixel outline round the silhouette."""
    img = layer()
    p = img.load()
    x0, y0, x1, y1 = box
    m = {(x, y) for y in range(max(0, y0), min(CH, y1)) for x in range(max(0, x0), min(CW, x1)) if inside(x, y)}
    for (x, y) in m:
        edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c = outline if edge else color(x, y)
        if c is not None:
            p[x, y] = rgba(c)
    return img


def put(img, x, y, c):
    if 0 <= x < img.width and 0 <= y < img.height:
        img.putpixel((int(x), int(y)), rgba(c))


def stamp(img, rows, pal, x, y):
    img.alpha_composite(render(check(rows), pal), (x, y))


# ------------------------------------------------------------------ the main house
WALL = (42, 88, 140, GY)                 # x0, y0, x1, y1 (inclusive)
ROOF_CX, ROOF_TOP, ROOF_BOT, ROOF_HW0, ROOF_HW1 = 92, 34, 94, 20, 62


def roof_hw(y):
    k = (y - ROOF_TOP) / (ROOF_BOT - ROOF_TOP)
    hw = ROOF_HW0 + (ROOF_HW1 - ROOF_HW0) * (1 - (1 - k) ** 1.7)       # a plump, bell-shaped roof
    if y < ROOF_TOP + 5:                                                # rounded ridge ends
        d = ROOF_TOP + 5 - y
        hw -= 5 - math.sqrt(max(0, 25 - d * d))
    return hw


def roof_bottom(x):
    u = abs(x + .5 - ROOF_CX)
    tip = ROOF_HW1 - 16
    return ROOF_BOT - (6 * ((u - tip) / 16) ** 2 if u > tip else 0)    # eaves curl up at the ends


def in_roof(x, y):
    return ROOF_TOP <= y <= roof_bottom(x) and abs(x + .5 - ROOF_CX) <= roof_hw(y)


def scales(x, y, top, cx, ramp, hw):
    """Fish-scale shingles: rows 6 tall, scales 8 wide, every other row offset
    by half a scale. Each scale is a rounded tongue with a shine top left, lit
    as a whole by where it sits on the roof's curve (hw = half width there)."""
    r, yy = (y - top) // 6, (y - top) % 6
    sx = (x - cx + 800 + (r % 2) * 4) % 8
    u = (x - sx + 4 - cx) / hw
    lit = 1 if u < -.4 else 0 if u < .42 else -1
    curve = (3, 4, 5, 5, 5, 5, 4, 3)[sx]
    base, under, line, hi = ((ramp[0], ramp[1], ramp[2], mix(ramp[0], (255, 255, 255), .45)) if lit > 0 else
                             (ramp[1], ramp[2], ramp[3], ramp[0]) if lit == 0 else
                             (ramp[2], ramp[3], mix(ramp[3], ROSE_OUT, .5), ramp[1]))
    if yy == curve:
        return line
    if yy > curve:
        return under
    if (yy == 1 and sx in (2, 3)) or (yy == 2 and sx == 2):
        return hi
    return base





def main_house(img, rnd):
    x0, y0, x1, y1 = WALL
    def wall_col(x, y):
        if y < y0 + 4:
            return PLASTER[3]                        # under the eaves
        if y < y0 + 6:
            return PLASTER[2]
        return PLASTER[1] if x > x1 - 18 else PLASTER[0]
    img.alpha_composite(part(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, wall_col, PLASTER_OUT))
    # stones peeking through the plaster
    for sx, sy, n in ((48, 134, 3), (122, 142, 2)):
        for k in range(n):
            bx, by = sx + (k % 2) * 4 + (k // 2) * 2, sy + (k // 2) * 3 + (k % 2)
            for dx in range(4):
                for dy in range(3):
                    edge = dx in (0, 3) or dy in (0, 2)
                    put(img, bx + dx, by + dy, PLASTER[3] if edge else TSTONE[1] if dx < 2 else TSTONE[2])
    # a row of round foundation stones
    for i, x in enumerate(range(x0, x1 + 1, 7)):
        w = 7 if x + 7 <= x1 + 1 else x1 + 1 - x
        for dy in range(6):
            for dx in range(w):
                corner = (dx in (0, w - 1)) and dy in (0, 5)
                if corner:
                    continue
                edge = dx in (0, w - 1) or dy in (0, 5)
                c = TSTONE_OUT if edge else TSTONE[0] if dy == 1 and dx < 3 else TSTONE[1] if dx < w - 2 else TSTONE[2]
                put(img, x + dx, y1 - 5 + dy, c)


def roof(img, rnd):
    def col(x, y):
        if y <= ROOF_TOP + 1:
            return ROSE[0]                            # ridge
        if y >= roof_bottom(x) - 2:
            return ROSE[3] if y >= roof_bottom(x) - 1 else ROSE[2]    # the eave's thickness
        return scales(x, y, ROOF_TOP + 2, ROOF_CX, ROSE, roof_hw(y))
    img.alpha_composite(part(in_roof, col, ROSE_OUT))
    # eave shadow on the wall
    p = img.load()
    x0, y0, x1, y1 = WALL
    for x in range(x0 + 1, x1):
        for y in range(int(roof_bottom(x)) + 1, int(roof_bottom(x)) + 4):
            if y0 <= y < y1 and p[x, y][3]:
                r, g, b, a = p[x, y]
                p[x, y] = (int(r * .8), int(g * .78), int(b * .84), a)
    # moss along the eaves, and a few tiny flowers in it
    for x in range(ROOF_CX - ROOF_HW1 + 6, ROOF_CX + ROOF_HW1 - 5):
        yb = int(roof_bottom(x))
        if rnd.random() < .55:
            put(img, x, yb - 2, F.MOSS[1])
            if rnd.random() < .4:
                put(img, x, yb - 3, F.MOSS[0])
        if rnd.random() < .06:
            c = rnd.choice(BLOOMS)
            put(img, x, yb - 3, c[0])
    for x, y in ((70, 60), (104, 46), (118, 74), (64, 80)):          # moss tufts on the shingles
        for dx, dy, c in ((0, 0, F.MOSS[1]), (1, 0, F.MOSS[0]), (2, 0, F.MOSS[1]), (1, -1, F.MOSS[0]), (3, 1, F.MOSS[2])):
            put(img, x + dx, y + dy, c)


def chimney(img):
    def lean(y):                                      # crooked: it leans a little as it rises
        return round((56 - y) * .16)
    def inside(x, y):
        return 18 <= y <= 60 and 122 + lean(y) <= x <= 132 + lean(y)
    def col(x, y):
        xx = x - lean(y) - 122
        row = (y - 18) // 4
        if y <= 22:
            return TSTONE[3] if y == 22 else TSTONE[0]
        if (y - 18) % 4 == 3 or (xx + (row % 2) * 3) % 6 == 0:
            return TSTONE[3]
        return TSTONE[1] if xx < 6 else TSTONE[2]
    img.alpha_composite(part(inside, col, TSTONE_OUT))
    cap = part(lambda x, y: 16 <= y <= 19 and 120 + lean(y) <= x <= 134 + lean(y),
               lambda x, y: TSTONE[0] if y == 17 else TSTONE[2], TSTONE_OUT)
    img.alpha_composite(cap)


def smoke(img, x=134, y=11):
    """Soft puffs curling up from the chimney (the game animates its own)."""
    puffs = ((x, y, 3.2), (x + 4, y - 5, 4.2), (x + 11, y - 9, 4.6), (x + 18, y - 10, 3.6), (x + 23, y - 9, 2.4))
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
        c = (206, 200, 226) if edge else (230, 226, 244) if dx + dy > .55 else (255, 253, 255)
        if yy >= 0:
            put(img, xx, yy, c)


def dormer(img, rnd):
    cx, top, bot = ROOF_CX, 52, 74
    # its face: a little plaster gable with an arched window
    def face_in(x, y):
        return top + 6 <= y <= bot and abs(x + .5 - cx) <= 10
    img.alpha_composite(part(face_in, lambda x, y: PLASTER[2] if y < top + 9 else PLASTER[0], PLASTER_OUT))
    arched_window(img, cx - 5, top + 11, 10, 12, glow=False)
    # its round cap of shingles
    def cap_in(x, y):
        return top <= y <= top + 9 and ((x + .5 - cx) / 13) ** 2 + ((y + .5 - (top + 10)) / 10) ** 2 <= 1
    def cap_col(x, y):
        return ROSE[3] if y >= top + 8 else scales(x, y, top + 1, cx, ROSE, 13)
    img.alpha_composite(part(cap_in, cap_col, ROSE_OUT))


# ------------------------------------------------------------------ windows, door and trimmings
GLOW_ON = False


def arched_window(img, x0, y0, w, h, glow=None):
    """Round-topped window, w wide and h tall, cross mullions, glass with a
    diagonal shine (or a warm glow at night)."""
    glow = GLOW_ON if glow is None else glow
    cx, r = x0 + w / 2, w / 2
    def inside(x, y):
        if y < y0 or y >= y0 + h or x < x0 or x >= x0 + w:
            return False
        return y >= y0 + r or (x + .5 - cx) ** 2 + (y + .5 - (y0 + r)) ** 2 <= r * r
    mid_x, mid_y = x0 + w // 2, y0 + int(r) + 1
    def col(x, y):
        if x in (mid_x - 1, mid_x) and w >= 12 or x == mid_x and w < 12 or y == mid_y:
            return TIMBER[1]
        if glow:
            return GLOW[1] if y < mid_y else GLOW[2]
        d = (x - x0) - (y - y0) * .6
        return GLASS[0] if 1 <= d <= 3 else GLASS[1] if (x - x0) < w * .6 else GLASS[2]
    img.alpha_composite(part(inside, col, TIMBER_OUT))
    if glow:
        put(img, x0 + 2, y0 + int(r), GLOW[0])


def shutter(img, x0, y0, w, h):
    def col(x, y):
        if (x - x0) == w // 2 and y0 + 2 < y < y0 + h - 2:
            return MINT[2]
        return MINT[0] if x == x0 + 1 else MINT[1]
    img.alpha_composite(part(lambda x, y: x0 <= x < x0 + w and y0 <= y < y0 + h, col, MINT_OUT))
    hx, hy = x0 + w // 2 - 1, y0 + 4                  # a heart cut into each shutter
    for dx, dy in ((0, 0), (2, 0), (0, 1), (1, 1), (2, 1), (1, 2)):
        put(img, hx + dx, hy + dy, MINT_OUT)


def flower_box(img, x0, y0, w, rnd):
    img.alpha_composite(part(lambda x, y: x0 <= x < x0 + w and y0 <= y < y0 + 5,
                             lambda x, y: TIMBER[0] if y == y0 + 1 else TIMBER[1], TIMBER_OUT))
    for x in range(x0 + 1, x0 + w - 1):               # leaves spilling over the edge
        put(img, x, y0 - 1, LEAVES[1 + (x % 2)])
        if rnd.random() < .5:
            put(img, x, y0 - 2, LEAVES[0])
        if rnd.random() < .25:
            put(img, x, y0 + 5, LEAVES[2]); put(img, x, y0 + 6, LEAVES[1])
    x = x0 + 2
    while x < x0 + w - 3:                             # blooms
        a, b = rnd.choice(BLOOMS)
        for dx, dy, c in ((0, 0, a), (1, 0, a), (0, 1, a), (1, 1, b)):
            put(img, x + dx, y0 - 3 + dy, c)
        x += rnd.choice((3, 4))


def window(img, x0, y0, rnd, w=16, h=20):
    shutter(img, x0 - 5, y0 + 2, 5, h - 2)
    shutter(img, x0 + w, y0 + 2, 5, h - 2)
    arched_window(img, x0, y0, w, h)
    flower_box(img, x0 - 3, y0 + h, w + 6, rnd)


DOOR = (82, 114, 22)                                  # x0, top, width; bottom at GY


def door(img):
    x0, top, w = DOOR
    cx, r = x0 + w / 2, w / 2
    # a ring of stones round the arch
    def ring_in(x, y):
        if y > GY or x < x0 - 3 or x >= x0 + w + 3 or y < top - 3:
            return False
        return y >= top + r or (x + .5 - cx) ** 2 + (y + .5 - (top + r)) ** 2 <= (r + 3) ** 2
    def ring_col(x, y):
        a = math.atan2(y + .5 - (top + r), x + .5 - cx)
        k = int((a + math.pi) / (math.pi / 7)) if y < top + r else (y - top) // 4
        return TSTONE[0] if k % 2 else TSTONE[1]
    img.alpha_composite(part(ring_in, ring_col, TSTONE_OUT))
    def inside(x, y):
        if y > GY or x < x0 or x >= x0 + w or y < top:
            return False
        return y >= top + r or (x + .5 - cx) ** 2 + (y + .5 - (top + r)) ** 2 <= r * r
    def col(x, y):
        if (x - x0) % 5 == 0:
            return MINT[3]                            # plank seams
        return MINT[0] if (x - x0) % 5 == 1 else MINT[1] if x < cx + 3 else MINT[2]
    img.alpha_composite(part(inside, col, MINT_OUT))
    # a heart-shaped window
    hx, hy = int(cx) - 4, top + 9
    heart = [".gg.gg.", "ggggggg", "ggggggg", ".ggggg.", "..ggg..", "...g..."]
    for j, row in enumerate(heart):
        for i, ch in enumerate(row):
            if ch == "g":
                c = (GLOW[1] if j < 3 else GLOW[2]) if GLOW_ON else (GLASS[0] if i + j < 4 else GLASS[1] if i < 5 else GLASS[2])
                put(img, hx + i, hy + j, c)
    for (i, j) in ((0, 1), (6, 1), (3, 0), (0, 2), (6, 2), (1, 3), (5, 3), (2, 4), (4, 4), (3, 5)):
        pass
    for j, row in enumerate(heart):                   # its frame
        for i, ch in enumerate(row):
            if ch == "g":
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ii, jj = i + dx, j + dy
                    if not (0 <= jj < len(heart) and 0 <= ii < 7 and heart[jj][ii] == "g"):
                        put(img, hx + ii, hy + jj, MINT_OUT)
    # iron hinges, a gold knob
    for hy2 in (top + 18, GY - 9):
        for x in range(x0 + 1, x0 + 7):
            put(img, x, hy2, (70, 60, 74))
        put(img, x0 + 6, hy2 + 1, (70, 60, 74))
    kx, ky = x0 + w - 5, top + 26
    for dx, dy, c in ((0, 0, GOLD[0]), (1, 0, GOLD[1]), (0, 1, GOLD[1]), (1, 1, GOLD[2])):
        put(img, kx + dx, ky + dy, c)


def steps(img):
    x0, top, w = DOOR
    for i, (dx, dy, ww) in enumerate(((-4, GY + 1, w + 8), (-6, GY + 4, w + 12))):
        img.alpha_composite(part(lambda x, y, dx=dx, dy=dy, ww=ww: x0 + dx <= x < x0 + dx + ww and dy <= y < dy + 4,
                                 lambda x, y, dy=dy: TSTONE[0] if y == dy + 1 else TSTONE[1], TSTONE_OUT))
    for x in range(x0 + 1, x0 + w - 1):               # a pink welcome mat on the top step
        for y in (GY + 1, GY + 2):
            put(img, x, y, (236, 140, 170) if (x + y) % 3 else (250, 196, 210))


LANTERN = [
    "..k..",
    ".kkk.",
    "kGGGk",
    "kGWGk",
    "kGGGk",
    "kgggk",
    ".kkk.",
    "..k..",
]
PAW_SIGN = [
    "..k.........k..",
    "..k.........k..",
    "kkkkkkkkkkkkkkk",
    "kWWWWWWWWWWWWwk",
    "kWWWWWpWpWWWWwk",
    "kWWWWpWWWpWWWwk",
    "kWWWWWWpWWWWWwk",
    "kWWWWWpppWWWWwk",
    "kWWWWWpppWWWWwk",
    "kwwwwwwwwwwwwdk",
    "kkkkkkkkkkkkkkk",
]
STAR = [
    "...k...",
    "..kYk..",
    "kkkYkkk",
    "kYYWYYk",
    ".kYYYk.",
    ".kYkYk.",
    ".kk.kk.",
]
POT = [
    "..a.b..b.",
    ".aAa.bBb.",
    "..a.l.bl.",
    ".l.lll.l.",
    "kkkkkkkkk",
    "kTTTTTTtk",
    ".kTTTTtk.",
    ".kTTTTtk.",
    "..kkkkk..",
]


def trimmings(img, rnd, glow):
    x0, top, w = DOOR
    # the lantern on a bracket beside the door
    for x in range(x0 - 7, x0 - 3):
        put(img, x, top + 4, TIMBER_OUT)
    put(img, x0 - 7, top + 5, TIMBER_OUT)
    pal = {"k": (60, 44, 58), "G": GLOW[1], "W": GLOW[0], "g": GLOW[2]}
    stamp(img, LANTERN, pal, x0 - 9, top + 5)
    # a sign over the door: a pink paw, for the animals who live here
    sx, sy = x0 + w // 2 - 7, top - 16
    stamp(img, PAW_SIGN, {"k": TIMBER_OUT, "W": (240, 206, 150), "w": TIMBER[0], "d": TIMBER[1], "p": (232, 108, 150)}, sx, sy)
    # pots of flowers either side of the door
    pal = {"k": (120, 60, 48), "T": (226, 128, 92), "t": (190, 96, 72), "a": (255, 176, 200), "A": (255, 236, 150),
           "b": (206, 190, 255), "B": (255, 250, 250), "l": LEAVES[1]}
    stamp(img, POT, pal, x0 - 13, GY - 8)
    stamp(img, POT, dict(pal, a=(255, 226, 120), A=(255, 250, 250), b=(255, 176, 200), B=(255, 236, 150)), x0 + w + 4, GY - 8)
    # roses climbing the right-hand corner
    vx = WALL[2] - 3
    vine = []
    for y in range(GY - 1, 96, -1):
        x = vx + round(math.sin(y * .23) * 2)
        vine.append((x, y))
        put(img, x, y, LEAVES[2])
        if y % 3 == 0:
            put(img, x + (1 if y % 6 else -1), y, LEAVES[1 if y % 6 else 0])
            put(img, x + (2 if y % 6 else -2), y - 1, LEAVES[0])
    for i, (x, y) in enumerate(vine[6::9]):
        a, b = BLOOMS[0] if i % 3 else BLOOMS[1]
        for dx, dy, c in ((0, 0, a), (1, 0, a), (0, 1, a), (1, 1, b), (-1, 1, a), (0, -1, b)):
            put(img, x + dx, y + dy, c)


def broom(img):
    """A broom leaning on the tower, tied with a pink ribbon."""
    bx, by = TOWER_CX + 6, GY + 2
    for k in range(26):
        x = bx + 3 + k // 9
        put(img, x, by - 8 - k, TIMBER[1] if k % 5 else TIMBER[2])
        put(img, x + 1, by - 8 - k, TIMBER_OUT)
    for y in range(by - 9, by + 1):
        spread = (y - (by - 9)) // 3
        for x in range(bx - spread, bx + 6 + spread):
            edge = x in (bx - spread, bx + 5 + spread) or y == by
            put(img, x, y, F.STRAW_OUT if edge else F.STRAW[1] if (x + y) % 3 else F.STRAW[0])
    for x in range(bx, bx + 6):
        put(img, x, by - 8, (176, 80, 110))


# ------------------------------------------------------------------ the tower in its witch's hat
TOWER_CX, TOWER_HW, TOWER_TOP = 26, 19, 84


def tower(img, rnd):
    cx, hw = TOWER_CX, TOWER_HW
    def bottom(x):
        u = (x + .5 - cx) / hw
        return GY + 3 * math.sqrt(max(0, 1 - u * u))
    def inside(x, y):
        return abs(x + .5 - cx) <= hw and TOWER_TOP <= y <= bottom(x)
    def col(x, y):
        u = (x + .5 - cx) / hw
        bend = 3 * math.sqrt(max(0, 1 - u * u))       # courses curve round the tower
        yy = y - bend
        row = int((yy - TOWER_TOP) // 6)
        ry = (yy - TOWER_TOP) % 6
        # stones get narrower toward the edges as they turn away; each course
        # starts at its own place so the joints never line up
        ang = math.asin(max(-1, min(1, u)))
        sx = (ang + 1.6 + ((row * 37) % 11) / 11 * .45) / .45
        frac = sx - math.floor(sx)
        if ry >= 5 or frac < .07:
            return TSTONE[3]
        su = math.sin(math.floor(sx) * .45 - 1.6 + .22)
        k = 0 if su < -.45 else 1 if su < .35 else 2
        if ry == 0 and frac < .5 and k < 2:
            k = max(0, k - 1)                          # a shine on each stone's top
        if row >= 11 and ry <= 1 and (int(sx) * 7 + row) % 5 == 0:
            return F.MOSS[1] if ry == 0 else F.MOSS[2]
        return TSTONE[k]
    img.alpha_composite(part(inside, col, TSTONE_OUT))
    p = img.load()                                    # the hat brim's shadow
    for y in range(TOWER_TOP, TOWER_TOP + 10):
        for x in range(cx - hw, cx + hw + 1):
            if p[x, y][3]:
                r, g, b, a = p[x, y]
                k = .72 if y < TOWER_TOP + 8 else .86
                p[x, y] = (int(r * k), int(g * k), int(b * (k + .06)), a)
    # a tall arched window with a flower box
    window(img, cx - 6, 102, rnd, w=12, h=18)
    # ivy creeping up the right side
    for y in range(GY, 112, -1):
        x = cx + hw - 4 + round(math.sin(y * .3) * 1.5)
        put(img, x, y, LEAVES[2])
        if y % 4 == 0:
            put(img, x - 1, y, LEAVES[1]); put(img, x - 2, y - 1, LEAVES[0])
        elif y % 4 == 2:
            put(img, x + 1, y, LEAVES[1])


def hat(img):
    """The tower's roof is a witch's hat: a wide brim, a band with a gold
    buckle, and a tip that flops over with a star on it."""
    cx, brim_y = TOWER_CX, TOWER_TOP + 1
    pts = [(cx, brim_y - 2), (cx + 1, brim_y - 36), (cx + 5, brim_y - 60), (cx + 13, brim_y - 74),
           (cx + 22, brim_y - 78), (cx + 28, brim_y - 72)]
    seg = [math.dist(a, b) for a, b in zip(pts, pts[1:])]
    L = sum(seg)
    def at(s):
        d = s * L
        for (a, b), l in zip(zip(pts, pts[1:]), seg):
            if d <= l:
                t = d / l
                return a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t
            d -= l
        return pts[-1]
    samples = [(at(i / 160), 17 * (1 - i / 160) ** 1.15 + 1.3) for i in range(161)]
    owner = {}
    for x in range(CW):
        for y in range(0, brim_y + 1):
            best = None
            for i, ((sx, sy), r) in enumerate(samples):
                if (x + .5 - sx) ** 2 + (y + .5 - sy) ** 2 <= r * r:
                    best = i
            if best is not None:
                owner[(x, y)] = best
    # the brim first (its back half sits behind the cone)
    rx, ry = 27, 5.5
    def brim_in(x, y):
        return ((x + .5 - cx) / rx) ** 2 + ((y + .5 - brim_y) / ry) ** 2 <= 1
    def brim_col(x, y):
        under = y + .5 > brim_y + 1
        u = (x + .5 - cx) / rx
        return HAT[3] if under and y + .5 > brim_y + 3 else HAT[2] if under or u > .45 else HAT[1] if u > -.4 else HAT[0]
    img.alpha_composite(part(brim_in, brim_col, HAT_OUT))
    def cone_col(x, y):
        i = owner[(x, y)]
        (sx, sy), r = samples[i]
        u = (x + .5 - sx) / r
        s = i / 160
        if brim_y - 11 <= y <= brim_y - 7:             # the band
            return BAND[0] if u < -.3 else BAND[1] if u < .5 else (210, 138, 70)
        if s < .5 and abs(u - .15) < .08 and int(y) % 7 < 4:
            return HAT[2]                              # a soft crease
        return HAT[0] if u < -.45 else HAT[1] if u < .35 else HAT[2]
    img.alpha_composite(part(lambda x, y: (x, y) in owner, cone_col, HAT_OUT, (0, 0, CW, brim_y + 1)))
    # buckle on the band
    bx, by = cx - 2, brim_y - 9
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            edge = abs(dx) == 2 or abs(dy) == 2
            put(img, bx + dx, by + dy, (GOLD[2] if dy == 2 or dx == 2 else GOLD[0]) if edge else HAT[1])
    # a star hanging from the floppy tip
    tx, ty = pts[-1]
    for k in range(3):
        put(img, tx, ty + 1 + k, HAT_OUT)
    stamp(img, STAR, {"k": (150, 96, 40), "Y": GOLD[1], "W": GOLD[0]}, int(tx) - 3, int(ty) + 4)


# ------------------------------------------------------------------ all together
def cottage(glow=False, puff=True):
    global GLOW_ON
    GLOW_ON = glow
    rnd = random.Random(5)
    img = layer()
    main_house(img, rnd)
    roof(img, rnd)
    chimney(img)
    if puff:
        smoke(img)
    dormer(img, rnd)
    window(img, 54, 104, rnd)
    window(img, 112, 104, rnd)
    door(img)
    steps(img)
    trimmings(img, rnd, glow)
    tower(img, rnd)
    hat(img)
    broom(img)
    return img


if __name__ == "__main__":
    import sys
    from pixel import zoom
    out = sys.argv[1] if len(sys.argv) > 1 else "cottage.png"
    a, b = cottage(), cottage(glow=True)
    sheet = Image.new("RGBA", (CW * 2 + 8, CH), (138, 186, 104, 255))
    sheet.alpha_composite(a, (0, 0)); sheet.alpha_composite(b, (CW + 8, 0))
    zoom(sheet, 4).save(out)
