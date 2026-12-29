"""The four from Coconut Island. A sheet of their own (game/zone/wild/islanders.png + .json),
painted the same way as the friends from the mine (minefriends.py): each sat face on in every
mood, for the ranch and the journal, and whatever its own game needs.

    the monkey      halfway up a gorge, and too nervous to swing: sitting, its tail curled up
                    beside it; hanging from a vine by one hand; let go, all arms and legs
    the piglet      afloat, on a barn door: sitting, black spots and a pink snout; side on, trotting
    the cockatoo    nobody to dance with: sitting, its crest up when it's pleased; leaning each
                    way, wings out, head down, for the dance; flying
    the turtle      the one that went the wrong way: face on; side on, paddling; and from
                    above, as small as they come, for the run down to the sea

    python3 -m world.islanders [--preview out.png | --homes out.png]        (from tools/art; then ink.py)
"""
import json
import math
import os
import sys
from multiprocessing import Pool

from PIL import Image

from pixel import render, zoom
from world import critters as C
from world.minefriends import Grid, ell, poly, both, stamp, MOODS

K = C.K


def tube(g, pts, r0, r1, col, out='k'):
    """A tail or an arm: fat along the points, r0 thinning to r1."""
    seg = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / .3))
        seg += [(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n)]
    seg.append(pts[-1])
    m = len(seg) - 1 or 1
    g.part(lambda x, y: any((x - a) ** 2 + (y - b) ** 2 <= (r0 + (r1 - r0) * i / m) ** 2 for i, (a, b) in enumerate(seg)), col, out)


# ------------------------------------------------------------------ the monkey
# Brown and round, a cream face with a peak of fur down the middle of its brow, ears like
# saucers, a pale tummy, and a tail that curls right over at the end.
# Keys: k outline, F fur, f its shade, h its sheen, C face, c its shade, I inside its ears, n nose, p blush
MONKEY_PAL = {'k': K, 'F': (150, 98, 66), 'f': (112, 70, 54), 'h': (186, 132, 88), 'C': (252, 220, 178), 'c': (230, 184, 146),
              'I': (240, 178, 150), 'n': (120, 66, 58), 'p': (246, 158, 146), 'e': K, 'x': C.WET, 't': C.TEAR}


def monkey_head(g, cx, top):
    for s in (-1, 1):
        g.part(ell(cx + s * 7.6, top + 7.2, 2.9, 2.9), 'F')
        g.part(ell(cx + s * 7.7, top + 7.4, 1.5, 1.5), 'I', None)
    hy = top + 6.4
    g.part(ell(cx, hy, 7.4, 6.4), lambda x, y: 'h' if y < top + 3 and abs(x + .5 - cx) < 3 else 'f' if abs(x + .5 - cx) > 6 else 'F')
    face = lambda x, y: ell(cx - 2.7, hy + .6, 3.1, 3.2)(x, y) or ell(cx + 2.7, hy + .6, 3.1, 3.2)(x, y) or ell(cx, hy + 3, 4.4, 2.7)(x, y)
    g.part(face, lambda x, y: 'c' if y > hy + 4.4 else 'C', None)
    c = int(cx)
    g.put(c, int(hy + 1.8), 'n')
    g.put(c - 1, int(hy + 3.6), 'k'); g.put(c, int(hy + 4.2), 'k'); g.put(c + 1, int(hy + 3.6), 'k')
    for s in (-1, 1):
        g.put(c + s * 5, int(hy + 2.4), 'p')
    return [(c - 3, int(hy - .6)), (c + 3, int(hy - .6))]


def monkey_rows():
    g = Grid(26, 22)
    cx = 11.5
    tube(g, [(14, 19), (19, 19.4), (22.4, 17), (22.6, 12.8), (20.6, 11.4), (19.4, 13)], 1.75, 1.45, 'F')
    g.part(ell(cx, 16.4, 5.8, 4.8), lambda x, y: 'f' if x < 7 else 'F')
    g.part(ell(cx, 16.6, 3, 3.4), 'C', None)
    for s in (-1, 1):
        tube(g, [(cx + s * 4.6, 14.2), (cx + s * 5.6, 17.2), (cx + s * 3.4, 18.6)], 1.5, 1.4, 'F')
        g.part(ell(cx + s * 3.6, 20.2, 2.6, 1.5), 'C')
    eyes = monkey_head(g, cx, 0)
    return g.rows(), eyes


def monkey(mood='open'):
    rows, eyes = monkey_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='C')


