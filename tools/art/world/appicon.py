"""The app icon: Yuuki and Pika, cheek to cheek, in a bed of Everbloom blossoms.

Drawn once, small, on an 84 x 84 canvas: the middle 60 is the icon on her Home
Screen (three phone pixels to each of these on an iPhone), and the rest is there
for the phones that cut icons into circles and so want room round the edge.

  python3 -m world.appicon             writes game/app/*.png
  python3 -m world.appicon look.png    a sheet to look at
"""
import os
import random
import sys

from PIL import Image, ImageDraw

from . import bigrig as R
from .bigrig import Layer, mir, flip, mix

N, MID = 84, 42
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "game", "app")
INK = (58, 34, 50)
YUUKI = {"q": (164, 156, 184), "c": (255, 248, 236), "z": (255, 248, 236), "m": (255, 252, 246), "B": (240, 104, 146), "R": (226, 88, 130), "Y": (250, 192, 74)}
PIKA = {"q": (236, 188, 108), "c": (255, 244, 222), "z": (244, 206, 134), "m": (255, 252, 246), "B": (112, 166, 232), "R": (84, 142, 220), "Y": (250, 192, 74)}
EYE = {"k": (46, 26, 42), "w": (255, 255, 255), "g": (128, 90, 112), "n": (60, 36, 48), "h": (120, 88, 104), "p": (246, 150, 172), "t": (244, 122, 142), "u": (214, 84, 116), "l": (112, 74, 88)}
EYES = [".kkk.", "kwwkk", "kwwkk", "kkkkk", "kkkgk", ".kkk."]
K, UP = 1.08, -20                              # how big they're drawn, and how far up the rig's canvas (its floor cuts things off)


def pup(pal, blaze, wide=1.0):
    """One of them from the chest up, 0,0 at the middle of her chin."""
    w = wide
    new = lambda: Layer(K, about=(0, 0), move=(0, UP))
    body = new()
    body.shape(mir([(0, -4), (8 * w, -3), (12 * w, 2), (13.6 * w, 9), (14 * w, 16), (0, 16)]), "q", vol=(0, 6, 14 * w, 14), add=True)
    body.shape(mir([(0, -4), (6 * w, -3), (8 * w, 4), (8.6 * w, 16), (0, 16)]), "c", vol=(0, 6, 14 * w, 14))
    body.shape(mir([(0, -1), (7 * w, -2), (11 * w, -1), (8 * w, 2.4), (0, 3.4)]), "R", vol=(0, 0, 12 * w, 4))
    ears = []
    for s in (-1, 1):
        e = new()
        q = [(6 * w, -20.6), (11 * w, -20.2), (14.6 * w, -16), (16.8 * w, -9), (17 * w, -1), (16 * w, 5), (14.2 * w, 8, 1), (13 * w, 6), (11.4 * w, 7.4, 1), (10 * w, 1), (9.8 * w, -8), (9.2 * w, -15)]
        e.shape(q if s > 0 else flip(q), "q", vol=(s * 13 * w, -7, 6.4 * w, 15), add=True)
        e.hair([[(s * 12.4 * w, -10), (s * 12.8 * w, 2)]], band=2)
        e.hair([[(s * 14.8 * w, -8), (s * 15 * w, 1)]], band=2)
        ears.append(e)
    head = new()
    head.shape(mir([(0, -22.4), (6 * w, -21.8), (10.6 * w, -17.6), (12 * w, -11), (11.8 * w, -5), (9 * w, -1), (4, .4), (0, .6)]), "q", vol=(0, -11, 13 * w, 12), add=True)
    head.shape(mir([(0, -9), (3, -9.6), (6 * w, -6.8), (9 * w, -6), (14 * w, -5.4), (12, 4), (0, 4)]), "c", vol=(0, -10, 13 * w, 11))
    if not blaze:                                                         # Pika's is only a little lighter
        head.shape(mir([(0, -25), (4, -24), (3.4, -17), (4.4, -11), (3, -7), (0, -6)]), "z", vol=(0, -11, 13 * w, 12))
    else:
        head.shape(mir([(0, -25), (2.4, -24), (1.7, -17), (2.4, -11), (3, -7), (0, -6)]), "z", vol=(0, -11, 13 * w, 12))
    head.shape(mir([(0, -9), (3, -8.8), (5.4, -6), (5, -3), (2.8, -1.8), (0, -2)]), "m", vol=(0, -6, 7, 5))
    bow, knot = new(), new()
    for s in (-1, 1):
        q = [(1, -23), (3.6, -25.8), (6.6, -26.6), (8.8, -25), (9, -21.6), (7, -19.6), (3.6, -20.2)]
        bow.shape(q if s > 0 else flip(q), "B", vol=(s * 5, -23, 4.6, 4.4), add=True)
        bow.hair([[(s * 4.4, -23), (s * 6, -23.6)]], band=3)
    knot.ell(0, -23, 1.9, 2.1, "B", vol=(0, -23, 2.4, 2.8), add=True)
    im = Image.new("RGBA", (R.W, R.H))
    for l in [body, head] + ears + [bow, knot]:
        im.alpha_composite(l.image(pal, ink=INK))
    stamp(im, [".kkkk.", "kyYYYk", "kYYYOk", "kYYOOk", ".kkkk."], R.CX - 3, R.FLOOR + UP + 3, {"k": INK, **PINK})
    return im


