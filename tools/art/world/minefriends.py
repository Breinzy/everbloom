"""The mine friends: five little ones lost down in the mine under Mistpine Ridge,
one in each depth. A sheet of their own (game/zone/wild/minefriends.png + .json),
like the fawn's: each sitting in every mood, for the ranch, the cabin and the
journal, and whatever poses its rescue needs.

    the bat pup          floor 7, clinging to a root: hanging upside down,
                         fluttering (wings up, level, down), munching fruit
    the mole             floor 17, tunnelling under a ring of molehills: sitting,
                         popped up out of a hill (and munching a worm), scurrying;
                         its molehill, the ridge it pushes up, the soft earth, worms

Drawn to sit with the fox kit and the newcomers: black outline, big head, small
body, 1x2 eyes, moods from critters.moods (open, teary, joy, closed).

    python3 tools/art/world/minefriends.py [--preview out.png]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image  # noqa: E402
from pixel import check, render, zoom  # noqa: E402
from world import critters as C  # noqa: E402

K = C.K
MOODS = ('open', 'teary', 'joy', 'closed')

# ------------------------------------------------------------------ painting in letters
class Grid:
    """A sprite painted as rows of palette letters, so critters.moods can give
    it a face: parts are filled in order, each with its own outline."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [['.'] * w for _ in range(h)]

    def part(self, inside, col, out='k'):
        m = {(x, y) for y in range(self.h) for x in range(self.w) if inside(x + .5, y + .5)}
        for (x, y) in m:
            edge = any((x + dx, y + dy) not in m for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            c = out if edge and out else (col(x, y) if callable(col) else col)
            if c:
                self.g[y][x] = c

    def put(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = c

    def rows(self):
        return [''.join(r) for r in self.g]


def ell(cx, cy, rx, ry, tilt=0.0):
    ca, sa = math.cos(tilt), math.sin(tilt)
    def inside(x, y):
        dx, dy = x - cx, y - cy
        u, v = dx * ca + dy * sa, -dx * sa + dy * ca
        return (u / rx) ** 2 + (v / ry) ** 2 <= 1
    return inside


def poly(pts):
    def inside(x, y):
        n, c = len(pts), False
        for i in range(n):
            (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
                c = not c
        return c
    return inside


def both(f, cx):
    """A shape and its mirror image about x = cx."""
    return lambda x, y: f(x, y) or f(2 * cx - x, y)


def line(g, a, b, c):
    (x0, y0), (x1, y1) = a, b
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / n
        x, y = int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t))
        if 0 <= x < g.w and 0 <= y < g.h and g.g[y][x] in 'W':
            g.g[y][x] = c


# ------------------------------------------------------------------ the bat pup
# A fruit bat pup: a round fuzzy head, a golden ruff, big dark rounded ears, and
# its wings wrapped round it like a little cape. Keys: k outline, F fur, f its
# shade, M ruff, m muzzle, n nose, E ear, i inner ear, W wing, w a finger bone
# (the cape's folds), H toes, p blush, e eyes
def bat_head(g, cx, top):
    """Ears and head, with the face, its middle at cx, the ears' tips at top."""
    for s in (-1, 1):
        g.part(ell(cx + s * 4.7, top + 4.4, 2.7, 3.9, s * .36), 'E')
        g.part(ell(cx + s * 4.6, top + 4.9, 1.2, 2.4, s * .36), 'i', None)
    hy = top + 9.6
    g.part(ell(cx, hy, 7.6, 5.9), lambda x, y: 'f' if x + .5 < cx - 4.6 or (y + .5 > hy + 4 and x + .5 < cx - 2) else 'F')
    g.part(ell(cx, hy + 2.2, 3.1, 1.9), 'm', None)
    g.put(int(cx), int(hy + 1.2), 'n')
    for s in (-1, 1):
        g.put(int(cx + s * 5), int(hy + 2), 'p')
    return [(int(cx - 3), int(hy - 1)), (int(cx + 3), int(hy - 1))]


def bat_rows():
    g = Grid(17, 23)
    cx = 8.5
    # the cape: both wings wrapped round it, meeting at the front over its golden ruff
    g.part(both(ell(4.8, 17.6, 4.5, 4.9), cx), lambda x, y: 'w' if (x in (3, 13) and 15 < y < 21) else 'W')
    g.part(ell(cx, 15.4, 5.6, 2.6), 'M')
    g.part(poly([(5.6, 15.5), (11.4, 15.5), (8.5, 22.4)]), lambda x, y: 'M' if y < 19 else 'F', None)
    for x in (6, 10):
        g.put(x, 22, 'H')
    eyes = bat_head(g, cx, 0)
    return g.rows(), eyes


def bat_fly_rows(beat):
    """Wings spread: 'up', 'mid' or 'down'. Each wing is a membrane from the
    shoulder out to the tip, scalloped between three finger bones."""
    W, H = 35, 25
    g = Grid(W, H)
    cx = 17
    tips = {'up': [(1, 1), (0.5, 9.5), (4.5, 15)], 'mid': [(0.5, 8.5), (1, 15), (5, 19.5)],
            'down': [(1.5, 22), (6, 24), (10.5, 22.5)]}[beat]
    wrist = {'up': (6, 6.5), 'mid': (5.5, 11), 'down': (6.5, 15.5)}[beat]
    shoulder, hip = (12.5, 14), (14, 19.5)
    t1, t2, t3 = tips
    scal = lambda a, b, k=.16: ((a[0] + b[0]) / 2 + (wrist[0] - (a[0] + b[0]) / 2) * k, (a[1] + b[1]) / 2 + (wrist[1] - (a[1] + b[1]) / 2) * k)
    wing = poly([shoulder, wrist, t1, scal(t1, t2), t2, scal(t2, t3), t3, scal(t3, hip, .1), hip])
    g.part(both(wing, cx), 'W')
    for side in (1, -1):
        f = (lambda p: p) if side == 1 else (lambda p: (2 * cx - p[0], p[1]))
        for t in tips:
            line(g, f(wrist), f(t), 'w')
        line(g, f(shoulder), f(wrist), 'w')
    g.part(ell(cx + .5, 19.4, 4.4, 3.8), lambda x, y: 'M' if y < 18 else 'F')
    for x in (15, 19):
        g.put(x, 23, 'H')
    eyes = bat_head(g, cx + .5, 1)
    return g.rows(), eyes


BAT_PAL = {"k": K, "F": (178, 120, 82), "f": (146, 94, 66), "M": (236, 186, 110), "m": (234, 200, 166),
           "n": (70, 38, 44), "E": (98, 64, 66), "i": (172, 110, 112), "W": (106, 72, 74), "w": (140, 98, 94),
           "H": (70, 46, 46), "p": (240, 150, 150), "e": K, "x": C.WET, "t": C.TEAR}


def bat(mood='open'):
    rows, eyes = bat_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='F')


