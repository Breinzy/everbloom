"""The rig behind the big close-up animals (bigpals.py): shapes given as smooth
outlines, turned into crisp pixels, shaded in clean bands from the top left and
wrapped in one dark warm line.

An animal is a few layers, each its own sprite, so the game can move them on
their own (cuddle.js): tail, body, ears, head. Its face (eyes, an open mouth) is
drawn on top by the game, from the shared bits in bits().

Coordinates: x is 0 down the animal's middle, y is 0 at its feet and goes up
into minus numbers. A layer may be drawn through a transform, which is how a
baby gets a smaller body and a rounder head from the same drawing.
"""
from PIL import Image, ImageDraw

W, H, CX, FLOOR = 92, 80, 46, 78          # the canvas every layer shares, and where 0,0 sits on it
INK = (58, 34, 50)
SS = 8


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def lum(c):
    return .3 * c[0] + .59 * c[1] + .11 * c[2]


def ramp(c):
    """Light, base, shade, deep: lights go warm, shades go plum (whites go lilac)."""
    if isinstance(c, list):
        return c
    L = lum(c)
    if c[2] > c[0] + 6 and L <= 225:                              # cool coats: cool lights, blue shades
        return [mix(c, (232, 238, 255), .34 if L >= 80 else .24), c, mix(c, (58, 48, 104), .3), mix(c, (36, 26, 70), .5)]
    if L > 225:
        return [mix(c, (255, 255, 255), .7), c, mix(c, (204, 190, 214), .5), mix(c, (170, 152, 194), .7)]
    if L < 80:
        return [mix(c, (176, 160, 196), .26), c, mix(c, (24, 12, 30), .38), mix(c, (18, 8, 24), .62)]
    return [mix(c, (255, 240, 196), .38), c, mix(c, (124, 44, 78), .27), mix(c, (86, 28, 66), .48)]


def spline(pts, n=10):
    """A closed smooth curve through the points (Catmull-Rom). A point given as
    (x, y, 1) is a sharp corner."""
    out, N = [], len(pts)
    for i in range(N):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % N], pts[(i + 2) % N]
        c1 = len(p1) > 2 and p1[2]
        c2 = len(p2) > 2 and p2[2]
        t1 = (0, 0) if c1 else ((p2[0] - p0[0]) / 2, (p2[1] - p0[1]) / 2)
        t2 = (0, 0) if c2 else ((p3[0] - p1[0]) / 2, (p3[1] - p1[1]) / 2)
        for j in range(n):
            t = j / n
            h1, h2, h3, h4 = 2 * t ** 3 - 3 * t ** 2 + 1, -2 * t ** 3 + 3 * t ** 2, t ** 3 - 2 * t ** 2 + t, t ** 3 - t ** 2
            out.append((h1 * p1[0] + h2 * p2[0] + h3 * t1[0] + h4 * t2[0], h1 * p1[1] + h2 * p2[1] + h3 * t1[1] + h4 * t2[1]))
    return out


def mir(half):
    """Half an outline (top middle down the right side to bottom middle), made whole."""
    left = [(-p[0],) + tuple(p[1:]) for p in reversed(half) if abs(p[0]) > .01]
    return list(half) + left


def flip(pts):
    return [(-p[0],) + tuple(p[1:]) for p in pts]


