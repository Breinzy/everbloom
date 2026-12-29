"""Everything small that lives in the wild (game/zone/wildlife.js): the bugs, each drawn twice
(b_<id>, big, for the card and the journal; and tiny ones for out in the world, <id>0, <id>1...),
and the squirrel, the birds, the frogs, the crab and the mouse.

    python3 -m world.bugs                    write the sheet: game/zone/wild/life.png + life.json
    python3 -m world.bugs --look out.png     everything, big, to look at (--look out.png big|tiny|beasts)

Light comes from the upper left; the line round each is a dark cousin of its own colour.
"""
import json
import math
import os
import sys

from PIL import Image

from world.decor import pack
from world.hearth import ZONE, new, outline, rgba, rows
from world.paint import mix
from world.town import Sprite

INK = (58, 40, 52)
WHITE = (255, 253, 246)
EYE = (44, 30, 42)
BLUSH = (244, 150, 150)


# ------------------------------------------------------------------ helpers
def smooth(pts, n=3):
    """Round a polygon's corners off (Chaikin)."""
    for _ in range(n):
        out = []
        for i, a in enumerate(pts):
            b = pts[(i + 1) % len(pts)]
            out += [(a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75)]
        pts = out
    return pts


def inside(pts, x, y):
    c, j = False, len(pts) - 1
    for i in range(len(pts)):
        (xi, yi), (xj, yj) = pts[i], pts[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def depth(mask):
    """How many pixels in from the edge each one is (0 at the edge)."""
    d, left, k = {}, set(mask), 0
    while left:
        rim = {p for p in left if any((p[0] + dx, p[1] + dy) not in left for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
        for p in rim:
            d[p] = k
        left -= rim
        k += 1
    return d


def ball(s, cx, cy, rx, ry, ramp, ink, hi=True):
    """A rounded thing: lit from the upper left, with a soft shine. ramp: light, base, shade, deep."""
    def col(x, y):
        u, v = (x - cx) / rx, (y - cy) / ry
        k = u * .55 + v * .75
        if hi and (u + .38) ** 2 * 3.4 + (v + .48) ** 2 * 6 < .34:
            return ramp[0]
        return ramp[1] if k < .28 else ramp[2] if k < .74 else ramp[3]
    s.part(lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, col, ink)


def line(s, pts, c):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1):
            s.put(math.floor(x0 + (x1 - x0) * i / n + .5), math.floor(y0 + (y1 - y0) * i / n + .5), c)


def eye(s, x, y, big=True):
    """A round dark eye with a glint."""
    for dx in range(3 if big else 2):
        for dy in range(4 if big else 3):
            if big and dx in (0, 2) and dy in (0, 3):
                continue
            s.put(x + dx, y + dy, EYE)
    s.put(x, y + 1 if big else y, WHITE)
    if big:
        s.put(x + 1, y + 1, WHITE)


# ------------------------------------------------------------------ butterflies and moths, wings spread
def wings(up, low, paint, ink, body, size=(41, 34), cy=14, feelers=None, furry=False, gap=0):
    """up, low: the right-hand wings, as points out from the middle. paint(which, x, y, d, r): the colour of a
    pixel x out, y down, d in from the wing's edge, r (0..1) from the root to the tip."""
    w, h = size
    s, cx = Sprite(w, h), (w - 1) / 2
    for which, pts in (("low", low), ("up", up)):
        P = smooth(pts)
        m = {(x, y) for y in range(h) for x in range(int(cx) + 1 + gap, w) if inside(P, x - cx, y - cy)}
        d = depth(m)
        far = max(math.hypot(x - cx, y - cy) for x, y in m)
        for (x, y), k in d.items():
            c = ink if k == 0 else paint(which, x - cx, y - cy, k, math.hypot(x - cx, y - cy) / far)
            s.put(x, y, mix(c, ink, .1) if k else c)                       # the far side, a touch in shade
            s.put(w - 1 - x, y, c)
    m = int(cx)
    base, dark, light = body
    for y in range(-5, 9):                                                 # the body: a fat little thorax, a tapering tail
        hw = 2 if -3 <= y <= 1 else 1 if y < 7 else 0
        if y == -5:
            continue
        for x in range(-hw, hw + 1):
            s.put(m + x, cy + y, light if x < 0 and hw > 1 or furry and (x + y) % 3 == 0 else base if x < hw else dark)
        s.put(m - hw - 1, cy + y, ink); s.put(m + hw + 1, cy + y, ink)
    for y in range(3, 8, 2):
        for x in (-1, 0, 1):
            if y < 7:
                s.put(m + x, cy + y, dark)
    s.put(m, cy + 8, ink)
    for x in range(-2, 3):                                                 # the head
        for y in range(-8, -4):
            if abs(x) == 2 and y == -8:
                continue
            s.put(m + x, cy + y, base)
    for x in (-3, 3):
        for y in (-7, -6, -5):
            s.put(m + x, cy + y, ink)
    for x in (-1, 0, 1):
        s.put(m + x, cy - 9, ink)
    s.put(m - 2, cy - 8, ink); s.put(m + 2, cy - 8, ink)
    for x in (-2, 1):                                                      # two bright eyes
        s.put(m + x, cy - 7, EYE); s.put(m + x + 1, cy - 7, EYE); s.put(m + x, cy - 6, EYE); s.put(m + x + 1, cy - 6, EYE); s.put(m + x, cy - 7, WHITE)
    for sx in (-1, 1):                                                     # feelers: clubbed, or feathery for a moth
        if feelers == "feather":
            line(s, [(m + sx * 2, cy - 9), (m + sx * 5, cy - 12), (m + sx * 8, cy - 13)], ink)
            for i in (3, 5, 7):
                s.put(m + sx * i, cy - 9 - (i - 1) // 2 - 1, light); s.put(m + sx * (i + 1), cy - 9 - (i - 1) // 2 + 1, light)
        else:
            line(s, [(m + sx * 1, cy - 9), (m + sx * 4, cy - 13)], ink)
            s.put(m + sx * 5, cy - 13, ink); s.put(m + sx * 5, cy - 14, ink); s.put(m + sx * 4, cy - 14, ink)
    return s.img


UP = [(0, -3), (4, -9), (11, -13), (18, -13), (19.5, -9), (17, -2), (11, 2), (0, 3)]
LOW = [(0, -1), (8, 0), (15, 2), (17, 7), (14, 14), (9, 16), (5, 12), (0, 6)]
spot = lambda x, y, cx, cy, r: (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def veins(which, x, y):
    """Thin lines running out from the root."""
    a = math.degrees(math.atan2(y, x))
    marks = (-52, -36, -20, -4) if which == "up" else (20, 38, 56, 72)
    r = math.hypot(x, y)
    return any(abs(a - m) * r < 30 for m in marks) and r > 6


def cabbage():
    C = [(255, 255, 250), (244, 244, 232), (222, 226, 214)]
    def p(w, x, y, d, r):
        if w == "up" and x > 12 and y < -7 and x - y * .9 > 22:
            return (112, 104, 118)
        if w == "up" and (spot(x, y, 12, -4, 1.7) or spot(x, y, 10.5, -.2, 1.3)) or w == "low" and spot(x, y, 10, 4, 1.4):
            return (112, 104, 118)
        if veins(w, x, y):
            return C[2]
        return (226, 236, 188) if r < .3 else C[0] if y < -5 or r < .55 else C[1]
    return wings(UP, LOW, p, (120, 112, 124), ((132, 122, 134), (92, 82, 98), (190, 182, 190)))


def brimstone():
    U = [(0, -3), (4, -9), (11, -12), (17, -14.5), (18.5, -14), (17, -7), (15, -1), (10, 2), (0, 3)]
    L = [(0, -1), (8, 0), (14, 2), (15, 7), (16.5, 11), (12, 13), (8, 15), (4, 11), (0, 6)]
    C = [(255, 250, 176), (252, 234, 110), (236, 204, 70), (206, 164, 48)]
    def p(w, x, y, d, r):
        if w == "up" and spot(x, y, 9.5, -5.5, 1.3) or w == "low" and spot(x, y, 8, 6, 1.4):
            return (244, 146, 58)
        if veins(w, x, y):
            return C[2]
        return C[0] if r < .5 and y < 2 else C[1] if d > 1 else C[2]
    return wings(U, L, p, (150, 108, 44), ((168, 128, 78), (122, 88, 58), (220, 190, 120)))


def peacock():
    C = [(232, 108, 70), (206, 74, 54), (164, 50, 50)]
    def p(w, x, y, d, r):
        cx, cy, R = (13.5, -8, 4.2) if w == "up" else (11.5, 7.6, 4)
        q = math.hypot(x - cx, y - cy)
        if q <= R:
            return (74, 44, 66) if q > R - 1 else (250, 218, 120) if q > R - 2 else (110, 160, 236) if q > 1.1 else (52, 34, 70)
        if d <= 1:
            return (108, 70, 66)
        if w == "up" and y < -8.4 + x * .12 and 5 < x < 10:
            return (70, 42, 58) if int(x) % 4 < 2 else (250, 214, 120)
        return C[0] if r < .45 else C[1] if (x + y) % 5 else C[2]
    U = [(0, -3), (4, -9), (11, -13), (17, -13.5), (18.5, -9), (16.5, -5), (17, -1), (11, 2), (0, 3)]
    return wings(U, LOW, p, (72, 38, 54), ((104, 66, 68), (70, 42, 54), (160, 110, 90)))


def hollyblue():
    C = [(196, 226, 255), (138, 184, 250), (104, 146, 232), (78, 108, 200)]
    def p(w, x, y, d, r):
        if d == 1:
            return (246, 248, 255)
        if d == 2 and w == "up":
            return (66, 72, 142)
        if w == "low" and d == 2 and int(math.degrees(math.atan2(y, x)) / 9) % 2 == 0:
            return (66, 72, 142)
        if veins(w, x, y):
            return C[2]
        return C[0] if r < .38 else C[1] if y < 3 else C[2]
    U = [(0, -3), (4, -8), (10, -11.5), (16, -11.5), (17.5, -8), (15.5, -2), (10, 2), (0, 3)]
    L = [(0, -1), (8, 0), (13, 2), (15, 7), (12, 13), (8, 14), (4, 11), (0, 6)]
    return wings(U, L, p, (62, 62, 126), ((120, 130, 178), (80, 84, 138), (188, 200, 230)))


def swallowtail():
    U = [(0, -3), (4, -9), (11, -13.5), (18.5, -14.5), (20, -11), (17, -3), (11, 1), (0, 3)]
    L = [(0, -1), (8, 0), (14, 1), (15.5, 7), (13.5, 11), (14.2, 15), (15.5, 20), (12.5, 20), (11, 14), (6, 13), (3, 10), (0, 6)]
    C = [(255, 244, 176), (252, 226, 122), (232, 190, 82)]
    K = (62, 46, 66)
    def p(w, x, y, d, r):
        if w == "low" and spot(x, y, 7, 11, 1.9):
            return (232, 92, 72)
        if w == "low" and r > .56 and d < 5:
            return (108, 144, 220) if 2 <= d <= 3 and y > 3 else C[1] if d == 1 and int(x + y) % 4 < 2 and y < 13 else K
        if w == "up" and (d <= 2 and r > .5):
            return C[1] if d == 1 and int(y * 1.1) % 4 < 2 else K
        if w == "up" and (r < .24 or y < x * -.55 - 3.4 and int(x) in (7, 8, 11, 12)):
            return K
        if veins(w, x, y):
            return K if w == "up" else C[2]
        return C[0] if y < -2 or r < .4 else C[1]
    return wings(U, L, p, (52, 38, 56), ((78, 60, 76), (50, 36, 54), (240, 214, 120)), size=(43, 38), cy=16)


def moonmoth():
    U = [(0, -3), (5, -8), (12, -11), (19.5, -10), (18, -6), (15, -1), (9, 2), (0, 3)]
    L = [(0, -1), (8, 0), (13, 3), (13, 9), (10, 14), (9, 19), (10.5, 25), (13.5, 28), (9, 28), (6, 24), (5, 16), (2, 10), (0, 6)]
    C = [(232, 255, 232), (190, 240, 208), (150, 214, 190), (112, 176, 166)]
    def p(w, x, y, d, r):
        if w == "up" and y < -5.8 - x * .16 and d <= 2 and x < 17:
            return (190, 120, 176) if d == 1 else (228, 172, 206)
        cx, cy = (10.5, -4.4) if w == "up" else (8.5, 6.4)
        q = math.hypot(x - cx, y - cy)
        if q <= 2.2:
            return (252, 226, 140) if q > 1.2 else (88, 70, 120)
        if w == "low" and y > 18:
            return C[1] if x < 9 else (236, 206, 220)
        if veins(w, x, y):
            return C[2]
        return C[0] if r < .42 else C[1] if d > 1 else C[2]
    return wings(U, L, p, (78, 116, 124), ((250, 244, 236), (206, 196, 206), (255, 255, 250)), size=(43, 46), cy=15, feelers="feather", furry=True)


def tigermoth():
    U = [(0, -4), (5, -8), (13, -11), (19, -8), (19, -3), (14, 2), (7, 4), (0, 4)]
    L = [(0, 0), (8, 1), (14, 4), (14, 10), (9, 14), (4, 12), (0, 7)]
    B, W = [(136, 88, 68), (106, 64, 56)], (255, 246, 226)
    def p(w, x, y, d, r):
        if w == "low":
            if spot(x, y, 10, 6, 1.9) or spot(x, y, 6, 10, 1.7) or spot(x, y, 11, 10, 1.3):
                return (62, 58, 104)
            return (252, 150, 92) if r < .62 else (240, 118, 78)
        k = (x * .9 - y * .5 + 2.4 * math.sin(y * .75 + x * .3)) % 6.2
        return W if k < 1.9 and r > .16 else B[0] if y < -2 else B[1]
    return wings(U, L, p, (70, 42, 52), ((236, 128, 82), (184, 80, 66), (255, 190, 130)), size=(41, 32), feelers="feather", furry=True)


def apollo():
    C = [(255, 255, 252), (240, 242, 244), (214, 218, 228)]
    U = [(0, -3), (4, -9), (11, -13), (17, -12.5), (19, -8), (16.5, -2), (11, 2), (0, 3)]
    def p(w, x, y, d, r):
        if w == "low":
            for cx, cy in ((11.5, 4.5), (8, 10)):
                q = math.hypot(x - cx, y - cy)
                if q <= 2.6:
                    return (70, 58, 78) if q > 1.8 else (238, 88, 82) if q > .7 else (255, 236, 226)
        elif any(spot(x, y, a, b, rr) for a, b, rr in ((8, -8, 1.5), (11.5, -9.4, 1.4), (13.5, -5, 1.3), (9, -3, 1.2))):
            return (74, 66, 86)
        if w == "up" and r > .86:
            return (190, 196, 214)
        if veins(w, x, y):
            return C[2]
        return C[0] if r < .6 else C[1]
    return wings(U, LOW, p, (108, 108, 134), ((150, 146, 166), (104, 98, 122), (226, 226, 236)), furry=True)


def paintedlady():
    C = [(255, 186, 120), (244, 148, 84), (216, 112, 66)]
    K = (74, 48, 62)
    def p(w, x, y, d, r):
        if w == "up" and r > .68:
            if any(spot(x, y, a, b, rr) for a, b, rr in ((13, -10.2, 1.4), (15.7, -8, 1), (14.8, -4.6, .9))):
                return WHITE
            return K
        if w == "up" and (spot(x, y, 8, -6.5, 1.5) or spot(x, y, 10.3, -2.2, 1.6)):
            return K
        if w == "low" and d == 3 and int(math.degrees(math.atan2(y, x)) / 11) % 2 == 0:
            return K
        if d == 1:
            return (122, 78, 70)
        return C[0] if r < .4 else C[1] if (x - y) % 6 > 1 else C[2]
    return wings(UP, LOW, p, (88, 52, 58), ((158, 112, 88), (112, 76, 70), (226, 184, 140)), furry=True)


# ------------------------------------------------------------------ the rest, each with a face
def ladybird():
    s = Sprite(36, 28)
    for x in (9, 16, 23):                                                  # little feet
        s.box(x, 22, x + 2, 25, lambda a, b: (84, 62, 76), INK)
    ball(s, 27.5, 16, 6.6, 6.8, [(118, 98, 116), (78, 60, 78), (62, 46, 64), (50, 36, 52)], INK)
    R = [(255, 176, 160), (238, 82, 72), (206, 56, 62), (164, 42, 58)]
    s.part(lambda x, y: ((x - 14.5) / 13.5) ** 2 + ((y - 22) / 18.5) ** 2 <= 1 and y <= 22,
           lambda x, y: R[0] if (x - 9) ** 2 / 12 + (y - 9) ** 2 / 4 <= 1 else R[1] if (x - 14) * .5 + (y - 12) * .8 < 4 else R[2] if y < 21 else R[3], (112, 30, 48))
    for cx, cy, r in ((9, 14.5, 2.4), (17.5, 9, 2.1), (19.5, 17, 2.5), (4.6, 19, 1.7), (12.5, 20, 1.8)):
        for y in range(28):
            for x in range(27):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r and s.get(x, y)[3] and s.get(x, y)[:3] != (112, 30, 48):
                    s.put(x, y, (62, 40, 58) if y > cy - r + .6 else (92, 62, 78))
    for x, y in ((25, 11), (26, 11), (25, 12), (32, 12), (31, 11)):
        s.put(x, y, WHITE)
    eye(s, 25, 14); eye(s, 30, 14)
    for x in (25, 26, 27): s.put(x, 14 + (0 if x == 26 else 1), WHITE if x == 25 else EYE)
    for x0 in (25, 30):                                                    # white eyes on a dark face
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)):
                    s.put(x0 + dx, 14 + dy, WHITE)
        s.put(x0 + 1, 15, EYE); s.put(x0 + 1, 16, EYE); s.put(x0 + 2, 15, EYE); s.put(x0 + 2, 16, EYE)
    s.put(28, 19, (230, 140, 150)); s.put(29, 19, (230, 140, 150))
    line(s, [(27, 9), (28, 6)], INK); line(s, [(31, 10), (33, 7)], INK)
    for x, y in ((28, 5), (33, 6), (29, 5), (34, 6)): s.put(x, y, INK)
    return s.img


def bumblebee():
    s = Sprite(36, 30)
    W = [(255, 255, 255), (226, 240, 250), (190, 214, 236), (170, 196, 224)]
    ball(s, 13, 7.5, 7, 6.6, W, (124, 146, 184)); ball(s, 20.5, 6, 5.6, 5.6, W, (124, 146, 184))
    Y, K = [(255, 236, 150), (250, 204, 82), (226, 164, 56), (184, 120, 46)], [(112, 88, 100), (78, 56, 72), (62, 44, 60), (50, 34, 50)]
    def fuzz(x, y):
        u = (x - 16) / 13.5
        ramp = [(255, 252, 244), (244, 236, 226), (218, 206, 204), (186, 172, 176)] if u < -.62 else K if u < -.2 else Y if u < .12 else K if u < .4 else Y
        k = (x - 16) / 13.5 * .4 + (y - 18) / 9.4 * .85
        n = ((x * 7 + y * 13) % 5 == 0) * .22
        return ramp[0] if k + n < -.38 else ramp[1] if k + n < .24 else ramp[2] if k + n < .66 else ramp[3]
    s.part(lambda x, y: ((x - 16) / 13.5) ** 2 + ((y - 18) / 9.4) ** 2 <= 1 + (.05 if (x + y) % 3 == 0 else 0), fuzz, INK)
    ball(s, 28, 18.5, 5.8, 6, K, INK)
    for x0 in (26, 30):
        for dx in range(2):
            for dy in range(3):
                s.put(x0 + dx, 17 + dy, WHITE)
        s.put(x0 + 1, 17, EYE); s.put(x0 + 1, 18, EYE)
    s.put(28, 21, BLUSH); s.put(29, 21, BLUSH)
    line(s, [(27, 12), (28, 9), (30, 8)], INK); line(s, [(30, 12), (32, 10), (34, 10)], INK)
    for x in (12, 17, 22): s.put(x, 27, INK); s.put(x, 28, INK); s.put(x + 1, 28, INK)
    return s.img


def grasshopper():
    s = Sprite(42, 28)
    G, ink = [(214, 244, 140), (150, 208, 92), (108, 170, 76), (76, 132, 68)], (48, 88, 56)
    for a, b in (((25, 20), (26, 26)), ((29, 20), (31, 26))):
        line(s, [a, b], ink); s.put(b[0] + 1, b[1], ink)
    s.part(lambda x, y: inside(smooth([(3, 15), (14, 11), (29, 11), (33, 15), (30, 21), (16, 21), (6, 18)]), x + .5, y + .5),
           lambda x, y: G[0] if y < 14 and x > 14 else G[1] if y < 18 else G[2], ink)
    for x in (8, 11, 14): line(s, [(x, 15), (x + 1, 18)], G[2])
    s.part(lambda x, y: inside(smooth([(4, 12), (20, 8), (28, 10), (27, 14), (15, 16), (7, 15)], 2), x + .5, y + .5),
           lambda x, y: (188, 230, 120) if y < 12 else (132, 190, 88), ink)
    line(s, [(9, 13), (24, 11)], G[2])
    ball(s, 32.5, 13, 6.2, 6.4, G, ink)
    eye(s, 32, 11); s.put(35, 15, ink); s.put(36, 16, ink); s.put(37, 15, ink); s.put(31, 16, BLUSH); s.put(32, 16, BLUSH)
    line(s, [(33, 7), (30, 3), (25, 1)], ink); line(s, [(35, 7), (37, 3), (40, 2)], ink)
    s.part(lambda x, y: inside(smooth([(22, 18), (13, 5), (10, 3), (8, 5.5), (15, 19), (20, 22)], 2), x + .5, y + .5),        # the great big back leg
           lambda x, y: G[0] if x < 13 and y < 11 else G[1] if x - y * .4 < 11 else G[2], ink)
    line(s, [(8, 7), (4, 25)], ink); line(s, [(9, 7), (5, 25)], G[2]); line(s, [(10, 8), (6, 25)], ink); line(s, [(2, 26), (7, 26)], ink)
    return s.img


def snail():
    s = Sprite(40, 30)
    B, bi = [(255, 240, 212), (240, 208, 168), (214, 170, 138), (180, 132, 114)], (120, 82, 82)
    s.part(lambda x, y: inside(smooth([(2, 27), (8, 22), (24, 21), (27, 12), (31, 9), (36, 11), (37, 17), (34, 25), (30, 28), (4, 28.5)]), x + .5, y + .5),
           lambda x, y: B[0] if x > 27 and y < 15 and x < 33 else B[1] if y < 24 else B[2], bi)
    S, si = [(255, 214, 190), (236, 156, 132), (206, 112, 108), (162, 78, 94)], (106, 48, 72)
    ball(s, 15.5, 14.5, 12.2, 12.2, S, si)
    px, a = None, 0
    while a < 15.6:                                                        # the curl
        r = 1 + a * .62
        x, y = 15.5 + math.cos(a + 1) * r, 14.8 + math.sin(a + 1) * r
        if r < 10.4:
            s.put(round(x), round(y), si if r > 2 else S[3])
            if math.cos(a + 1) + math.sin(a + 1) < -.5 and s.get(round(x) + 1, round(y) + 1)[:3] != si:
                s.put(round(x) + 1, round(y) + 1, S[0])
        a += .09
    line(s, [(31, 9), (29, 3)], bi); line(s, [(32, 9), (30, 3)], B[1]); line(s, [(35, 10), (37, 4)], bi); line(s, [(34, 10), (36, 4)], B[1])
    for x0, y0 in ((27, 0), (35, 1)):                                      # eyes on stalks
        for dx in range(4):
            for dy in range(4):
                if dx in (0, 3) and dy in (0, 3):
                    continue
                s.put(x0 + dx, y0 + dy, EYE)
        s.put(x0 + 1, y0 + 1, WHITE)
    s.put(31, 18, BLUSH); s.put(32, 18, BLUSH); s.put(34, 18, bi); s.put(35, 17, bi); s.put(33, 17, bi)
    return s.img


def dragonfly():
    s = Sprite(46, 34)
    W, wi = [(250, 255, 255), (206, 240, 246), (166, 216, 236)], (92, 148, 180)
    def wing(pts):
        s.part(lambda x, y: inside(smooth(pts, 2), x + .5, y + .5),
               lambda x, y: W[2] if (x * 2 + y) % 7 == 0 or (y * 2 - x) % 9 == 0 else W[0] if (x + y) % 11 < 5 else W[1], wi)
    for f in (lambda x: x, lambda x: 46 - x):
        wing([(f(23), 11), (f(32), 4), (f(43), 1), (f(45), 5), (f(38), 10), (f(25), 14)])
        wing([(f(23), 13), (f(33), 12), (f(42), 15), (f(42), 19), (f(34), 20), (f(24), 16)])
    B, bi = [(188, 244, 236), (86, 196, 206), (50, 148, 180), (40, 106, 150)], (32, 70, 112)
    for i, y in enumerate(range(15, 31, 3)):                               # a long tail, in rings
        s.box(21, y, 24, y + 3, lambda x, yy, i=i: B[1 if x < 23 else 2] if i % 2 == 0 else B[2 if x < 23 else 3], bi)
    ball(s, 22.6, 12, 4.4, 5.2, B, bi)
    ball(s, 22.6, 7, 5.6, 4.2, B, bi, hi=False)
    for cx in (18.6, 26.6):
        ball(s, cx, 5.4, 3.5, 3.7, [(255, 232, 214), (246, 150, 118), (220, 104, 96), (170, 66, 82)], (112, 44, 70), hi=False)
    for x in (18, 26): s.put(x, 4, EYE); s.put(x + 1, 4, EYE); s.put(x, 5, EYE); s.put(x + 1, 5, EYE); s.put(x, 6, EYE); s.put(x + 1, 6, EYE); s.put(x, 4, WHITE)
    s.put(22, 9, bi); s.put(23, 9, bi)
    return s.img


def stagbeetle():
    s = Sprite(38, 42)
    B, ink = [(224, 166, 128), (150, 88, 72), (114, 62, 62), (82, 44, 54)], (56, 30, 44)
    for sx in (-1, 1):                                                     # six legs, and antlers
        for y0, x1, y1 in ((22, 15, 18), (27, 17, 28), (32, 15, 37)):
            line(s, [(18.5 + sx * 7, y0), (18.5 + sx * (x1 - 3), y1), (18.5 + sx * x1, y1 + 2)], ink)
        A = [(2, 13), (6, 11), (9.6, 8), (10.6, 4), (9, 1), (5.6, 0), (4.6, 1.4), (7.2, 3.2), (7.4, 6), (5.4, 7.6), (4.4, 5.6), (3, 6.2), (3.4, 9), (1.4, 11)]
        s.part(lambda x, y, sx=sx: inside([(19 + sx * a, b) for a, b in A], x + .5, y + .5), lambda x, y: B[1] if y < 6 else B[2], ink)
    ball(s, 18.5, 30, 10, 11, B, ink)
    line(s, [(18, 21), (18, 40)], ink); line(s, [(19, 21), (19, 39)], B[1])
    ball(s, 18.5, 20.5, 8.6, 4.2, B, ink, hi=False)
    ball(s, 18.5, 14.5, 7, 5, B, ink, hi=False)
    eye(s, 13, 13); eye(s, 22, 13)
    line(s, [(17, 17), (18, 18), (19, 18), (20, 17)], ink); s.put(12, 17, BLUSH); s.put(13, 17, BLUSH); s.put(24, 17, BLUSH); s.put(25, 17, BLUSH)
    return s.img


def firefly():
    s = Sprite(38, 34)
    for y in range(34):                                                    # the light it sits in
        for x in range(38):
            d = math.hypot((x - 9.5) / 1.05, y - 23)
            if d < 10.5:
                s.img.putpixel((x, y), (255, 244, 150, 70 if d < 7.5 else 38))
    L = [(255, 255, 224), (255, 244, 140), (240, 214, 82), (214, 172, 60)]
    ball(s, 10, 22.5, 7.4, 6.8, L, (158, 118, 52))
    B, ink = [(198, 150, 134), (120, 78, 84), (92, 58, 72), (72, 44, 62)], (52, 32, 50)
    s.part(lambda x, y: inside(smooth([(4, 15), (12, 10), (25, 11), (28, 17), (23, 23), (14, 23), (8, 19)]), x + .5, y + .5),
           lambda x, y: B[0] if y < 13 and 10 < x < 18 else B[1] if y < 18 else B[2], ink)
    line(s, [(7, 16), (25, 17)], ink)
    ball(s, 28, 17.5, 6.6, 6.8, [(255, 206, 170), (240, 144, 112), (210, 104, 94), (168, 74, 84)], (104, 44, 62))
    for x0 in (26, 31):
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)):
                    s.put(x0 + dx, 15 + dy, EYE)
        s.put(x0, 16, WHITE); s.put(x0 + 1, 15, WHITE)
    s.put(29, 20, (120, 48, 62)); s.put(30, 20, (120, 48, 62))
    line(s, [(27, 11), (26, 7), (23, 5)], ink); line(s, [(31, 11), (33, 7), (36, 6)], ink)
    for x in (16, 21, 26): s.put(x, 24, ink); s.put(x, 25, ink); s.put(x, 26, ink); s.put(x + 1, 26, ink)
    return s.img