def bat_hang(mood='open'):
    """Upside down, its feet hooked over a root, wrapped up in its wings."""
    return bat(mood)[::-1]


def bat_fly(beat='mid', mood='open'):
    rows, eyes = bat_fly_rows(beat)
    return C.moods(rows, eyes, mood, wet='x', fur='F')


# the root it clings to: a gnarled old root hanging down over a wall's face from
# the cave's roof, two thin rootlets off it and a knot at its end to hook onto
ROOT = [(150, 106, 74), (118, 80, 58), (88, 58, 46), (58, 38, 34)]


def bat_root():
    W, H = 15, 34
    g = Grid(W, H)
    # the main strand: wanders a little side to side as it hangs
    xs = [7 + round(1.6 * math.sin(y * .23 + .6) + .8 * math.sin(y * .51)) for y in range(H)]
    thick = lambda y: 3 if y < 8 else 2.5 if y < 20 else 2
    g.part(lambda x, y: y < H - 2 and abs(x - xs[int(y)] - .5) <= thick(int(y)), lambda x, y: 'R' if x <= xs[y] else 'r')
    # the knot at the end, where little toes can hook on
    ky = H - 5
    g.part(ell(xs[ky] + .5, ky + 1.5, 2.6, 2.3), lambda x, y: 'R' if x < xs[ky] else 'r')
    # rootlets: thin, off to the sides
    for y0, d, n in ((7, -1, 6), (14, 1, 5), (21, -1, 4)):
        x, y = xs[y0] + d * 2, y0
        for k in range(n):
            g.put(x, y, 'd')
            x += d if k % 2 == 0 else 0
            y += 1
    # moss where it comes out of the rock, and a fern frond
    for x in range(3, 12):
        if g.g[0][x] != '.' or abs(x - 7) < 4:
            g.put(x, 0, 'M' if (x * 3) % 4 else 'm')
            if (x * 5) % 3 == 0:
                g.put(x, 1, 'm')
    return render(g.rows(), {"k": ROOT[2], "R": (172, 126, 88), "r": ROOT[0], "d": ROOT[1], "M": (126, 178, 96), "m": (90, 140, 80)})


