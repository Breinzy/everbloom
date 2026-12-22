"""Backdrops for the close-up care screen (game/zone/cuddle.js), at an animal's own eye level:
somewhere soft to sit, with its home behind it. Paler and softer than the animals, with no
dark outlines, so whoever's in front always stands out. The animal's feet are at FEET.

    python3 -m world.bigscenes out.png     a sheet of them all, to look at
"""
import math
import random
import sys

from PIL import Image

W, H, FEET = 96, 124, 104


def mix(a, b, k):
    return tuple(int(round(a[i] + (b[i] - a[i]) * k)) for i in range(3))


class Pic:
    def __init__(self, w=W, h=H, c=(0, 0, 0)):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w, h), c + (255,))
        self.px = self.im.load()

    def dot(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[x, y] = tuple(c) + (255,)

    def get(self, x, y):
        return self.px[max(0, min(self.w - 1, int(x))), max(0, min(self.h - 1, int(y)))][:3]

    def rect(self, x0, y0, x1, y1, c):
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                self.dot(x, y, c)

    def bands(self, y0, y1, cols):
        """A sky: bands of colour, with a broken edge between each two."""
        n = len(cols)
        for y in range(y0, y1):
            f = (y - y0) / max(1, y1 - y0) * n
            i = min(n - 1, int(f))
            for x in range(self.w):
                k = i + 1 if i < n - 1 and f - i > .72 and (x + y) % 2 == 0 else i
                self.dot(x, y, cols[k])

    def balls(self, bs, ramp, flat=1.0, ink=None, light=(-.55, -.75, .5)):
        """A soft lump made of balls (x, y, r): a bush, a cloud, hay, a rock. ramp: 4 tones, light to dark."""
        cells = {}
        x0 = int(min(b[0] - b[2] for b in bs)) - 1
        x1 = int(max(b[0] + b[2] for b in bs)) + 2
        y0 = int(min(b[1] - b[2] for b in bs)) - 1
        y1 = int(max(b[1] + b[2] for b in bs)) + 2
        n = math.sqrt(sum(v * v for v in light))
        for y in range(y0, y1):
            for x in range(x0, x1):
                best = None
                for bx, by, r in bs:
                    dx, dy = (x - bx) / r, (y - by) / (r * flat)
                    d = dx * dx + dy * dy
                    if d <= 1:
                        z = math.sqrt(1 - d)
                        key = z * r - by * .02
                        if best is None or key > best[0]:
                            best = (key, (dx * light[0] + dy * light[1] + z * light[2]) / n)
                if best:
                    v = best[1]
                    cells[x, y] = 0 if v > .8 else 1 if v > .38 else 2 if v > -.12 else 3
        for (x, y), t in cells.items():
            self.dot(x, y, ramp[t])
        if ink:
            for (x, y) in cells:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + dx, y + dy) not in cells:
                        self.dot(x + dx, y + dy, ink)
        return cells

    def poly(self, pts, c):
        n = len(pts)
        for y in range(int(min(p[1] for p in pts)), int(max(p[1] for p in pts)) + 1):
            xs = []
            for i in range(n):
                (ax, ay), (bx, by) = pts[i], pts[(i + 1) % n]
                if (ay <= y + .5) != (by <= y + .5):
                    xs.append(ax + (y + .5 - ay) / (by - ay) * (bx - ax))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(math.ceil(a - .5)), int(math.floor(b - .5)) + 1):
                    self.dot(x, y, c)

    def ell(self, cx, cy, rx, ry, c):
        for y in range(int(cy - ry), int(cy + ry) + 2):
            for x in range(int(cx - rx), int(cx + rx) + 2):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    self.dot(x, y, c)

    def shade(self, cx, cy, rx, ry, col, k):
        for y in range(int(cy - ry), int(cy + ry) + 2):
            for x in range(int(cx - rx), int(cx + rx) + 2):
                if 0 <= x < self.w and 0 <= y < self.h and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    self.dot(x, y, mix(self.get(x, y), col, k))


SKY = [(178, 222, 240), (194, 230, 242), (212, 238, 242), (232, 246, 240)]
GRASS = [(178, 222, 118), (158, 208, 106), (138, 192, 98), (112, 170, 88)]
FAR = [(172, 212, 186), (152, 198, 176), (134, 184, 168)]
LEAF = [(150, 204, 108), (116, 178, 94), (88, 150, 84), (68, 124, 78)]
WOOD = [(222, 176, 122), (198, 146, 98), (168, 116, 80), (132, 88, 68)]
HAY = [(252, 228, 146), (242, 206, 112), (220, 174, 88), (186, 138, 72)]


def ground(p, y0, cols=GRASS, seed=1, wave=1.6, tuft=True, flowers=None):
    """The ground from a soft horizon at y0 down: big pale pools of light, tufts, a few flowers."""
    r = random.Random(seed)
    for x in range(p.w):
        lip = y0 + math.sin(x * .07 + seed) * wave + math.sin(x * .19 + seed * 2) * wave * .4
        for y in range(int(lip), p.h):
            b = math.sin(x * .055 + 1.5 * math.sin(y * .05 + seed)) + math.sin(y * .085 - x * .03 + seed * 1.7)
            c = cols[0] if y < lip + 1 else mix(cols[0], cols[1], .45) if b > 1.05 else mix(cols[1], cols[2], .55) if b < -1.2 else cols[1]
            p.dot(x, y, c)
    if tuft:
        for _ in range(int(p.w * .5)):
            x, y = r.randrange(2, p.w - 3), r.randrange(int(y0) + 6, p.h - 2)
            k = .5 + .5 * (y - y0) / (p.h - y0)
            for dx, dy in ((0, 0), (0, -1), (1, -1)) if k > .72 else ((0, 0), (1, -1)):
                p.dot(x + dx * (1 if r.random() < .5 else -1), y + dy, mix(cols[1], cols[2], .9 if dy else .6))
    for c in flowers or []:
        for _ in range(3):
            x, y = r.randrange(3, p.w - 4), r.choice([r.randrange(int(y0) + 5, int(y0) + 22), r.randrange(p.h - 14, p.h - 3)])
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                p.dot(x + dx, y + dy, c)
            p.dot(x, y, (255, 226, 130))