def stickinsect():
    s = Sprite(48, 26)
    B, ink = [(214, 182, 128), (172, 134, 90), (134, 100, 72)], (88, 62, 54)
    for pts in (((13, 14), (8, 20), (4, 24)), ((22, 13), (20, 20), (17, 25)), ((30, 11), (33, 18), (37, 23)), ((12, 12), (10, 6), (5, 3)), ((24, 10), (21, 4), (17, 1)), ((33, 9), (37, 14), (43, 16))):
        line(s, pts, ink); line(s, [(x + 1, y) for x, y in pts], B[1])
    s.part(lambda x, y: abs((y + .5) - (15.5 - (x - 5) * .2)) <= 2.6 and 4 <= x <= 40,
           lambda x, y: B[0] if (y + .5) < 15 - (x - 5) * .2 else B[1] if (x % 7) else B[2], ink)
    for x in (11, 18, 25, 32):                                             # knuckles, like a twig's
        y = round(15.5 - (x - 5) * .2)
        s.put(x, y - 3, ink); s.put(x + 1, y - 3, ink); s.put(x, y - 2, B[0]); s.put(x + 1, y - 2, B[0]); s.put(x, y, B[2])
    ball(s, 40, 7.6, 4.8, 4.4, [(226, 196, 142), (184, 146, 98), (150, 114, 80), (120, 88, 68)], ink)
    eye(s, 39, 6, False); eye(s, 42, 6, False); s.put(41, 10, ink)
    line(s, [(40, 3), (43, 0)], ink); line(s, [(43, 4), (47, 2)], ink)
    s.part(lambda x, y: inside(smooth([(3, 15), (0, 11), (1, 8), (5, 11), (6, 15)], 2), x + .5, y + .5), lambda x, y: (150, 200, 104) if x < 3 else (112, 166, 84), (58, 98, 62))   # one leaf, for the disguise
    return s.img


