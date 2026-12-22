"""The animals, big: how they look when she sits down with one (the game's
close-up, cuddle.js). Each is the friend she knows from the ranch, drawn about
two and a half times the size, in layers the game moves by themselves.

    python3 -m world.bigpals            # from tools/art: exports wild/big.png and big.json

An animal is a function of (baby) giving {"layers": {name: Layer}, "face": {...}};
its colours come from its coat. Layer names, back to front: tail, body, earl,
earr, head (ears may be asked for in front: face["front"]).
"""
import json
import math
import os
import sys

from PIL import Image

if __package__ in (None, ""):
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from world.bigrig import CX, FLOOR, H, INK, W, Layer, bits, flip, mir, mix


# ------------------------------------------------------------------ how a grown one and a little one are put together
def frame(baby, neck=-22):
    """Layers' transforms: (body, head). A little one: half the body, most of the head."""
    if not baby:
        return dict(), dict()
    return dict(sx=.58, sy=.58), dict(sx=.76, sy=.76, about=(0, neck), move=(0, -neck * .42))


def spot(kw, x, y):
    """Where a point of the head lands (for the face)."""
    return Layer(**kw).at(x, y)


def face(kw, eyes, mouth, top, **more):
    """eyes: (half the gap between them, y); mouth and top: y down the middle."""
    e = [spot(kw, -eyes[0], eyes[1]), spot(kw, eyes[0], eyes[1])]
    out = {"eyes": [[round(x), round(y)] for x, y in e], "mouth": [0, round(spot(kw, 0, mouth)[1])], "top": round(spot(kw, 0, top)[1])}
    out.update(more)
    return out


def sd(s, pts):
    """Points given for the right side, put on side s (-1 left, 1 right)."""
    return [(s * p[0],) + tuple(p[1:]) for p in pts]


def paws(L, x, key, w=6, h=4.4, toes=True):
    """Two front paws at the floor, with toes."""
    for s in (-1, 1):
        L.ell(s * x, -h + .4, w, h, key, vol=(s * x, -h, w, h), add=True)
    if toes:
        L.hair([[(s * x + d, -2.4), (s * x + d, -1)] for s in (-1, 1) for d in (-1.6, 1.6)], band=3)


def legs(L, x, w, top, key, sock=None, at=-6, gap=None):
    """Two front legs down to the floor, side by side, each edged in shade."""
    for s in (-1, 1):
        q = [(s * (x - w), top), (s * (x + w * .9), top + 1), (s * (x + w), -5), (s * (x + w + .8), -1.4), (s * (x + w * .4), 0), (s * (x - w * .5), 0), (s * (x - w - .3), -1.4), (s * (x - w), -5)]
        L.shape(q, key, vol=(s * x - 1, top / 2, w * 1.5, -top * .8), add=True)
        if sock:
            L.shape([(s * (x - w - 2), at + 1), (s * x, at - 1.2), (s * (x + w + 3), at + 1), (s * (x + w + 3), 3), (s * (x - w - 2), 3)], sock)
        L.hair([[(s * (x + w + .4), top + 3), (s * (x + w + 1), -4)]], band=2)
        L.hair([[(s * x + d, -2), (s * x + d, -1)] for d in (-1.5, 1.5)], band=3)
    L.hair([[(0, top + 3), (0, 0)]], band=3)


# ------------------------------------------------------------------ fox
def fox(baby=False):
    B, Hd = frame(baby)
    tail = Layer(**B)
    tail.shape([(8, -4), (18, -1.5), (30, -3), (38, -11), (39, -22), (33, -31, 1), (30, -23), (24, -17), (14, -15)], "o", vol=(28, -14, 15, 17), add=True)
    tail.shape([(30, -36), (44, -36), (44, -20), (37.5, -19), (35, -22.5), (32.5, -19.5), (28, -23)], "c")
    tail.hair([[(20, -5), (25, -5)], [(27, -8), (31, -11)], [(22, -11), (26, -13)]])
    body = Layer(**B)
    body.shape(mir([(0, -28), (10, -27), (15, -18), (18.5, -9), (18, -2), (13, 0), (0, 0)]), "o", vol=(0, -13, 20, 17), add=True)
    body.shape(mir([(0, -30), (10, -28), (10.5, -20), (7.5, -13, 1), (6, -14.5), (4, -9.5, 1), (2.4, -11.5), (0, -7, 1)]), "C")
    legs(body, 4.6, 4, -13, "o", "s", -6.5)
    body.shape(mir([(0, -30), (10, -28), (10.5, -20), (7.5, -13, 1), (6, -14.5), (4, -9.5, 1), (2.4, -11.5), (0, -7, 1)]), "C", vol=(0, -13, 20, 17))
    body.hair([[(-14, -5), (-13, -9), (-11, -11)], [(14, -5), (13, -9), (11, -11)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer(**Hd)
        q = [(7, -44), (10, -54), (18.5, -64, 1), (23, -53), (23, -41), (14, -38)]
        i = [(12, -43), (14, -51), (18, -57.5, 1), (20, -50), (20, -42)]
        t = [(8, -57), (18, -70), (27, -56), (20, -55), (17, -57.5), (14, -55.5)]
        e.shape(q if s > 0 else flip(q), "o", vol=(s * 15, -46, 10, 18), add=True)
        e.shape(t if s > 0 else flip(t), "e")
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -52.5), (11, -51.5), (19.5, -47), (23.5, -38), (26, -29.5, 1), (22, -27.5), (20.5, -23.5, 1), (15, -22.5), (8, -19), (0, -18)]), "o", vol=(0, -35, 25, 18), add=True)
    head.shape(mir([(0, -30), (4, -33), (9.5, -31), (15, -30), (20, -31.5), (28, -31), (26, -18), (0, -14)]), "c")     # the white cheeks and muzzle
    head.shape(mir([(0, -58), (2.6, -51), (1.2, -44, 1), (0, -42)]), "l", band=0)
    head.hair([[(-6, -48), (-5, -46)], [(6, -48), (5, -46)], [(18, -26), (20, -27)], [(-18, -26), (-20, -27)]])
    head.ell(0, -28.6, 2.7, 1.7, "n", band=1)
    head.dots([(-1.4, -30)], "n", 0)
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24), (-3, -25), (3, -25)], (110, 62, 66))
    return {"layers": dict(tail=tail, body=body, **ears, head=head),
            "face": face(Hd, (10.5, -35), -24, -52, cheeks=[round(spot(Hd, 16.5, -28)[0]), round(spot(Hd, 0, -28)[1])])}


# ------------------------------------------------------------------ bunny
def bunny(baby=False):
    """W fur, E ears, M round the eyes, H haunches, B bib, S speckles; all one colour on a plain coat."""
    B, Hd = frame(baby)
    tail = Layer(**B)
    tail.shape([(15, -4), (20, -1), (27, -3), (30, -9), (27, -15), (20, -16), (15, -12)], "T", vol=(22, -9, 8, 8), add=True)
    tail.hair([[(23, -4), (25, -6)], [(21, -11), (24, -12)]])
    body = Layer(**B)
    body.shape(mir([(0, -27), (9, -26), (14, -18), (20, -11), (21, -4), (16, 0), (0, 0)]), "W", vol=(0, -12, 22, 16), add=True)
    for s in (-1, 1):
        body.shape([(s * 10, -9), (s * 15, -14), (s * 23, -10), (s * 24, 2), (s * 9, 2)], "H")
        body.hair([[(s * 11, -2), (s * 10, -6), (s * 12, -10), (s * 14, -12)]], band=2)
    legs(body, 4, 3.6, -11, "W", "L", -4)
    body.shape(mir([(0, -30), (9, -28), (9, -20), (6, -14, 1), (4.4, -16), (2.6, -11, 1), (1.6, -13), (0, -9, 1)]), "B", vol=(0, -13, 20, 17))
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer(**Hd)
        q = [(4, -42), (5, -56), (8, -69), (12, -74), (16.5, -71), (17.5, -60), (15.5, -48), (14, -40)]
        i = [(8, -42), (8.6, -56), (10.6, -66), (12.6, -69.5), (14, -65), (13.4, -54), (11.8, -42)]
        t = [(2, -66), (12, -62), (20, -66), (20, -80), (4, -80)]
        e.shape(q if s > 0 else flip(q), "E", vol=(s * 10, -56, 7, 20), add=True)
        e.shape(t if s > 0 else flip(t), "X")
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -49), (10, -48.5), (18, -43.5), (22, -35), (24.5, -28), (23, -21.5), (16, -18), (8, -17.5), (0, -17)]), "W", vol=(0, -33, 24, 17), add=True)
    head.shape(mir([(4.6, -52), (6, -40), (8, -33), (6.5, -27), (11, -21), (18, -15), (30, -20), (30, -50)][::1]) if False else [(4.5, -54), (4, -40), (8, -32), (7, -27), (12, -21), (19, -14), (32, -18), (32, -54)], "M")
    head.shape(flip([(4.5, -54), (4, -40), (8, -32), (7, -27), (12, -21), (19, -14), (32, -18), (32, -54)]), "M")
    head.shape(mir([(0, -32), (4, -31), (8, -27), (7.5, -22), (4, -20), (0, -21)]), "c")
    head.hair([[(-5, -47), (-4, -44)], [(0, -48), (0, -45)], [(5, -47), (4, -44)]])
    for q in ([(-16, -41), (-14, -44)], [(15, -42), (17, -40)], [(-20, -26), (-18, -25)], [(18, -24), (20, -25)]):
        head.hair([q], band=1, key="S")
    for x, y in ((-13, -9), (-17, -6), (-15, -4), (14, -10), (17, -7), (13, -5), (18, -3)):
        body.hair([[(x, y), (x + 1.4, y)]], band=1, key="S")
    head.ell(0, -28.4, 2.2, 1.5, "n", band=1)
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24)], (150, 92, 104))
    return {"layers": dict(tail=tail, body=body, **ears, head=head),
            "face": face(Hd, (10.5, -34.5), -24, -49, cheeks=[round(spot(Hd, 16.5, -28)[0]), round(spot(Hd, 0, -28)[1])])}


# ------------------------------------------------------------------ hedgehog
def spines(L, cx, cy, rx, ry, a0, a1, n, out, key, **kw):
    """A round back with its spines standing up along the edge."""
    import math
    pts = []
    for i in range(n * 2 + 1):
        a = math.radians(a0 + (a1 - a0) * i / (n * 2))
        k = 1 + (out if i % 2 else 0)
        pts.append((cx + math.cos(a) * rx * k, cy + math.sin(a) * ry * k, 1))
    L.shape(pts, key, smooth=False, vol=(cx, cy, rx * 1.08, ry * 1.08), add=True, **kw)