def monkey_hang(lean=0, mood='open'):
    """By one hand from a vine (the hand's at the top, in the middle), trailing back or forward."""
    g = Grid(28, 34)
    hx, L = 13.5, lean
    bx, by = hx - L * 3.2, 20.5
    tube(g, [(bx - 1, by + 5), (bx - 5 - L, by + 8), (bx - 8 - L, by + 5.4), (bx - 6.4 - L, by + 2.6)], 1.7, 1.4, 'F')
    tube(g, [(bx + 3, by + 4), (bx + 4.4 - L * 2, by + 8.6)], 1.7, 1.5, 'f')
    tube(g, [(bx - 2, by + 4), (bx - 1.6 - L * 2, by + 9.4)], 1.8, 1.6, 'F')
    g.part(ell(bx - L * 2 - 1.4, by + 10, 2.3, 1.4), 'C'); g.part(ell(bx + 4.8 - L * 2, by + 9.2, 2.2, 1.4), 'c')
    g.part(ell(bx, by + 1.6, 4.9, 5.2), 'F')
    g.part(ell(bx + .4, by + 2, 2.5, 3.4), 'C', None)
    tube(g, [(bx - 3.6, by - 1), (bx - 7 - L, by + 1.6), (bx - 8.6 - L, by - .6)], 1.5, 1.4, 'F')
    eyes = monkey_head(g, bx + .5, by - 13)
    tube(g, [(bx + 4.4, by - 1), (bx + 8.2 - L, by - 9), (hx + .5, 2.4)], 1.6, 1.6, 'F')
    g.part(ell(hx + .5, 2.3, 2, 1.9), 'C')
    return C.moods(g.rows(), eyes, mood, wet='x', fur='C')


def monkey_leap(mood='open'):
    """Let go: arms up, legs out, tail like a question mark."""
    g = Grid(30, 28)
    cx, by = 14.5, 18
    tube(g, [(cx - 3, by + 4), (cx - 8, by + 5.4), (cx - 11.6, by + 2.4), (cx - 10.6, by - 1.4)], 1.7, 1.4, 'F')
    for s in (-1, 1):
        tube(g, [(cx + s * 2.6, by + 3), (cx + s * 6.4, by + 6.6)], 1.8, 1.6, 'F'); g.part(ell(cx + s * 7.4, by + 7.2, 2, 1.7), 'C')
        tube(g, [(cx + s * 3.8, by - 2), (cx + s * 9.4, by - 4.8), (cx + s * 11.4, by - 9)], 1.6, 1.5, 'F'); g.part(ell(cx + s * 11.6, by - 10.4, 1.8, 1.8), 'C')
    g.part(ell(cx, by + 1, 4.9, 4.6), 'F'); g.part(ell(cx, by + 1.6, 2.6, 3.2), 'C', None)
    eyes = monkey_head(g, cx, 2)
    return C.moods(g.rows(), eyes, mood, wet='x', fur='C')


# ------------------------------------------------------------------ the piglet
# Pink, with two black patches it was born with, a snout like a button, ears that flop over at
# the tips, and one curl of a tail. Keys: P pink, q its shade, h sheen, S snout, s nostril, B its patches, I in its ears
PIG_PAL = {'k': K, 'P': (255, 190, 194), 'q': (232, 148, 162), 'h': (255, 216, 214), 'S': (246, 146, 160), 's': (164, 74, 96), 'B': (92, 74, 88), 'b': (68, 54, 70),
           'I': (240, 150, 168), 'p': (255, 138, 158), 'H': (150, 96, 100), 'e': K, 'x': C.WET, 't': C.TEAR}


def pig_head(g, cx, top):
    hy = top + 7.6
    g.part(ell(cx, hy, 8, 6), lambda x, y: 'B' if ell(cx + 4.6, hy - 2.4, 3.9, 4.1)(x + .5, y + .5) else 'h' if y < hy - 3.6 and x < cx else 'q' if y > hy + 3.6 else 'P')
    for s in (-1, 1):
        g.part(poly([(cx + s * 2.6, top + 3), (cx + s * 7, top - .6), (cx + s * 9.4, top + 5.6), (cx + s * 6.4, top + 5.4)]), 'B' if s > 0 else 'P')
        g.put(int(cx + s * 6.6), top + 3, 'I'); g.put(int(cx + s * 6.6), top + 4, 'I')
    g.part(ell(cx, hy + 2, 3.4, 2.4), 'S')
    c = int(cx)
    g.put(c - 1, int(hy + 1.6), 's'); g.put(c + 1, int(hy + 1.6), 's'); g.put(c - 1, int(hy + 2.4), 's'); g.put(c + 1, int(hy + 2.4), 's')
    for s in (-1, 1):
        g.put(c + s * 6, int(hy + 1.8), 'p')
    return [(c - 4, int(hy - 1.6)), (c + 4, int(hy - 1.6))]