# ------------------------------------------------------------------ the mole
# A baby mole: a round little loaf of soft grey velvet, no ears to speak of, a
# big pink nose, and two big pink spade paws held out at its sides, pale claws
# and all. Keys: k outline, V velvet, v its shade, h its sheen, N nose,
# n nostrils, P paws, q their shade, c claws, p blush, e eyes
MOLE_PAL = {"k": K, "V": (146, 136, 166), "v": (114, 106, 136), "h": (188, 180, 206), "N": (250, 160, 176),
            "n": (204, 104, 128), "P": (250, 186, 184), "q": (220, 146, 152), "c": (255, 246, 230),
            "p": (240, 156, 170), "e": K, "x": C.WET, "t": C.TEAR}
# a spade paw, palm out, for its left side (mirrored for the right): its claws are
# the pale tips along its outer edge
MOLE_PAW = ["..kkk.",
            ".kPPPk",
            "kcPPqk",
            "kPPPqk",
            "kcPqqk",
            ".kkkk."]


def stamp(g, rows, x0, y0, flip=False):
    for j, r in enumerate(rows):
        for i, c in enumerate(r[::-1] if flip else r):
            if c != '.':
                g.put(x0 + i, y0 + j, c)


def mole_body(g, cx, top, rx=7.6, ry=6.4, cut=None):
    """Body and head in one, its middle at cx and its top at top: velvet, a
    sheen across the crown, the shade low down; the nose and the blush."""
    cy = top + ry
    def fur(x, y):
        dx, dy = (x + .5 - cx) / rx, (y + .5 - cy) / ry
        if -.92 < dy < -.6 and -.7 < dx < .2:
            return 'h'
        if dx < -.66 or dy > .58:
            return 'v'
        return 'V'
    inside = ell(cx, cy, rx, ry)
    g.part((lambda x, y: inside(x, y) and y < cut) if cut else inside, fur)
    ny = int(top + 7)
    for x in range(int(cx) - 1, int(cx) + 2):         # the nose: a fat pink button
        g.put(x, ny, 'N'); g.put(x, ny + 2, 'n')
    for x in range(int(cx) - 2, int(cx) + 3):
        g.put(x, ny + 1, 'N')
    g.put(int(cx), ny + 2, 'N')
    for s_ in (-1, 1):
        g.put(int(cx + s_ * 5), ny + 1, 'p')
    return [(int(cx) - 3, ny - 2), (int(cx) + 3, ny - 2)]


def mole_rows():
    g = Grid(21, 16)
    cx = 10.5
    eyes = mole_body(g, cx, 1.2)
    for s_ in (-1, 1):                                    # little pink feet peeping out under it
        stamp(g, ["kqqqk", ".kkk."], int(cx + s_ * 3.4) - 2, 13)
    stamp(g, MOLE_PAW, 0, 8)
    stamp(g, MOLE_PAW, 15, 8, flip=True)
    return g.rows(), eyes


def mole(mood='open'):
    rows, eyes = mole_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='V')


MOLE_RIM_PAW = [".kkk.", "kPPqk", "ckckc"]


def mole_peek_rows():
    """Just its head, out of a hole, and its two paws on the rim in front."""
    g = Grid(17, 13)
    cx = 8.5
    eyes = mole_body(g, cx, 1.2, cut=11)
    stamp(g, MOLE_RIM_PAW, 1, 9)
    stamp(g, MOLE_RIM_PAW, 11, 9)
    return g.rows(), eyes