def chafer():
    s = Sprite(34, 34)
    G, ink = [(222, 255, 188), (98, 206, 126), (52, 158, 116), (40, 112, 108)], (28, 72, 78)
    for sx in (-1, 1):
        for y0, x1, y1 in ((12, 14, 7), (18, 15, 18), (24, 13, 29)):
            line(s, [(16.5 + sx * 8, y0), (16.5 + sx * x1, y1)], ink); s.put(16.5 + sx * (x1 + 1), y1 + 1, ink)
    ball(s, 16.5, 20.5, 11, 11.6, G, ink)
    line(s, [(16, 12), (16, 31)], ink); line(s, [(17, 13), (17, 30)], G[1])
    for x, y in ((9, 25), (10, 25), (22, 24), (23, 24), (12, 28), (20, 28)): s.put(x, y, (240, 250, 214))
    for x, y in ((24, 16), (25, 18), (24, 20), (23, 14)): s.put(x, y, (250, 196, 140))        # a coppery sheen
    ball(s, 16.5, 11, 8.6, 4.8, G, ink)
    ball(s, 16.5, 6.4, 6.4, 4.8, G, ink, hi=False)
    eye(s, 12, 5); eye(s, 19, 5); s.put(16, 9, ink); s.put(17, 9, ink); s.put(11, 8, BLUSH); s.put(22, 8, BLUSH)
    for sx in (-1, 1):
        line(s, [(16.5 + sx * 3, 3), (16.5 + sx * 6, 0)], ink); s.put(16.5 + sx * 7, 0, (250, 190, 120)); s.put(16.5 + sx * 7, 1, (250, 190, 120))
    return s.img