def pig_rows():
    g = Grid(24, 20)
    cx = 10.5
    for x, y in ((18, 13), (19, 12), (20, 12), (21, 13), (20, 14), (19, 14), (18, 15), (17, 15)):
        g.put(x, y, 'k')
    for x, y in ((19, 13), (20, 13)):
        g.put(x, y, 'P')
    g.part(ell(cx, 14.6, 7, 4.6), lambda x, y: 'B' if ell(5.2, 15.6, 2.6, 2.6)(x + .5, y + .5) else 'q' if y > 16.6 else 'P')
    for s in (-1, 1):
        stamp(g, ["kPPPk", "kPPPk", "kHkHk", ".kkk."], int(cx + s * 3.6) - 2, 16)
    eyes = pig_head(g, cx, 0)
    return g.rows(), eyes


def pig(mood='open'):
    rows, eyes = pig_rows()
    g = C.moods(rows, eyes, mood, wet='x', fur=None)
    # the eye on its dark patch wants a light behind it
    ex, ey = eyes[1]
    out = [list(r) for r in g]
    for dy in range(-1, 3):
        for dx in (-1, 0, 1, 2):
            if out[ey + dy][ex + dx] in 'Bb':
                out[ey + dy][ex + dx] = 'P'
    return [''.join(r) for r in out]


def pig_side(step=0, mood='open'):
    """Trotting, facing right."""
    g = Grid(28, 18)
    for x, y in ((2, 6), (1, 5), (2, 4), (3, 5), (4, 6), (4, 7)):
        g.put(x, y, 'k')
    legs = [(7, 0), (10, 1), (16, 1), (19, 0)] if step == 0 else [(6, 1), (11, 0), (15, 0), (20, 1)]
    for i, (x, up) in enumerate(legs):
        stamp(g, ["kqqk", "kqqk", "kHHk", ".kk."] if i % 2 else ["kPPk", "kPPk", "kHHk", ".kk."], x, 13 - up)
    g.part(ell(12, 9.4, 8.2, 5), lambda x, y: 'B' if ell(8.4, 8, 3.4, 3)(x + .5, y + .5) else 'q' if y > 11.4 else 'h' if y < 6.4 else 'P')
    g.part(ell(20.4, 7.6, 5.4, 4.8), lambda x, y: 'h' if y < 4.6 else 'q' if y > 10.4 else 'P')
    g.part(ell(25, 9, 2.1, 2.2), 'S')
    g.put(25, 8, 's'); g.put(25, 9, 's')
    g.part(poly([(16.6, 4), (18.6, .4), (21.4, 3), (20.4, 6.6)]), 'B')
    for dx, dy in {'open': [(0, 0), (0, 1)], 'joy': [(0, 0), (-1, 1), (1, 1)], 'closed': [(0, 1), (1, 1)]}[mood]:
        g.put(22 + dx, 5 + dy, 'e')
    g.put(21, 9, 'p')
    return g.rows()


# ------------------------------------------------------------------ the cockatoo
# White, a little pink about the cheeks, a lemon crest that goes up when it's pleased, and a
# beak it's always nearly about to use. Keys: W white, w its shade, Y crest, y its shade, G beak and feet, g their shade
COCK_PAL = {'k': K, 'W': (255, 252, 246), 'w': (222, 216, 230), 'v': (196, 188, 212), 'Y': (255, 222, 92), 'y': (240, 178, 60), 'G': (110, 104, 122), 'g': (78, 72, 92), 'p': (255, 180, 186),
            'e': K, 'x': C.WET, 't': C.TEAR}


def cock_head(g, cx, hy, crest, lean=0):
    # the crest: a fan of feathers when it's up, a quiff lying back when it isn't
    if crest:
        fan = [(cx + math.sin(a) * 7.6, hy - math.cos(a) * 7.8, a) for a in (-.78 + lean * .15, -.26 + lean * .15, .26 + lean * .15, .78 + lean * .15)]
        fs = [ell(x, y, 1.9, 4.0, a) for x, y, a in fan]
        g.part(lambda x, y: any(f(x, y) for f in fs), lambda x, y: 'y' if y > hy - 6 or sum(f(x + .5, y + .5) for f in fs) > 1 else 'Y')
    else:
        fs = [ell(cx + 1.4, hy - 6, 4.4, 2.1, -.3), ell(cx + 4.2, hy - 7.4, 3, 1.7, -.75)]
        g.part(lambda x, y: any(f(x, y) for f in fs), lambda x, y: 'y' if y > hy - 6 else 'Y')
    g.part(ell(cx, hy, 6.4, 5.8), lambda x, y: 'w' if x + .5 < cx - 4.6 or y > hy + 3.4 else 'W')
    c = int(cx)
    g.part(ell(cx, hy + 2.3, 2, 2.3), lambda x, y: 'G' if y < hy + 2.6 else 'g')
    for s in (-1, 1):
        for dx in (0, 1):
            g.put(c + s * 4 + (dx if s < 0 else -dx), int(hy + 1.8), 'p')
    return [(c - 3, int(hy - 1.4)), (c + 3, int(hy - 1.4))]