def cloud(p, x, y, s=1.0, ramp=((255, 255, 255), (250, 253, 254), (232, 243, 248), (218, 234, 242))):
    p.balls([(x - 7 * s, y + 1, 4 * s), (x, y - 1.5 * s, 6 * s), (x + 7 * s, y + 1, 4.4 * s), (x + 12 * s, y + 2.4, 2.6 * s)], ramp, .72)


def bush(p, x, y, s=1.0, ramp=LEAF, seed=0):
    r = random.Random(seed)
    p.balls([(x + (i - 2) * 4.4 * s, y - r.uniform(0, 3) * s - (4 * s if i in (1, 2, 3) else 0), r.uniform(4.4, 6.2) * s) for i in range(5)], ramp, .9)
    for _ in range(int(9 * s)):
        a, b = x + r.uniform(-9, 9) * s, y - r.uniform(-1, 9) * s
        p.dot(a, b, ramp[0]); p.dot(a + 1, b, ramp[0])


def trees(p, y, seed, ramp=FAR, h=13):
    """A soft far treeline."""
    r = random.Random(seed)
    for x in range(-3, p.w + 6, 7):
        s = r.uniform(5.4, 8)
        p.balls([(x, y - r.uniform(2, h * .5), s), (x + 4, y - 1, s * .9)], [ramp[0], ramp[1], ramp[1], ramp[2]])


def rail(p, y, x0=0, x1=None, posts=16, off=6, ramp=WOOD, tall=15):
    x1 = p.w if x1 is None else x1
    for dy in (3, 9):
        for x in range(x0, x1):
            p.dot(x, y - tall + dy, ramp[0]); p.dot(x, y - tall + dy + 1, ramp[1]); p.dot(x, y - tall + dy + 2, ramp[2])
    for x in range(x0 + off, x1, posts):
        for yy in range(y - tall, y + 1):
            for i in range(4):
                p.dot(x + i, yy, ramp[0] if i == 0 else ramp[1] if i < 3 else ramp[2])
        for i in range(4):
            p.dot(x + i, y - tall, ramp[0]); p.dot(x + i, y + 1, mix(p.get(x + i, y + 1), ramp[3], .35))