def pillbug():
    s = Sprite(36, 26)
    B, ink = [(214, 218, 234), (152, 158, 186), (118, 122, 156), (88, 90, 126)], (58, 56, 88)
    for x in range(6, 28, 4): line(s, [(x, 20), (x - 1, 24)], ink)
    ball(s, 28, 17, 5.8, 5.8, [(200, 204, 224), (142, 146, 176), (112, 114, 148), (88, 88, 122)], ink)
    s.part(lambda x, y: ((x - 15) / 14) ** 2 + ((y - 21) / 17) ** 2 <= 1 and y <= 21,
           lambda x, y: ink if any(abs(math.hypot((x - 15 - k), (y - 21) * .5) - 0) < 0 for k in (0,)) else B[0] if y < 9 and 7 < x < 15 else B[1] if y < 14 else B[2] if y < 19 else B[3], ink)
    for k in (-9, -4.5, 0, 4.5, 9):                                        # plates, like a tiny armadillo
        for y in range(4, 21):
            hw = 14 * math.sqrt(max(0, 1 - ((y - 21) / 17) ** 2))
            x = 15 + k / 14 * hw
            if s.get(round(x), y)[3] and s.get(round(x), y)[:3] != ink:
                s.put(round(x), y, B[3]); s.put(round(x) - 1, y, B[0] if y < 13 else B[1])
    eye(s, 27, 15, False); eye(s, 31, 15, False); s.put(29, 19, ink); s.put(30, 19, ink); s.put(27, 18, BLUSH)
    line(s, [(29, 11), (31, 8), (34, 8)], ink); line(s, [(32, 13), (35, 12)], ink)
    return s.img