def cock_rows(crest=False):
    g = Grid(19, 28)
    cx = 9.5
    g.part(poly([(7, 21), (12, 21), (12.4, 27.4), (6.6, 27.4)]), lambda x, y: 'w' if x % 2 else 'W')
    g.part(ell(cx, 18.6, 6, 6), lambda x, y: 'w' if y > 21 else 'W')
    for s in (-1, 1):
        g.part(ell(cx + s * 5, 18.8, 2.4, 5, s * -.16), lambda x, y: 'v' if y in (19, 22) else 'w')
        stamp(g, ["GGG", "kkk"], int(cx + s * 2.6) - 1, 24)
    eyes = cock_head(g, cx, 12.4, crest)
    return g.rows(), eyes


def cock(mood='open'):
    rows, eyes = cock_rows(mood == 'joy')
    return C.moods(rows, eyes, mood, wet='x', fur='W')


def cock_dance(pose, mood='joy'):
    """left, right: leaning, one wing up. up: both wings and the crest. down: a deep nod."""
    g = Grid(33, 30)
    cx = 16.5
    s = {'left': -1, 'right': 1}.get(pose, 0)
    dip = 4 if pose == 'down' else 0
    g.part(poly([(cx - 2.6 - s, 22), (cx + 2.6 - s, 22), (cx + 3 - s * 3, 28.4), (cx - 3 - s * 3, 28.4)]), lambda x, y: 'w' if x % 2 else 'W')
    wings = {'left': [(-1, 'up'), (1, 'in')], 'right': [(1, 'up'), (-1, 'in')], 'up': [(-1, 'up'), (1, 'up')], 'down': [(-1, 'out'), (1, 'out')]}[pose]
    for w, how in wings:
        if how == 'in':
            continue
        y1 = 8 if how == 'up' else 19
        g.part(poly([(cx + w * 3, 15), (cx + w * 13.6, y1), (cx + w * 14.6, y1 + 4), (cx + w * 12.2, y1 + 7), (cx + w * 9, y1 + 10 - (0 if how == 'up' else 4)), (cx + w * 4, 23)]), lambda x, y: 'v' if (x + y) % 5 == 0 else 'W')
    g.part(ell(cx, 19.6, 6, 6), lambda x, y: 'w' if y > 22 else 'W')
    for w, how in wings:
        if how == 'in':
            g.part(ell(cx + w * 5, 19.8, 2.4, 5, w * -.16), lambda x, y: 'v' if y in (20, 23) else 'w')
    for f in (-1, 1):
        stamp(g, ["GGG", "kkk"], int(cx + f * 2.8) - 1, 25 - (1 if f == s else 0))
    eyes = cock_head(g, cx + s * 3, 12.6 + dip + abs(s) * .6, pose != 'down', s)
    return C.moods(g.rows(), eyes, mood, wet='x', fur='W')


def cock_fly(beat):
    g = Grid(35, 26)
    cx = 17.5
    y1 = 1 if beat == 'up' else 19
    g.part(poly([(cx - 2.4, 18), (cx + 2.4, 18), (cx + 3, 25), (cx - 3, 25)]), 'w')
    for w in (-1, 1):
        g.part(poly([(cx + w * 2, 12), (cx + w * 9, y1 + (3 if beat == 'up' else -2)), (cx + w * 16.6, y1), (cx + w * 16, y1 + 5), (cx + w * 11, y1 + (10 if beat == 'up' else 4)), (cx + w * 3, 19)]), lambda x, y: 'Y' if abs(x + .5 - cx) > 13 else 'v' if (x + y) % 5 == 0 else 'W')
    g.part(ell(cx, 16.4, 4.6, 4.8), 'W')
    eyes = cock_head(g, cx, 11.6, True)
    return C.moods(g.rows(), eyes, 'open', wet='x', fur='W')


# ------------------------------------------------------------------ the turtle
# As big as a biscuit: a teal shell with pale edges, a head too big for it, and four flippers it
# hasn't got the hang of. Keys: T skin, t.. its shade d, S shell, s its lines, R its pale rim
TURT_PAL = {'k': K, 'T': (136, 206, 150), 'd': (92, 166, 128), 'h': (184, 232, 176), 'S': (64, 142, 146), 's': (42, 104, 120), 'L': (108, 188, 180), 'R': (246, 226, 166), 'p': (250, 160, 150), 'e': K, 'x': C.WET, 't': C.TEAR}


