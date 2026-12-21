"""The mine friends: five little ones lost down in the mine under Mistpine Ridge,
one in each depth. A sheet of their own (game/zone/wild/minefriends.png + .json),
like the fawn's: each sitting in every mood, for the ranch, the cabin and the
journal, and whatever poses its rescue needs.

    the bat pup          floor 7, clinging to a root: hanging upside down,
                         fluttering (wings up, level, down), munching fruit
    the mole             floor 17, tunnelling under a ring of molehills: sitting,
                         popped up out of a hill (and munching a worm), scurrying;
                         its molehill, the ridge it pushes up, the soft earth, worms
    the axolotl          floor 27, lost in a crystal pool: sitting; bobbing up with
                         just its head out of the water; side on, swimming (tail
                         swishing) and hanging in the water to look; tiny, for the
                         kitchen aquarium; bloodworms; her jar, empty and with it in
    the tortoise         floor 37, stuck in a warm nook behind rocks: sitting, its
                         head out under the rim; tucked into its shell (and peeking
                         out from the dark); side on, plodding
    the snow leopard     floor 47, playing hide-and-seek among ice pillars: sitting,
                         its fat ringed tail curled up beside it; only its tail, out
                         from behind something (flicking); side on, bounding,
                         crouched for a pounce (wiggling), leaping; curled up asleep
                         in its tail; the den's ice pillars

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


# ------------------------------------------------------------------ the axolotl
# A baby axolotl, the pale pink kind: a wide flat head, a big soft smile, tiny dark
# eyes set wide apart, and three frilly gills each side of its head, a deeper pink.
# A small body under it, stubby little hands, and a tail with a fin, curled round.
# Keys: k outline, B pink, b its shade, s deeper shade, h sheen, G gills, g their
# frills, m mouth, p blush, F fin, e eyes
AXO_PAL = {"k": K, "B": (255, 208, 218), "b": (242, 172, 192), "s": (218, 138, 166), "h": (255, 238, 242),
           "G": (232, 82, 130), "g": (250, 132, 168), "m": (150, 66, 98), "p": (255, 146, 170),
           "F": (255, 228, 234), "e": K, "x": C.WET, "t": C.TEAR}
# its gills, on its left (mirrored for its right): three plump frilly fronds
# fanning up, out and down, their roots hidden behind its head
AXO_GILLS = ["kk......",
             "kgkk....",
             ".kgGkk..",
             "..kkGGk.",
             "....kGGk",
             "..kkkGGk",
             ".kggGGGk",
             "..kgGGGk",
             "..kkkGGk",
             "....kGGk",
             "..kkGGk.",
             ".kgGkk..",
             "kgkk....",
             "kk......"]
# its tail, curled up at its side, a pale fin along the top
AXO_TAIL = [".....kk",
            "....kFk",
            "....kFk",
            "...kBFk",
            "kkkBBFk",
            "BBBBbk.",
            "kkkkk.."]


def axo_head(g, cx, top, cut=None):
    """Its head and gills, its middle at cx and its top at top; the eyes, for moods."""
    rx, ry = 7.8, 5.0
    cy = top + ry
    stamp(g, AXO_GILLS, int(cx - 13.5), int(cy) - 6)
    stamp(g, AXO_GILLS, int(cx + 5.5), int(cy) - 6, flip=True)
    def skin(x, y):
        dx, dy = (x + .5 - cx) / rx, (y + .5 - cy) / ry
        if dy < -.45 and -.75 < dx < .1:
            return 'h'
        if dy > .62 or dx > .8:
            return 'b'
        return 'B'
    inside = ell(cx, cy, rx, ry)
    g.part((lambda x, y: inside(x, y) and y < cut) if cut else inside, skin)
    ex, ey = int(cx), int(top + 4)
    for x in range(ex - 1, ex + 2):                     # its smile, wide and soft
        g.put(x, ey + 3, 'm')
    g.put(ex - 2, ey + 2, 'm'); g.put(ex + 2, ey + 2, 'm')
    g.put(ex - 5, ey + 3, 'p'); g.put(ex + 5, ey + 3, 'p')
    return [(ex - 4, ey), (ex + 4, ey)]


def axo_rows():
    g = Grid(27, 17)
    cx = 13.5
    stamp(g, AXO_TAIL, 16, 10)
    g.part(ell(cx, 12.8, 4.6, 3.4), lambda x, y: 'h' if 12 < x < 15 and y > 12 else 'b' if y > 14 or x < 11 else 'B')
    eyes = axo_head(g, cx, 1.2)
    for x0 in (7, 16):                                   # stubby little hands, out at its sides
        stamp(g, [".kk.", "kBBk", "kbbk", ".kk."], x0, 12)
    return g.rows(), eyes


def axo(mood='open'):
    rows, eyes = axo_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='B')


def axo_float_rows():
    """Just its head and gills, up out of the water: the bottom row is the waterline."""
    g = Grid(27, 10)
    eyes = axo_head(g, 13.5, 1.2, cut=10)
    return g.rows(), eyes


def axo_float(mood='open'):
    rows, eyes = axo_float_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='B')


def fronds(g, root, tips, thick=True):
    """Gill fronds, two pixels thick, from a root out to each tip: outlined all
    round, deep pink, frilled paler towards the tips."""
    fills = []
    for tx, ty in tips:
        rx, ry = root
        n = int(max(abs(tx - rx), abs(ty - ry))) * 2 + 1
        steep = abs(ty - ry) > abs(tx - rx)
        m = {}
        for i in range(n + 1):
            k = i / n
            x, y = int(round(rx + (tx - rx) * k)), int(round(ry + (ty - ry) * k))
            for px, py in ((x, y), (x + 1, y) if steep else (x, y + 1))[:2 if thick else 1]:
                m[(px, py)] = max(m.get((px, py), 0), 1 - k)
        fills.append(m)
    for m in fills:
        for (x, y) in m:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if 0 <= x + dx < g.w and 0 <= y + dy < g.h and g.g[y + dy][x + dx] == '.':
                    g.g[y + dy][x + dx] = 'k'
    for m in fills:
        for (x, y), k in m.items():
            g.put(x, y, 'g' if k < .3 else 'G')


# side on, facing right: for the pool, where it swims (tail swishing, legs tucked)
# or hangs in the water and looks (legs out), and for the aquarium. Its near gills
# fan back from behind its head, like the front view's.
def axo_side_rows(tail=0, legs=False):
    g = Grid(29, 18)
    cy = 11.0
    bend = [0, -1.4, 1.4][tail]
    mid = lambda x: cy + .3 + bend * max(0, (9 - x) / 9) ** 2
    # the tail: pink down the middle, a pale fin above and below, swishing at its tip
    g.part(lambda x, y: 0.4 <= x + .5 < 11 and abs(y + .5 - mid(x + .5)) <= .8 + 1.6 * min(1, (x + .5) / 7),
           lambda x, y: 'B' if abs(y + .5 - mid(x + .5)) < .9 and x > 2 else 'F')
    if legs:                                             # little legs hanging down (tucked away when it swims)
        stamp(g, ["kBk", "kbk", ".k."], 9, 13)
        stamp(g, ["kBk", "kbk", ".k."], 17, 14)
    g.part(ell(12.6, 11.4, 6.6, 3.0), lambda x, y: 'h' if y < 10 and 8 < x < 16 else 'b' if y > 12.5 else 'B')
    fronds(g, (19, 7), [(18, 0), (13, 1), (11, 5)], thick=False)     # the near gills, fanning up and back
    g.part(ell(22.6, 9.8, 5.9, 5.0), lambda x, y: 'h' if y < 7 and x < 23 else 'b' if y > 12.6 or x < 18 and y > 11 else 'B')
    g.put(27, 11, 'm'); g.put(26, 12, 'm'); g.put(25, 12, 'm')
    g.put(23, 12, 'p')
    return g.rows(), [(24, 8)]


def axo_swim(tail=0, legs=False, mood='open'):
    rows, eyes = axo_side_rows(tail, legs)
    return render(C.moods(rows, eyes, mood, wet='x', fur='B'), AXO_PAL)


# and tiny, for the little tank by the kitchen table: no outline, a pink smudge
# with frills
AXO_MINI = [[".g.g...",
             "gGBBBh.",
             ".BBBBeB",
             "F.bBBb."],
            [".g.g...",
             "gGBBBh.",
             ".BBBBeB",
             ".FbBbB."]]


def axo_mini(f=0):
    return render(AXO_MINI[f], AXO_PAL)


# a bloodworm: tiny, red, wriggling
BLOOD_PAL = {"k": (96, 22, 34), "R": (214, 52, 62), "r": (168, 34, 48)}
BLOODWORM = [["...kk.",
              ".kkRRk",
              "kRRkk.",
              ".kk..."],
             [".kk...",
              "kRRkk.",
              ".kkRRk",
              "...kk."]]


def bloodworm(f=0):
    return render(BLOODWORM[f], BLOOD_PAL)


def _rgba(rows, pal):
    w, h = len(rows[0]), len(rows)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.':
                c = pal[ch]
                im.putpixel((x, y), tuple(c) if len(c) == 4 else tuple(c) + (255,))
    return im


# her jar: a big glass jar, a cork in it, half full of water, and in the
# finale, the axolotl looking out of it
JAR_PAL = {"o": (64, 96, 112), "c": (198, 150, 98), "C": (160, 112, 70), "G": (214, 240, 246, 96),
           "W": (130, 214, 230, 170), "w": (180, 236, 244, 200), "H": (255, 255, 255, 230), "R": (96, 150, 168)}
JAR = ["...occo...",
       "...oCCo...",
       "..oRRRRo..",
       "..oGGGGo..",
       ".oGGGGGGo.",
       "oHGGGGGGGo",
       "oHGGGGGGGo",
       "oHwwwwwwwo",
       "oHWWWWWWWo",
       "oHWWWWWWWo",
       "oWWWWWWWWo",
       "oWWWWWWWWo",
       ".oWWWWWWo.",
       "..oooooo.."]


def jar(full=False):
    im = _rgba(JAR, JAR_PAL)
    if full:                                             # its face at the glass, gills and all
        a = _rgba(["g.kkkk.g",
                   "GkBBBBkG",
                   "kBeBBeBk",
                   "GkBmmBkG",
                   "..kkkk.."], dict(AXO_PAL, k=AXO_PAL['s']))
        im.alpha_composite(a, (1, 7))
        im.alpha_composite(_rgba(JAR, {k: (v if k in 'oH' else (0, 0, 0, 0)) for k, v in JAR_PAL.items()}))
    return im


def axo_extra():
    out = {}
    for m in MOODS:
        out[f'axo_float_{m}'] = render(axo_float(m), AXO_PAL)
    for t in (0, 1, 2):
        out[f'axo_swim_{t}'] = axo_swim(t)
    out['axo_look'] = axo_swim(0, True)
    out['axo_look_closed'] = axo_swim(0, True, 'closed')
    out['axo_look_joy'] = axo_swim(0, True, 'joy')
    out['axo_look_teary'] = axo_swim(0, True, 'teary')
    for f in (0, 1):
        out[f'axo_mini_{f}'] = axo_mini(f)
    for f in (0, 1):
        out[f'mf_bloodworm_{f}'] = bloodworm(f)
    out['mf_jar'] = jar(False)
    out['mf_jar_axo'] = jar(True)
    return out


# ------------------------------------------------------------------ the tortoise hatchling
# A tortoise hatchling no bigger than a plum: a tall honey-and-olive dome of a shell,
# each scute a warm patch with a dark seam round it, a scalloped rim along the bottom;
# and under the rim a big round sage-green head, blushing, and two stumpy front legs
# with cream toenails. Tucked in, there's only the shell, a dark gap under its rim
# and (peeking) two shiny eyes in the dark. Keys: k outline, S scute, s its edge,
# H its sheen, d seams, R rim, r rim shade, G skin, g its shade, l its light,
# N toenails, P plastron (its belly plate), p blush, o the dark under the rim,
# e eyes, x shine, t tear
TORT_PAL = {"k": K, "S": (226, 178, 90), "s": (184, 134, 66), "H": (252, 224, 152), "d": (104, 70, 42),
            "R": (160, 118, 62), "r": (120, 86, 50), "G": (188, 188, 116), "g": (148, 146, 86),
            "l": (222, 222, 160), "N": (250, 238, 206), "P": (236, 212, 150), "p": (244, 150, 140),
            "o": (58, 40, 36), "e": K, "x": C.WET, "t": C.TEAR}
# the shell, drawn by hand as a map of its scutes (its left half, the middle column
# last; mirrored for the right): a the top of the middle row, b below it, c and e
# the scutes down the side, d the seams, R and r the scalloped rim. Each scute is
# coloured in afterwards: a darker edge, honey inside, a bright spot at its heart
# (on the far side, in shade, no bright spot)
TORT_SCUTES_L = ["......kkkkk",
                 "....kkcdaaa",
                 "...kcccdaaa",
                 "..kccccdaaa",
                 "..kccccdddd",
                 ".kddddddbbb",
                 ".keeeeedbbb",
                 "keeeeeedbbb",
                 "kdddddddddd",
                 "kRRdRRRdRRR",
                 "krrdrrrdrrr",
                 ".kkkkkkkkkk"]


def tort_colour(rows, lit):
    """Scutes coloured in from a map of them: each a letter of its own; its bottom and
    far edges in shade, honey inside, and (for the lit ones) a bright spot at its heart."""
    w, h = len(rows[0]), len(rows)
    g = [list(r) for r in rows]
    out = [row[:] for row in g]
    for key in sorted({c for r in rows for c in r if c.isalpha() and c not in 'kdRrGglNPpoe'}):
        px = [(x, y) for y in range(h) for x in range(w) if g[y][x] == key]
        mx = sum(x for x, _ in px) / len(px); my = sum(y for _, y in px) / len(px)
        far = 1 if key in lit else -1
        for (x, y) in px:
            shade = any(not (0 <= x + dx < w and 0 <= y + dy < h) or g[y + dy][x + dx] != key for dx, dy in ((0, 1), (far, 0)))
            out[y][x] = 's' if shade or key not in lit and (x + y) % 3 == 0 else 'S'
        if key in lit:
            inner = [(x, y) for (x, y) in px if out[y][x] == 'S']
            if inner:
                cx, cy = min(inner, key=lambda p: (p[0] - mx + .6) ** 2 + (p[1] - my + .6) ** 2)
                out[cy][cx] = 'H'
                if (cx - 1, cy) in inner: out[cy][cx - 1] = 'H'
    return [''.join(r) for r in out]


def tort_shell_rows():
    rows = [r + r[:-1][::-1].replace('a', 'A').replace('b', 'B').replace('c', 'C').replace('e', 'E') for r in TORT_SCUTES_L]
    return tort_colour(rows, set('abce'))


def tort_head(g, cx, top, rx=5.6, ry=4.7):
    """The head: round and big, lit from the top left, a tiny smile and pink cheeks."""
    cy = top + ry
    def skin(x, y):
        u, v = (x + .5 - cx) / rx, (y + .5 - cy) / ry
        if u < -.05 and v < -.4: return 'l'
        if v > .55 or u > .6: return 'g'
        return 'G'
    g.part(ell(cx, cy, rx, ry), skin)
    c, ey = int(cx), int(top + 3)
    my = ey + 3                                         # the smile, a little u
    g.put(c - 1, my, 'k'); g.put(c, my + 1, 'k'); g.put(c + 1, my, 'k')
    for s_ in (-1, 1):
        g.put(c + s_ * 4, my, 'p')
    return [(c - 3, ey), (c + 3, ey)]


TORT_LEG = [".kkk.",
            "kGlGk",
            "kGGgk",
            "kgGgk",
            "kNkNk"]


def tort_rows(head=True, peek=False):
    g = Grid(21, 17)
    cx = 10.5
    stamp(g, tort_shell_rows(), 0, 0)
    bot = 10                                            # the rim's last row
    stamp(g, TORT_LEG, 1, bot + 1)
    stamp(g, TORT_LEG, 15, bot + 1)
    for x in range(5, 16):                              # the plastron, its belly plate, under the rim
        g.put(x, bot + 5, 'k')
    if head:
        for x in range(6, 15):
            g.put(x, bot + 4, 'P')
        eyes = tort_head(g, cx, bot - 2.6)
        return g.rows(), eyes
    # tucked in: under the rim a dark gap, and (peeking) two shiny eyes in it
    for y, (x0, x1) in zip(range(bot + 1, bot + 5), ((5, 15), (5, 15), (6, 14), (7, 13))):
        for x in range(x0, x1 + 1):
            g.put(x, y, 'o')
    if peek:
        for x in (8, 12):
            g.put(x, bot + 2, 'x'); g.put(x, bot + 3, 'e')
    return g.rows(), []


def tort(mood='open'):
    rows, eyes = tort_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='G')


def tort_in(peek=False):
    return tort_rows(False, peek)[0]


# side on, plodding to the right: the dome in profile (three scutes along the top,
# a row down the side, the scalloped rim), its head out on a little neck, two
# stumpy elephant feet stepping and a stub of a tail. The scutes are mapped by hand:
# a b c along the top, f j h i down the side.
TORT_SIDE = [".....kkkkkkkkk......",
             "...kkaaadbbbdcckk...",
             "..kaaaaadbbbdcccck..",
             ".kfaaaaadbbbdccccik.",
             ".kffddddddddddddiik.",
             "kfffdjjjjdhhhhdiiik.",
             "kfffdjjjjdhhhhdiiik.",
             "kdddddddddddddddddk.",
             "kRRdRRRdRRRdRRRdRRk.",
             "krrdrrrdrrrdrrrdrrk.",
             ".kkkkkkkkkkkkkkkkk.."]


def tort_foot(g, x, top, ground):
    """A stumpy elephant foot from under the rim down to the ground: outlined, a
    cream toenail at its front."""
    for y in range(top, ground):
        g.put(x, y, 'k'); g.put(x + 4, y, 'k')
        for i, c in enumerate('GGg'):
            g.put(x + 1 + i, y, c)
    g.put(x + 3, ground - 1, 'N')
    for i in range(5):
        g.put(x + i, ground, 'k')


def tort_side_rows(step=0, mood='open'):
    g = Grid(25, 14)
    shell = tort_colour(TORT_SIDE, set('abcfjhi'))
    lift = 1 if step == 1 else 0
    ground = 13
    for (x, up) in {0: [(2, 0), (13, 0)], 1: [(4, 1), (11, 0)]}[step]:
        tort_foot(g, x, 8, ground - up)                 # the feet, one a step ahead
    stamp(g, ["k.", "gk", "kk"], 0, 8 - lift)           # the stub of a tail
    for y in range(6, 9):                               # the neck, out from under the rim
        for x in range(18, 21):
            g.put(x, y - lift, 'G' if y < 8 else 'g')
    stamp(g, shell, 1, 0 - lift)
    cx, cy = 21.8, 6.2 - lift                           # the head, round, nose up
    def skin(x, y):
        u, v = (x + .5 - cx) / 3.6, (y + .5 - cy) / 3.3
        if u < .1 and v < -.3: return 'l'
        if v > .45: return 'g'
        return 'G'
    g.part(ell(cx, cy, 3.6, 3.3), skin)
    c, m = int(cx), int(cy)
    eyes = [(c + 1, m - 1)]
    g.put(c + 2, m + 1, 'k'); g.put(c + 3, m + 1, 'k')  # the smile, at the tip of its nose
    g.put(c - 1, m + 1, 'p')
    return C.moods(g.rows(), eyes, mood, wet='x', fur='G')


def tort_walk(step=0, mood='open'):
    return tort_side_rows(step, mood)


def tort_extra():
    out = {}
    out['tort_in'] = render(tort_in(False), TORT_PAL)
    out['tort_in_peek'] = render(tort_in(True), TORT_PAL)
    for f in (0, 1):
        out[f'tort_walk_{f}'] = render(tort_walk(f), TORT_PAL)
    out['tort_walk_joy'] = render(tort_walk(0, 'joy'), TORT_PAL)
    return out


# ------------------------------------------------------------------ the snow leopard cub
# A snow leopard cub: pale smoky fur, little round ears dark round the rim, small
# black spots on its brow and rosettes on its back, a white chin and tummy, big
# paws, and a tail nearly as long and fat as the rest of it, ringed all the way to
# its dark tip. Keys: k outline, F fur, G its shade, W white, S spots and rings,
# I inside its ears, n nose, p blush, e eyes
LEO_PAL = {'k': K, 'F': (234, 230, 224), 'G': (184, 184, 196), 'W': (253, 252, 248), 'S': (64, 62, 76),
           'I': (214, 206, 206), 'n': (230, 138, 156), 'p': (250, 186, 198), 'e': K,
           'x': (255, 255, 255), 't': (150, 206, 240)}


def leo_tail_part(g, pts, r, r_end=None, ring=3.1, band=1.1, tip=1.0):
    """Its tail, as a fat tube along the points, thinning to r_end: pale, with a dark
    ring every so often, and dark at the very tip."""
    seg = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / .25))
        seg += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    seg.append(pts[-1])
    L = [0.0]
    for a, b in zip(seg, seg[1:]):
        L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    tot = L[-1]
    rad = [r if r_end is None else r + (r_end - r) * d / tot for d in L]

    def near(x, y):
        return min(((x - px) ** 2 + (y - py) ** 2 - rad[k] ** 2, k) for k, (px, py) in enumerate(seg))

    def col(x, y):
        d = L[near(x + .5, y + .5)[1]]
        if d > tot - tip:
            return 'S'
        return 'S' if d > 1.5 and d % ring < band else 'F'
    g.part(lambda x, y: near(x, y)[0] <= 0, col)


def leo_rosette(g, x, y):
    for dx, dy in ((0, 0), (1, -1), (2, 0)):
        g.put(x + dx, y + dy, 'S')


def leo_head(g, cx, top):
    """Face on: ears low and wide, a broad face with fluffy cheeks, a white muzzle, a
    pink nose; spots on its brow and cheeks, but none crowding its eyes."""
    for s in (-1, 1):
        g.part(ell(cx + s * 6.8, top + 3.6, 2.1, 2.0), 'S')
        g.part(ell(cx + s * 6.7, top + 3.9, 1.0, 1.0), 'I', None)
    hy = top + 8.3
    face = lambda x, y: ell(cx, hy, 8.4, 5.9)(x, y) or both(ell(cx - 7.3, hy + 2.5, 2.5, 1.9, .55), cx)(x, y)
    g.part(face, lambda x, y: 'G' if y + .5 > hy + 3.6 and abs(x + .5 - cx) > 6 else 'F')
    g.part(ell(cx, hy + 2.6, 3.3, 2.0), 'W', None)
    c = int(cx)
    for x, y in ((c - 1, hy + 1), (c, hy + 1), (c + 1, hy + 1), (c, hy + 2)):
        g.put(x, int(y), 'n')
    g.put(c - 1, int(hy + 3), 'k')
    g.put(c + 1, int(hy + 3), 'k')
    for s in (-1, 1):
        g.put(int(cx + s * 6), int(hy + 2), 'p')
    for x, y in ((c - 3, 4), (c - 1, 3), (c + 1, 4), (c + 3, 3), (c - 5, 5), (c + 5, 5), (c - 7, 8), (c + 7, 8), (c - 6, 10), (c + 6, 10)):
        g.put(x, top + y, 'S')
    return [(c - 4, int(hy - 1)), (c + 4, int(hy - 1))]


def leo(mood='open'):
    """Sitting, face on, its tail out round to the right and curling up."""
    g = Grid(25, 21)
    cx = 10.5
    leo_tail_part(g, [(15.0, 18.0), (19.6, 18.3), (22.2, 16.2), (22.2, 12.8), (20.4, 11.2)], 2.6, 2.1, ring=3.2, band=1.0, tip=1.8)
    g.part(ell(cx, 15.4, 6.4, 4.6), lambda x, y: 'G' if (x < 6 or x > 14) and y > 15 else 'F')
    g.part(ell(cx, 14.6, 2.3, 3.2), 'W', None)
    for s in (-1, 1):
        g.part(ell(cx + s * 2.6, 18.9, 2.2, 1.5), 'W')
    leo_rosette(g, 4, 15)
    leo_rosette(g, 14, 15)
    eyes = leo_head(g, cx, 0)
    return C.moods(g.rows(), eyes, mood, wet='x', fur='F')


LEO_FACE = {'open': [(0, 0), (0, 1)], 'teary': [(0, 0), (0, 1)], 'joy': [(0, 0), (-1, 1), (1, 1)], 'closed': [(0, 1), (-1, 1)]}
LEO_EAR = [".kk.", "kSSk", "kSIk"]


def leo_cub(g, bx, by, brx, bry, hx, hy, mood, tilt=0.0, spots=()):
    """Side on, facing right: body and head in one, the head big and round, high on
    the front of the body, with a white muzzle, fluff at the cheek and an ear on top."""
    body, head = ell(bx, by, brx, bry, tilt), ell(hx, hy, 5.4, 4.9)
    muz, cheek = ell(hx + 4.2, hy + 1.6, 2.2, 1.8), ell(hx - 3.4, hy + 3.2, 2.3, 1.7, -.3)

    def fur(x, y):
        X, Y = x + .5, y + .5
        if muz(X, Y) and Y > hy + 1.6:
            return 'W'
        if head(X, Y) or muz(X, Y) or cheek(X, Y):
            return 'F'
        if Y > by + bry * .35:
            return 'G' if X < bx - brx * .45 else 'W'
        return 'F'
    g.part(lambda x, y: body(x, y) or head(x, y) or muz(x, y) or cheek(x, y), fur)
    stamp(g, LEO_EAR, int(hx - 3.4), int(hy - 6.4))
    ex, ey = int(hx + 1.8), int(hy - 1.2)
    for dx, dy in LEO_FACE[mood]:
        g.put(ex + dx, ey + dy, 'e')
    ny = int(hy + .9)                                       # a pink nose, on the tip of the profile
    nx = max(x for x in range(g.w) if g.g[ny][x] == 'k')
    g.put(nx, ny, 'n')
    g.put(nx - 1, ny, 'n')
    g.put(int(hx + 5.0), int(hy + 3.2), 'k')
    g.put(int(hx + .4), int(hy + 1.6), 'p')
    for x, y in ((-2, -3), (-4, -1), (-1, -4), (-3, 1), (0, -2)):
        g.put(int(hx + x), int(hy + y), 'S')
    for x, y in spots:
        g.put(x, y, 'S')


LEO_LEG, LEO_LEG_FAR = ["kFFk", "kFFk", "kWWk", ".kk."], ["kGGk", "kGGk", "kGGk", ".kk."]
LEO_FWD, LEO_FWD_FAR = ["kFFk..", ".kFFk.", "..kWWk", "...kk."], ["kGGk..", ".kGGk.", "..kGGk", "...kk."]
LEO_BACK, LEO_BACK_FAR = ["..kFFk", ".kFFk.", "kWWk..", ".kk..."], ["..kGGk", ".kGGk.", "kGGk..", ".kk..."]
LEO_PAWS, LEO_PAWS_FAR = [".kkkkk.", "kFFFWWk", ".kkkkk."], [".kkkkk.", "kGGGGGk", ".kkkkk."]
LEO_HAUNCH, LEO_HAUNCH_FAR = ["kFFk", "kWWk", ".kk."], ["kGGk", "kGGk", ".kk."]


def leo_side(pose='run0', mood='open'):
    """Side on, facing right: bounding along (run0 gathered, run1 stretched out), crouched
    low with its rump up for a pounce (crouch0, and crouch1 with a wiggle), and leaping."""
    g = Grid(29, 16)
    T = lambda pts: leo_tail_part(g, pts, 2.5 if pose.startswith('run') else 2.4, 2.1 if pose.startswith('run') else 2.0)
    if pose == 'run0':
        T([(8.6, 9.2), (4.4, 8.4), (2.4, 6.2), (2.8, 3.6)])
        stamp(g, LEO_LEG_FAR, 8, 11)
        stamp(g, LEO_LEG_FAR, 15, 11)
        leo_cub(g, 12.6, 9.6, 6.0, 3.4, 21.0, 6.6, mood, spots=[(10, 8), (11, 7), (12, 8), (14, 9), (15, 8), (16, 9), (8, 10)])
        stamp(g, LEO_LEG, 10, 11)
        stamp(g, LEO_LEG, 17, 11)
    elif pose == 'run1':
        T([(8.0, 8.4), (4.0, 7.2), (2.2, 5.0), (2.8, 2.4)])
        stamp(g, LEO_BACK_FAR, 5, 10)
        stamp(g, LEO_FWD_FAR, 19, 10)
        leo_cub(g, 12.8, 8.8, 6.6, 3.2, 21.4, 5.8, mood, spots=[(9, 7), (10, 6), (11, 7), (13, 8), (14, 7), (15, 8), (7, 9)])
        stamp(g, LEO_BACK, 7, 11)
        stamp(g, LEO_FWD, 21, 11)
    elif pose in ('crouch0', 'crouch1'):
        w = 1 if pose == 'crouch1' else 0
        T([(7.6 + w, 8.0), (4.0 + w, 11.6), (1.8, 12.4), (2.0, 10.2 - w * 1.6)])
        stamp(g, LEO_HAUNCH_FAR, 7 + w, 12)
        stamp(g, LEO_PAWS_FAR, 18, 12)
        leo_cub(g, 12.4 + w * .5, 9.4, 6.0, 3.3, 21.6, 10.8, mood, tilt=-.45, spots=[(9 + w, 7), (10 + w, 6), (11 + w, 7), (13, 8), (14, 7), (15, 8)])
        stamp(g, LEO_HAUNCH, 9 + w, 12)
        stamp(g, LEO_PAWS, 20, 12)
    elif pose == 'leap':
        T([(7.4, 7.0), (3.8, 6.8), (1.8, 8.2), (1.6, 10.4)])
        stamp(g, LEO_BACK_FAR, 3, 8)
        stamp(g, LEO_FWD_FAR, 20, 8)
        leo_cub(g, 12.6, 7.6, 7.0, 3.0, 21.6, 5.4, mood, tilt=-.12, spots=[(8, 6), (9, 5), (10, 6), (12, 7), (13, 6), (14, 7), (16, 6)])
        stamp(g, LEO_BACK, 5, 9)
        stamp(g, LEO_FWD, 22, 9)
    return g.rows()


def leo_tail_rows(f):
    """Only its tail, coming out from behind something on its left: lying along the
    ground with the tip up (0), the tip flicked up and over (1), and down again (2)."""
    g = Grid(15, 12)
    pts = {0: [(0, 8.8), (4.8, 8.9), (8.8, 8.3), (11.4, 6.4), (11.8, 3.8)],
           1: [(0, 8.8), (4.8, 8.7), (8.4, 7.4), (10.2, 4.6), (8.8, 2.2)],
           2: [(0, 8.8), (4.8, 8.9), (9.2, 8.7), (12.0, 8.0), (12.4, 5.8)]}[f]
    leo_tail_part(g, pts, 2.5, 2.1)
    return g.rows()


def leo_curl():
    """Asleep, curled up, its nose tucked down and its tail wrapped round its front."""
    g = Grid(25, 14)
    body, head = ell(13.6, 8.4, 9.4, 4.6), ell(7.0, 8.4, 5.2, 4.4)
    g.part(lambda x, y: body(x, y) or head(x, y), lambda x, y: 'F' if head(x + .5, y + .5) else ('G' if y > 9 else 'F'))
    stamp(g, LEO_EAR, 2, 2)
    stamp(g, LEO_EAR, 8, 2)
    for x, y in ((3, 8), (4, 8), (8, 8), (9, 8)):
        g.put(x, y, 'e')
    g.put(6, 9, 'n')
    g.put(2, 9, 'p')
    g.put(10, 9, 'p')
    for x, y in ((5, 5), (7, 4), (9, 5), (6, 6), (13, 5), (14, 4), (15, 5), (18, 6), (19, 5), (20, 6), (16, 7), (21, 9)):
        g.put(x, y, 'S')
    leo_tail_part(g, [(21.6, 10.0), (20.0, 12.0), (14, 12.2), (8, 12.2), (3.6, 11.8), (1.6, 10.4)], 1.8, 1.6, tip=.8)
    return g.rows()


# The den's ice pillars: spires of frosted ice standing up off the floor, the Frost
# Vaults' blues, lit down the left; one of them split into two points. Snow drifts
# round each foot.
ICE_PAL = {'k': (24, 38, 70), 'f': (46, 90, 140), 'd': (69, 128, 180), 'c': (119, 174, 214), 'b': (180, 220, 240),
           'a': (239, 251, 255), 'w': (238, 244, 252), 'v': (214, 225, 242), 'u': (183, 197, 224), 'q': (151, 167, 200)}


def ice_pillar(h=42, w=19, seed=0, twin=False):
    import random
    rnd = random.Random(seed)
    W = w + 6
    g = Grid(W, h)
    cx = W / 2
    wob = [rnd.choice((-.35, 0, 0, .35)) for _ in range(h // 3 + 2)]

    def hw(y, top):
        t = max(0.0, (y + .5 - top) / (h - 4 - top))
        base = .7 + (w / 2 - .7) * min(1.0, t) ** .72
        return base * (1 - .14 * math.exp(-((t - .55) / .2) ** 2)) + (wob[int(y) // 3] if t > .12 else 0)
    tips = [(cx, 0)] if not twin else [(cx - 3.0, 0), (cx + 3.6, 8)]
    inside = lambda x, y: y < h - 2 and any(y >= t and abs(x - c) <= hw(y, t) for c, t in tips)
    lanes = [rnd.randint(0, 2) for _ in range(W)]

    def col(x, y):
        c0, t0 = min((p for p in tips if y + .5 >= p[1]), key=lambda p: abs(x + .5 - p[0]))
        half = max(.8, hw(y, t0))
        u = (x + .5 - (c0 - half)) / (2 * half)
        s = 3 if u < .3 else 2 if u < .55 else 1 if u < .85 else 0
        if lanes[x] == 0 and 0 < s < 4:
            s -= 1                                          # long grooves down it
        elif lanes[x] == 1 and u < .6:
            s = min(4, s + 1)                               # and long streaks of light
        if y < t0 + 4 and s < 4:
            s += 1                                          # its tip catches the light
        if u < .45 and rnd.random() < .05:
            s = 4
        return 'fdcba'[s]
    g.part(inside, col)
    # snow drifted round its foot, deeper on one side
    lumps = [ell(cx - 4.4, h - 4.4, 4.8, 3.2), ell(cx + 4.8, h - 3.4, 4.6, 2.4), ell(cx, h - 2.4, w / 2 + 2.6, 1.8)]
    if seed % 2:
        lumps[:2] = [ell(cx + 4.4, h - 4.4, 4.8, 3.2), ell(cx - 4.8, h - 3.4, 4.6, 2.4)]
    g.part(lambda x, y: any(f(x, y) for f in lumps), lambda x, y: 'w' if y < h - 4 else 'v' if y < h - 2 else 'u', 'q')
    for x in range(W):                                      # a glint or two on the drift
        if g.g[h - 4][x] == 'w' and rnd.random() < .12:
            g.g[h - 4][x] = 'a'
    return g.rows()


def leo_extra():
    out = {}
    # side on, every pose on the same ground: the bottom row of the sprite
    side = lambda pose, mood='open': render(leo_side(pose, mood)[:15], LEO_PAL)
    for p in ('run0', 'run1'):
        out[f'leo_{p[:3]}_{p[3]}'] = side(p)
    out['leo_run_joy'] = side('run0', 'joy')
    for p in ('crouch0', 'crouch1'):
        out[f'leo_crouch_{p[-1]}'] = side(p)
    out['leo_leap'] = side('leap', 'joy')
    for f in (0, 1, 2):
        out[f'leo_tail_{f}'] = render(leo_tail_rows(f)[:11], LEO_PAL)
    out['leo_curl'] = render(leo_curl(), LEO_PAL)
    for i, (h, w, sd, tw) in enumerate(((42, 19, 1, False), (36, 17, 2, False), (44, 21, 3, True))):
        out[f'leo_ice_{i}'] = render(ice_pillar(h, w, sd, tw)[:h - 1], ICE_PAL)
    return out


def slot_sprite(name):
    """What stands in a habitat's art for where a mine friend lives: lifted out
    by the map export, so only its size and foot matter. The ones not drawn yet
    are a blank of about their size."""
    if name == 'batpup':
        return render(bat_hang('closed'), BAT_PAL)
    if name == 'mole':
        return render(mole('open'), MOLE_PAL)
    if name == 'axolotl':
        return render(axo_float('open'), AXO_PAL)
    if name == 'tortoise':
        return render(tort('closed'), TORT_PAL)
    if name == 'snowleopard':
        return render(leo('closed'), LEO_PAL)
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
    for m in MOODS:
        out[f'axo_{m}'] = render(axo(m), AXO_PAL)
    out.update(axo_extra())
    for m in MOODS:
        out[f'tort_{m}'] = render(tort(m), TORT_PAL)
    out.update(tort_extra())
    for m in MOODS:
        out[f'leo_{m}'] = render(leo(m), LEO_PAL)
    out.update(leo_extra())
    from world import items
    out['mf_blanket'] = items.blanket()
    return out


# its face for the journal, the care card and the picker, at 3x like the newcomers'
FRIENDS = ['batpup', 'mole', 'axolotl', 'tortoise', 'snowleopard']


def icons():
    return {'a_batpup': render(bat('open'), BAT_PAL), 'a_mole': render(mole('open'), MOLE_PAL),
            'a_axolotl': render(axo('open'), AXO_PAL), 'a_tortoise': render(tort('open'), TORT_PAL),
            'a_snowleopard': render(leo('open'), LEO_PAL)}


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