def hermit():
    s = Sprite(38, 32)
    O, oi = [(255, 214, 176), (246, 148, 108), (222, 108, 88), (180, 76, 80)], (118, 44, 62)
    for x, x1 in ((22, 18), (26, 25), (30, 32)): line(s, [(x, 24), (x1, 30)], oi); line(s, [(x + 1, 24), (x1 + 1, 30)], O[2])
    ball(s, 27, 21, 7, 6, O, oi)
    S, si = [(255, 252, 240), (246, 226, 206), (226, 190, 180), (190, 146, 154)], (122, 84, 104)
    for i, (cx, cy, rad) in enumerate(((4.5, 5, 3), (7.5, 8.4, 4.8), (11.6, 12.6, 7), (17, 18, 9.6))):
        ball(s, cx, cy, rad, rad * .96, S, si, hi=i == 3)
        for k in range(-60, 150, 4):                                       # a pink band round each turn
            x, y = cx + math.cos(math.radians(k + 130)) * rad * .56, cy + math.sin(math.radians(k + 130)) * rad * .56
            if i and k < 90:
                s.put(math.floor(x + .5), math.floor(y + .5), (244, 168, 160))
    s.part(lambda x, y: ((x - 22.5) / 3.4) ** 2 + ((y - 21.5) / 5.4) ** 2 <= 1, lambda x, y: (150, 84, 100), si)
    ball(s, 28, 21, 6.4, 5.8, O, oi)
    ball(s, 33, 25, 4, 3.8, O, oi); s.put(35, 23, oi); s.put(36, 22, oi); s.put(34, 22, O[1])
    line(s, [(27, 16), (26, 11)], oi); line(s, [(31, 16), (32, 11)], oi)
    for x0 in (25, 31):
        for dx in range(3):
            for dy in range(3):
                s.put(x0 + dx, 9 + dy, EYE)
        s.put(x0, 9, WHITE); s.put(x0 + 1, 9, WHITE)
    s.put(27, 20, BLUSH); s.put(29, 21, oi); s.put(30, 21, oi)
    return s.img


BIG = dict(cabbage=cabbage, brimstone=brimstone, hollyblue=hollyblue, peacock=peacock, paintedlady=paintedlady, swallowtail=swallowtail, apollo=apollo,
           ladybird=ladybird, bumblebee=bumblebee, grasshopper=grasshopper, dragonfly=dragonfly, chafer=chafer, snail=snail, pillbug=pillbug, stickinsect=stickinsect,
           hermit=hermit, firefly=firefly, tigermoth=tigermoth, stagbeetle=stagbeetle, moonmoth=moonmoth)


def big():
    from world import islebits, morebugs
    return {"b_" + k: f() for k, f in {**BIG, **morebugs.BIG, **islebits.BUGS}.items()}


# ------------------------------------------------------------------ out in the world: tiny
OPEN = ["AA.....AA", "AAA...AAA", "BAAAkAAAB", ".AAAkAAA.", "..CAkAC..", ".CCA.ACC.", ".BC...CB."]
HALF = [".A.....A.", ".AA...AA.", ".BAAkAAB.", "..AAkAA..", "..CAkAC..", "..CC.CC..", "...B.B..."]
SHUT = [".BA....", "BAAA...", "AAAAA.k", ".AAAAk.", ".CCAkk.", "..CCk.."]
FLIES = {                                                                  # A the wing, B its edge, C the hind wing, k the body, then the line round it
    "cabbage": ((255, 255, 250), (120, 112, 124), (234, 238, 222), (110, 100, 114), (128, 120, 134)),
    "brimstone": ((252, 236, 116), (236, 180, 60), (244, 214, 90), (130, 94, 60), (150, 108, 44)),
    "hollyblue": ((150, 196, 255), (240, 246, 255), (116, 158, 238), (76, 82, 140), (66, 72, 142)),
    "peacock": ((226, 92, 62), (110, 160, 236), (196, 68, 54), (62, 38, 52), (72, 38, 54)),
    "paintedlady": ((250, 162, 98), (74, 48, 62), (232, 132, 78), (112, 76, 70), (88, 52, 58)),
    "swallowtail": ((255, 236, 146), (62, 46, 66), (108, 144, 220), (52, 38, 56), (52, 38, 56)),
    "apollo": ((255, 255, 252), (74, 66, 86), (238, 96, 90), (120, 116, 140), (108, 108, 134)),
    "tigermoth": ((136, 88, 68), (255, 246, 226), (252, 140, 86), (236, 128, 82), (70, 42, 52)),
    "moonmoth": ((206, 250, 220), (228, 172, 206), (176, 230, 204), (250, 244, 236), (78, 116, 124)),
}


def flier(k):
    from world import islebits, morebugs
    A, B, C, body, ink = {**FLIES, **morebugs.FLIES, **islebits.FLIES}[k]
    pal = {"A": A, "B": B, "C": C, "k": body}
    out = []
    for f in (OPEN, HALF, SHUT):
        f = list(f)
        if k == "hawkmoth" and f is not SHUT:                              # narrow wings, held back, and a fan of a tail
            f = (["A.......A", "AA.....AA", ".AAAkAAA.", "..CAkAC..", "...CkC...", "....k....", "...BkB..."] if f[0] == OPEN[0] else ["..A...A..", "..AA.AA..", "...AkA...", "..CCkCC..", "...CkC...", "....k....", "...BkB..."])
        if k == "atlas" and f is not SHUT:
            f = (["BA.........AB", ".AAA.....AAA.", ".AAAAA.AAAAA.", "..AABAkABAA..", "...AAAkAAA...", "..CCCAkACCC..", "..CCBCkCBCC..", "..CCC...CCC..", "...B.....B..."] if f[0] == OPEN[0] else ["..A.......A..", "..AA.....AA..", "..AAA...AAA..", "...ABAkABA...", "...AAAkAAA...", "...CCAkACC...", "...CBCkCBC...", "...CC...CC...", "............."])
        if k in ("moonmoth", "swallowtail") and f is not SHUT:
            f += [f[-1].replace("C", ".").replace("B", "C")] * (2 if k == "moonmoth" else 1)
        im = rows(f, pal)
        o = new(im.width + 2, im.height + 2)
        o.alpha_composite(im, (1, 1))
        out.append(outline(o, ink))
    return out