def turt_head(g, cx, hy):
    g.part(ell(cx, hy, 7, 5.8), lambda x, y: 'h' if y < hy - 3 and abs(x + .5 - cx) < 4 else 'd' if y > hy + 3.4 else 'T')
    c = int(cx)
    for x, y in ((c - 2, -4), (c, -5), (c + 2, -4)):
        g.put(x, int(hy + y), 'd')
    g.put(c - 1, int(hy + 2.2), 'k'); g.put(c, int(hy + 2.8), 'k'); g.put(c + 1, int(hy + 2.2), 'k')
    for s in (-1, 1):
        g.put(c + s * 5, int(hy + 1.4), 'p')
    return [(c - 3, int(hy - 1)), (c + 3, int(hy - 1))]


def turt_rows():
    g = Grid(25, 18)
    cx = 12.5
    for s in (-1, 1):
        g.part(ell(cx + s * 8.6, 14.4, 3.9, 1.9, s * .45), 'T')
    g.part(ell(cx, 9.4, 9, 7), lambda x, y: 'R' if ((x + .5 - cx) / 9) ** 2 + ((y + .5 - 9.4) / 7) ** 2 > .66 else 's' if (x - 2) % 6 == 0 or y == 5 else 'L' if y < 5 else 'S')
    eyes = turt_head(g, cx, 11.6)
    return g.rows(), eyes


def turt(mood='open'):
    rows, eyes = turt_rows()
    return C.moods(rows, eyes, mood, wet='x', fur='T')


def turt_side(f=0, mood='open'):
    """Paddling, or plodding, facing right."""
    g = Grid(28, 17)
    g.part(ell(5, 10.6 + f, 3.2, 1.6, .5), 'd')
    g.part(ell(12, 8, 8.4, 5.6), lambda x, y: 'R' if y > 9.6 else 's' if (x - 1) % 5 == 0 or y == 5 else 'L' if y < 5 else 'S')
    g.part(ell(21, 8.4, 5, 4.6), lambda x, y: 'h' if y < 6 else 'd' if y > 10.6 else 'T')
    for dx, dy in {'open': [(0, 0), (0, 1)], 'joy': [(0, 0), (-1, 1), (1, 1)], 'closed': [(0, 1), (1, 1)]}[mood]:
        g.put(22 + dx, 7 + dy, 'e')
    g.put(24, 10, 'k'); g.put(20, 10, 'p')
    if f:
        g.part(ell(14.6, 12.4, 2.1, 4, .7), 'T')
    else:
        g.part(ell(16.4, 12.4, 4.2, 1.8, .35), 'T')
    return g.rows()


def turt_top(f=0):
    """From above, nose up: one of a great many."""
    g = Grid(13, 14)
    up = f % 2
    for s in (-1, 1):
        g.part(ell(6.5 + s * 4.4, 6 + (1.4 if (s > 0) == bool(up) else -.4), 2.1, 1.2, s * (.7 if (s > 0) == bool(up) else -.3)), 'T')
        g.part(ell(6.5 + s * 3.3, 11.4 + (.6 if (s < 0) == bool(up) else 0), 1.5, 1.2), 'd')
    g.part(ell(6.5, 3, 2.4, 2.5), 'h')
    g.part(ell(6.5, 8, 3.9, 4.4), lambda x, y: 'R' if ((x + .5 - 6.5) / 3.9) ** 2 + ((y + .5 - 8) / 4.4) ** 2 > .62 else 's' if y == 8 or x == 6 else 'S')
    g.put(5, 2, 'e'); g.put(7, 2, 'e')
    return g.rows()


FRIENDS = ['monkey', 'piglet', 'cockatoo', 'turtle']
# how each of them stands in a habitat's picture
BODY = {'monkey': (monkey, MONKEY_PAL), 'piglet': (pig, PIG_PAL), 'cockatoo': (cock, COCK_PAL), 'turtle': (turt, TURT_PAL)}


def sprites():
    out = {}
    for m in MOODS:
        for n, (f, pal) in BODY.items():
            out[f'il_{n}_{m}'] = render(f(m), pal)
    for i, lean in enumerate((-1, 0, 1)):
        out[f'il_monkey_hang_{i}'] = render(monkey_hang(lean), MONKEY_PAL)
    out['il_monkey_hang_joy'] = render(monkey_hang(0, 'joy'), MONKEY_PAL)
    out['il_monkey_hang_teary'] = render(monkey_hang(0, 'teary'), MONKEY_PAL)
    out['il_monkey_leap'] = render(monkey_leap(), MONKEY_PAL)
    out['il_monkey_leap_joy'] = render(monkey_leap('joy'), MONKEY_PAL)
    for f in (0, 1):
        out[f'il_piglet_run_{f}'] = render(pig_side(f), PIG_PAL)
        out[f'il_turtle_swim_{f}'] = render(turt_side(f), TURT_PAL)
        out[f'il_turtle_top_{f}'] = render(turt_top(f), TURT_PAL)
    out['il_piglet_run_joy'] = render(pig_side(0, 'joy'), PIG_PAL)
    out['il_turtle_swim_joy'] = render(turt_side(0, 'joy'), TURT_PAL)
    for p in ('left', 'right', 'up', 'down'):
        out[f'il_cockatoo_{p}'] = render(cock_dance(p), COCK_PAL)
        out[f'il_cockatoo_{p}_o'] = render(cock_dance(p, 'open'), COCK_PAL)
    for b in ('up', 'down'):
        out[f'il_cockatoo_fly_{b}'] = render(cock_fly(b), COCK_PAL)
    return out