def stamp(im, rows, x, y, col=EYE, a=255):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in col and 0 <= x + i < im.width and 0 <= y + j < im.height:
                b = im.getpixel((x + i, y + j))
                if a < 255:
                    im.putpixel((x + i, y + j), mix(b[:3], col[ch], a / 255) + (255,))
                else:
                    im.putpixel((x + i, y + j), tuple(col[ch]) + (255,))


def face(im, x, y, out, tongue=False):
    """Eyes, nose, mouth and cheeks: x, y is the middle of the nose, out how far each eye is from it."""
    for s in (-1, 1):
        ex = x - out - 4 if s < 0 else x + out
        stamp(im, EYES, ex, y - 6)
        stamp(im, ["ppp", "ppp"], ex + (-1 if s < 0 else 3), y + 1, a=165)
    stamp(im, ["nhnnn", ".nnn."], x - 2, y - 1)
    stamp(im, ["..l..", "l.l.l", ".l.l."], x - 2, y + 1)
    if tongue:
        stamp(im, ["l.l.l", ".lll.", ".ttt.", ".tut.", "..t.."], x - 2, y + 2)


def put(im, sprite, x, y):
    """The sprite with its 0,0 at x, y (it may hang over the edge)."""
    big = Image.new("RGBA", (N + 200, N + 200))
    big.alpha_composite(im, (100, 100))
    big.alpha_composite(sprite, (100 + x - R.CX, 100 + y - R.FLOOR - UP))
    return big.crop((100, 100, 100 + N, 100 + N))


BLOOM = ["..kk.kk..", ".kPPkPPk.", "kPWWPWWPk", "kPWWYWWPk", ".kPYOYPk.", "kQWWYWWQk", "kQPWQWPQk", ".kQQkQQk.", "..kk.kk.."]
DAISY = ["..kkk..", ".kWWWk.", "kWWYWWk", "kWYOYWk", "kVWYWVk", ".kVVVk.", "..kkk.."]
PINK = {"k": (112, 40, 82), "P": (246, 138, 176), "Q": (222, 98, 150), "W": (255, 236, 244), "V": (222, 206, 232), "Y": (252, 200, 84), "y": (255, 230, 144), "O": (232, 140, 58)}


def leaf(im, x, y, dx, dy, n, c=((126, 186, 104), (78, 142, 92), (44, 74, 72))):
    """A leaf from x, y towards dx, dy, n long."""
    import math
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    cells = {}
    for j in range(-n - 3, n + 4):
        for i in range(-n - 3, n + 4):
            t, q = i * ux + j * uy, -i * uy + j * ux
            if 0 <= t <= n and abs(q) <= .32 * n * math.sin(math.pi * min(1, (t / n) ** .8)) + .3:
                cells[(x + i, y + j)] = 0 if q * (1 if ux >= 0 else -1) < -.2 else 1
    for (a, b) in cells:
        for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (a + d[0], b + d[1])
            if q not in cells and 0 <= q[0] < im.width and 0 <= q[1] < im.height:
                im.putpixel(q, c[2] + (255,))
    for (a, b), v in cells.items():
        if 0 <= a < im.width and 0 <= b < im.height:
            im.putpixel((a, b), c[v] + (255,))


def moon(im, cx, cy, r):
    """A big soft moon: a disc, and two rings of glow going out in checks."""
    for y in range(N):
        for x in range(N):
            d = ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2) ** .5
            b = im.getpixel((x, y))[:3]
            if d < r:
                shade = ((x - cx + 5) ** 2 + (y - cy + 6) ** 2) ** .5 > r + 1
                im.putpixel((x, y), ((255, 226, 190) if shade else (255, 240, 212)) + (255,))
            elif d < r + 3.4 or (d < r + 5 and (x + y) % 2 == 0):
                im.putpixel((x, y), (224, 142, 172) + (255,))
            elif d < r + 8.6 or (d < r + 10.4 and (x + y) % 2 == 0):
                im.putpixel((x, y), mix(b, (236, 120, 170), .34) + (255,))


def bed(im):
    """The flowers they're sitting in."""
    for x, y, dx, dy, n in ((13, 72, -1, -1, 9), (24, 74, -.4, -1, 10), (37, 73, .5, -1, 10), (45, 74, -.5, -1, 9), (58, 73, .4, -1, 10), (68, 73, 1, -1, 9), (75, 74, .4, -1, 9), (70, 68, .8, -1, 8), (13, 68, -.8, -1, 8), (5, 78, -.4, -1, 9), (11, 78, .3, -1, 9)):
        leaf(im, x, y, dx, dy, n)
    for y in range(74, N):
        for x in range(N):
            im.putpixel((x, y), ((78, 142, 92) if y < 78 or (y < 79 and x % 2) else (58, 112, 84)) + (255,))
    for x, y, f in ((2, 70, BLOOM), (76, 70, BLOOM), (9, 71, DAISY), (70, 70, DAISY), (57, 68, BLOOM), (12, 62, BLOOM), (25, 67, BLOOM), (38, 63, BLOOM), (49, 66, BLOOM), (64, 61, BLOOM), (22, 70, DAISY), (46, 71, DAISY), (20, 70, DAISY), (34, 71, DAISY)):
        stamp(im, f, x, y, PINK)
    return im