def hay(p, x, y, w=26, h=16, seed=3):
    r = random.Random(seed)
    for yy in range(h):
        for xx in range(w):
            if (yy in (0, h - 1)) and xx in (0, w - 1):
                continue
            t = 0 if yy < 3 else 1 if yy < h * .62 else 2
            if xx > w - 4:
                t = min(3, t + 1)
            p.dot(x + xx, y - h + yy, HAY[t])
    for _ in range(int(w * h * .13)):
        xx, yy = r.randrange(1, w - 4), r.randrange(1, h - 1)
        c = HAY[r.choice([0, 2, 2])]
        for i in range(r.randrange(2, 4)):
            p.dot(x + xx + i, y - h + yy, c)
    for xx in (w // 4, w * 3 // 4):
        for yy in range(h):
            p.dot(x + xx, y - h + yy, (232, 142, 126))
    for xx in range(-1, w + 1, 3):
        p.dot(x + xx, y, HAY[1])


def fern(p, x, y, n=5, L=13, ramp=LEAF, flip=1):
    for i in range(n):
        a = math.pi * (.5 + (i - (n - 1) / 2) * .2) + .1 * flip
        for k in range(L):
            f = k / L
            px_, py_ = x + math.cos(a) * k, y - math.sin(a) * k + f * f * 5
            p.dot(px_, py_, ramp[2])
            if k > 2 and k % 2 == 0:
                w = (1 - f) * 3.4
                for j in range(1, int(w) + 1):
                    p.dot(px_ - j, py_ + j * .5, ramp[1] if i % 2 else ramp[0]); p.dot(px_ + j, py_ + j * .5, ramp[1])


def toadstool(p, x, y, s=1.0, cap=((250, 150, 140), (232, 104, 108), (196, 76, 92))):
    for yy in range(int(5 * s)):
        for i in range(int(3 * s)):
            p.dot(x - 1 + i, y - yy, (255, 246, 230) if i < 2 * s - .6 else (228, 208, 196))
    for yy in range(int(5 * s)):
        w = [3, 5, 6, 7, 7][min(4, int(yy / s))] * s
        for i in range(int(-w), int(w) + 1):
            p.dot(x + i, y - 9 * s + yy, cap[0] if i < -w * .3 and yy < 3 * s else cap[2] if i > w * .55 else cap[1])
    for dx, dy in ((-3, -6), (1, -8), (4, -6)):
        p.dot(x + dx * s, y + dy * s, (255, 244, 236)); p.dot(x + dx * s + 1, y + dy * s, (255, 244, 236))


# ------------------------------------------------------------------ the places
def green():
    """The ranch's green: the barn far off, the fence, the sky."""
    p = Pic(); p.bands(0, 50, SKY)
    cloud(p, 20, 13, 1.1); cloud(p, 72, 22, .8)
    trees(p, 47, 4)
    p.poly([(6, 48), (6, 33), (14, 25), (26, 25), (34, 33), (34, 48)], (220, 128, 112))                    # the barn
    p.poly([(4, 34), (13.4, 23), (26.6, 23), (36, 34), (33, 34), (25.6, 26), (14.4, 26), (7, 34)], (150, 96, 96))
    p.rect(15, 37, 25, 48, (244, 226, 208)); p.rect(16, 38, 24, 48, (196, 106, 98)); p.rect(19, 28, 22, 31, (120, 78, 88))
    for i in range(10):
        p.dot(15 + i, 38 + i, (244, 226, 208)); p.dot(24 - i, 38 + i, (244, 226, 208))
    ground(p, 48, seed=2, flowers=[(255, 250, 246), (255, 206, 222)])
    rail(p, 61)
    bush(p, 88, 63, .9, seed=2)
    return p.im


def glade():
    p = Pic(c=(150, 196, 168)); p.bands(0, 60, [(206, 232, 200), (190, 222, 190), (172, 210, 180), (158, 200, 172)])
    r = random.Random(5)
    for x, w, c in ((6, 7, (138, 170, 156)), (26, 5, (150, 184, 166)), (46, 6, (146, 180, 164)), (66, 5, (150, 184, 166)), (84, 8, (136, 166, 152))):
        for y in range(0, 58):
            for i in range(w):
                p.dot(x + i, y, mix(c, (255, 255, 230), .16) if i == 0 else mix(c, (84, 110, 112), .2) if i >= w - 2 else c)
    for x, s in ((-2, 1.5), (18, 1.0), (40, .8), (60, 1.0), (82, 1.5), (98, 1.2)):
        p.balls([(x + i * 6 * s, 4 + r.uniform(-3, 4), 8 * s) for i in range(-1, 3)], [(168, 214, 148), (144, 196, 138), (124, 178, 132), (108, 162, 126)])
    ground(p, 56, [(170, 210, 118), (144, 192, 106), (120, 170, 98), (98, 148, 88)], seed=6)
    for i in range(3):                                                 # sunlight through the leaves
        for y in range(6, 100):
            x0 = 26 + i * 20 + (100 - y) * .22
            for x in range(int(x0), int(x0) + 7 + i):
                if (x + y) % 2 == 0 or y > 60:
                    p.dot(x, y, mix(p.get(x, y), (255, 252, 210), .16))
    fern(p, 10, 70, 5, 15); fern(p, 86, 68, 5, 14, flip=-1); fern(p, 0, 78, 4, 12)
    p.balls([(66, 66, 5), (72, 66, 5), (78, 66, 5)], [WOOD[0], WOOD[1], WOOD[2], WOOD[3]], .9)
    p.ell(64, 66, 3.4, 4.4, WOOD[0]); p.ell(64, 66, 2, 2.8, WOOD[2])
    toadstool(p, 22, 76, .9); toadstool(p, 29, 79, .6)
    return p.im


def pond():
    p = Pic(); p.bands(0, 44, SKY); cloud(p, 66, 14, 1.0); trees(p, 41, 9)
    ground(p, 41, seed=3, tuft=False)
    WAT = [(176, 226, 238), (142, 206, 228), (118, 188, 218), (98, 168, 206)]
    for y in range(47, 72):
        for x in range(96):
            b = math.sin(x * .09 + math.sin(y * .3)) + math.sin(y * .33 + x * .04)
            p.dot(x, y, WAT[0] if y < 48 else WAT[1] if b > .5 else WAT[2])
    for x, y, n in ((12, 53, 8), (52, 51, 10), (76, 57, 9), (30, 61, 11), (62, 65, 8)):
        for i in range(n):
            p.dot(x + i, y, (226, 246, 248))
    for x, y in ((24, 57), (70, 62), (44, 66)):                         # lily pads
        p.ell(x, y, 6, 2.3, (104, 174, 104)); p.ell(x - .6, y - .7, 4.8, 1.5, (146, 206, 122))
    p.balls([(27, 54.4, 2), (29.6, 55, 2), (24.6, 55, 2)], [(255, 236, 244), (250, 198, 220), (240, 166, 200), (240, 166, 200)])
    ground(p, 71, seed=8, flowers=[(255, 250, 246)])
    for x, h in ((3, 27), (7, 34), (11, 25), (86, 30), (90, 36), (93, 26)):
        for k in range(h):
            p.dot(x + k * .04, 78 - k, LEAF[1]); p.dot(x + 1 + k * .04, 78 - k, LEAF[2])
        for k in range(7):
            for i in range(3):
                p.dot(x + i + h * .03, 78 - h + k, (188, 126, 84) if i == 0 else (156, 98, 70))
    return p.im


def yard():
    p = Pic(c=(138, 186, 150)); p.bands(0, 46, SKY); cloud(p, 48, 12, 1.0); trees(p, 44, 7)
    for x in range(0, 96, 7):                                          # a paling fence
        for y in range(32, 62):
            for i in range(6):
                if y < 34 and i in (0, 5):
                    continue
                p.dot(x + i, y, (255, 250, 240) if i < 2 else (244, 232, 220) if i < 5 else (216, 198, 192))
    for y in (39, 53):
        for x in range(96):
            p.dot(x, y, (232, 216, 206)); p.dot(x, y + 1, (232, 216, 206)); p.dot(x, y + 2, (204, 184, 180))
    ground(p, 60, seed=4, flowers=[(255, 206, 222)])
    p.poly([(2, 67), (2, 47), (15, 36), (28, 47), (28, 67)], (244, 196, 128))                       # a kennel
    p.poly([(-2, 48), (15, 32), (32, 48), (28, 48), (15, 37), (2, 48)], (224, 108, 112))
    p.poly([(-2, 49), (15, 34), (32, 49), (29, 50), (15, 38), (1, 50)], (196, 84, 98))
    p.ell(15, 58, 7, 9, (128, 82, 84)); p.rect(8, 58, 23, 67, (128, 82, 84)); p.rect(2, 65, 8, 67, (214, 160, 100)); p.rect(23, 65, 28, 67, (214, 160, 100))
    p.ell(80, 71, 8, 3.4, (196, 92, 108)); p.ell(80, 69.6, 7, 2.4, (240, 146, 152)); p.ell(80, 69.8, 5, 1.4, (166, 104, 80))
    return p.im


def paddock():
    p = Pic(); p.bands(0, 48, SKY); cloud(p, 26, 14, 1.0); cloud(p, 80, 20, .7)
    for x in range(96):
        for y in range(int(41 - 6 * math.sin(x * .035 + .5)), 56):
            p.dot(x, y, FAR[0] if y < 42 - 6 * math.sin(x * .035 + .5) else (176, 214, 160))
    ground(p, 52, seed=9, flowers=[(255, 226, 130), (255, 250, 246)])
    rail(p, 64, off=2)
    hay(p, 60, 74, 30, 15); hay(p, 66, 60, 24, 13, 5)
    bush(p, 6, 66, .8, seed=5)
    return p.im


def field():
    """Wanderfield: the great oak, the pond shining, and long grass full of flowers."""
    p = Pic(); p.bands(0, 50, SKY)
    cloud(p, 58, 11, 1.0); cloud(p, 88, 22, .7)
    trees(p, 46, 11)
    ground(p, 47, [(196, 230, 132), (170, 214, 112), (148, 198, 102), (118, 174, 90)], seed=4, tuft=False)
    for y in range(47, H):                                                                                 # the trail, winding off to the oak
        k = (y - 47) / (H - 47)
        cx, w = 27 + 34 * k ** 1.5 + 7 * math.sin(k * 5.2), 1.1 + 9 * k
        for x in range(int(cx - w), int(cx + w) + 1):
            e = abs(x - cx) / w
            if e < .82 or (x + y) % 2 == 0:
                p.dot(x, y, (232, 206, 152) if e < .5 else (220, 190, 136))
    for y in range(54, 66):                                                                                # the pond
        for x in range(56, 98):
            d = ((x - 80) / 20) ** 2 + ((y - 59.5) / 4.6) ** 2
            if d < 1:
                p.dot(x, y, (222, 242, 248) if y < 58 and (x + y * 3) % 11 < 3 and d < .7 else (150, 206, 232) if y < 59 else (128, 188, 224))
            elif d < 1.35:
                p.dot(x, y, (132, 184, 96))
    for x, h in ((60, 8), (62, 11), (64, 7), (92, 10), (94, 7)):                                            # reeds
        for i in range(h):
            p.dot(x, 61 - i, LEAF[2])
        p.rect(x, 61 - h - 2, x + 1, 61 - h + 1, WOOD[3])
    for y in range(24, 53):                                                                                # the great oak
        w = 3.4 + max(0, y - 45) ** 1.4 * .28
        for x in range(int(13 - w), int(13 + w) + 1):
            p.dot(x, y, WOOD[1] if x < 12 else WOOD[2] if x < 13 + w * .5 else WOOD[3])
    p.ell(13.5, 38, 1.8, 2.6, (92, 62, 56))
    p.balls([(-4, 22, 9), (6, 25, 8), (20, 26, 8), (31, 21, 8), (2, 11, 10), (15, 7, 11), (28, 12, 9), (14, 18, 11)], LEAF, .92)
    r = random.Random(12)
    for _ in range(150):                                                                                   # long grass, and everything that's come up in it
        x, y = r.randrange(0, W), r.randrange(66, H)
        c = p.get(x, y)
        if c[0] > 210 and c[2] > 120 and c[0] > c[1]:
            continue
        for i in range(2 + int((y - 60) / 22)):
            p.dot(x + (i > 1) * r.choice((-1, 1)), y - i, (148, 198, 102) if i < 2 else (196, 230, 132))
    for i, (x, y) in enumerate(((5, 74), (14, 92), (3, 108), (24, 82), (54, 72), (88, 76), (76, 72), (92, 94), (86, 112), (70, 120), (12, 118), (30, 113), (94, 82), (8, 84), (28, 97))):
        c, eye = (((236, 104, 108), (120, 48, 62)), ((255, 250, 246), (255, 214, 104)), ((132, 158, 232), (236, 242, 255)), ((250, 178, 206), (255, 236, 170)))[i % 4]
        for j in range(1, 4):
            p.dot(x, y + j, LEAF[2])
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p.dot(x + dx, y + dy, c)
        p.dot(x, y, eye)
    return p.im


def frost():
    p = Pic(c=(196, 210, 236)); p.bands(0, 52, [(190, 212, 240), (206, 224, 244), (222, 234, 246), (238, 242, 248)])
    S = [(255, 255, 255), (238, 245, 252), (216, 228, 246), (190, 206, 234)]
    p.poly([(-4, 52), (18, 22), (32, 38), (46, 26), (70, 52)], (196, 210, 236)); p.poly([(18, 22), (25, 30), (20, 32), (17, 29), (12, 31)], S[0]); p.poly([(46, 26), (53, 33), (47, 35), (43, 33), (40, 32)], S[0])
    p.poly([(52, 52), (76, 28), (100, 52)], (206, 218, 240)); p.poly([(76, 28), (84, 36), (77, 38), (70, 35)], S[0])
    for x, h in ((4, 17), (13, 13), (88, 18), (80, 13)):
        for k in range(h):
            w = (k % 6 + k * .28) * .62 + 1
            for i in range(int(-w), int(w) + 1):
                p.dot(x + i, 60 - h + k, (238, 246, 250) if k % 6 < 2 else (126, 172, 178) if i < 0 else (104, 150, 162))
    ground(p, 56, [S[0], S[1], S[2], S[3]], seed=5, tuft=False)
    p.balls([(13, 71, 19)], S, .95); p.rect(0, 72, 36, 92, S[1])                                     # an igloo
    ground(p, 73, [S[0], S[1], S[2], S[3]], seed=7, tuft=False)
    for y in (57, 63, 68):
        for x in range(0, 32):
            if ((x - 13) / 19) ** 2 + ((y - 71) / 18) ** 2 < .95:
                p.dot(x, y, S[2])
    for x, y in ((9, 53), (17, 53), (4, 58), (13, 58), (22, 58), (27, 64), (1, 64)):
        for i in range(5):
            p.dot(x, y + i, S[2])
    p.ell(14, 72, 7.6, 8.4, S[3]); p.ell(14, 73, 6, 7, (120, 142, 188)); p.rect(5, 76, 24, 80, S[1])
    r = random.Random(3)
    for _ in range(26):
        p.dot(r.randrange(96), r.randrange(4, 118), (255, 255, 255))
    return p.im


def sunny():
    p = Pic(); p.bands(0, 40, [(170, 222, 240), (190, 230, 240), (216, 240, 236), (246, 246, 222)])
    p.ell(74, 15, 8, 8, (255, 246, 196)); p.ell(74, 15, 6, 6, (255, 232, 146))
    for y in range(40, 56):
        for x in range(96):
            p.dot(x, y, (196, 238, 236) if y == 40 else (110, 200, 214) if (y * 3 + int(4 * math.sin(x * .16 + y))) % 11 else (190, 236, 236))
    ground(p, 53, [(255, 246, 212), (250, 230, 180), (238, 210, 154), (222, 188, 130)], seed=4, tuft=False)
    for x in range(96):
        y = 53 + math.sin(x * .07 + 4) * 1.6 + math.sin(x * .19 + 8) * .64
        p.dot(x, y - 1, (240, 252, 250)); p.dot(x, y - 2, (240, 252, 250))
    r = random.Random(2)
    for _ in range(30):
        x, y = r.randrange(96), r.randrange(58, 122); p.dot(x, y, (238, 208, 150)); p.dot(x + 1, y, (238, 208, 150))
    for x0, lean, h in ((9, .16, 50),):                                    # a palm
        for k in range(h):
            x = x0 + lean * k * k / 40
            for i in range(5):
                p.dot(x + i, 74 - k, WOOD[2] if k % 6 == 0 else WOOD[0] if i == 0 else WOOD[1] if i < 4 else WOOD[2])
        tx, ty = x0 + lean * h * h / 40 + 2, 74 - h
        for a, L in ((-.35, 24), (.35, 22), (1.0, 19), (2.2, 19), (2.8, 24), (3.5, 21)):
            for k in range(L):
                f = k / L; x, y = tx + math.cos(a) * k, ty - math.sin(a) * k + f * f * 13
                for j in range(int(4.6 * math.sin(math.pi * min(1, f * .86 + .1)))):
                    p.dot(x, y + j, LEAF[0] if j == 0 else LEAF[1] if j < 3 else LEAF[2])
        for dx, dy in ((-3, 3), (2, 4)):
            p.balls([(tx + dx, ty + dy, 2.6)], [(196, 140, 96), (164, 108, 76), (132, 84, 64), (132, 84, 64)])
    p.balls([(84, 72, 4.4)], [(255, 226, 214), (250, 186, 172), (232, 148, 146), (206, 118, 128)], .8)                       # a shell
    for i in (-2, 0, 2):
        for k in range(4):
            p.dot(84 + i * k / 3, 74 - k, (232, 148, 146))
    return p.im


def grotto():
    p = Pic(c=(112, 112, 140))
    R = [(168, 170, 192), (140, 142, 168), (116, 116, 146), (92, 90, 122)]
    r = random.Random(4)
    for _ in range(44):
        x, y, s = r.uniform(-4, 100), r.uniform(-4, 62), r.uniform(7, 12)
        p.balls([(x, y, s)], R, .84)
    p.ell(48, 50, 25, 28, (84, 82, 116)); p.ell(48, 53, 22, 26, (70, 68, 102))
    for x, y in ((40, 36), (55, 31), (48, 44), (60, 46), (36, 48), (52, 55)):
        p.dot(x, y, (172, 224, 236)); p.dot(x + 1, y, (120, 170, 206))
    ground(p, 62, [(160, 196, 142), (134, 172, 130), (112, 148, 122), (92, 124, 110)], seed=3)
    for x in range(0, 96, 2):                                            # moss hanging from the top
        n = int(5 + 4 * math.sin(x * .21) + r.random() * 5)
        for k in range(n):
            p.dot(x, k, LEAF[1] if k < n - 2 else LEAF[0]); p.dot(x + 1, k, LEAF[2])
    p.ell(78, 72, 13, 5, (92, 140, 176)); p.ell(78, 71.6, 11.6, 4, (128, 184, 212)); p.ell(75, 70.4, 5, 1.2, (196, 232, 240))
    for x, s in ((8, 1.0), (16, .7)):
        toadstool(p, x, 72, s, ((190, 232, 240), (142, 204, 226), (106, 166, 204)))
    p.shade(12, 66, 13, 11, (190, 240, 246), .16)
    return p.im


def cabin():
    p = Pic(c=(214, 160, 116))
    for y in range(0, 66):                                                # planks
        for x in range(96):
            k = y % 13
            p.dot(x, y, (236, 190, 144) if k == 0 else (188, 132, 98) if k == 12 else (222, 170, 126) if k < 8 else (214, 160, 116))
    r = random.Random(8)
    for _ in range(16):
        x, y = r.randrange(90), r.randrange(62)
        for i in range(r.randrange(3, 8)):
            p.dot(x + i, y, (204, 148, 108))
    p.rect(8, 10, 42, 46, (150, 98, 78)); p.rect(10, 12, 40, 44, (196, 232, 240)); p.rect(10, 32, 40, 44, (172, 214, 142))       # the window
    p.balls([(16, 32, 5), (24, 33, 4), (34, 32, 6)], [(170, 214, 150), (146, 196, 138), (128, 178, 130), (128, 178, 130)])
    p.rect(24, 12, 26, 44, (150, 98, 78)); p.rect(10, 27, 40, 29, (150, 98, 78)); p.rect(6, 45, 44, 49, (182, 126, 94)); p.rect(6, 45, 44, 46, (226, 176, 130))
    for x0, d in ((7, 1), (43, -1)):                                          # curtains
        for y in range(9, 45):
            w = 8 - 3 * math.sin((y - 9) / 36 * math.pi) if y < 30 else 7
            for i in range(int(w)):
                p.dot(x0 + i * d, y, (246, 172, 176) if i % 3 else (232, 140, 152))
    p.rect(4, 7, 46, 9, (132, 84, 72))
    B = [(206, 150, 136), (184, 124, 116), (154, 98, 98)]                                                 # the hearth
    for y in range(18, 66):
        for x in range(58, 94):
            row = y // 5; k = (x + row % 2 * 5) % 10
            p.dot(x, y, (232, 206, 190) if y % 5 == 4 or k == 9 else B[(row * 3 + (x + row % 2 * 5) // 10) % 3 % 2])
    p.rect(55, 14, 96, 18, WOOD[2]); p.rect(55, 14, 96, 15, WOOD[0])
    p.ell(76, 48, 11, 12, (92, 58, 66)); p.rect(65, 48, 88, 66, (92, 58, 66))
    p.balls([(76, 58, 6), (72, 60, 4), (80, 60, 4), (76, 52, 3.4)], [(255, 236, 150), (255, 196, 92), (246, 140, 72), (232, 110, 70)], 1.1)
    p.rect(67, 62, 86, 65, (120, 78, 68)); p.rect(68, 61, 84, 62, (166, 112, 84))
    p.rect(60, 8, 66, 14, (120, 170, 200)); p.balls([(63, 5, 3), (60, 7, 2.4), (66, 7, 2.4)], [(255, 214, 226), (246, 160, 184), (224, 126, 160), (224, 126, 160)])
    for y in range(66, 124):                                                  # the floor
        for x in range(96):
            k = (y - 66) % 11; j = (x + (y - 66) // 11 * 31) % 46
            p.dot(x, y, (166, 112, 88) if k == 10 or j == 0 else (206, 150, 112) if k == 0 else (194, 138, 104))
    p.ell(48, 102, 45, 17, (206, 96, 118)); p.ell(48, 102, 42, 15, (250, 226, 206)); p.ell(48, 102, 38.6, 13, (232, 132, 146)); p.ell(48, 102, 26, 8, (246, 176, 176))       # a rag rug
    p.shade(76, 74, 22, 9, (255, 206, 120), .3)
    return p.im


def arch():
    """The ranch's gate: the lane coming in, and the arch over it."""
    p = Pic(); p.bands(0, 50, SKY); cloud(p, 14, 10, .9); cloud(p, 82, 17, .8); trees(p, 49, 12)
    ground(p, 49, seed=5, flowers=[(255, 250, 246), (255, 206, 222)])
    for y in range(49, 124):                                              # the lane
        w = 9 + (y - 49) * .62
        for x in range(int(48 - w), int(48 + w) + 1):
            e = abs(x - 48) > w - 1.6
            p.dot(x, y, (222, 186, 138) if e else (240, 212, 166) if (x * 7 + y * 13) % 41 else (222, 188, 142))
    rail(p, 62, 0, 14, off=2); rail(p, 62, 82, 96, off=8)
    for x in (14, 76):                                                     # the posts, and the board across
        for y in range(16, 72):
            for i in range(6):
                p.dot(x + i, y, WOOD[0] if i < 2 else WOOD[1] if i < 5 else WOOD[2])
        p.shade(x + 3, 72, 6, 2, (70, 110, 70), .3)
    p.rect(8, 13, 88, 25, WOOD[1]); p.rect(8, 13, 88, 15, WOOD[0]); p.rect(8, 23, 88, 25, WOOD[2])
    for x in (28, 38, 48, 58, 68):
        for dx, dy, c in ((0, -1, 1), (0, 1, 1), (-1, 0, 1), (1, 0, 1), (0, 0, 2)):
            p.dot(x + dx, 19 + dy, (255, 244, 230) if c == 1 else (255, 206, 110))
    for x, s in ((14, 1), (80, 1), (22, .7), (74, .7)):
        bush(p, x, 14, .56 * s, [(250, 200, 216), (240, 160, 190), (120, 184, 104), (92, 154, 90)], seed=int(x))
    return p.im


def barn():
    """Up in the hay: warm boards, a lantern, straw underfoot."""
    p = Pic(c=(150, 104, 86))
    for y in range(74):
        for x in range(96):
            k = x % 12
            p.dot(x, y, (178, 126, 100) if k == 0 else (122, 82, 76) if k == 11 else (160, 112, 92) if k < 8 else (152, 104, 88))
    p.rect(0, 14, 96, 20, WOOD[2]); p.rect(0, 14, 96, 16, WOOD[1])
    p.rect(56, 24, 82, 50, (120, 80, 72)); p.rect(58, 26, 80, 48, (184, 222, 238)); p.rect(68, 26, 70, 48, (120, 80, 72)); p.rect(58, 36, 80, 38, (120, 80, 72))
    for i in range(3):
        for y in range(48, 100):
            x0 = 58 - (y - 48) * .5 + i * 9
            for x in range(int(x0), int(x0) + 7):
                p.dot(x, y, mix(p.get(x, y), (255, 240, 190), .13))
    hay(p, 2, 74, 34, 18, 2); hay(p, 7, 56, 26, 15, 4)
    HG = [HAY[0], (244, 212, 124), (228, 188, 100), HAY[3]]
    ground(p, 72, HG, seed=5, tuft=False)
    r = random.Random(9)
    for _ in range(150):
        x, y, d, c = r.randrange(96), r.randrange(74, 123), r.choice([-1, 1, 0]), HG[r.choice([0, 0, 2, 2, 3])]
        for i in range(r.randrange(3, 7)):
            p.dot(x + i, y + i * d * .4, c)
    for y in range(20, 30):
        p.dot(46, y, (92, 66, 70))
    p.rect(43, 30, 50, 40, (92, 66, 70)); p.rect(44, 32, 49, 39, (255, 226, 140)); p.rect(45, 33, 48, 38, (255, 246, 206))
    p.shade(46, 36, 17, 17, (255, 226, 140), .16); p.shade(46, 36, 10, 10, (255, 226, 140), .16)
    return p.im


SW, SH = 160, 132


def dusk():
    """Dusk on the green: the last of the light, the fence, and poles for a string of lights."""
    p = Pic(SW, SH)
    p.bands(0, 62, [(82, 78, 138), (112, 92, 156), (156, 112, 166), (206, 138, 166), (244, 176, 156), (255, 214, 164)])
    r = random.Random(6)
    for _ in range(26):
        x, y = r.randrange(160), r.randrange(30); p.dot(x, y, (255, 246, 226))
    p.ell(133, 16, 7, 7, (255, 244, 214)); p.ell(136, 14, 6, 6, (100, 86, 148))
    trees(p, 60, 4, [(124, 108, 146), (106, 96, 138), (92, 86, 128)])
    G = [(134, 152, 120), (108, 134, 116), (90, 116, 112), (74, 98, 104)]
    ground(p, 60, G, seed=3, flowers=[(230, 206, 226)])
    rail(p, 70, ramp=[(170, 132, 134), (142, 106, 118), (118, 88, 108), (90, 70, 92)], posts=26)
    for x in (4, 153):                                                    # the poles for the lights
        for y in range(20, 84):
            for i in range(3):
                p.dot(x + i, y, [(152, 114, 122), (126, 92, 110), (104, 78, 100)][i])
    return p.im


BLOSSOM = [(255, 234, 242), (252, 206, 224), (240, 168, 200), (214, 126, 172)]
TRUNK = [(206, 150, 110), (172, 116, 88), (136, 86, 76), (100, 60, 66), (74, 44, 56)]


def trunk(p, side, y0, y1, seed=3, dusk=0.0):
    """The Everbloom's trunk, seen close: side(y) gives its left and right edge; long ridges of bark running down into the roots."""
    r = random.Random(seed); C = [mix(c, (92, 62, 130), dusk) for c in TRUNK]
    ridges = [(r.random(), r.uniform(.5, 1.4), r.uniform(0, 6)) for _ in range(9)]
    for y in range(y0, y1):
        a, b = side(y)
        for x in range(int(a), int(b) + 1):
            if not (0 <= x < p.w and 0 <= y < p.h):
                continue
            f = (x - a) / max(1, b - a)
            t = 1 if f < .36 else 2 if f < .74 else 3
            g = f * 11 + math.sin(y * .07 + f * 5) * .7
            k = g - math.floor(g)
            if k > .82:
                t = min(4, t + 1)                                   # a groove
            elif k < .2 and f < .8:
                t = max(0, t - 1)                                   # and the lit lip beside it
            if f < .04 or x == int(a):
                t = 3
            if f > .96:
                t = 4
            if (int(g) * 17 + int(y / 7)) % 13 == 0 and k > .3:
                t = min(4, t + 1)
            p.dot(x, y, C[t])


def canopy(p, blobs, dusk=0.0, seed=2, ink=None):
    r = random.Random(seed); C = [mix(c, (120, 84, 158), dusk) for c in BLOSSOM]
    cells = p.balls(blobs, C, .92, ink=ink)
    for (x, y), t in cells.items():                                       # little clusters of flowers in it
        if r.random() < .05:
            for dx, dy in ((0, 0), (1, 0), (0, 1)):
                if (x + dx, y + dy) in cells:
                    p.dot(x + dx, y + dy, C[max(0, cells[x + dx, y + dy] - 1)])
    return cells


def rootarm(p, pts, th, cols, moss=None):
    """A root lying along the ground, fat and round, lit from above, thinning to its tip."""
    n = 60; L = len(pts) - 1
    for i in range(n * L):
        u = i / n; j = min(L - 1, int(u)); f = u - j; f = f * f * (3 - 2 * f)
        x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * (u - j); y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f
        w = th * (1 - .62 * i / (n * L))
        for d in range(-int(w) - 1, int(w) + 2):
            if abs(d) <= w:
                g = d / w
                c = cols[0] if g < -.55 else cols[1] if g < .1 else cols[2] if g < .7 else cols[3]
                if moss and g < -.35 and math.sin(x * .5 + pts[0][0]) > -.1:
                    c = moss[0 if g < -.7 else 1]
                p.dot(x, y + d, c)


def everbloom():
    """Under the Everbloom at dusk: a blanket, a string of lights, and the hollow between its roots."""
    p = Pic(SW, SH)
    p.im.paste(dusk(), (0, 0))
    r = random.Random(12); D = .2
    G = [(134, 152, 120), (108, 134, 116), (90, 116, 112), (74, 98, 104)]
    for y in range(84, 132):                                                 # the ground under the tree, in its shade
        for x in range(160):
            if ((x - 118) / 66) ** 2 + ((y - 111) / 26) ** 2 < 1 and ((x - 46) / 47) ** 2 + ((y - 113) / 17) ** 2 >= 1:
                p.dot(x, y, mix(G[2] if (x + y) % 2 or y > 96 else G[1], (92, 70, 126), .16))
    for y in range(90, 132):                                                 # the blanket, for one friend and a tree
        for x in range(0, 100):
            d = ((x - 46) / 44) ** 2 + ((y - 113) / 15) ** 2
            if d < 1:
                a, b = ((x + 4) // 10) % 2, ((y + 1) // 6) % 2
                p.dot(x, y, (156, 74, 104) if d > .95 else (250, 222, 206) if a and b else (226, 118, 138) if not a and not b else (240, 170, 170))
            elif ((x - 46) / 47) ** 2 + ((y - 113) / 17) ** 2 < 1 and y > 100:
                p.dot(x, y, (78, 84, 104))

    def side(y):
        flare = max(0, (y - 62) / 34) ** 2.4
        return 95 - flare * 11 + 2 * math.sin(y * .05), 139 + flare * 12 + 1.5 * math.sin(y * .04 + 2)
    trunk(p, side, 0, 97, dusk=D)
    C = [mix(c, (92, 62, 130), D) for c in TRUNK]
    ell = lambda cx, cy, rx, ry, c: p.ell(cx, cy, rx, ry, c)
    ell(117, 92, 24, 24, C[4]); ell(117, 93, 22, 23, (58, 34, 56)); ell(117, 98, 18, 19, (120, 66, 88)); ell(117, 102, 15, 15, (190, 110, 110)); ell(117, 106, 11, 11, (244, 176, 130))      # the hollow, warm inside
    rootarm(p, [(97, 90), (90, 103), (82, 109), (70, 112)], 6, C[:4], MOSS_D); rootarm(p, [(137, 88), (147, 102), (156, 108), (164, 110)], 7, C[:4], MOSS_D)
    rootarm(p, [(103, 98), (97, 110), (92, 119), (84, 124)], 5, C[:4], MOSS_D); rootarm(p, [(132, 98), (138, 111), (145, 119), (154, 124)], 5, C[:4], MOSS_D)
    canopy(p, [(150, 4, 17), (128, 2, 18), (104, 1, 17), (84, -3, 15), (161, 20, 12), (70, -7, 10), (92, 9, 9), (142, 16, 11), (117, 14, 10)], D)
    for x, y in ((66, 104), (88, 122), (104, 126), (128, 127), (74, 126), (151, 117), (20, 126), (99, 121), (140, 126), (12, 104)):          # petals, come down
        c = mix(BLOSSOM[r.choice([0, 1, 2])], (120, 84, 158), .1); p.dot(x, y, c); p.dot(x + 1, y, c); p.dot(x + 1, y + 1, mix(c, (150, 80, 130), .3))
    return p.im


MOSS_D = [(140, 170, 116), (106, 140, 104)]


def roots():
    """Down among the Everbloom's roots: the bark behind, the warm hollow, a root either side."""
    p = Pic(c=TRUNK[2]); r = random.Random(4)
    trunk(p, lambda y: (-14, 110), 0, 90, seed=5)
    for i, (rx, ry, c) in enumerate(((46, 58, TRUNK[3]), (43, 55, TRUNK[4]), (40, 52, (66, 38, 54)), (36, 46, (98, 56, 74)), (31, 38, (142, 82, 92)), (25, 29, (190, 118, 108)), (18, 20, (232, 168, 128)))):
        p.ell(48, 78 + i * 2, rx, ry, c)                                         # the hollow, warm down in the middle
    G = [(170, 210, 118), (144, 192, 106), (120, 170, 98), (98, 148, 88)]
    for y in range(92, 124):                                                       # moss and grass underfoot
        for x in range(96):
            e = 97 + 3 * math.sin(x * .09) + ((x - 48) / 48) ** 2 * -5
            if y > e:
                t = 0 if y < e + 1.5 else 1 if ((x - 48) / 40) ** 2 + ((y - 108) / 10) ** 2 < 1 else 2
                p.dot(x, y, G[t])
                if r.random() < .05:
                    p.dot(x, y, G[max(0, t - 1)]); p.dot(x, y + 1, G[min(3, t + 1)])
    M = [(190, 222, 128), (146, 192, 104)]
    rootarm(p, [(-6, 60), (6, 84), (14, 100), (4, 118)], 11, TRUNK[:4], M); rootarm(p, [(102, 58), (90, 84), (82, 100), (93, 119)], 11, TRUNK[:4], M)
    toadstool(p, 9, 113, .8); toadstool(p, 16, 116, .55); fern(p, 91, 112, 4, 12, flip=-1)
    canopy(p, [(-2, 2, 13), (14, -4, 12), (30, -7, 9), (98, 3, 13), (82, -4, 12), (66, -7, 9), (3, 15, 7), (94, 16, 7)])
    for x, y in ((26, 117), (40, 119), (62, 118), (72, 114), (33, 104), (70, 104), (52, 121)):
        for dx, dy, t in ((0, 0, 0), (1, 0, 1), (1, 1, 2)):
            p.dot(x + dx, y + dy, BLOSSOM[t])
    return p.im


SCENES = dict(green=green, glade=glade, pond=pond, yard=yard, paddock=paddock, frost=frost, sunny=sunny, grotto=grotto,
              cabin=cabin, arch=arch, barn=barn, everbloom=everbloom, roots=roots, field=field)

if __name__ == "__main__":
    from world import bigpals as B
    who = dict(green=("fox", "red" if "red" in B.COATS["fox"] else None), glade=("cottontail", "own"), pond=("otter", None), yard=("corgi", "own"), paddock=("alpaca", "own"),
               frost=("penguin", "own"), sunny=("sloth", "own"), grotto=("batpup", "own"), cabin=("queso", "own"), arch=("redpanda", None), barn=("fawn", None))
    z = 3
    S = Image.new("RGBA", (6 * (W + 4), 2 * (H + 4) + SH), (30, 20, 34, 255))
    for i, (n, f) in enumerate(SCENES.items()):
        im = f()
        if n in who:
            k, c = who[n]
            a = B.compose(k, c or next(iter(B.COATS[k])))
            im.alpha_composite(a, ((W - a.width) // 2, FEET - 78)) if a.width <= W else im.alpha_composite(a.crop(((a.width - W) // 2, 0, (a.width + W) // 2, a.height)), (0, FEET - 78))
            S.alpha_composite(im, (i % 6 * (W + 4), i // 6 * (H + 4)))
        else:
            for k, c, x in (("fox", None, -4), ("fox", "arctic", 72)):
                a = B.compose(k, c or next(iter(B.COATS[k])))
                im.alpha_composite(a, (max(0, x), 116 - 78)) if x >= 0 else im.alpha_composite(a.crop((-x, 0, a.width, a.height)), (0, 116 - 78))
            S.alpha_composite(im, (100, 2 * (H + 4)))
    S.resize((S.width * z, S.height * z), 0).save(sys.argv[1])