class Layer:
    """One sprite of the animal: a silhouette, coloured in regions, shaded in bands."""

    def __init__(self, sx=1, sy=None, about=(0, 0), move=(0, 0)):
        self.key, self.band = {}, {}
        self.t = (sx, sy or sx, about, move)
        self.marks = []

    def at(self, x, y):
        sx, sy, (ax, ay), (mx, my) = self.t
        return ax + (x - ax) * sx + mx, ay + (y - ay) * sy + my

    def raster(self, pts):
        im = Image.new("L", (W * SS, H * SS))
        q = [((x + CX) * SS, (y + FLOOR) * SS) for x, y in (self.at(p[0], p[1]) for p in pts)]
        ImageDraw.Draw(im).polygon(q, fill=255)
        im = im.resize((W, H), Image.BOX)
        px = im.load()
        return {(x, y) for y in range(FLOOR) for x in range(W) if px[x, y] >= 128}      # nothing goes below the floor

    def shape(self, pts, key, vol=None, add=False, smooth=True, over=None, band=None, hard=1.0):
        """Paint a shape. add: it's part of the silhouette; otherwise it only marks
        what's there (over: only over these colours). vol: (cx, cy, rx, ry), the
        round thing it's painted on, for its light; the last one given carries on."""
        cells = self.raster(spline(pts) if smooth else pts)
        if vol:
            (cx, cy), sx, sy = self.at(vol[0], vol[1]), self.t[0], self.t[1]
            self.vol = (cx, cy, vol[2] * sx, vol[3] * sy)
        for c in cells:
            if not add and (c not in self.key or (over and self.key[c] not in over)):
                continue
            self.key[c] = key
            if band is not None:
                self.band[c] = band
            elif vol or add or c not in self.band:
                cx, cy, rx, ry = self.vol
                nx, ny = (c[0] + .5 - CX - cx) / rx, (c[1] + .5 - FLOOR - cy) / ry
                # a round thing lit from the top left: a crescent of light, a crescent of shade
                li, sh = (nx - .20) ** 2 + (ny - .26) ** 2, (nx + .16) ** 2 + (ny + .24) ** 2
                self.band[c] = (0 if li > 1.02 / hard and nx * .5 + ny < -.12 else
                                (2 if sh < 1.42 else 3) if sh > 1.0 / hard and nx * .5 + ny > .1 else 1)
        return self

    def ell(self, cx, cy, rx, ry, key, **kw):
        k = .5523
        pts = []
        import math
        for i in range(28):
            a = i / 28 * math.tau
            pts.append((cx + math.cos(a) * rx, cy + math.sin(a) * ry))
        return self.shape(pts, key, smooth=False, **kw)

    def dots(self, cells, key=None, band=None):
        """Single pixels, in the animal's coordinates."""
        for x, y in cells:
            a, b = self.at(x, y)
            c = (round(a + CX), round(b + FLOOR))
            if c in self.key:
                if key:
                    self.key[c] = key
                if band is not None:
                    self.band[c] = band
        return self

    def hair(self, strokes, band=2, key=None):
        """Little strokes of fur: each a run of points joined by pixels."""
        for s in strokes:
            for (x0, y0), (x1, y1) in zip(s, s[1:]):
                n = max(1, round(max(abs(x1 - x0), abs(y1 - y0))))
                self.dots([(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) for i in range(n + 1)], key, band)
        return self

    def under(self, dy=2, band=2):
        """A soft edge of shade along the bottom of the layer."""
        for (x, y) in list(self.key):
            if any((x, y + d) not in self.key for d in range(1, dy + 1)):
                self.band[(x, y)] = max(self.band[(x, y)], band)
        return self

    def cut(self, pts, smooth=True):
        for c in self.raster(spline(pts) if smooth else pts):
            self.key.pop(c, None)
            self.band.pop(c, None)
        return self

    def image(self, pal, ink=INK, line=True):
        im = Image.new("RGBA", (W, H))
        ramps = {k: ramp(v) for k, v in pal.items()}
        for c, k in self.key.items():
            x, y = c
            if 0 <= x < W and 0 <= y < H:
                im.putpixel(c, tuple(ramps[k][min(3, self.band[c])]) + (255,))
        if line:
            for (x, y) in self.key:
                for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    n = (x + d[0], y + d[1])
                    if n not in self.key and 0 <= n[0] < W and 0 <= n[1] < H:
                        im.putpixel(n, tuple(ink) + (255,))
        for (x, y), col in self.marks:
            a, b = self.at(x, y)
            im.putpixel((round(a + CX), round(b + FLOOR)), tuple(col) + (255,))
        return im

    def ink(self, cells, col=INK):
        self.marks += [(c, col) for c in cells]
        return self


# ------------------------------------------------------------------ the face bits the game draws on top
EYE = {"k": (46, 26, 42), "w": (255, 255, 255), "g": (122, 84, 104), "p": (240, 112, 156), "P": (255, 200, 218),
       "t": (240, 128, 140), "T": (214, 88, 112), "b": (88, 170, 226), "y": (248, 196, 72), "Y": (255, 232, 140), "s": (214, 150, 40)}
BITS = {
    # an eye: tall, dark and shiny
    "eye_open": [".kkkk.", "kwwkkk", "kwwkkk", "kwwkkk", "kkkkgk", "kkkggk", ".kkkk."],
    "eye_up": [".kwwk.", "kkwwkk", "kkkkkk", "kkkkkk", "kkkkgk", "kkkggk", ".kkkk."],
    "eye_left": [".kkkk.", "wwkkkk", "wwkkkk", "wkkkkk", "kkkgkk", "kkggkk", ".kkkk."],
    "eye_right": [".kkkk.", "kkkwwk", "kkkwwk", "kkkkwk", "kkkkkg", "kkkkgg", ".kkkk."],
    "eye_openb": [".kkkk.", "kwwkkk", "kwwkkk", "kwwkkk", "kkkkbk", "kkkbbk", ".kkkk."],       # with a little blue in them
    "eye_closed": ["k....k", "kk..kk", ".kkkk."],
    "eye_joy": [".kkkk.", "kk..kk", "k....k"],
    "eye_love": [".pp.pp.", "pPPpppp", "pPppppp", ".ppppp.", "..ppp..", "...p..."],
    "eye_wow": [".kkkk.", "kwwwwk", "kwkkwk", "kwkkwk", "kwwwwk", ".kkkk."],
    # an owl's: big round pupils in the yellow
    "owl_open": [".kkkkk.", "kkkkkkk", "kwwkkkk", "kwwkkkk", "kkkkkkk", "kkkkkgk", ".kkgg.."],
    "owl_closed": ["k.......k", "kk.....kk", ".kkkkkkk."],
    "owl_joy": [".kkkkkkk.", "kk.....kk", "k.......k"],
    # a mouth: open for a bite, a happy one, chewing
    "mouth_open": [".kkkkk.", "kTTTTTk", "kTtttTk", ".kTTTk.", "..kkk.."],
    "mouth_joy": ["kkkkk", "kTttk", ".kTk.", "..k.."],
    "mouth_chew": [".kkk.", "k...k"],
    "tongue": ["tt", "tt", "Tt"],
    "blush": [".ppp.", "ppppp", ".ppp."],
}


def bits():
    out = {}
    for n, rows in BITS.items():
        im = Image.new("RGBA", (max(len(r) for r in rows), len(rows)))
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch != ".":
                    im.putpixel((x, y), EYE[ch] + (105 if n == "blush" else 255,))
        out[n] = im
    return out