# ------------------------------------------------------------------ what each has at home
WOOD = [(74, 44, 64), (150, 104, 78), (186, 134, 96), (120, 80, 64)]


def _im(w, h):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); return im, im.load()


def bough():
    """a post with an arm on it, and a vine off the end: something to swing on"""
    im, px = _im(40, 50)
    def bar(x0, y0, x1, y1):
        for y in range(y0, y1):
            for x in range(x0, x1):
                e = x in (x0, x1 - 1) or y in (y0, y1 - 1)
                px[x, y] = WOOD[0] + (255,) if e else (WOOD[2] if (y == y0 + 1 if x1 - x0 > y1 - y0 else x == x0 + 1) else WOOD[3] if (x * 3 + y * 5) % 11 == 0 else WOOD[1]) + (255,)
    bar(4, 4, 10, 50); bar(2, 5, 36, 10)
    for k in range(9):                                                 # the strut
        for d in range(3):
            px[9 + k, 19 - k + d] = (WOOD[0] if d in (0, 2) else WOOD[1]) + (255,)
    G = [(58, 38, 62), (108, 185, 90), (150, 214, 110)]
    for (cx, cy, r) in ((5, 4, 5), (12, 3, 4), (0, 6, 3)):             # leaves on top
        for y in range(max(0, cy - r), min(50, cy + r)):
            for x in range(max(0, cx - r), min(40, cx + r + 1)):
                d = (x - cx) ** 2 + ((y - cy) * 1.4) ** 2
                if d <= r * r:
                    px[x, y] = (G[0] if d > (r - 1.1) ** 2 else G[2] if x - cx + (y - cy) * 2 < -1 else G[1]) + (255,)
    return im


def perch():
    """a stand to look down on everybody from"""
    im, px = _im(25, 30)
    for y in range(6, 28):
        for x, c in ((10, 0), (11, 2), (12, 1), (13, 3), (14, 0)):
            px[x, y] = WOOD[c] + (255,)
    for x in range(1, 24):
        for y, c in ((2, 0), (3, 2), (4, 1), (5, 3), (6, 0)):
            if x in (1, 23) and y in (2, 6):
                continue
            px[x, y] = WOOD[0 if x in (1, 23) else c] + (255,)
    for x in range(6, 19):
        for y in (27, 28, 29):
            if y == 29 and x in (6, 18):
                continue
            px[x, y] = WOOD[0 if x in (6, 18) or y in (27, 29) else 1] + (255,)
    return im


def mud():
    """the best thing in any paddock, if you ask a pig"""
    im, px = _im(38, 15)
    for y in range(15):
        for x in range(38):
            d = ((x - 18.5) / 18.5) ** 2 + ((y - 7) / 7) ** 2 + .1 * math.sin(x * .9) + .06 * math.sin(y * 2.1 + x * .3)
            if d <= 1:
                px[x, y] = ((104, 72, 60) if d > .82 else (150, 110, 84) if (x - 12) ** 2 / 40 + (y - 4) ** 2 / 2.2 < 1 else (124, 88, 70) if d > .5 or (x * 7 + y * 3) % 17 == 0 else (136, 98, 76)) + (255,)
    return im


def bowl():
    """the washing-up bowl, with water in it: what goes in front of the turtle"""
    im, px = _im(31, 11)
    C = [(62, 38, 56), (150, 72, 98), (222, 108, 128), (246, 156, 164)]
    half = [15, 15, 15, 14, 14, 13, 13, 12, 11, 10, 8]
    for y in range(11):
        for x in range(15 - half[y], 16 + half[y]):
            edge = abs(x - 15) == half[y] or y == 10
            px[x, y] = (C[0] if edge or y == 0 else C[3] if y == 1 or x < 6 and y < 7 else C[1] if x > 22 or y > 8 else C[2]) + (255,)
    for x in range(3, 28):
        px[x, 0] = ((150, 216, 236) if x % 7 not in (2, 3) else (236, 250, 255)) + (255,)
    return im


HOMES = {'il_bowl': bowl, 'il_bough': bough, 'il_perch': perch, 'il_mud': mud}
# kind of place, how far from the middle of it (mirrored on the far side), how much room it takes: half as wide, and as tall
WHERE = {'monkey': ('sunny', (-20, -28), (20, 48)), 'cockatoo': ('sunny', (30, -40), (12, 46)), 'piglet': ('paddock', (-30, 12), (17, 21)), 'turtle': ('pond', (0, 0), (15, 14))}