def mole_run_rows(step):
    """Side on, scurrying right: nose first, paws paddling, a pink stub of a tail."""
    g = Grid(23, 13)
    body, head = ell(9.6, 7.0, 8.0, 5.0), ell(15.6, 7.6, 4.6, 3.7)
    def fur(x, y):
        dy = (y + .5 - 7.0) / 5.0
        if -.92 < dy < -.55 and 5 < x < 14:
            return 'h'
        return 'v' if dy > .5 or x < 3 else 'V'
    g.part(lambda x, y: body(x, y) or head(x, y), fur)
    stamp(g, ["kk.", "qqk", "kk."], 0, 6)                                  # its tail
    stamp(g, ["kkkk.", "NNNNk", "NNNnk", "kkkk."], 18, 6)                  # its nose
    g.put(18, 7, 'N'); g.put(18, 8, 'N')
    g.put(15, 6, 'e'); g.put(15, 7, 'e'); g.put(17, 9, 'p')
    back = ["kqqk", ".kk."]
    paw = [".kkk.", "kPPPk", "kPPqk", ".ckck"] if step == 0 else ["kkkk.", "kPPPk", "kPqqk", "ckck."]
    stamp(g, back, 3 if step == 0 else 5, 11)
    stamp(g, paw, 12 if step == 0 else 14, 9)
    return g.rows()


def mole_run(step=0):
    return mole_run_rows(step)


# a worm, for the mole: pink, plump, wriggling
WORM_PAL = {"k": (112, 52, 66), "W": (236, 146, 150), "w": (198, 104, 116), "b": (250, 190, 186)}
WORM = [
    ["..kkk....",
     ".kWWwk.kk",
     "kWk.kWkWk",
     "kbk..kWk.",
     ".k.......",
     ],
    [".........",
     "..kkk.kk.",
     ".kWwWkWWk",
     "kbkkkWkk.",
     ".k...k...",
     ],
]


def worm(f=0):
    return render(WORM[f], WORM_PAL)


def _earth():
    from world import habitats as HB
    return HB.EARTH


# a den's molehill: a round mound of fresh earth, as wide as the mole with its paws out
HILL_W, HILL_H = 25, 12


def hill_grid(hole=False, seed=0):
    import random
    rnd = random.Random(seed)
    cx = HILL_W / 2
    RX = HILL_W / 2 - .6
    dome = lambda x, y: ((x - cx) / RX) ** 2 + ((y - HILL_H + .4) / (HILL_H - 1.2)) ** 2 <= 1 and y < HILL_H
    def earth(x, y):
        u, v = (x + .5 - cx) / RX, (y + .5 - HILL_H + .4) / (HILL_H - 1.2)
        return 'A' if (u < .15 and v < -.62) or (u < -.3 and v < -.35) else 'D' if u > .55 or v > -.12 and u > .2 else 'B'
    g = Grid(HILL_W, HILL_H)
    g.part(dome, earth, 'O')
    for i in range(5):                                    # clods
        x, y = rnd.randint(5, HILL_W - 7), rnd.randint(3, HILL_H - 3)
        if g.g[y][x] not in '.O':
            g.put(x, y, 'D'); g.put(x - 1, y - 1, 'A')
    if hole:
        g.part(ell(cx, 3.2, 5.8, 2.0), 'H', 'O')
    for x in (1, 2, HILL_W - 3, HILL_W - 2):              # crumbs round its foot
        if rnd.random() < .7:
            g.put(x, HILL_H - 1, 'D')
    return g, dome


def hill_pal():
    E = _earth()
    return {"A": E[0], "B": E[1], "D": E[2], "O": E[3], "H": (40, 26, 26)}


def mole_hill(seed=0):
    g, _ = hill_grid(False, seed)
    return render(g.rows(), hill_pal())


def mole_bump(seed=0):
    """The ground heaving as it tunnels along under her: a ridge of fresh, loose earth."""
    g = Grid(17, 7)
    g.part(ell(8.5, 7.0, 7.6, 5.0), lambda x, y: 'A' if y < 4 and x < 10 else 'B' if x < 12 else 'D', 'O')
    for x, y in ((5, 4), (9, 5), (11, 3), (7, 2)):
        g.put(x, y, 'D')
    for x, y in ((6, 3), (10, 2)):
        g.put(x, y, 'L')
    for x in (0, 1, 16):
        g.put(x, 6, 'D')
    return render(g.rows(), dict(hill_pal(), L=(186, 148, 110)))