def hedgehog(baby=False):
    B, Hd = frame(baby, -10) if not baby else (dict(sx=.72, sy=.72), dict(sx=.72, sy=.72))
    import math
    body = Layer(**B)
    spines(body, 0, -21, 27, 23, -206, 26, 14, .15, "s")
    body.shape(mir([(0, -20), (26, -20), (26.5, -12), (23, -4), (16, 0), (0, 0)]), "s", vol=(0, -21, 31, 25), add=True)
    for ring, (rr, n, off) in enumerate(((.86, 13, 0), (.66, 10, .5), (.46, 8, 0))):          # rows of spines, light tips over dark roots
        for i in range(n):
            a = math.radians(-200 + 220 * (i + off) / (n - 1))
            x, y = math.cos(a) * 28 * rr, -21 + math.sin(a) * 23 * rr
            dx, dy = math.cos(a) * 2.6, math.sin(a) * 2.6
            body.hair([[(x, y), (x + dx, y + dy)]], band=0, key="t")
            body.hair([[(x + 1, y + .6), (x + 1 - dx * .6, y + .6 - dy * .6)]], band=2)
    for x, y, r in ((-17, -31, 6), (12, -38, 5), (21, -18, 5), (-23, -14, 4)):
        body.ell(x, y, r, r * .9, "P", over="st")
    head = Layer(**Hd)
    head.shape(mir([(0, -30), (6, -31.5), (12, -30.5), (18, -26), (20.5, -18), (20, -9), (15, -3), (8, -1), (0, -.6)]), "f", vol=(0, -15, 21, 16), add=True)
    head.shape(mir([(0, -34), (3, -27.5, 1), (6, -30), (9, -26.5, 1), (13, -29), (15.5, -24, 1), (20, -26), (24, -40), (0, -44)]), "h")
    for s in (-1, 1):
        head.ell(s * 16.5, -26, 4, 4, "e", vol=(s * 16.5, -26, 4, 4), add=True)
        head.ell(s * 16.6, -25.4, 1.9, 2, "i", band=1)
    feet = Layer(**B)
    for s in (-1, 1):
        body.shape([(s * 5, -3), (s * 8, -4.6), (s * 13, -4), (s * 15, -1.6), (s * 13, 0), (s * 6, 0)], "e", vol=(s * 10, -2, 5, 3), add=True)
        feet.shape([(s * 4, -2.4), (s * 7, -4.4), (s * 12, -3.8), (s * 13.6, -1.4), (s * 12, 0), (s * 5, 0)], "e", vol=(s * 9, -2, 5, 3), add=True)
        feet.hair([[(s * 7.6, -1.6), (s * 7.6, -.6)], [(s * 10.4, -1.6), (s * 10.4, -.6)]], band=3)
    head.ell(0, -13.6, 2.9, 2.1, "n", band=1)
    head.dots([(-1.2, -14.6)], "n", 0)
    head.ink([(0, -10.6), (0, -9.6), (-1, -8.6), (-2, -8.6), (1, -8.6), (2, -8.6)], (150, 92, 84))
    return {"layers": dict(body=body, head=head, feet=feet),
            "face": face(Hd, (9.5, -17.5), -8.6, -40, cheeks=[round(spot(Hd, 14.5, -11)[0]), round(spot(Hd, 0, -11)[1])])}


# ------------------------------------------------------------------ red panda
def redpanda(baby=False):
    B, Hd = frame(baby)
    tail = Layer(**B)
    q = [(10, -3), (20, 0), (32, -2), (40, -9), (42.5, -19), (38, -27), (32, -26), (29, -18), (22, -13), (12, -12)]
    tail.shape(q, "r", vol=(28, -13, 17, 15), add=True)
    for a in ([(19, -16), (23.5, -15), (25, 2), (20.5, 2)], [(28, -15), (33, -11), (36, 1), (31, 2)], [(28, -22), (44, -14), (46, -8), (33, -14)][::1]):
        tail.shape(a, "g", smooth=False)
    tail.shape([(30, -29), (44, -29), (44, -23), (32, -21.5)], "d")
    body = Layer(**B)
    body.shape(mir([(0, -28), (11, -27), (16, -18), (19, -9), (18.5, -2), (13, 0), (0, 0)]), "r", vol=(0, -13, 20, 17), add=True)
    body.shape(mir([(0, -30), (12, -30), (11, -20), (13, -12), (12, 2), (0, 2)]), "d", vol=(0, -13, 17, 17))
    legs(body, 5, 4.4, -13, "d")
    body.hair([[(-15, -5), (-14, -9), (-12, -11)], [(15, -5), (14, -9), (12, -11)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer(**Hd)
        q = [(10, -46), (11.5, -55), (17, -60), (24, -58.5), (27, -51), (25, -42), (17, -38)]
        i = [(14.5, -44), (15.5, -51.5), (19.5, -54.5), (23, -51.5), (22.5, -44), (18, -41)]
        e.shape(q if s > 0 else flip(q), "w", vol=(s * 18, -49, 9, 10), add=True)
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -51), (12, -50), (20.5, -45), (25, -37), (28, -29, 1), (23.5, -26.5), (21, -22), (14, -19.5), (7, -18), (0, -17.5)]), "r", vol=(0, -34, 26, 17), add=True)
    for s in (-1, 1):
        head.shape([(s * p[0], *p[1:]) for p in [(30, -33), (19, -32.5), (16, -27), (19, -20), (30, -18)]], "w")                  # white cheeks
        head.shape([(s * p[0], *p[1:]) for p in [(5, -43.5), (9, -46), (15, -44), (16, -41), (10, -41.4)]], "w")                 # brows
        head.shape([(s * p[0], *p[1:]) for p in [(8.5, -34), (13.5, -34), (15.5, -27), (14.5, -21), (11, -19.5), (10.5, -27)]], "m")   # tear stripes
    head.shape(mir([(0, -32), (4.5, -31), (8.5, -26.5), (8, -21), (4, -18), (0, -17)]), "w")
    head.hair([[(-3, -49), (-2.4, -46)], [(3, -49), (2.4, -46)], [(0, -50), (0, -47)]])
    head.ell(0, -28.6, 2.9, 1.9, "n", band=1)
    head.dots([(-1.2, -29.6)], "n", 0)
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24), (-3, -25), (3, -25)], (120, 70, 76))
    return {"layers": dict(tail=tail, body=body, **ears, head=head),
            "face": face(Hd, (11, -35.5), -24, -51, cheeks=[round(spot(Hd, 20, -27.5)[0]), round(spot(Hd, 0, -27.5)[1])])}


# ------------------------------------------------------------------ fawn
def fawn(baby=False):
    B, Hd = frame(baby, -26)
    tail = Layer(**B)
    tail.shape([(14, -12), (20, -17), (26, -19, 1), (25, -12), (20, -7), (14, -6)], "f", vol=(20, -13, 7, 7), add=True)
    tail.shape([(20, -8), (25, -11), (30, -20), (30, -4)], "w")
    body = Layer(**B)
    body.shape(mir([(0, -30), (8, -29), (12, -20), (18.5, -12), (20, -4), (15, 0), (0, 0)]), "f", vol=(0, -13, 21, 18), add=True)
    body.shape([(4, -33), (3, -18), (9, -11), (8, 3), (24, 3), (24, -33)], "Q")
    for x, y in ((-15, -11), (-12, -15), (-17, -6), (-12, -9), (15, -12), (12, -16), (17, -7), (12, -8)):
        body.ell(x, y, 1.3, 1.3, "S" if x < 0 else "R", band=1)
    for s in (-1, 1):
        q = [(1.2, -14), (6.4, -14), (6.6, -4), (7, 0), (1, 0), (1.4, -4)]
        body.shape(sd(s, q), "f", vol=(s * 4, -8, 5, 10), add=True)
        body.shape([(s * 0, -3.6), (s * 8, -3.6), (s * 8, 2), (s * 0, 2)], "h", smooth=False, over="fQ")
        body.hair([[(s * 6.8, -12), (s * 7, -5)]], band=2)
    body.shape(mir([(0, -32), (7, -30), (7, -20), (4.5, -14), (0, -12)]), "w", vol=(0, -13, 20, 17))
    body.hair([[(0, -11), (0, 0)]], band=3)
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer(**Hd)
        q = [(9, -49), (17, -55), (27, -58), (34, -54, 1), (31, -46), (23, -41), (12, -41)]
        i = [(14, -48), (21, -52), (30, -53.5), (27, -47), (20, -44)]
        e.shape(q if s > 0 else flip(q), "f", vol=(s * 21, -48, 13, 9), add=True)
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -58), (8, -57), (14.5, -52), (18, -43), (17.5, -35), (13.5, -29), (11, -23.5), (6, -20.5), (0, -20)]), "f", vol=(0, -40, 19, 20), add=True)
    head.shape([(1.6, -62), (1, -44), (7, -36), (20, -28), (24, -62)], "Q")
    head.shape(mir([(0, -36), (5, -34.5), (9.5, -30), (12, -24), (8, -18), (0, -16)]), "c")
    head.shape(mir([(0, -62), (2.4, -56), (1.8, -45), (0, -40, 1)]), "z")
    for x, y in ((-6, -53), (6, -53), (-10, -49), (10, -49)):
        head.ell(x, y, 1.2, 1.2, "S" if x < 0 else "R", band=1)
    head.ell(0, -29.6, 3.4, 2.2, "n", band=1)
    head.dots([(-1.6, -30.6), (-.6, -30.6)], "n", 0)
    head.ink([(0, -27), (0, -26), (-1, -25), (-2, -25), (1, -25), (2, -25)], (140, 84, 82))
    return {"layers": dict(tail=tail, body=body, **ears, head=head),
            "face": face(Hd, (10.5, -41), -25, -57, cheeks=[round(spot(Hd, 13.5, -35)[0]), round(spot(Hd, 0, -35)[1])])}


