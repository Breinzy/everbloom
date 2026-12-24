"""The app icon: the picture off the loading screen (title.py), under the same night sky.

  python3 -m world.appicon             (from tools/art) writes game/app/home-*.png
  python3 -m world.appicon look.png    a sheet to look at
"""
import os
import sys

from PIL import Image, ImageDraw

from world import title

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "game", "app")
# the loading screen's own sky (#loading in game/zone/index.html)
SKY = [(0, (0x1a, 0x17, 0x33)), (.34, (0x26, 0x2a, 0x4a)), (.74, (0x1f, 0x3a, 0x2c)), (1, (0x17, 0x2d, 0x22))]
STARS = [(.13, .09), (.3, .05), (.47, .11), (.62, .04), (.74, .1), (.9, .14), (.06, .27), (.94, .31)]
FLIES = [(.08, .43), (.36, .56), (.68, .58)]


def sky(n):
    im = Image.new("RGBA", (n, n))
    for y in range(n):
        t = y / (n - 1)
        for (a, c), (b, d) in zip(SKY, SKY[1:]):
            if a <= t <= b:
                f = (t - a) / (b - a)
                im.paste(tuple(round(p + (q - p) * f) for p, q in zip(c, d)) + (255,), (0, y, n, y + 1))
                break
    for x, y in STARS:
        im.putpixel((int(x * n), int(y * n)), (206, 200, 214, 255))
    for x, y in FLIES:
        im.putpixel((int(x * n), int(y * n)), (255, 233, 138, 255))
    return im


def picture(n, x, y):
    """A square of the loading screen, n across, its corner at x, y of the title picture."""
    im = sky(n)
    im.alpha_composite(title.picture(), (-min(x, 0), -min(y, 0)), (max(x, 0), max(y, 0)))
    return im


def near():
    """Hers: the arch, the three of them, and the fox kit just fitting in."""
    return picture(120, 17, -14)


def whole():
    """All of the island, with room round it, for the phones that cut icons into circles."""
    return picture(160, -5, -30)


def size(im, px):
    k = -(-px * 4 // im.width)
    return im.convert("RGB").resize((im.width * k, im.height * k), 0).resize((px, px), Image.LANCZOS)


def rounded(im, r):
    m = Image.new("L", (im.width * 4, im.height * 4))
    ImageDraw.Draw(m).rounded_rectangle((0, 0, m.width - 1, m.height - 1), r * 4, fill=255)
    out = im.convert("RGBA")
    out.putalpha(m.resize(im.size, Image.LANCZOS))
    return out


def sheet(path):
    S = Image.new("RGB", (1180, 760), (206, 222, 232))
    for im, px, r, at in ((near(), 720, .225, (20, 20)), (whole(), 400, .5, (760, 20)), (near(), 180, .225, (760, 450)), (near(), 120, .225, (960, 450)), (near(), 60, .225, (1100, 450))):
        a = size(im, px)
        a = rounded(a, round(px * r))
        S.paste(a, at, a)
    S.save(path)


def write():
    for px in (180, 192, 512, 1024):                                     # 180 is an iPhone's Home Screen
        size(near(), px).save(os.path.join(OUT, f"home-{px}.png"), optimize=True)
    size(whole(), 512).save(os.path.join(OUT, "home-maskable-512.png"), optimize=True)
    for f in sorted(os.listdir(OUT)):
        if f.startswith("home-"):
            print(f, os.path.getsize(os.path.join(OUT, f)))


if __name__ == "__main__":
    sheet(sys.argv[1]) if len(sys.argv) > 1 else write()