def tiny(rs, pal, ink=None):
    im = rows(rs, pal)
    if not ink:
        return im
    o = new(im.width + 2, im.height + 2)
    o.alpha_composite(im, (1, 1))
    return outline(o, ink)


def crawlers():
    o = {}
    L = {"r": (238, 82, 72), "h": (255, 160, 146), "s": (196, 54, 62), "k": (62, 40, 58), "w": WHITE}
    for i, legs in enumerate((".k.k.k...", "k.k.k....")):
        o[f"ladybird{i}"] = tiny(["..hrr....", ".hrkrr...", "rrrrrrkk.", "rkrrkskwk", "rrssss.kk", legs], L, (92, 28, 46))
    B = {"y": (250, 204, 82), "k": (70, 50, 66), "w": (236, 246, 255), "c": (250, 244, 236), "e": WHITE}
    o["bumblebee0"] = tiny(["..ww.ww..", "..wwwww..", ".ckyyky..", "cckyykyke", "cckyykykk", ".ckyyky.."], B, INK)
    o["bumblebee1"] = tiny([".........", ".wwwwwww.", ".ckyyky..", "cckyykyke", "cckyykykk", ".ckyyky.."], B, INK)
    G = {"g": (150, 208, 92), "l": (206, 238, 130), "d": (92, 156, 74), "k": EYE}
    o["grasshopper0"] = tiny([".d.......", "dld...gg.", "d.lllggkg", "d..lgggg.", "d..d.d..."], G, (48, 88, 56))
    o["grasshopper1"] = tiny(["......gg.", "..lllggkg", ".dlggggg.", "dd..d....", "d........"], G, (48, 88, 56))
    S = {"s": (236, 156, 132), "h": (255, 210, 186), "d": (176, 88, 98), "b": (240, 208, 168), "k": EYE}
    o["snail0"] = tiny(["........k.k", "..hhs...b.b", ".hsdss..bbb", ".ssdds.bbb.", ".sssdsbbbb.", "bbbbbbbbb.."], S, (112, 70, 78))
    o["snail1"] = tiny(["..........k", "..hhs...kbb", ".hsdss..bbb", ".ssdds.bbb.", ".sssdsbbbb.", ".bbbbbbbb.."], S, (112, 70, 78))
    D = {"w": (214, 244, 250), "b": (86, 196, 206), "d": (40, 116, 156), "r": (240, 126, 104)}
    o["dragonfly0"] = tiny([".....r.r.....", "wwwwwbbbwwwww", ".wwwwbbbwwww.", "...wwwbwww...", "..www.b.www..", "......d......", "......b......", "......d......", "......d......"], D, (40, 92, 132))
    o["dragonfly1"] = tiny([".....r.r.....", "...wwbbbww...", "wwwwwbbbwwwww", "..wwwwbwwww..", ".wwww.b.wwww.", "......d......", "......b......", "......d......", "......d......"], D, (40, 92, 132))
    K = {"b": (142, 84, 72), "l": (206, 146, 116), "d": (100, 56, 60), "k": (62, 34, 46)}
    body = [".kk...kk.", "..kbbbk..", "k.kblbk.k", ".kkkkkkk.", "..kdddk..", "kkklkbkkk", "..klkbk..", "..kbkdk..", ".kkbkdkk.", "k..kkk..k"]
    o["stagbeetle0"] = tiny([".k.....k.", "k..k.k..k", "k..k.k..k"] + body, K)
    o["stagbeetle1"] = tiny(["k.......k", "k.k...k.k", "k..k.k..k"] + body, K)
    F = {"b": (104, 66, 80), "r": (240, 144, 112), "y": (255, 246, 150), "g": (240, 214, 82)}
    o["firefly0"] = tiny([".bbb..", "ybbbrr", "yyg.rr"], F, (52, 32, 50))
    T = {"b": (184, 146, 98), "l": (222, 190, 136), "d": (122, 88, 68), "g": (138, 196, 98), "k": EYE}
    o["stickinsect0"] = tiny([".........d...d..", "....d.....d.lbk.", ".....d..lllbbbb.", "g.llllllbbbbddd.", ".gbbbbbbdddd.d..", "..dddd.d..d...d.", "....d...d..d...d", "...d.....d......"], T)
    o["stickinsect1"] = tiny(["..........d...d.", "...d......d.lbk.", "....d...lllbbbb.", "g.llllllbbbbddd.", ".gbbbbbbdddd..d.", "..dddd.d...d..d.", "....d...d...d..d", "....d...d......."], T)
    C = {"g": (82, 192, 122), "l": (204, 250, 176), "d": (44, 140, 112), "k": (28, 78, 78), "o": (250, 196, 140)}
    top = [".o.....o.", "..kkkkk..", "k.kgggk.k", ".kglgggk.", ".kkkkkkk."]
    o["chafer0"] = tiny(top + ["kkglkgdkk", ".kglkgdk.", ".kggkddk.", "kkkgkdkkk", "...kkk..."], C)
    o["chafer1"] = tiny(top + [".kglkgdk.", "kkglkgdkk", ".kggkddk.", ".kkgkdkk.", "k..kkk..k"], C)
    P = {"b": (152, 158, 186), "l": (206, 210, 230), "d": (100, 104, 140), "k": EYE}
    o["pillbug0"] = tiny(["..lbdb...", ".lbdbdbb.", "lbdbdbdbk", "dbdbdbdbb", ".d.d.d.d."], P, (58, 56, 88))
    o["pillbug1"] = tiny(["..lbdb...", ".lbdbdbb.", "lbdbdbdbk", "dbdbdbdbb", "d.d.d.d.."], P, (58, 56, 88))
    o["pillball"] = tiny([".lbb.", "lbdbd", "bdbdb", "bbdbd", ".bdd."], P, (58, 56, 88))
    H = {"s": (246, 226, 206), "h": (255, 252, 240), "p": (238, 164, 158), "o": (246, 148, 108), "d": (206, 96, 84), "k": EYE}
    o["hermit0"] = tiny(["hh.........", "hpsh...k.k.", ".hhpss.o.o.", ".shspssooo.", "..sssspoooo", "...ssspoood", "....d.d.dd."], H, (112, 58, 76))
    o["hermit1"] = tiny(["hh.........", "hpsh...k.k.", ".hhpss.o.o.", ".shspssooo.", "..sssspoooo", "...ssspoodo", "...d.d.d.d."], H, (112, 58, 76))
    o["hermit2"] = tiny(["hh.........", "hpsh.......", ".hhpss.....", ".shspsss...", "..ssssppo..", "...ssssdo..", "..........."], H, (112, 58, 76))      # tucked right in
    return o


# ------------------------------------------------------------------ squirrel, birds, frog, crab, mouse
OR = [(255, 208, 150), (236, 146, 82), (208, 110, 66), (166, 78, 60)]
OI = (98, 46, 44)
CRM = (255, 242, 222)


def tail(s, cs):
    """A plume: puffs run together, light along the outer side."""
    ins = lambda x, y: any((x - cx) ** 2 + (y - cy) ** 2 <= r * r for cx, cy, r in cs)
    s.part(ins, lambda x, y: OR[0] if not ins(x - 2, y - 1) or not ins(x - 1, y - 2) else OR[1] if ins(x + 2, y + 1) else OR[2], OI)


def head(s, cx, cy, blink=False, up=0):
    line(s, [(cx - 2, cy - 5), (cx - 2, cy - 3)], OI); line(s, [(cx - 3, cy - 4), (cx - 3, cy - 2)], OI); s.put(cx - 1, cy - 4, OI); s.put(cx - 2, cy - 4, OR[2])
    ball(s, cx, cy, 3.7, 3.2, OR, OI, hi=False)
    s.put(cx + 1, cy + 1, CRM); s.put(cx + 2, cy + 1, CRM); s.put(cx + 1, cy + 2, CRM); s.put(cx, cy + 2, CRM)
    if blink:
        s.put(cx, cy, OI); s.put(cx + 1, cy, OI)
    else:
        s.put(cx + 1, cy - 1, EYE); s.put(cx + 1, cy, EYE); s.put(cx, cy, EYE); s.put(cx, cy - 1, WHITE)
    s.put(cx + 4, cy, (90, 46, 54)); s.put(cx + 3, cy - 1, OI)