# ------------------------------------------------------------------ owl
def owl(baby=False):
    B, Hd = (dict(), dict()) if not baby else (dict(sx=.7, sy=.7), dict(sx=.7, sy=.7))
    body = Layer(**B)
    body.shape(mir([(0, -44), (14, -42), (21, -32), (23, -19), (19, -7), (11, -2), (0, -1.4)]), "o", vol=(0, -21, 24, 23), add=True)
    body.shape(mir([(0, -40), (11, -36), (14.5, -24), (13, -10), (7, -3), (0, -2)]), "c")
    for j, y in enumerate((-23, -18, -13, -8)):                                                     # rows of little chest feathers
        for i in range(-2, 3):
            x = i * 5 + (2.5 if j % 2 else 0)
            if abs(x) < 12 - j * 1.1:
                body.hair([[(x - 1.4, y), (x, y + 1.2), (x + 1.4, y)]], band=1, key="v")
    for s in (-1, 1):
        body.shape(sd(s, [(3, -2.4), (6, -4), (10, -3.4), (11.4, -1), (10, 0), (4, 0)]), "b", vol=(s * 7, -2, 5, 3), add=True)
        body.hair([[(s * 6, -1.6), (s * 6, -.6)], [(s * 8.6, -1.6), (s * 8.6, -.6)]], band=3)
    wings = {}
    for n, s in (("earl", -1), ("earr", 1)):                       # the game twitches ears: an owl shrugs its wings
        e = Layer(**B)
        q = [(17, -36), (22, -34), (27, -24), (27.5, -13), (23, -5, 1), (20, -11), (17, -20)]
        e.shape(q if s > 0 else flip(q), "d", vol=(s * 21, -22, 9, 16), add=True)
        e.hair([[(s * 20, -20), (s * 22, -17), (s * 25, -17)], [(s * 21, -14), (s * 23, -11), (s * 26, -12)], [(s * 19, -26), (s * 22, -23), (s * 25, -24)]], band=0)
        wings[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -54), (9, -56), (16, -61), (23, -68, 1), (24, -58), (26, -48), (26, -38), (20, -30), (10, -26), (0, -25)]), "o", vol=(0, -42, 26, 19), add=True)
    head.shape(mir([(12, -58), (22, -70), (28, -60), (24, -55), (18, -57)]), "e") if False else None
    for s in (-1, 1):
        head.shape(sd(s, [(13, -59), (24, -72), (28, -58), (22, -56.5)]), "e")
        head.ell(s * 10.5, -42, 12, 12, "f", vol=(s * 10.5, -42, 13, 13))
    head.shape(mir([(0, -56), (4, -53), (2.6, -46), (0, -44, 1)]), "o", vol=(0, -42, 26, 19))
    head.hair([[(-5, -53), (-8, -51.5), (-11, -52)], [(5, -53), (8, -51.5), (11, -52)]], band=2)
    lid = Layer(**Hd)
    for s in (-1, 1):
        head.ell(s * 10.5, -42, 8.4, 8.4, "k", band=1)
        head.ell(s * 10.5, -42, 7.4, 7.4, "y", vol=(s * 10.5, -42, 8.6, 8.6))
        lid.ell(s * 10.5, -42, 8.8, 8.8, "f", vol=(s * 10.5, -40, 10, 10), add=True)
    head.shape(mir([(0, -39.5), (2.8, -37.5), (2, -33.5), (0, -30, 1)]), "b", vol=(0, -36, 3.4, 5))
    return {"layers": dict(body=body, **wings, head=head, lid=lid),
            "face": face(Hd, (10.5, -42), -33, -56, big=1, beak=1)}


# ------------------------------------------------------------------ otter
def otter(baby=False):
    B, Hd = frame(baby)
    tail = Layer(**B)
    tail.shape([(8, -8), (18, -7), (30, -5), (40, -9), (45, -14, 1), (43, -5), (35, 0), (10, 0)], "b", vol=(26, -4, 20, 7), add=True)
    tail.hair([[(20, -3), (24, -2.4)], [(28, -3.4), (32, -3.6)]])
    body = Layer(**B)
    body.shape(mir([(0, -28), (11, -27), (15, -19), (18, -9), (17.5, -2), (13, 0), (0, 0)]), "b", vol=(0, -13, 20, 17), add=True)
    body.shape(mir([(0, -30), (10, -28), (11.5, -18), (12, -7), (8, 1), (0, 2)]), "c", vol=(0, -13, 19, 18))
    for s in (-1, 1):
        body.shape(sd(s, [(5, -2.8), (8, -4.4), (13, -3.6), (15, -1.4), (13, 0), (6, 0)]), "p", vol=(s * 10, -2, 5, 3), add=True)
        body.hair([[(s * 8.4, -1.6), (s * 8.4, -.6)], [(s * 11.4, -1.6), (s * 11.4, -.6)]], band=3)
    arms = Layer(**B)                                                # paws held together on its tummy
    for s in (-1, 1):
        arms.shape(sd(s, [(15.5, -20), (17, -13), (12, -6.8), (4, -6), (.6, -8), (2, -11.6), (8, -12), (11.4, -17)]), "b", vol=(s * 9, -12, 10, 8), add=True)
        arms.shape(sd(s, [(5.6, -14), (5.6, -3), (-1, -3), (-1, -14)]), "p", smooth=False)
        arms.hair([[(s * 2.6, -8.6), (s * 2.6, -7)]], band=3)
    arms.hair([[(0, -12), (0, -5)]], band=3)
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer(**Hd)
        e.ell(s * 23.4, -42, 5.4, 5.4, "b", vol=(s * 23.4, -42, 5.6, 5.6), add=True)
        e.ell(s * 23.8, -41.6, 2.7, 2.8, "i", band=1)
        ears[n] = e
    head = Layer(**Hd)
    head.shape(mir([(0, -51.5), (11, -51), (19.5, -46), (24, -37), (25.5, -28), (22, -21), (13, -17.6), (0, -17)]), "b", vol=(0, -34, 26, 17), add=True)
    head.shape(mir([(0, -33), (5, -33.5), (11, -31), (17, -31), (22, -29), (28, -27), (27, -15), (0, -12)]), "c")
    head.hair([[(-4, -49.6), (-3.4, -47)], [(0, -50), (0, -47)], [(4, -49.6), (3.4, -47)]])
    head.shape(mir([(0, -31.6), (3.4, -31), (3.6, -29), (1.6, -26.8), (0, -26.4)]), "n", vol=(0, -29, 4, 3))
    head.ink([(0, -25), (0, -24), (-1, -23), (-2, -23), (1, -23), (2, -23), (-3, -24), (3, -24)], (110, 66, 62))
    head.ink([(-9, -26), (-11, -24), (-13, -26), (9, -26), (11, -24), (13, -26)], (190, 156, 132))
    return {"layers": dict(tail=tail, body=body, **ears, head=head, feet=arms),
            "face": face(Hd, (11, -36.5), -23, -52, cheeks=[round(spot(Hd, 18, -27.5)[0]), round(spot(Hd, 0, -27.5)[1])])}


# ------------------------------------------------------------------ the coats: the friend she knows, in the colours of coats.py
def plain(**kw):
    return kw


def _bunny(w, ear=None, mark=None, haunch=None, inner=(255, 178, 192), speck=None, tip=None, nose=(238, 120, 146), leg=None, bib=None, muzzle=None):
    return {"W": w, "T": mix(w, (255, 255, 255), .5), "E": ear or w, "X": tip or ear or w, "M": mark or w, "H": haunch or w, "S": speck or w, "B": bib or w, "L": leg or w, "c": muzzle or w, "i": inner, "n": nose}


def _hog(s, t, f=(252, 224, 186), P=None, h=None):
    return {"s": s, "t": t, "P": P or s, "f": f, "h": h or s, "e": mix(f, (206, 130, 96), .55), "i": (244, 166, 158), "n": (62, 38, 48)}


def _panda(r, w, d, g, m=None, i=None):
    return {"r": r, "w": w, "d": d, "g": g, "m": m or mix(r, d, .45), "i": i or d, "n": (48, 30, 42)}


def _fawn(f, c, w, S=None, Q=None, z=None, h=(92, 60, 62)):
    return {"f": f, "c": c, "w": w, "S": S or f, "R": Q or S or f, "Q": Q or f, "z": z or f, "i": (255, 190, 176), "n": (62, 38, 48), "h": h}


def _owl(o, d, f, c, v, e=None, y=(250, 200, 70)):
    return {"o": o, "d": d, "f": f, "c": c, "v": v, "e": e or mix(o, (40, 20, 40), .45), "y": y, "k": (70, 42, 54), "b": (240, 158, 58)}


def _otter(b, c, p=None):
    return {"b": b, "c": c, "p": p or mix(b, (50, 26, 40), .3), "i": mix(b, (240, 150, 140), .55), "n": (62, 38, 48)}


