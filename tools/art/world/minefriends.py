"""The mine friends: five little ones lost down in the mine under Mistpine Ridge,
one in each depth. A sheet of their own (game/zone/wild/minefriends.png + .json),
like the fawn's: each sitting in every mood, for the ranch, the cabin and the
journal, and whatever poses its rescue needs.

    the bat pup          floor 7, clinging to a root: hanging upside down,
                         fluttering (wings up, level, down), munching fruit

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


def slot_sprite(name):
    """What stands in a habitat's art for where a mine friend lives: lifted out
    by the map export, so only its size and foot matter. The ones not drawn yet
    are a blank of about their size."""
    if name == 'batpup':
        return render(bat_hang('closed'), BAT_PAL)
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
    from world import items
    out['mf_blanket'] = items.blanket()
    return out


# its face for the journal, the care card and the picker, at 3x like the newcomers'
FRIENDS = ['batpup']


def icons():
    return {'a_batpup': render(bat('open'), BAT_PAL)}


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