def drift(im):
    """Petals and stars in the air."""
    for x, y in ((20, 17), (34, 14), (64, 20), (49, 17), (15, 27), (70, 30), (10, 10), (74, 12)):
        stamp(im, ["PP.", "PWP", ".PP"] if (x + y) % 2 else [".PP", "PWP", "PP."], x, y, PINK)
    for x, y in ((27, 15), (42, 13), (57, 15), (67, 14), (17, 21), (6, 22), (77, 24)):
        im.putpixel((x, y), (255, 240, 226, 255))


def back(kind="dusk"):
    im = Image.new("RGBA", (N, N))
    px = im.load()
    stops = {"dusk": [(66, 48, 112), (108, 70, 146), (176, 98, 160), (236, 140, 164), (255, 190, 168), (255, 222, 178)],
             "blush": [(248, 158, 186), (250, 176, 196), (252, 194, 206), (254, 212, 214), (255, 228, 222), (255, 238, 228)],
             "night": [(34, 32, 76), (44, 44, 98), (58, 62, 120), (80, 90, 146), (112, 128, 172), (150, 170, 196)]}[kind]
    for y in range(N):
        t = (y - 6) / (N - 22) * (len(stops) - 1)
        t = max(0, min(len(stops) - 1.001, t))
        i, f = int(t), t - int(t)
        for x in range(N):
            # bands with one row of checker between them
            c = stops[i + 1] if f > .86 or (f > .72 and (x + y) % 2 == 0) else stops[i]
            px[x, y] = c + (255,)
    return im


def picture(kind="dusk", up=-2):
    im = back(kind)
    moon(im, 42, 38, 21)
    drift(im)
    im = put(im, pup(PIKA, False, .96), 56, 55 + up)
    face(im, 56, 49 + up, 4)
    im = put(im, pup(YUUKI, True, 1.0), 28, 58 + up)
    face(im, 28, 52 + up, 4, tongue=True)
    return bed(im)


def cut(p, n, k):
    """The middle n of the picture, k times as big."""
    a = (N - n) // 2
    return p.crop((a, a, a + n, a + n)).resize((n * k, n * k), 0).convert("RGB")


def padded(p, k, size):
    """All of it, k times as big, its edges carried on out to the size asked."""
    im = p.resize((N * k, N * k), 0).convert("RGB")
    o = (size - N * k) // 2
    out = im.resize((size, size), 0)
    for box, at in (((0, 0, N * k, 1), 0), ((0, N * k - 1, N * k, N * k), size - o)):
        out.paste(im.crop(box).resize((N * k, max(1, o))), (o, at))
    out.paste(im, (o, o))
    strip = out.crop((o, 0, o + 1, size)).resize((max(1, o), size))
    out.paste(strip, (0, 0))
    out.paste(out.crop((size - o - 1, 0, size - o, size)).resize((max(1, o), size)), (size - o, 0))
    return out


def rounded(im, r):
    m = Image.new("L", (im.width * 4, im.height * 4))
    ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), r * 4, fill=255)
    out = im.convert("RGBA")
    out.putalpha(m.resize(im.size, Image.LANCZOS))
    return out


def sheet(path):
    p = picture()
    S = Image.new("RGB", (1500, 760), (206, 222, 232))
    a = rounded(cut(p, 60, 12), 160)
    S.paste(a, (20, 20), a)
    b = rounded(padded(p, 6, 512), 256)
    S.paste(b, (770, 20), b)
    for i, (sz, bg) in enumerate(((180, (206, 222, 232)), (120, (206, 222, 232)), (60, (206, 222, 232)))):
        c = rounded(cut(p, 60, 3), 40).resize((sz, sz), Image.LANCZOS)
        S.paste(c, (770 + i * 210, 560), c)
    S.save(path)


def write():
    os.makedirs(OUT, exist_ok=True)
    p = picture()
    cut(p, 60, 3).save(os.path.join(OUT, "icon-180.png"), optimize=True)                # an iPhone's Home Screen
    cut(p, 64, 3).save(os.path.join(OUT, "icon-192.png"), optimize=True)
    cut(p, 64, 8).save(os.path.join(OUT, "icon-512.png"), optimize=True)
    cut(p, 64, 16).save(os.path.join(OUT, "icon-1024.png"), optimize=True)              # an app store's
    padded(p, 6, 512).save(os.path.join(OUT, "icon-maskable-512.png"), optimize=True)   # Android cuts its own shape out of this one
    for f in sorted(os.listdir(OUT)):
        print(f, os.path.getsize(os.path.join(OUT, f)))


if __name__ == "__main__":
    sheet(sys.argv[1]) if len(sys.argv) > 1 else write()