WHITE, CREAM = (252, 250, 250), (255, 246, 230)
COATS = {
    "fox": {
        "red": {"o": (238, 122, 44), "c": CREAM, "s": (112, 64, 60), "e": (78, 46, 56), "i": (255, 190, 176), "n": (52, 32, 44), "l": (238, 122, 44)},
        "amber": {"o": (246, 172, 72), "c": CREAM, "s": (140, 88, 58), "e": (128, 78, 58), "i": (255, 196, 176), "n": (52, 32, 44), "l": (246, 172, 72)},
        "cross": {"o": (204, 94, 46), "c": (252, 232, 212), "C": (92, 66, 72), "s": (62, 44, 54), "e": (62, 44, 54), "i": (232, 160, 146), "n": (40, 26, 38), "l": (92, 66, 72)},
        "marble": {"o": (244, 240, 244), "c": (255, 250, 240), "s": (150, 142, 160), "e": (112, 104, 124), "i": (255, 196, 190), "n": (52, 32, 44), "l": (150, 142, 160)},
        "silver": {"o": (74, 74, 92), "c": (206, 210, 226), "s": (50, 48, 62), "e": (48, 46, 60), "i": (214, 160, 160), "n": (30, 24, 36), "l": (150, 152, 172)},
        "arctic": {"o": (240, 244, 252), "c": (255, 255, 255), "s": (214, 222, 238), "e": (206, 214, 234), "i": (255, 198, 196), "n": (52, 40, 56), "l": (255, 255, 255)},
        "bloom": {"o": (246, 158, 194), "c": (255, 240, 244), "s": (208, 100, 148), "e": (202, 92, 142), "i": (255, 214, 220), "n": (110, 48, 78), "l": (255, 206, 222)},
    },
    "bunny": {
        "snowdrop": _bunny(WHITE),
        "chestnut": _bunny((186, 126, 84), bib=(226, 180, 138), muzzle=(226, 180, 138), inner=(246, 164, 156), nose=(120, 66, 66)),
        "dutch": _bunny(WHITE, ear=(92, 78, 92), mark=(92, 78, 92), haunch=(92, 78, 92), speck=(92, 78, 92), inner=(232, 156, 164)),
        "speckled": _bunny((250, 244, 238), ear=(140, 104, 90), tip=(120, 86, 76), speck=(140, 104, 90), inner=(246, 170, 170), haunch=(250, 244, 238)),
        "lilac": _bunny((206, 194, 230), bib=(232, 224, 246), muzzle=(232, 224, 246), inner=(255, 184, 206), nose=(170, 104, 156)),
        "bloom": _bunny((255, 208, 222), bib=(255, 238, 242), muzzle=(255, 238, 242), ear=(250, 178, 204), inner=(255, 226, 232), nose=(224, 92, 140)),
    },
    "hedgehog": {
        "saltpepper": _hog((132, 96, 72), (226, 200, 168)),
        "cinnamon": _hog((200, 118, 60), (248, 196, 132)),
        "champagne": _hog((222, 188, 142), (255, 240, 208), (255, 232, 204)),
        "pinto": _hog((132, 96, 72), (232, 208, 180), P=(250, 244, 238)),
        "snowflake": _hog((214, 224, 244), (255, 255, 255), (255, 234, 220)),
        "bloom": _hog((240, 140, 182), (255, 214, 228), (255, 232, 214)),
    },
    "redpanda": {
        "classic": _panda((224, 98, 44), CREAM, (86, 46, 52), (248, 190, 128)),
        "ruby": _panda((200, 58, 50), CREAM, (74, 36, 46), (244, 150, 124)),
        "ginger": _panda((244, 164, 84), CREAM, (146, 86, 58), (255, 218, 158)),
        "frost": _panda((246, 232, 224), (255, 252, 248), (182, 172, 186), (255, 250, 244), m=(222, 196, 194), i=(210, 176, 180)),
        "storm": _panda((92, 96, 118), (222, 226, 240), (48, 46, 60), (164, 170, 194)),
        "bloom": _panda((246, 154, 192), (255, 244, 246), (178, 82, 134), (255, 214, 226)),
    },
    "fawn": {
        "spotted": _fawn((206, 126, 72), (250, 220, 190), (255, 242, 224), S=(255, 236, 206)),
        "menil": _fawn((232, 170, 112), (255, 232, 206), (255, 246, 232), S=(255, 246, 228)),
        "piebald": _fawn((206, 126, 72), (255, 240, 226), (255, 250, 242), Q=(255, 248, 238), z=(255, 248, 238)),
        "white": _fawn((250, 246, 242), (255, 228, 212), (255, 255, 255), h=(150, 126, 128)),
        "moonlit": _fawn((142, 160, 218), (212, 222, 246), (232, 238, 252), S=(255, 250, 216), h=(70, 74, 116)),
        "bloom": _fawn((246, 158, 192), (255, 232, 236), (255, 242, 244), S=(255, 244, 246), h=(156, 74, 116)),
    },
    "owl": {
        "tawny": _owl((178, 118, 74), (138, 84, 58), (250, 226, 190), (238, 200, 154), (196, 140, 98)),
        "grey": _owl((148, 144, 150), (108, 104, 114), (238, 236, 238), (214, 212, 218), (166, 162, 172)),
        "pale": _owl((224, 192, 146), (194, 156, 112), (255, 244, 224), (250, 232, 202), (222, 192, 152)),
        "speckled": _owl((158, 104, 74), (124, 78, 62), (252, 236, 214), (246, 228, 204), (132, 84, 68)),
        "snowy": _owl((240, 242, 250), (222, 226, 240), (255, 255, 255), (250, 250, 254), (150, 152, 172), e=(160, 162, 182)),
        "storm": _owl((86, 98, 136), (58, 66, 98), (206, 214, 236), (150, 162, 198), (104, 116, 156)),
        "bloom": _owl((246, 162, 196), (218, 112, 160), (255, 240, 244), (255, 222, 232), (240, 158, 190)),
    },
    "otter": {
        "brown": _otter((140, 94, 66), (246, 222, 188)),
        "chestnut": _otter((178, 98, 56), (252, 222, 184)),
        "sandy": _otter((206, 166, 108), (255, 240, 212)),
        "pale": _otter((222, 210, 200), (255, 250, 244)),
        "silver": _otter((146, 156, 178), (232, 238, 248)),
        "bloom": _otter((246, 160, 194), (255, 238, 242)),
    },
}
KINDS = {"fox": fox, "bunny": bunny, "hedgehog": hedgehog, "redpanda": redpanda, "fawn": fawn, "owl": owl, "otter": otter}
ORDER = ["tail", "body", "tag", "earl", "earr", "head", "feet"]


for _c in COATS["fox"].values():
    _c.setdefault("C", _c["c"])


# ------------------------------------------------------------------ her own three
def shihtzu(baby=False, wide=1.0):
    """Yuuki (wide) and Pika (slim): long silky ears, a blaze, a bow, a collar."""
    w = wide
    tail = Layer()
    tail.shape([(15 * w, -8), (22, -5), (31, -7), (36, -14), (35, -23), (29, -28), (22, -26), (20, -20), (16, -14)], "q", vol=(27, -17, 11, 12), add=True)
    tail.hair([[(22, -11), (26, -10), (30, -12)], [(24, -17), (28, -16), (32, -18)], [(25, -23), (29, -22)]])
    body = Layer()
    body.shape(mir([(0, -28), (12 * w, -27), (16 * w, -19), (19 * w, -9), (18.6 * w, -2), (14 * w, 0), (0, 0)]), "q", vol=(0, -13, 20 * w, 17), add=True)
    body.shape(mir([(0, -30), (10 * w, -30), (11 * w, -18), (13 * w, -8), (12 * w, 2), (0, 2)]), "c", vol=(0, -13, 19 * w, 18))
    legs(body, 5.4 * w, 4.4, -12, "c")
    body.hair([[(-15 * w, -4), (-15 * w, -9), (-13 * w, -13)], [(15 * w, -4), (15 * w, -9), (13 * w, -13)], [(-3, -13), (-2, -10)], [(4, -14), (3, -11)]])
    body.shape(mir([(0, -19), (9 * w, -20), (15 * w, -23), (18 * w, -20), (10 * w, -14.6), (0, -13.4)]), "R", vol=(0, -18, 18 * w, 5))
    tag = Layer()
    tag.ell(0, -11.6, 3, 3, "Y", vol=(0, -11.6, 3.2, 3.2), add=True)
    tag.hair([[(0, -12), (0, -10)]], band=3)
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(9 * w, -49), (17 * w, -48.5), (24 * w, -43), (28 * w, -34), (29 * w, -23), (27.6 * w, -13), (24 * w, -8.4, 1), (21.6 * w, -11), (19.6 * w, -8, 1), (17 * w, -15), (15.6 * w, -27), (15 * w, -38)]
        e.shape(q if s > 0 else flip(q), "q", vol=(s * 20 * w, -30, 11 * w, 23), add=True)
        for x0, y0, y1 in ((19, -37, -17), (22.6, -36, -13), (25.6, -30, -17)):
            e.hair([[(s * x0 * w, y0), (s * (x0 + .8) * w, (y0 + y1) / 2), (s * (x0 + .3) * w, y1)]], band=2 if x0 != 22.6 else 3)
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -53), (9 * w, -52.4), (17 * w, -47.5), (20.6 * w, -39), (21 * w, -30), (19 * w, -23), (13 * w, -18.6), (5, -17.4), (0, -17.2)]), "q", vol=(0, -35, 22 * w, 18), add=True)
    head.shape(mir([(0, -34), (5, -35), (8, -31.5), (14 * w, -31), (20 * w, -30), (24 * w, -22), (12, -14), (0, -14)]), "c", vol=(0, -31, 22 * w, 15))
    head.shape(mir([(0, -56), (3.4, -54), (2.6, -45), (4.4, -37), (5, -30), (0, -28)]), "z", vol=(0, -35, 22 * w, 18))
    head.shape(mir([(0, -33.4), (5, -33), (8.6, -29), (8.4, -24.6), (4.6, -22.6), (0, -23.4)]), "m", vol=(0, -28, 11, 7))                       # a round little muzzle
    for x, y0, y1 in ((-14, -46, -41), (-9, -49, -44), (9, -49, -44), (14, -46, -41)):
        head.hair([[(x * w, y0), (x * w * 1.06, y1)]])
    head.hair([[(-15 * w, -24), (-13 * w, -20.6)], [(15 * w, -24), (13 * w, -20.6)], [(-10, -21), (-9, -19)], [(10, -21), (9, -19)]])
    head.shape(mir([(0, -32.6), (3, -32), (3.4, -30), (1.6, -28), (0, -27.6)]), "n", vol=(0, -30, 4, 3))
    head.ink([(0, -27), (0, -26), (-1, -25), (-2, -25), (1, -25), (2, -25), (-3, -26), (3, -26)], (112, 74, 88))
    bow = Layer()
    for s in (-1, 1):
        q = [(1, -56), (5, -60.6), (10, -61), (11, -56), (10, -51.4), (5, -52)]
        bow.shape(q if s > 0 else flip(q), "B", vol=(s * 6, -56, 6, 6), add=True)
        bow.hair([[(s * 4, -56), (s * 7, -57)]], band=3)
    bow.ell(0, -56, 2.6, 3, "B", vol=(0, -56, 3, 3.4), add=True)
    bow.hair([[(-3, -58), (-3, -54)], [(3, -58), (3, -54)]], band=3)
    return {"layers": dict(tail=tail, body=body, tag=tag, head=head, **ears, bow=bow),
            "face": face({}, (10.4 if w > 1 else 8.4, -37), -25, -58, cheeks=[13 if w > 1 else 10, -29], front=1)}


def yuuki(baby=False):
    return shihtzu(wide=1.12)


def pika(baby=False):
    return shihtzu(wide=.9)


def rings(L, path, key, at):
    """Rings round a tail: path is its middle line, at the stretches along it that
    are coloured. Each ring bows a little, as if it goes round the back."""
    pts, run = [], 0
    for (x0, y0), (x1, y1) in zip(path, path[1:]):
        d = math.hypot(x1 - x0, y1 - y0)
        pts += [(x0 + (x1 - x0) * i / 24, y0 + (y1 - y0) * i / 24, run + d * i / 24) for i in range(24)]
        run += d
    for c in L.key:
        x, y = c[0] + .5 - CX, c[1] + .5 - FLOOR
        d, t = min((math.hypot(x - px, y - py), t) for px, py, t in pts)
        if any(t0 <= t + d * d * .035 < t1 for t0, t1 in at):
            L.key[c] = key