# (a few of the smaller patches want a word)
BY_HAND = {('piglet', 's1'): (347, 717), ('piglet', 's2'): (629, 717), ('turtle', 'w2'): (133, 401), ('turtle', 's1'): (377, 679)}


def slots(d):
    """somewhere for each of them to live, in every patch of the woods it could be: written into the habitats' own files (ranch_zone.py makes those)"""
    zone = json.load(open(os.path.join(d, 'zone.json'))); C = zone['cell']; atlas = {'home': Image.open(os.path.join(d, 'atlas.png')).convert('RGBA')}
    done = {}
    for who, (kind, off, (hw, tall)) in WHERE.items():
        path = os.path.join(d, f'hab_{kind}.json')
        J = done.get(path) or json.load(open(path)); done[path] = J
        sheet = Image.open(path.replace('.json', '.png')).convert('RGBA')
        for n, P in J['patches'].items():
            P['slots'] = [s for s in P['slots'] if s['who'] != who]
            grid = [list(r) for r in zone['grid']]
            for j, row in enumerate(P['grid']['rows']):
                for i, c in enumerate(row):
                    if c != '.':
                        grid[P['grid']['y'] + j][P['grid']['x'] + i] = c
            walk = lambda x, y: 0 <= y // C < len(grid) and 0 <= x // C < len(grid[0]) and grid[int(y // C)][int(x // C)] != '1'
            boxes = []
            for i, p in enumerate(zone['props']):
                if i not in P['drop']:
                    r = zone['sprites'][p['sprite']]; boxes.append((p['x'], p['base'] - r[3] if 'base' in p and False else p['y'], r[2], r[3], p['base']))
            for p in P['props']:
                r = J['sprites'][p['sprite']]; boxes.append((p['x'], p['y'], r[2], r[3], p['base']))
            ov, (ox, oy) = P['overlay'], P['at']
            wet = lambda x, y: ox <= x < ox + ov[2] and oy <= y < oy + ov[3] and (lambda c: c[3] > 200 and c[2] > 180 and c[2] > c[0] + 60)(sheet.getpixel((int(ov[0] + x - ox), int(ov[1] + y - oy))))
            turned = any(s['flip'] for s in P['slots']) and P['centre'][0] > 487
            m = -1 if turned else 1
            tx, ty = P['centre'][0] + off[0] * m, P['centre'][1] + off[1]
            if who == 'turtle':
                a = next(s for s in P['slots'] if s['who'] == 'axolotl'); tx, ty = a['x'] + 25 * m, a['base'] - 12
            best = None
            for dy in range(-54, 56, 2):
                for dx in range(-60, 62, 2):
                    x, y = tx + dx, ty + dy
                    if who == 'piglet' and (abs(dx) > 34 or abs(x - P['centre'][0]) > 46):       # (inside the fence)
                        continue
                    pts = [(x + a, y + b) for a in range(-hw + 3, hw - 1, 3) for b in ((-8, -3, 1) if who == 'turtle' else (-3, 0, 2))]
                    if not all((wet if who == 'turtle' else walk)(*q) for q in pts):
                        continue
                    bad = 0
                    for s in P['slots']:
                        sx, sy = abs(s['x'] - x), abs(s['base'] - y)
                        if who == 'turtle':
                            bad += 40 * (sx < 27 and -11 < s['base'] - y < 15)
                        elif sx < hw + 15 and (sy < 16 or (y - tall < s['base'] < y) or (s['base'] - 26 < y < s['base'])):
                            bad += 60
                    for (bx, by, bw, bh, base) in boxes:
                        if bw < 13 and bh < 13:
                            continue
                        w = min(x + hw, bx + bw) - max(x - hw, bx); h = min(y, by + bh) - max(y - tall, by)
                        if w > 0 and h > 0:
                            bad += w * h / (30 if base > y else 60)
                    score = math.hypot(dx, dy) + bad * 2
                    if best is None or score < best[0]:
                        best = (score, x, y, bad)
            if (who, n) in BY_HAND:
                best = (0, *BY_HAND[who, n], 0)
            assert best and best[3] < 26 + 60 * (who in ('turtle', 'piglet')), (who, n, best)
            _, x, y, _ = best
            stand = None
            for r in range(2, 60, 2):                                    # where she stands to see to it: in front, or the nearest bank
                for k in range(24):
                    a = math.pi / 2 + (k // 2) * (1 if k % 2 else -1) * math.pi / 12
                    px, py = x + math.cos(a) * r * 1.4, y + 8 + math.sin(a) * r
                    if all(walk(px + i, py + j) for i in (-4, 0, 4) for j in (-3, 2)) and (who != 'turtle' or py > y - 6) and math.hypot(px - x, py - y) > 9:
                        stand = [round(px), round(py)]; break
                if stand:
                    break
            assert stand, (who, n)
            P['slots'].append({'who': who, 'x': int(x), 'base': int(y), 'flip': m < 0, 'pose': None, 'stand': stand})
    for path, J in done.items():
        json.dump(J, open(path, 'w'), separators=(',', ':'))
    return done


def seen(d, out):
    """every one of those places, to look at"""
    J = {k: json.load(open(os.path.join(d, f'hab_{k}.json'))) for k in ('sunny', 'paddock', 'pond')}
    from world import clearing as CL
    S = {**sprites(), **{n: f() for n, f in HOMES.items()}}
    s = Image.new('RGB', (8 * 210, 3 * 210))
    for r, k in enumerate(J):
        with Pool(4) as pool:
            ims = dict(zip(J[k]['patches'], pool.map(CL.compose, [{n: k} for n in J[k]['patches']])))
        for c, (n, P) in enumerate(J[k]['patches'].items()):
            im = ims[n].convert('RGBA')
            for q in sorted((q for q in P['slots'] if q['who'] in WHERE), key=lambda q: q['base']):
                draw_home(im, S, q)
            x, y = P['centre']; s.paste(im.crop((x - 105, y - 95, x + 105, y + 115)).convert('RGB'), (c * 210, r * 210))
    s.save(out)


def draw_home(im, S, q):
    def feet(n, x, y, flip=False):
        i = S[n]; i = i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i
        im.alpha_composite(i, (int(x - i.width // 2), int(y - i.height)))
    x, y, f = q['x'], q['base'], q['flip']; m = -1 if f else 1
    if q['who'] == 'monkey':
        feet('il_bough', x, y, f); feet('il_monkey_hang_1', x + 10 * m, y - 6, f)
    elif q['who'] == 'cockatoo':
        feet('il_perch', x, y); feet('il_cockatoo_open', x, y - 25)
    elif q['who'] == 'piglet':
        feet('il_mud', x, y + 4); feet('il_piglet_open', x, y)
    else:
        feet('il_turtle_swim_0', x, y, f)


def export(root):
    d = os.path.join(root, 'game', 'zone', 'wild')
    ims = {**sprites(), **{n: f() for n, f in HOMES.items()}}
    W, rects, x, y, row = 256, {}, 0, 0, 0
    for n, i in sorted(ims.items(), key=lambda q: -q[1].height):
        if x + i.width > W:
            x, y, row = 0, y + row + 1, 0
        rects[n] = [x, y, i.width, i.height]; row = max(row, i.height); x += i.width + 1
    sheet = Image.new('RGBA', (W, y + row), (0, 0, 0, 0))
    for n, i in ims.items():
        sheet.alpha_composite(i, tuple(rects[n][:2]))
    sheet.save(os.path.join(d, 'islanders.png'), optimize=True)
    json.dump(rects, open(os.path.join(d, 'islanders.json'), 'w'), separators=(',', ':'))
    f = os.path.join(root, 'game', 'zone', 'icons'); sizes = json.load(open(os.path.join(f, 'sizes.json')))
    for n, i in icons().items():
        im = zoom(i, 3); im.save(os.path.join(f, n + '.png')); sizes[n] = list(im.size)
    json.dump(sizes, open(os.path.join(f, 'sizes.json'), 'w'), separators=(',', ':'))
    slots(os.path.join(root, 'game', 'zone', 'zones', 'home'))
    print(len(rects), 'pictures', sheet.size)


def icons():
    return {f'a_{n}': render(f('open'), pal) for n, (f, pal) in BODY.items()}


def preview(path, ims, k=7, across=9):
    cols, rows, cur, w = [], [], [], 0
    ims = list(ims.values())
    lines = [ims[i:i + across] for i in range(0, len(ims), across)]
    W = max(sum(i.width + 4 for i in l) for l in lines) + 4
    H = sum(max(i.height for i in l) + 5 for l in lines) + 5
    s = Image.new('RGBA', (W, H), (126, 180, 116, 255)); y = 5
    for l in lines:
        h = max(i.height for i in l); x = 4
        for i in l:
            s.alpha_composite(i, (x, y + h - i.height)); x += i.width + 4
        y += h + 5
    zoom(s, k).save(path)


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    if '--preview' in sys.argv:
        preview(sys.argv[sys.argv.index('--preview') + 1], {**sprites(), **{n: f() for n, f in HOMES.items()}})
    elif '--homes' in sys.argv:
        seen(os.path.join(root, 'game', 'zone', 'zones', 'home'), sys.argv[sys.argv.index('--homes') + 1])
    else:
        export(root)