def acorn(s, x, y):
    for dx in range(3):
        s.put(x + dx, y, (126, 84, 62)); s.put(x + dx, y + 1, (226, 170, 96)); s.put(x + dx, y + 2, (196, 132, 74))
    s.put(x + 1, y - 1, (90, 58, 50)); s.put(x + 1, y + 3, (150, 96, 60)); s.put(x, y + 1, (250, 214, 150))


def squirrel():
    o = {}
    T = [(6.5, 16.5, 2.4), (4, 13.5, 3), (3.8, 9.5, 3.4), (4.6, 6, 3.4), (7, 3.8, 2.7)]
    for i in range(4):                                                     # 0, 1 nibbling; 2 sat up, looking; 3 holding out its paws
        s = Sprite(21, 21)
        d = 1 if i == 1 else 0
        tail(s, [(x, y + (d if y < 8 else 0), r) for x, y, r in T])
        ball(s, 11, 14.5, 4, 4.9, OR, OI, hi=False)
        for x, y in ((12, 13), (13, 13), (12, 14), (13, 14), (13, 15), (12, 15), (13, 16), (12, 12), (13, 12)): s.put(x, y, CRM)
        ball(s, 9.8, 16.6, 3, 2.8, OR, OI, hi=False)
        for x in range(9, 15): s.put(x, 19, OI if x > 9 else OR[2]); s.put(x, 18, OR[2] if x < 14 else OI)
        hy = 8 + d if i < 2 else 7
        head(s, 13, hy)
        if i < 2:
            acorn(s, 15, 11 + d); s.put(14, 12 + d, OI); s.put(14, 13 + d, OR[2]); s.put(15, 13 + d, OI)
        elif i == 3:
            for x in (14, 15, 16, 17): s.put(x, 11, OI); s.put(x, 12, OR[1]); s.put(x, 13, OI)
        else:
            s.put(14, 12, OI); s.put(14, 13, OR[2]); s.put(15, 13, OI); s.put(14, 14, OI)
        o[f"sq_sit{i}"] = s.img
    RUN = (  # haunch, chest, head, tail, legs: gathered, off and stretched, down on its front paws
        ((13.4, 9.4), (18, 9.6), (22.5, 6.6), ((3.6, 6.6, 2), (6, 4.6, 2.7), (9.2, 5, 2.6)), (((13, 12), (15, 14), (17, 14)), ((18, 12), (19, 14), (21, 14)))),
        ((11.6, 8.8), (18.6, 7.6), (23.4, 5), ((1.8, 9, 1.6), (4.4, 8.2, 2.3), (7.4, 7.6, 2.4)), (((9, 11), (6, 12), (3, 13)), ((11, 12), (8, 13)), ((20, 10), (24, 10), (26, 11)), ((19, 11), (23, 12)))),
        ((13, 7.4), (18.6, 8.6), (23, 6.6), ((3, 3.6, 1.9), (5.6, 3, 2.5), (8.8, 4.4, 2.5)), (((12, 10), (14, 12), (16, 12)), ((19, 11), (20, 14), (22, 14)), ((18, 11), (18, 14), (19, 14)))),
    )
    for i, (ha, ch, hd, tl, legs) in enumerate(RUN):                       # bounding along
        s = Sprite(29, 16)
        for L in legs:
            line(s, L, OI); line(s, [(x, y - 1) for x, y in L[:-1]], OR[2])
        tail(s, tl)
        cs = [(*ha, 3.7), ((ha[0] + ch[0]) / 2, (ha[1] + ch[1]) / 2 - .4, 3.2), (*ch, 3.2)]
        ins = lambda x, y: any((x - cx) ** 2 + (y - cy) ** 2 <= q * q for cx, cy, q in cs)
        s.part(ins, lambda x, y: OR[0] if not ins(x, y - 2) and x < 17 else CRM if not ins(x, y + 2) and x > ha[0] + 1 else OR[1] if ins(x, y + 3) else OR[2], OI)
        head(s, *map(round, hd))
        o[f"sq_run{i}"] = s.img
    for i in range(2):                                                     # up a trunk, seen from behind
        s = Sprite(15, 25)
        for sx, up in ((-1, i), (1, 1 - i)):
            line(s, [(7 + sx * 3, 10 - up * 2), (7 + sx * 5, 8 - up * 2)], OI); line(s, [(7 + sx * 3, 14 + up), (7 + sx * 5, 15 + up)], OI)
        ball(s, 7, 11, 3.4, 5, OR, OI, hi=False)
        for x in (5, 9): s.put(x, 1, OI); s.put(x, 2, OI); s.put(x + (1 if x == 5 else -1), 2, OI)
        ball(s, 7, 5, 3.2, 3, OR, OI, hi=False)
        tail(s, [(7, 15, 2.2), (7 + (1 if i else -1), 18, 2.8), (7, 21, 2.7)])
        o[f"sq_climb{i}"] = s.img
    for i in range(2):                                                     # burying something important
        s = Sprite(26, 18)
        tail(s, [(7, 11, 2.3), (4.4, 8, 2.8), (4.4, 4.6, 2.9), (7, 3, 2.2)])
        ball(s, 12, 11, 5.2, 3.8, OR, OI, hi=False)
        line(s, [(9, 14), (9, 16)], OI); line(s, [(12, 14), (12, 16)], OI)
        line(s, [(16, 12), (18 + i, 16)], OI); line(s, [(18, 12), (20 - i, 16)], OI)
        head(s, 18, 9 + i, blink=True)
        o[f"sq_dig{i}"] = s.img
    return o


BIRDS = {   # c cap, f face and breast, b back, t wing, w belly, m eye stripe
    "robin": dict(c=(150, 104, 80), f=(240, 124, 72), b=(162, 114, 86), t=(126, 86, 72), w=(255, 244, 226), m=(240, 124, 72)),
    "bluetit": dict(c=(96, 156, 226), f=(252, 252, 246), b=(140, 182, 130), t=(80, 132, 206), w=(252, 224, 108), m=(52, 58, 100)),
    "sparrow": dict(c=(146, 96, 72), f=(240, 226, 206), b=(190, 142, 98), t=(138, 92, 72), w=(236, 222, 204), m=(110, 70, 62)),
    "goldfinch": dict(c=(62, 48, 62), f=(228, 74, 70), b=(206, 166, 118), t=(250, 208, 84), w=(250, 240, 226), m=(252, 250, 244)),
    "bullfinch": dict(c=(62, 52, 72), f=(246, 142, 142), b=(142, 148, 176), t=(74, 68, 96), w=(252, 180, 176), m=(62, 52, 72)),
}
STAND = ["......ccc..", ".....ccccc.", ".....cmekfy", "....bfffff.", "tt.bbbffff.", ".ttttbbfff.", "..tttttwww.", "....bbwww..", "......l.l..", "......l.l.."]
PECK = ["...........", "...........", "...bb......", "..bbbbbccc.", ".tttttbcccc", "ttttttbmekc", "tt...wwffff", "......wwff.", "......l.l.y", "......l.l.."]
SING = [".......cccy", "......cccy.", ".....cmek..", "....bffffy.", "tt.bbbffff.", ".ttttbbfff.", "..tttttwww.", "....bbwww..", "......l.l..", "......l.l.."]
FLY0 = ["...tt......", "...ttt.....", "....ttt.cc.", ".....ttcccc", "tt.bbbttmek", ".tbbbbbbffy", "...wwwwfff.", ".....www..."]
FLY1 = ["...........", ".......ccc.", "......ccccc", "tt.bbbbbmek", ".tbttttbffy", "...tttwfff.", "...ttt.....", "...tt......"]
GULL = {"w": (255, 255, 252), "g": (176, 188, 210), "k": (66, 60, 80), "y": (250, 190, 76), "e": EYE}