def queso(baby=False):
    """From his photo: long warm white fur, faint apricot wisps on his forehead, more of it
    under his eyes and beside his nose, a white blaze, tufty pink ears, a ringed plume of a tail."""
    tail = Layer()
    tail.shape([(13, -3), (22, -.2), (31, -.8), (38, -4.6), (42.4, -11), (43.8, -18), (42.8, -26), (39, -33), (32, -38.4, 1), (31.4, -31), (28.6, -24), (29, -18),
                (27, -13.6), (21, -12), (14, -13)], "c", vol=(29, -16, 17, 20), add=True)
    rings(tail, [(14, -7.6), (22, -6.2), (30, -7), (35, -11.6), (36, -19), (34.8, -27), (33, -36)], "o", ((8, 11.6), (16, 19.8), (24, 27.8), (32, 35.6)))
    tail.hair([[(18, -10), (20, -8.6)], [(25, -3.4), (28, -2.6)], [(33, -15), (32.6, -19)], [(39, -12), (39.6, -16)], [(34, -28), (33.4, -32)]])
    body = Layer()
    body.shape(mir([(0, -28), (9, -26), (13, -20), (16.4, -14), (20, -9.6, 1), (18.8, -6.8), (20.8, -3, 1), (17.6, -.8), (13, 0), (0, 0)]), "c", vol=(0, -13, 20, 17), add=True)
    legs(body, 4.8, 4, -8, "c")
    body.shape(mir([(0, -30), (15, -24), (14.4, -14, 1), (12, -15), (10.4, -11, 1), (7.8, -13.4), (5.6, -8.6, 1), (3.2, -11.4), (0, -6.4, 1)]), "c", smooth=False, band=2)      # his ruff, shaggy points in the shade of his chin
    body.hair([[(-16, -8), (-15.4, -5)], [(16, -8), (15.4, -5)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(6.4, -46), (10.6, -56), (18.8, -65, 1), (23, -54), (23.6, -42), (14, -39)]
        i = [(12, -45), (14.4, -53), (18.6, -60, 1), (21, -51), (21, -43)]
        rim = [(5, -42), (8, -57), (18.8, -68), (15.6, -58), (11.6, -52), (10.6, -42)]
        tuft = [(9, -43), (12.6, -53.6), (14, -48.4), (16.6, -53), (17, -47), (19.6, -49.6), (20.4, -42)]
        f = (lambda c: c) if s > 0 else flip
        e.shape(f(q), "c", vol=(s * 15, -48, 10, 18), add=True)
        e.shape(f(rim), "p")                                            # apricot along the inside edge, up to the tip
        e.shape(f(i), "i", band=1)
        e.shape(f(tuft), "c", smooth=False, band=1)                     # white tufts across the pink
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -52), (10, -51.4), (19, -46.4), (23.8, -38), (25.4, -31.6), (28, -28.4, 1), (25.8, -26.8), (27.2, -23, 1), (24, -22.2), (23.8, -19, 1), (18, -18.6), (12, -17.2), (0, -16.4)]), "c", vol=(0, -34, 26, 19), add=True)
    for s in (-1, 1):
        head.shape([(s * 6.4, -35), (s * 8, -32.6), (s * 12, -31.6), (s * 16.6, -33), (s * 15, -29.6), (s * 10, -28.6), (s * 5.6, -29), (s * 3.6, -31), (s * 4, -34)], "q", band=1)     # under his eyes
        head.shape([(s * 6.6, -36), (s * 6.4, -32.6), (s * 5, -30.6), (s * 3.6, -31.4), (s * 4.4, -34)], "p", band=1)                                                                    # and in beside his nose
        head.dots([(s * 6, -34), (s * 5, -33)], "o", 1)
        head.shape([(s * 8, -48.6), (s * 9.8, -47.6), (s * 8.6, -43.6), (s * 7, -42), (s * 6.8, -45)], "q", band=1)
    head.shape([(-5.6, -46), (-4, -49), (-2, -48), (-.4, -45.6), (1.4, -48.6), (4, -49.6), (5.8, -46), (4.6, -41), (2.4, -37.6), (.2, -41), (-2, -38.6), (-4.4, -42)], "p", band=1)     # the wisps, soft and a bit crooked
    head.shape([(1.6, -47), (3.8, -48.4), (4.2, -44), (2.8, -39.6), (1.8, -43)], "o", band=1)
    head.shape([(-4.4, -45.8), (-2.8, -47.4), (-1.8, -43.6), (-2.6, -40.4), (-3.8, -42.6)], "o", band=1)
    head.shape([(-2.6, -32.2), (2.6, -32.2), (2.2, -30.2), (.6, -28.9), (-.6, -28.9), (-2.2, -30.2)], "n", smooth=False, band=1)
    head.ink([(0, -28), (0, -27), (-1, -26), (-2, -26), (1, -26), (2, -26), (-3, -27), (3, -27)], (128, 66, 72))
    for s in (-1, 1):
        for x0, y0, x1, y1 in ((17, -26.6, 25, -28.4), (17, -24.4, 24.6, -24)):       # whiskers
            head.hair([[(s * x0, y0), (s * x1, y1)]], key="w", band=1)
        head.hair([[(s * 21, -40), (s * 22.6, -36)], [(s * 13, -20.6), (s * 14, -18.6)], [(s * 8, -19.6), (s * 8.6, -18)]])
    return {"layers": dict(tail=tail, body=body, **ears, head=head),
            "face": face({}, (10.6, -36.5), -26, -52, cheeks=[17, -27], iris="b", whisk=[26, -26])}


COATS["yuuki"] = {"own": {"q": (166, 158, 184), "c": (255, 248, 234), "z": (255, 248, 234), "m": (255, 252, 244), "n": (56, 36, 51), "R": (226, 96, 138), "B": (238, 112, 152), "Y": (250, 190, 74)}}
COATS["pika"] = {"own": {"q": (234, 190, 114), "c": (255, 244, 222), "z": (238, 198, 126), "m": (255, 250, 236), "n": (65, 37, 42), "R": (92, 146, 220), "B": (120, 170, 232), "Y": (250, 190, 74)}}
COATS["queso"] = {"own": {"c": [(255, 253, 252), (255, 249, 246), (240, 226, 222), (219, 202, 208)], "q": (255, 231, 211), "p": (254, 214, 178), "o": (246, 184, 130), "i": (244, 180, 178), "n": (226, 128, 136), "w": (240, 202, 196)}}
KINDS.update(yuuki=yuuki, pika=pika, queso=queso)


# ------------------------------------------------------------------ the pups
def dog(ear, tail="curl", blaze=2.4, mask="low", spots=(), patch=False, chest=True, baby=False):
    """o coat, c cream, e ears, z blaze, S spots. ear: up (corgi, husky, shiba) or down (beagle, golden, dalmatian)."""
    T = Layer()
    if tail == "curl":
        T.shape([(14, -8), (20, -4), (28, -5), (33, -11), (33, -19), (27, -23.6), (21, -21), (20, -16), (24, -14.6), (20, -12)], "o", vol=(26, -14, 9, 11), add=True)
        T.shape([(20, -26), (36, -26), (36, -17.4), (28, -18), (24, -13), (18, -16)], "c")
        T.hair([[(24, -8), (28, -9)], [(28, -13), (30, -16)]])
    elif tail == "nub":
        T.shape([(14, -10), (20, -7), (25, -9), (25, -14), (20, -16), (14, -14)], "o", vol=(20, -11, 7, 6), add=True)
        T.shape([(21, -18), (28, -18), (28, -6), (22, -8)], "c")
    else:                                                            # a long one, up and wagging
        T.shape([(13, -8), (21, -6), (28, -11), (33, -21), (37, -29, 1), (31, -26), (26, -18), (20, -13), (13, -13)], "o", vol=(25, -16, 11, 13), add=True)
        T.shape([(28, -32), (40, -32), (40, -23), (31, -21)], "c")
        T.hair([[(20, -9), (24, -11)], [(27, -15), (29, -19)]])
    body = Layer()
    body.shape(mir([(0, -28), (10, -27), (15, -19), (18.5, -9), (18, -2), (13, 0), (0, 0)]), "o", vol=(0, -13, 20, 17), add=True)
    if chest:
        body.shape(mir([(0, -30), (10, -28), (11, -18), (9.6, -10), (10, 2), (0, 2)]), "c")
    for x, y, rx, ry in ((-14, -8, 2.4, 2), (13, -13, 2, 2), (-9, -16, 1.8, 1.6), (15, -5, 2, 1.8), (5, -10, 1.6, 1.6), (-4, -5, 1.7, 1.5)):
        body.ell(x, y, rx, ry, "S")
    legs(body, 4.8, 4.2, -12, "c")
    body.hair([[(-14, -5), (-13.4, -9), (-11, -12)], [(14, -5), (13.4, -9), (11, -12)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        if ear == "up":
            q = [(6.4, -46), (11, -57), (18, -65.6, 1), (23, -55), (23.6, -42), (14, -39)]
            i = [(12, -45), (14, -53), (17.8, -59.6, 1), (20.4, -51), (20.6, -43)]
            e.shape(q if s > 0 else flip(q), "e", vol=(s * 15, -48, 10, 18), add=True)
            e.shape(i if s > 0 else flip(i), "i", band=1)
        else:
            q = [(12, -49), (19, -50), (25, -44), (28.4, -34), (28.6, -24), (25, -17.6), (20.4, -19), (18.6, -27), (17.6, -38)]
            e.shape(q if s > 0 else flip(q), "e", vol=(s * 21, -34, 9, 17), add=True)
            e.hair([[(s * 22, -38), (s * 24, -31), (s * 23.6, -25)]])
        ears[n] = e
    head = Layer()
    w = 1 if ear == "up" else .92
    head.shape(mir([(0, -52.4), (10 * w, -51.6), (19 * w, -47), (23.4 * w, -38), (25 * w, -29.6), (21 * w, -22.4), (13, -18.4), (0, -17.4)]), "o", vol=(0, -35, 25 * w, 18), add=True)
    if mask == "low":                                                 # cream cheeks and muzzle
        head.shape(mir([(0, -35), (4, -35.6), (8, -31.4), (15, -30), (20, -31), (28, -31), (26, -14), (0, -12)]), "c")
    elif mask == "face":                                              # a husky's: cream up over the eyes
        head.shape(mir([(0, -36), (3.6, -39), (6, -45), (11, -46.4), (15, -42), (17, -34), (22, -31), (28, -30), (26, -14), (0, -12)]), "c")
    else:
        head.shape(mir([(0, -34), (6, -34), (10, -29), (10.4, -23), (6, -18), (0, -16)]), "c")
    if blaze:
        head.shape(mir([(0, -56), (blaze, -52), (blaze * .7, -42), (blaze * 1.5, -34), (0, -30)]), "z")
    if patch:
        head.ell(-11, -38, 7.4, 8, "S")
    for x, y, rx, ry in ((13, -46, 2.4, 2), (4, -48, 1.8, 1.6), (17, -30, 1.8, 1.6), (-4, -44, 1.6, 1.6), (11, -22, 1.4, 1.2), (-12, -23, 1.5, 1.3)):
        if spots:
            head.ell(x, y, rx, ry, "S")
    head.hair([[(-7, -49), (-6, -46)], [(7, -49), (6, -46)], [(18 * w, -25), (20 * w, -26)], [(-18 * w, -25), (-20 * w, -26)]])
    head.shape(mir([(0, -31.6), (3.2, -31), (3.6, -29), (1.6, -26.8), (0, -26.4)]), "n", vol=(0, -29, 4, 3))
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24), (-3, -25), (3, -25)], (112, 66, 70))
    f = face({}, (10.4 if ear == "up" else 9.6, -36.4), -24, -52, cheeks=[16, -28])
    if ear != "up":
        f["front"] = 1
    return {"layers": dict(tail=T, body=body, **ears, head=head), "face": f}


def blue(A):
    A["face"]["iris"] = "b"
    return A