def mole_patch(seed=4):
    """The soft earth it tunnels in: a patch of dark, damp loam in the dusty
    floor, a rim of turned clods round it, a few pebbles and pale rootlets."""
    import random
    rnd = random.Random(seed)
    W, H = 136, 86
    cx, cy = W / 2, H / 2
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load()
    loam = [(62, 45, 38), (74, 55, 44), (86, 64, 50), (104, 80, 60), (122, 96, 72)]
    wob = [rnd.uniform(-.05, .05) for _ in range(8)]
    r_at = lambda a: 1 + sum(w * math.sin((i + 2) * a + i * 1.7) for i, w in enumerate(wob))
    dist = {}
    for y in range(H):
        for x in range(W):
            dx, dy = (x + .5 - cx) / (W / 2 - 3), (y + .5 - cy) / (H / 2 - 3)
            d = math.hypot(dx, dy) / r_at(math.atan2(dy, dx))
            if d > 1:
                continue
            dist[x, y] = d
            # big soft patches of darker and lighter loam
            n = math.sin(x * .11 + y * .07) + math.sin(x * .05 - y * .16 + 1.3) + .6 * math.sin(x * .23 + y * .19)
            px[x, y] = loam[1 if n < -.4 else 2] + (255,)
    # the rim: one pixel darker, just inside the edge, and the lit top of each clod
    for (x, y), d in dist.items():
        if any((x + dx, y + dy) not in dist for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            px[x, y] = loam[0] + (255,)
    # turned clods all round the rim, a little bigger at the front
    for i in range(46):
        a = i / 46 * math.pi * 2 + rnd.uniform(-.04, .04)
        r = r_at(a) * rnd.uniform(.86, .95)
        x, y = int(cx + math.cos(a) * (W / 2 - 3) * r), int(cy + math.sin(a) * (H / 2 - 3) * r)
        w = 2 + (math.sin(a) > .3) + rnd.randint(0, 1)
        for k in range(w):
            if (x + k, y) in dist:
                px[x + k, y] = loam[3] + (255,)
            if (x + k, y + 1) in dist:
                px[x + k, y + 1] = loam[0] + (255,)
        if (x, y - 1) in dist and rnd.random() < .5:
            px[x + 1 if (x + 1, y - 1) in dist else x, y - 1] = loam[4] + (255,)
    for _ in range(18):                                  # clods inside
        x, y = rnd.randrange(14, W - 14), rnd.randrange(10, H - 10)
        if dist.get((x, y), 2) < .8:
            px[x, y] = loam[3] + (255,); px[x + 1, y] = loam[3] + (255,); px[x, y + 1] = loam[0] + (255,); px[x + 1, y + 1] = loam[0] + (255,)
    for _ in range(7):                                   # pebbles
        x, y = rnd.randrange(14, W - 14), rnd.randrange(10, H - 10)
        if dist.get((x, y), 2) < .8:
            px[x, y] = (150, 140, 126, 255); px[x + 1, y] = (120, 110, 98, 255); px[x, y + 1] = loam[0] + (255,)
    for _ in range(4):                                   # pale rootlets
        x, y = rnd.randrange(20, W - 20), rnd.randrange(12, H - 12)
        for k in range(rnd.randint(4, 6)):
            if dist.get((x, y), 2) < .85:
                px[x, y] = (156, 128, 96, 255)
            x += rnd.choice((-1, 1)); y += rnd.choice((0, 0, 1))
    return im


def mole_up(mood='open', worm_in=False):
    """Popped up out of its molehill: the hill opened at the top, the mole's
    head out of the hole, paws on the rim, the hill's front over its tummy."""
    pal = hill_pal()
    hill, dome = hill_grid(True, 0)
    W, H = HILL_W, HILL_H + 8
    y0 = H - HILL_H
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    out.alpha_composite(render(hill.rows(), pal), (0, y0))
    rows, eyes = mole_peek_rows()
    if worm_in:                                       # a worm hanging out of its mouth
        rows = [list(r) for r in rows]
        for x, y, c in ((9, 10, 'w'), (10, 10, 'W'), (10, 11, 'W'), (11, 11, 'w'), (9, 11, 'k'), (11, 10, 'k'), (12, 11, 'k')):
            rows[y][x] = c
        rows = [''.join(r) for r in rows]
    peek = render(C.moods(rows, eyes, mood, wet='x', fur='V'), dict(MOLE_PAL, W=WORM_PAL['W'], w=WORM_PAL['w']))
    px0, py0 = (W - peek.width) // 2, y0 + 5 - peek.height + 2
    out.alpha_composite(peek, (px0, py0))
    # the hill's front, over its tummy: the dome below the hole's middle, but
    # not over its paws, which rest on the rim
    hg = hill.rows()
    lip = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lp = lip.load()
    hp = render(hg, pal).load()
    for y in range(HILL_H):
        for x in range(W):
            if y < 4 or hg[y][x] == '.':
                continue
            py, pxx = y0 + y - py0, x - px0
            if 0 <= py < peek.height and 0 <= pxx < peek.width and rows[py][pxx] in 'Pqc':
                continue
            if 0 <= py < peek.height and 0 <= pxx < peek.width and py >= 9 and rows[py][pxx] != '.' and (pxx <= 5 or pxx >= 11):
                continue
            c = hp[x, y]
            lp[x, y + y0] = c if hg[y][x] != 'H' else pal['O'] + (255,)
    out.alpha_composite(lip)
    return out


def slot_sprite(name):
    """What stands in a habitat's art for where a mine friend lives: lifted out
    by the map export, so only its size and foot matter. The ones not drawn yet
    are a blank of about their size."""
    if name == 'batpup':
        return render(bat_hang('closed'), BAT_PAL)
    if name == 'mole':
        return render(mole('open'), MOLE_PAL)
    return Image.new('RGBA', {'mole': (15, 13), 'axolotl': (19, 11), 'tortoise': (17, 12), 'snowleopard': (17, 18)}[name], (0, 0, 0, 0))


def sprites():
    out = {}
    for m in MOODS:
        out[f'bat_{m}'] = render(bat(m), BAT_PAL)
    for m in MOODS:
        out[f'bat_hang_{m}'] = render(bat_hang(m), BAT_PAL)
    for b in ('up', 'mid', 'down'):
        out[f'bat_fly_{b}'] = render(bat_fly(b), BAT_PAL)
    for b in ('up', 'mid', 'down'):
        out[f'bat_fly_{b}_joy'] = render(bat_fly(b, 'joy'), BAT_PAL)
    out["bat_root"] = bat_root()
    for m in MOODS:
        out[f'mole_{m}'] = render(mole(m), MOLE_PAL)
    for m in MOODS:
        out[f'mole_up_{m}'] = mole_up(m)
    out['mole_up_munch'] = mole_up('closed', True)
    for f in (0, 1):
        out[f'mole_run_{f}'] = render(mole_run(f), MOLE_PAL)
    out['mole_hill'] = mole_hill(3)
    out['mole_hill_b'] = mole_hill(7)
    out['mole_bump'] = mole_bump()
    out['mole_patch'] = mole_patch()
    for f in (0, 1):
        out[f'mf_worm_{f}'] = worm(f)
    from world import items
    out['mf_blanket'] = items.blanket()
    return out


# its face for the journal, the care card and the picker, at 3x like the newcomers'
FRIENDS = ['batpup', 'mole']


def icons():
    return {'a_batpup': render(bat('open'), BAT_PAL), 'a_mole': render(mole('open'), MOLE_PAL)}


def save_icons(root):
    """The friends' icons, into game/zone/icons, and their sizes into sizes.json."""
    d = os.path.join(root, 'game', 'zone', 'icons')
    with open(os.path.join(d, 'sizes.json')) as f:
        sizes = json.load(f)
    for n, im in icons().items():
        zoom(im, 3).save(os.path.join(d, n + '.png'))
        sizes[n] = [im.width * 3, im.height * 3]
    with open(os.path.join(d, 'sizes.json'), 'w') as f:
        json.dump(sizes, f, separators=(',', ':'))


def export(root):
    save_icons(root)
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, 'game', 'zone', 'wild')
    sheet.save(os.path.join(d, 'minefriends.png'))
    with open(os.path.join(d, 'minefriends.json'), 'w') as f:
        json.dump(rects, f, separators=(',', ':'))
    return sheet, rects


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    if '--preview' in sys.argv:
        ims = sprites()
        W = sum(i.width + 3 for i in ims.values()); H = max(i.height for i in ims.values())
        sheet = Image.new('RGBA', (W + 3, H + 6), (96, 84, 80, 255)); x = 3
        for im in ims.values():
            sheet.alpha_composite(im, (x, 3 + H - im.height)); x += im.width + 3
        zoom(sheet, 8).save(sys.argv[sys.argv.index('--preview') + 1])
    else:
        sheet, rects = export(root)
        print(rects)