def birds():
    o = {}
    for k, C in BIRDS.items():
        pal = {**C, "e": EYE, "k": C["m"], "y": (246, 180, 74) if k != "bullfinch" else (70, 60, 78), "l": (150, 98, 84)}
        ink = mix(C["t"] if k != "goldfinch" else C["b"], (44, 28, 48), .68)
        for n, g in (("stand", STAND), ("peck", PECK), ("sing", SING), ("fly0", FLY0), ("fly1", FLY1)):
            im = rows(g, pal)
            q = new(im.width + 2, im.height + 2); q.alpha_composite(im, (1, 1))
            legs = [(x, y) for y in range(q.height) for x in range(q.width) if q.getpixel((x, y))[:3] == pal["l"] and q.getpixel((x, y))[3]]
            for p in legs: q.putpixel(p, (0, 0, 0, 0))
            outline(q, ink)
            for p in legs: q.putpixel(p, rgba(pal["l"]))
            o[f"{k}_{n}"] = q
    A = ["kk.........", ".gg........", "..ggg...ww.", "...gggwwwew", ".wwwwwwwwwy", "wwwwwwwww..", "...www....."]
    B = ["...........", "........ww.", "....wwwwwew", ".wwwggwwwwy", "wwwggwwww..", "..ggg......", ".ggk.......", ".k........."]
    o["gull_fly0"], o["gull_fly1"] = tiny(A, GULL, (92, 92, 122)), tiny(B, GULL, (92, 92, 122))
    return o


def pond():
    o = {}
    G, ink = [(214, 242, 134), (136, 200, 90), (96, 162, 78), (70, 124, 72)], (44, 82, 58)
    for i in range(2):                                                     # sat; and with its throat out
        s = Sprite(17, 13)
        ball(s, 7.4, 8.2, 6, 3.8, G, ink, hi=False)
        ball(s, 4.6, 9.4, 3.2, 2.6, G, ink, hi=False)
        ball(s, 11, 6.6, 4.4, 3.8, G, ink, hi=False)
        for x, y in ((9, 9), (10, 9), (11, 9), (12, 9), (13, 9), (10, 10), (11, 10), (12, 10)): s.put(x, y, (250, 246, 196))
        if i: ball(s, 13, 10, 2.6, 2.2, [(255, 252, 214), (255, 246, 196), (238, 220, 160), (220, 196, 140)], ink, hi=False)
        ball(s, 10.4, 3, 2, 2, G, ink, hi=False)
        s.put(10, 3, EYE); s.put(11, 3, EYE); s.put(11, 2, EYE); s.put(10, 2, WHITE)
        line(s, [(11, 7), (15, 6)], ink); s.put(9, 7, BLUSH)
        for x in (3, 4, 5, 6, 10, 11, 12, 13): s.put(x, 12, ink)
        o[f"frog{i}"] = s.img
    s = Sprite(21, 15)                                                     # and off
    line(s, [(6, 9), (1, 13)], ink); line(s, [(7, 10), (2, 14)], G[1]); line(s, [(8, 11), (3, 14)], ink); line(s, [(14, 9), (17, 12)], ink)
    ball(s, 9.5, 7.6, 5.6, 3.4, G, ink, hi=False); ball(s, 14.4, 5.6, 4.2, 3.4, G, ink, hi=False)
    ball(s, 13.8, 2.4, 2, 1.9, G, ink, hi=False); s.put(14, 2, EYE); s.put(13, 2, EYE); s.put(14, 3, EYE)
    line(s, [(14, 6), (18, 5)], ink); s.put(14, 8, (250, 246, 196)); s.put(15, 8, (250, 246, 196)); s.put(16, 7, (250, 246, 196))
    o["frog2"] = s.img
    O, oi = [(255, 206, 176), (242, 126, 104), (214, 88, 88), (172, 62, 80)], (112, 38, 62)
    for i in range(3):                                                     # the crab: a scuttle, and a wave
        s = Sprite(23, 17)
        for k, x in enumerate((6, 8, 14, 16)):
            f = (k + i) % 2
            line(s, [(x, 12), (x + (-3 if x < 11 else 3), 14 + f)], oi)
        for sx in (-1, 1):
            up = 4 if i == 2 else 0
            line(s, [(11 + sx * 5, 9), (11 + sx * 8, 7 - up)], oi)
            ball(s, 11 + sx * 8.4, 5 - up * .7, 2.4, 2.4, O, oi, hi=False)
            s.put(11 + sx * 8, 2 if not up else 0, (0, 0, 0))
            s.img.putpixel((11 + sx * 8, 2 if not up else 0), (0, 0, 0, 0)); s.put(11 + sx * 8, 3 if not up else 1, oi)
        ball(s, 11, 10.4, 6.2, 3.8, O, oi)
        for x in (9, 13):
            line(s, [(x, 6), (x, 4)], oi); s.put(x, 4, EYE); s.put(x, 3, EYE); s.put(x + 1, 3, EYE); s.put(x + 1, 4, EYE); s.put(x, 3, WHITE)
        s.put(10, 11, oi); s.put(11, 12, oi); s.put(12, 11, oi); s.put(7, 11, BLUSH); s.put(15, 11, BLUSH)
        o[f"crab{i}"] = s.img
    M, mi = [(244, 220, 196), (206, 164, 136), (172, 128, 112), (136, 94, 90)], (84, 54, 62)
    for i in range(3):                                                     # the mouse: peeping, running
        s = Sprite(22, 13)
        line(s, [(6, 9), (3, 10), (1, 8 if i else 7)], (214, 148, 140))
        for lx in ((8, 12) if i == 1 else (7, 14) if i == 2 else (8, 13)): s.put(lx, 12, mi); s.put(lx + 1, 12, mi)
        ball(s, 9.4, 8.4, 4.8, 3.4, M, mi, hi=False)
        ball(s, 15, 8.2, 3.6, 3, M, mi, hi=False)
        ball(s, 12.6, 4, 2.5, 2.5, [(255, 206, 200), (250, 184, 180), (226, 146, 150), (200, 120, 130)], mi, hi=False)
        s.put(15, 7, EYE); s.put(16, 7, EYE); s.put(16, 8, EYE); s.put(15, 8, EYE); s.put(15, 7, WHITE); s.put(18, 9, (232, 120, 130)); s.put(14, 9, BLUSH)
        o[f"mouse{i}"] = s.img
    return o


def small():
    o = {}
    from world import islebits, morebugs
    for k in (*FLIES, *morebugs.FLIES, *islebits.FLIES):
        for i, im in enumerate(flier(k)):
            o[f"{k}{i}"] = im
    o.update(crawlers())
    o.update(morebugs.crawlers())
    o.update(islebits.crawlers())
    return o


def beasts():
    return {**squirrel(), **birds(), **pond()}


def look(sp, path, z=6, W=1560, bg=(150, 196, 122, 255)):
    x = y = 8; sh = 0; at = []
    for n, im in sp.items():
        w, h = im.width * z, im.height * z
        if x + w > W:
            x, y, sh = 8, y + sh + 14, 0
        at.append((n, x, y)); x += w + 14; sh = max(sh, h)
    S = Image.new("RGBA", (W, y + sh + 8), bg)
    for n, x, y in at:
        S.alpha_composite(sp[n].resize((sp[n].width * z, sp[n].height * z), 0), (x, y))
    S.convert("RGB").save(path)
    print(S.size, len(sp))


def main():
    if "--look" in sys.argv:
        i = sys.argv.index("--look")
        which = sys.argv[i + 2] if len(sys.argv) > i + 2 else "big"
        if which.startswith("more"):
            from world import morebugs
            sp = {k: f() for k, f in morebugs.BIG.items()} if which == "more" else {k: im for k, im in small().items() if k[:-1] in morebugs.BIG}
        else:
            sp = {"big": big, "tiny": small, "beasts": beasts}[which]()
        look(sp, sys.argv[i + 1], z={"big": 6, "more": 6}.get(which, 7))
        return
    sp = {**big(), **small(), **beasts()}
    S, rects = pack(sp)
    S.save(os.path.join(ZONE, "wild", "life.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "life.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    print(len(rects), "pictures,", S.size, os.path.getsize(os.path.join(ZONE, "wild", "life.png")) // 1024, "KB")


if __name__ == "__main__":
    main()