def _dog(o, c=CREAM, e=None, z=None, S=None, i=(255, 190, 176), n=(48, 32, 44)):
    return {"o": o, "c": c, "e": e or o, "z": z or c, "S": S or o, "i": i, "n": n}


KINDS.update(
    corgi=lambda baby=False: dog("up", "nub"),
    husky=lambda baby=False: blue(dog("up", "curl", blaze=1.6, mask="face")),
    shiba=lambda baby=False: dog("up", "curl", blaze=0, mask="low"),
    beagle=lambda baby=False: dog("down", "long", blaze=2.6, mask="low"),
    golden=lambda baby=False: dog("down", "long", blaze=0, mask="muzzle"),
    dalmatian=lambda baby=False: dog("down", "long", blaze=0, mask="low", spots=True),
)
COATS.update(
    corgi={"own": _dog((240, 150, 66))}, shiba={"own": _dog((232, 142, 74))},
    husky={"own": _dog((124, 130, 154), c=(252, 252, 255), e=(110, 114, 138), z=(252, 252, 255))},
    beagle={"own": _dog((214, 138, 74), e=(166, 96, 54))},
    golden={"own": _dog((244, 198, 116), c=(255, 240, 208), e=(222, 164, 82))},
    dalmatian={"own": _dog((252, 250, 250), c=(252, 250, 250), e=(66, 58, 72), S=(66, 58, 72))},
)


# ------------------------------------------------------------------ friends from the mine
def batpup(baby=False):
    wings = Layer()
    for s in (-1, 1):
        wings.shape(sd(s, [(8, -24), (16, -30), (26, -31), (33, -25), (35.6, -14), (33, -3, 1), (28.4, -8), (24, -2, 1), (19, -7), (14, -1, 1), (10, -8)]), "w", vol=(s * 22, -17, 15, 16), add=True)
        wings.hair([[(s * 14, -26), (s * 24, -16), (s * 24, -4)], [(s * 18, -27), (s * 30, -18), (s * 32.4, -6)]], band=3)
    body = Layer()
    body.shape(mir([(0, -28), (9, -27), (13, -19), (14.6, -10), (12, -3), (7, 0), (0, 0)]), "o", vol=(0, -13, 16, 17), add=True)
    body.shape(mir([(0, -26), (8, -25), (6, -14, 1), (3.6, -15.6), (0, -9, 1)]), "g")
    for s in (-1, 1):
        body.shape(sd(s, [(2, -2.4), (5, -3.8), (9, -3), (10, -1), (8, 0), (3, 0)]), "w", vol=(s * 6, -2, 5, 3), add=True)
    body.hair([[(-10, -12), (-9.4, -9)], [(10, -12), (9.4, -9)], [(-6, -7), (-5, -5)], [(6, -7), (5, -5)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(5, -46), (8, -58), (15, -67), (22, -65), (25, -55), (23.6, -44), (14, -39)]
        i = [(10.4, -46), (12, -56), (16.4, -62), (20.4, -60), (21.6, -52), (20, -44)]
        e.shape(q if s > 0 else flip(q), "o", vol=(s * 15, -52, 11, 15), add=True)
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -51), (10, -50), (18.6, -45), (22.6, -36), (22, -27), (15, -20), (7, -17.6), (0, -17.4)]), "o", vol=(0, -34, 23, 18), add=True)
    head.shape(mir([(0, -33), (6, -33.4), (10, -29), (9.6, -23), (5, -19.6), (0, -19)]), "c")
    head.hair([[(-4, -49), (-3, -45)], [(0, -50), (0, -45)], [(4, -49), (3, -45)], [(-18, -28), (-16, -25)], [(18, -28), (16, -25)]])
    head.shape(mir([(0, -31.4), (2.6, -31), (3, -29), (0, -27.4)]), "n", vol=(0, -29, 4, 3))
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24)], (124, 66, 70))
    return {"layers": dict(tail=wings, body=body, **ears, head=head), "face": face({}, (10.6, -36), -24, -51, cheeks=[15.6, -28], flap=1)}


def mole(baby=False):
    body = Layer()
    body.shape(mir([(0, -44), (13, -42), (22, -33), (26, -20), (25, -8), (18, -1), (0, 0)]), "o", vol=(0, -21, 28, 24), add=True)
    body.hair([[(-20, -12), (-18.6, -8)], [(20, -12), (18.6, -8)], [(-15, -6), (-13.6, -3)], [(15, -6), (13.6, -3)], [(-4, -41), (-3, -37)], [(0, -42), (0, -37)], [(4, -41), (3, -37)]])
    body.shape(mir([(0, -17), (9, -17), (13, -10), (10, -2), (0, 1)]), "c")
    head = Layer()                                                    # the snout, on its own so it can sniff
    head.shape(mir([(0, -31), (6, -30), (10, -25), (9.6, -19), (5, -15.6), (0, -15)]), "c", vol=(0, -23, 11, 9), add=True)
    head.shape(mir([(0, -30), (3.4, -29), (4.4, -26), (2.4, -23.4), (0, -23)]), "n", vol=(0, -26.6, 5, 4))
    head.ink([(0, -22), (0, -21), (-1, -20), (-2, -20), (1, -20), (2, -20), (-3, -21), (3, -21)], (124, 80, 92))
    hands = Layer()
    for s in (-1, 1):
        hands.shape(sd(s, [(14, -13), (19, -17), (26, -16), (31, -11), (32, -5, 1), (28.6, -6), (27, -1.6, 1), (24, -4), (21, -.6, 1), (19, -4), (15.6, -2, 1), (13, -7)]), "p", vol=(s * 22, -9, 10, 8), add=True)
        hands.hair([[(s * 20, -10), (s * 21, -6)], [(s * 25, -11), (s * 26, -7)]], band=2)
    return {"layers": dict(body=body, head=head, feet=hands), "face": face({}, (11, -33), -20, -44, cheeks=[17, -26], small=1)}


def axolotl(baby=False):
    tail = Layer()
    tail.shape([(12, -7), (22, -5), (32, -9), (39, -18), (42, -25, 1), (43, -14), (38, -5), (28, 0), (12, 0)], "f", vol=(28, -9, 16, 10), add=True)
    tail.shape([(12, -4.6), (22, -2.6), (32, -6), (40, -16), (36, -5), (27, -1), (12, -1)], "o")
    body = Layer()
    body.shape(mir([(0, -26), (9, -25), (13, -18), (17, -9), (16.6, -2), (12, 0), (0, 0)]), "o", vol=(0, -12, 18, 16), add=True)
    body.shape(mir([(0, -28), (7, -25), (8.6, -14), (7, -3), (0, -1)]), "c")
    legs(body, 9.6, 3.2, -8, "o")
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):                          # the feathery gills
        e = Layer()
        for q in ([(18, -44), (25, -51), (32, -58, 1), (32.6, -52, 1), (36, -52, 1), (32, -46), (24, -39)],
                  [(20, -37), (29, -40), (38, -42, 1), (36, -37.4, 1), (39, -34, 1), (31, -33), (22, -31)],
                  [(19, -31), (27, -29), (35, -25, 1), (31.6, -23.6, 1), (32, -19.6, 1), (25, -21), (17, -25)]):
            e.shape(q if s > 0 else flip(q), "g", vol=(s * 28, -38, 12, 18), add=True)
        e.hair([[(s * 22, -42), (s * 30, -52)], [(s * 23, -35), (s * 35, -38)], [(s * 21, -28), (s * 31, -23)]], band=0)
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -48), (11, -47.4), (20, -43), (25, -35), (25, -26), (19, -20), (9, -17.6), (0, -17.4)]), "o", vol=(0, -33, 26, 17), add=True)
    head.shape(mir([(0, -28), (12, -28), (21, -28), (26, -24), (20, -14), (0, -12)]), "c")
    for x, y in ((-6, -44), (3, -45), (9, -42), (-13, -41)):
        head.ell(x, y, 1, 1, "d", band=1)
    head.ink([(-6, -27), (-5, -26), (-4, -25), (-3, -25), (-2, -24), (-1, -24), (0, -24), (1, -24), (2, -24), (3, -25), (4, -25), (5, -26), (6, -27)], (186, 84, 112))
    return {"layers": dict(tail=tail, body=body, **ears, head=head), "face": face({}, (13, -33.6), -25, -48, cheeks=[18.6, -26])}


def tortoise(baby=False):
    shell = Layer()
    shell.shape(mir([(0, -48), (13, -46), (24, -37), (30, -23), (32, -11), (28, -6), (0, -5)]), "s", vol=(0, -24, 33, 26), add=True)
    for q in ([(-8, -46), (8, -46), (11, -35), (0, -30), (-11, -35)], [(12, -45), (22, -38), (25, -28), (16, -27), (13, -35)], [(27, -26), (31, -12), (22, -10), (18, -25)]):
        for s in (-1, 1):
            shell.shape(sd(s, q), "t", smooth=False, vol=(0, -26, 33, 26))
    for q in ([(-5, -43.4), (5, -43.4), (7, -36), (0, -33), (-7, -36)],):
        shell.shape(q, "u", smooth=False)
    for s in (-1, 1):
        shell.shape(sd(s, [(14.6, -42), (20.6, -37), (22.6, -30), (17.6, -29.4), (15.4, -35)]), "u", smooth=False)
        shell.shape(sd(s, [(26, -23), (28.6, -14), (23.6, -12.6), (21, -22.4)]), "u", smooth=False)
    shell.shape(mir([(0, -9), (20, -10), (33, -13), (34, -4), (0, -2)]), "r", vol=(0, -9, 33, 6))
    body = Layer()
    for s in (-1, 1):
        body.shape(sd(s, [(12, -12), (18, -14), (25, -11), (26, -3), (24, 0), (13, 0), (11, -5)]), "o", vol=(s * 18, -7, 9, 8), add=True)
        body.hair([[(s * 16, -2), (s * 16, -1)], [(s * 19, -2), (s * 19, -1)], [(s * 22, -2), (s * 22, -1)]], band=3)
    body.shape(mir([(0, -13), (13, -12), (14, -3), (10, 0), (0, 0)]), "c", vol=(0, -7, 16, 9), add=True)
    head = Layer()
    head.shape(mir([(0, -38), (9, -37), (16, -31.6), (18.4, -23), (16.4, -14), (9, -9), (0, -8.4)]), "o", vol=(0, -23, 19, 16), add=True)
    head.shape(mir([(0, -21), (8, -21), (16, -20), (19, -16), (12, -6), (0, -5)]), "c")
    for x, y in ((-6, -34), (4, -35), (9, -32), (-1, -32)):
        head.ell(x, y, 1.2, 1, "d", band=1)
    head.ink([(-1, -21), (1, -21), (-3, -16), (-2, -15), (-1, -15), (0, -15), (1, -15), (2, -15), (3, -16)], (104, 98, 62))
    return {"layers": dict(tail=shell, body=body, head=head), "face": face({}, (9, -25), -16, -38, cheeks=[13, -18])}


def snowleopard(baby=False):
    tail = Layer()
    tail.shape([(13, -7), (22, -2), (32, -2), (40, -9), (42.6, -20), (40, -31), (34, -36), (29.4, -32), (31, -24), (30, -16), (25, -12), (14, -13)], "o", vol=(29, -16, 15, 19), add=True)
    for q in ([(18, -14), (22, -13), (23, 0), (18, 0)], [(29, -14), (33, -11), (37, 0), (31, 0)], [(31, -20), (44, -17), (44, -12), (32, -16)], [(28, -28), (44, -27), (44, -22), (30, -23)]):
        tail.shape(q, "d", smooth=False)
    tail.shape([(26, -40), (44, -40), (44, -32), (28, -30)], "d")
    body = Layer()
    body.shape(mir([(0, -28), (10, -27), (15, -19), (18.5, -9), (18, -2), (13, 0), (0, 0)]), "o", vol=(0, -13, 20, 17), add=True)
    body.shape(mir([(0, -30), (9, -28), (8.6, -18), (6, -10), (0, -8)]), "c")
    legs(body, 4.8, 4.2, -12, "o")
    for x, y in ((-14, -9), (-11, -15), (-15.4, -4), (14, -9), (11, -15), (15.4, -4)):
        body.ell(x, y, 1.9, 1.6, "d")
        body.ell(x, y, .7, .6, "o")
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(9, -46), (10.4, -54), (16, -58.6), (22, -56), (24.4, -48), (23, -41), (15, -38)]
        i = [(13.4, -45), (14.4, -51), (17.4, -53.4), (20.6, -50.6), (20.4, -44)]
        e.shape(q if s > 0 else flip(q), "d", vol=(s * 17, -48, 8, 10), add=True)
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -51.6), (11, -50.6), (20, -45.6), (24.6, -37), (26.6, -28.4, 1), (22, -26.6), (20, -21.6), (12, -18), (0, -17.4)]), "o", vol=(0, -34, 26, 17), add=True)
    head.shape(mir([(0, -34), (5, -33.6), (9, -29), (15, -27.6), (22, -28), (28, -27), (24, -14), (0, -12)]), "c")
    for x, y, r in ((-6, -46, 1.7), (6, -46, 1.7), (0, -42, 1.4), (-12, -44, 1.6), (12, -44, 1.6), (-19, -38, 1.7), (19, -38, 1.7), (-20, -32, 1.3), (20, -32, 1.3)):
        head.ell(x, y, r, r * .85, "d")
    head.shape(mir([(0, -31.6), (3, -31.2), (3, -29.4), (0, -27)]), "n", vol=(0, -29, 4, 3))
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24), (-3, -25), (3, -25)], (120, 84, 100))
    return {"layers": dict(tail=tail, body=body, **ears, head=head), "face": face({}, (11, -36), -24, -51, cheeks=[17, -27], iris="b")}


KINDS.update(batpup=batpup, mole=mole, axolotl=axolotl, tortoise=tortoise, snowleopard=snowleopard)
COATS.update(
    batpup={"own": {"o": (168, 108, 74), "g": (240, 180, 100), "w": (112, 74, 92), "c": (238, 200, 166), "i": (214, 130, 134), "n": (74, 44, 54)}},
    mole={"own": {"o": (120, 108, 146), "c": (206, 188, 210), "p": (246, 176, 184), "n": (242, 134, 158)}},
    axolotl={"own": {"o": (255, 194, 208), "c": (255, 228, 234), "g": (238, 90, 134), "f": (250, 158, 184), "d": (240, 150, 176)}},
    tortoise={"own": {"o": (176, 182, 104), "c": (222, 214, 148), "s": (118, 78, 46), "t": (196, 144, 72), "u": (228, 184, 104), "r": (160, 112, 60), "d": (134, 144, 78)}},
    snowleopard={"own": {"o": (226, 224, 232), "c": (255, 254, 252), "d": (108, 102, 122), "i": (246, 188, 196), "n": (240, 130, 150)}},
)


# ------------------------------------------------------------------ friends the habitats call
def kid(baby=False):
    A = fawn(False)
    tail = Layer()
    tail.shape([(14, -13), (19, -18), (24, -21, 1), (24, -14), (20, -9), (14, -7)], "f", vol=(20, -14, 6, 7), add=True)
    A["layers"]["tail"] = tail
    horns = Layer()
    for s in (-1, 1):
        horns.shape(sd(s, [(3, -54), (4, -62), (8, -69, 1), (9.6, -62), (9, -54)]), "H", vol=(s * 6, -60, 5, 9), add=True)
        horns.hair([[(s * 4.6, -59), (s * 8.4, -60)]], band=2)
    head = A["layers"]["head"]
    head.shape(mir([(0, -62), (3.4, -56), (3, -46), (5, -38), (0, -32)]), "z", vol=(0, -40, 19, 20))
    A["layers"]["tag"] = horns
    return A


def alpaca(baby=False):
    """All fluff: a big round body, a long neck and a mop of curls."""
    body = Layer()
    body.shape(mir([(0, -30), (9, -30), (12, -24), (20, -21), (25, -13), (24, -5), (18, -1), (0, 0)]), "o", vol=(0, -13, 26, 17), add=True)
    legs(body, 5, 3.6, -8, "o", "h", -2.4)
    head = Layer()
    head.shape(mir([(0, -62), (7, -63), (13, -58), (15.4, -50), (15, -40), (14, -30), (15, -21), (8, -17), (0, -16)]), "o", vol=(0, -40, 17, 24), add=True)
    for x, y, r in ((-6, -64, 5.4), (1, -67, 6), (7.4, -63.6, 5.2)):
        head.ell(x, y, r, r, "o", vol=(x, y, r + .4, r + .4), add=True)
    for (L, cs) in ((body, ((-18, -13), (-12, -18), (15, -16), (20, -9), (-21, -7), (-13, -9), (12, -8))), (head, ((-9, -27), (8, -24), (0, -22), (-4, -30), (9, -32), (0, -65), (-6, -62), (7, -62)))):
        for x, y in cs:
            L.hair([[(x - 2, y), (x - 1, y + 1.4), (x + 1, y + 1.4), (x + 2, y)]])
    head.shape(mir([(0, -48), (6, -47), (9.4, -42), (8.6, -36), (4, -33), (0, -32.6)]), "c", vol=(0, -40, 10, 8))
    head.shape(mir([(0, -44), (2.4, -43.6), (2.6, -42), (0, -40.4)]), "n", vol=(0, -42, 3, 2))
    head.ink([(0, -39), (-1, -38), (-2, -38), (1, -38), (2, -38)], (140, 96, 84))
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(9, -58), (13, -68), (19, -72, 1), (19, -62), (15, -54)]
        i = [(12.4, -59), (14.6, -65), (17.4, -68), (16.6, -61), (14, -57)]
        e.shape(q if s > 0 else flip(q), "o", vol=(s * 14, -62, 7, 10), add=True)
        e.shape(i if s > 0 else flip(i), "i", band=1)
        ears[n] = e
    return {"layers": dict(body=body, **ears, head=head), "face": face({}, (9.6, -51), -38, -70, cheeks=[11, -43])}


def seal(baby=False):
    tail = Layer()
    tail.shape([(16, -6), (24, -6), (30, -12), (37, -16, 1), (35, -9), (39, -4, 1), (30, -2), (18, 0)], "o", vol=(27, -7, 12, 8), add=True)
    body = Layer()
    body.shape(mir([(0, -26), (12, -24), (20, -14), (23, -5), (18, 0), (0, 0)]), "o", vol=(0, -11, 24, 15), add=True)
    fl = Layer()
    for s in (-1, 1):
        fl.shape(sd(s, [(13, -11), (20, -10), (27, -5), (30, -1, 1), (22, 0), (15, -3)]), "o", vol=(s * 21, -6, 9, 6), add=True)
        fl.hair([[(s * 22, -3), (s * 25, -2)]], band=2)
    head = Layer()
    head.shape(mir([(0, -51), (12, -50), (21, -44), (25.6, -35), (25, -25), (18, -17.6), (8, -15.4), (0, -15)]), "o", vol=(0, -33, 26, 19), add=True)
    for s in (-1, 1):
        head.ell(s * 4.6, -25, 5.4, 4.4, "c", vol=(s * 4.6, -25, 5.8, 4.8))
        head.ink([(s * 7, -26), (s * 9, -24), (s * 6, -23)], (166, 160, 186))
    head.shape(mir([(0, -31), (3.6, -30.4), (3.8, -28.6), (1.4, -26.8), (0, -26.6)]), "n", vol=(0, -29, 4, 3))
    head.ink([(0, -26), (0, -25), (-1, -24), (-2, -24), (1, -24), (2, -24)], (104, 92, 116))
    head.hair([[(-4, -49), (-3, -47)], [(3, -49), (4, -47)]])
    return {"layers": dict(tail=tail, body=body, head=head, feet=fl), "face": face({}, (12, -34), -24, -51, cheeks=[19, -26])}


def penguin(baby=False):
    body = Layer()
    body.shape(mir([(0, -34), (12, -32), (18.6, -22), (20.6, -11), (17, -3), (10, 0), (0, 0)]), "o", vol=(0, -15, 22, 19), add=True)
    body.shape(mir([(0, -32), (9, -30), (13, -20), (13.4, -9), (8, -2), (0, -1)]), "c")
    for s in (-1, 1):
        body.shape(sd(s, [(3, -3), (7, -4.6), (12, -3.6), (13.6, -1.2), (12, 0), (4, 0)]), "b", vol=(s * 8, -2, 6, 3), add=True)
    wings = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(15, -30), (20, -28), (25, -20), (28, -10, 1), (23, -8), (18, -14)]
        e.shape(q if s > 0 else flip(q), "w", vol=(s * 21, -20, 8, 12), add=True)
        wings[n] = e
    head = Layer()
    head.shape(mir([(0, -58), (11, -56.6), (20, -50), (23.4, -41), (22, -31), (15, -25), (0, -23.6)]), "k", vol=(0, -41, 24, 18), add=True)
    for s in (-1, 1):
        head.ell(s * 9.4, -38, 11, 11.4, "c", vol=(0, -40, 24, 18))
    head.shape(mir([(0, -36), (4, -34.6), (2.6, -31.4), (0, -29.4, 1)]), "b", vol=(0, -33, 5, 4))
    head.hair([[(-2, -58), (-3, -55)], [(2, -57), (1, -54)]], band=0)
    return {"layers": dict(body=body, **wings, head=head), "face": face({}, (10.6, -40), -31, -58, cheeks=[15, -32], beak=1)}


def sloth(baby=False):
    body = Layer()
    body.shape(mir([(0, -28), (12, -27), (18, -18), (20.6, -9), (18, -2), (12, 0), (0, 0)]), "o", vol=(0, -13, 22, 17), add=True)
    body.shape(mir([(0, -24), (8, -22), (11, -12), (8, -3), (0, -2)]), "l")
    body.hair([[(-15, -14), (-16, -9)], [(-12, -8), (-13, -4)], [(15, -14), (16, -9)], [(12, -8), (13, -4)], [(-3, -18), (-3, -14)], [(3, -15), (3, -11)]])
    arms = Layer()                                                     # a hug for itself
    for s in (-1, 1):
        arms.shape(sd(s, [(14, -23), (19, -17), (17, -9), (8, -5.6), (1, -8), (1.4, -12), (8, -12.4), (11.6, -17)]), "o", vol=(s * 11, -14, 10, 10), add=True)
        arms.shape(sd(s, [(4.4, -13.4), (4.4, -4), (-1, -4), (-1, -13.4)]), "e", smooth=False)
        arms.hair([[(s * 14, -16), (s * 13, -11)]])
    arms.hair([[(0, -13), (0, -5)]], band=3)
    head = Layer()
    head.shape(mir([(0, -52), (11, -51), (20, -45), (24, -36), (23.6, -26), (16, -19), (0, -17)]), "o", vol=(0, -34, 25, 19), add=True)
    head.shape(mir([(0, -46), (9, -45.6), (17, -40), (19.6, -31), (15, -22.6), (6, -19.6), (0, -19.4)]), "c", vol=(0, -33, 21, 15))
    for s in (-1, 1):
        head.shape(sd(s, [(4.6, -38), (9, -41), (15, -38), (22, -31), (18, -29.4), (11, -31.6), (6, -33)]), "m")
    head.hair([[(-6, -51), (-8, -47)], [(0, -51), (-1, -47)], [(5, -51), (5, -47)], [(11, -49), (13, -46)]])
    head.shape(mir([(0, -31.6), (3.4, -31), (3.4, -29), (0, -27.4)]), "n", vol=(0, -29, 4, 3))
    head.ink([(-5, -26), (-4, -25), (-3, -24), (-2, -24), (-1, -24), (0, -24), (1, -24), (2, -24), (3, -24), (4, -25), (5, -26)], (124, 82, 74))
    return {"layers": dict(body=body, head=head, feet=arms), "face": face({}, (10, -35.6), -25, -52, cheeks=[15, -27], slow=1)}


def duckling(baby=False):
    tail = Layer()
    tail.shape([(12, -10), (20, -12), (26, -18, 1), (26, -11), (21, -5), (13, -3)], "o", vol=(20, -10, 8, 8), add=True)
    body = Layer()
    body.shape(mir([(0, -26), (10, -25), (17, -18), (20, -9), (15, -2), (0, -1)]), "o", vol=(0, -12, 21, 15), add=True)
    body.shape(mir([(0, -24), (7, -22), (10, -12), (7, -3), (0, -2)]), "c")
    for s in (-1, 1):
        body.shape(sd(s, [(3, -2.6), (7, -4), (11.4, -3), (13, -1), (11, 0), (4, 0)]), "b", vol=(s * 8, -2, 6, 3), add=True)
    wings = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        q = [(13, -21), (18, -19), (23, -12), (24, -6, 1), (18, -6), (14, -12)]
        e.shape(q if s > 0 else flip(q), "w", vol=(s * 18, -13, 7, 9), add=True)
        wings[n] = e
    head = Layer()
    head.shape(mir([(0, -51), (10, -50), (18, -44), (21, -35), (19, -25), (12, -19.4), (0, -18)]), "o", vol=(0, -34, 22, 17), add=True)
    head.shape([(-1, -50), (-3, -56), (-1, -60, 1), (1, -56), (4, -59, 1), (4, -53), (3, -50)], "o", vol=(0, -54, 5, 6), add=True)
    head.shape(mir([(0, -34), (5.4, -33), (9, -29.6), (6, -26.6), (0, -25.6)]), "b", vol=(0, -31, 9, 5))
    head.hair([[(-7, -29.6), (-3, -28.6), (3, -28.6), (7, -29.6)]], band=3)
    head.hair([[(-1.4, -32), (-1.4, -32)], [(1.4, -32), (1.4, -32)]], band=3)
    return {"layers": dict(tail=tail, body=body, **wings, head=head), "face": face({}, (10, -38), -28, -51, cheeks=[15, -30], beak=1)}


def capybara(baby=False):
    body = Layer()
    body.shape(mir([(0, -28), (13, -27), (21, -19), (24.6, -9), (23, -2), (16, 0), (0, 0)]), "o", vol=(0, -13, 26, 17), add=True)
    legs(body, 6, 4.6, -10, "o", "s", -3)
    body.hair([[(-18, -12), (-17, -8)], [(18, -12), (17, -8)], [(-14, -18), (-13, -14)], [(14, -18), (13, -14)]])
    ears = {}
    for n, s in (("earl", -1), ("earr", 1)):
        e = Layer()
        e.ell(s * 16.6, -51, 4.6, 5, "s", vol=(s * 16.6, -51, 5, 5.4), add=True)
        e.ell(s * 16.6, -50, 2.2, 2.6, "i", band=1)
        ears[n] = e
    head = Layer()
    head.shape(mir([(0, -52), (12, -51.4), (20, -47), (23, -38), (24, -27), (20, -19), (10, -16.6), (0, -16.4)]), "o", vol=(0, -34, 25, 19), add=True)
    head.shape(mir([(0, -36), (9, -35), (15, -29), (15, -21), (9, -17), (0, -16)]), "l", vol=(0, -28, 17, 12))
    head.hair([[(-5, -50), (-4, -46)], [(0, -51), (0, -46)], [(5, -50), (4, -46)]])
    for s in (-1, 1):
        head.shape(sd(s, [(3, -31.4), (6, -32), (7, -29.6), (4.4, -28.4)]), "n", band=1)
    head.ink([(0, -26), (0, -25), (0, -24), (-1, -23), (-2, -23), (-3, -23), (1, -23), (2, -23), (3, -23), (-4, -24), (4, -24)], (92, 54, 48))
    return {"layers": dict(body=body, **ears, head=head), "face": face({}, (13.4, -39), -23, -52, cheeks=[18.6, -30], slow=1)}


KINDS.update(kid=kid, alpaca=alpaca, seal=seal, penguin=penguin, sloth=sloth, duckling=duckling, capybara=capybara,
             cottontail=bunny, hoglet=hedgehog)
COATS.update(
    kid={"own": {"f": (200, 128, 84), "c": (255, 240, 224), "w": (255, 248, 238), "S": (200, 128, 84), "R": (200, 128, 84), "Q": (200, 128, 84), "z": (255, 248, 238), "i": (255, 190, 176), "n": (92, 56, 60), "h": (92, 60, 62), "H": (232, 214, 184)}},
    alpaca={"own": {"o": (255, 246, 230), "c": (240, 214, 180), "h": (150, 112, 96), "i": (255, 200, 188), "n": (110, 70, 70)}},
    seal={"own": {"o": (244, 246, 254), "c": (255, 255, 255), "n": (72, 60, 84)}},
    penguin={"own": {"o": (178, 188, 212), "c": (252, 252, 255), "k": (66, 68, 92), "w": (146, 156, 184), "b": (246, 168, 70)}},
    sloth={"own": {"o": (176, 138, 104), "l": (208, 174, 136), "c": (250, 228, 194), "m": (120, 82, 68), "e": (122, 88, 74), "n": (72, 46, 52)}},
    duckling={"own": {"o": (255, 218, 100), "c": (255, 236, 160), "w": (246, 192, 72), "b": (246, 146, 60)}},
    capybara={"own": {"o": (184, 128, 82), "l": (206, 154, 106), "s": (128, 82, 62), "i": (150, 92, 78), "n": (82, 50, 50)}},
    cottontail={"own": _bunny((198, 152, 112), bib=(246, 228, 204), muzzle=(246, 228, 204), inner=(248, 182, 172), nose=(214, 110, 120), haunch=(178, 130, 92), tip=(150, 106, 78))},
    hoglet={"own": _hog((250, 222, 206), (255, 246, 236), (255, 236, 220))},
)


def flower():
    """An Everbloom blossom, for the shiny coats' fur."""
    rows = [".PP.PP.", "PWWPWWP", "PWyYyWP", ".PYYYP.", "PWyYyWP", "PWWPWWP", ".PP.PP."]
    col = {"P": (240, 128, 168), "W": (255, 246, 250), "Y": (250, 196, 72), "y": (255, 226, 130)}
    im = Image.new("RGBA", (7, 7))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in col:
                im.putpixel((x, y), col[ch] + (255,))
    return im


ORDER_FRONT = ["tail", "body", "tag", "head", "earl", "earr", "bow", "feet"]


def bloom_at(F):
    """Where the blossom sits: over one eye, on the brow."""
    if F.get("big"):
        return CX - 3, FLOOR + F["top"] + 1
    return CX + F["eyes"][1][0] - 2, FLOOR + F["top"] + 2


def compose(kind, coat, baby=False, mood="open", mouth=None):
    """The whole animal in one picture, for looking at (the game does this itself)."""
    A, pal, B = KINDS[kind](baby), COATS[kind][coat], bits()
    im = Image.new("RGBA", (W, H))
    order = ORDER if not A["face"].get("front") else ORDER_FRONT
    for n in order + (["lid"] if mood in ("closed", "joy") else []):
        if n in A["layers"]:
            im.alpha_composite(A["layers"][n].image(pal, line=n != "lid"))
    F = A["face"]
    if coat == "bloom":
        im.alpha_composite(flower(), bloom_at(A["face"]))
    e = B[("owl_" if A["face"].get("big") else "eye_") + mood + (F.get("iris", "") if mood == "open" else "")]
    if F.get("cheeks"):
        for s in (-1, 1):
            b = B["blush"]
            im.alpha_composite(b, (round(CX + s * F["cheeks"][0] - b.width / 2), FLOOR + F["cheeks"][1]))
    for x, y in F["eyes"]:
        im.alpha_composite(e, (CX + x - e.width // 2, FLOOR + y - e.height // 2))
    if mouth:
        m = B["mouth_" + mouth]
        im.alpha_composite(m, (CX - m.width // 2, FLOOR + F["mouth"][1] - 1))
    return im


def sheet(rows, out, z=5, bg=(150, 200, 104)):
    S = Image.new("RGB", (max(len(r) for r in rows) * W * z, len(rows) * H * z), bg)
    for j, r in enumerate(rows):
        for i, a in enumerate(r):
            im = compose(*a) if isinstance(a, tuple) else compose(**a)
            S.paste(im.resize((W * z, H * z), 0), (i * W * z, j * H * z), im.resize((W * z, H * z), 0))
    S.save(out)


if __name__ == "__main__":
    pass
