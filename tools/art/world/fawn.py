"""The fawn: a shy little deer from the Misty Reeds at Lakeside.

A small sheet of its own (game/zone/wild/fawn.png + fawn.json), like the forage
sheet: standing in each mood, and lying down (asleep, and awake) for its bed at
the ranch. And the thick reed beds in the Misty Reeds it hides in, five of them,
in the lake's own reed greens.

    python3 tools/art/world/fawn.py [--preview out.png]
"""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image  # noqa: E402
from pixel import check, render, zoom  # noqa: E402
from world import critters as C  # noqa: E402

K = (0, 0, 0)
# k outline, F coat, f its shade, W white (throat, spots), w cream muzzle,
# P inner ear, n nose, H hooves, e eyes
FAWN_STAND = check(C.mirror([
    ".........",
    "kkk......",
    "kPPk.kkkk",
    "kPPPkFFFF",
    ".kPPkFFFF",
    "..kkFFFFF",
    "...kFeFFF",
    "...kFeFFF",
    "...kfFFww",
    "....kfwww",
    "....kwwwn",
    ".....kwww",
    "....kkfkk",
    "...kfFFWW",
    "..kfWFFWW",
    "..kfFFWFF",
    "..kfFFFFF",
    "..kfkfkkk",
    "..kfkfk..",
    "..kHkHk..",
]), "fawn stand")
FAWN_EYES = [(5, 6), (11, 6)]

FAWN_LIE = check([
    ".................",
    "kkk...........kkk",
    "kPPkk.kkkkk.kkPPk",
    ".kPPPkFFFFFkPPPk.",
    "..kkkFFFFFFFkkk..",
    "....kFFFFFFFk....",
    "...kFFFFFFFFFk...",
    "...kFFFFFFFFFk...",
    "...kfFFwwwFFfk...",
    ".kkkkfwwnwwfkkkk.",
    "kfWFFkkwwwkkFFWfk",
    "kfFFWFFkkkFFWFFfk",
    "kfFFFFWFFFWFFFFfk",
    ".kkkkkkkkkkkkkkk.",
], "fawn lying down")

PAL = {"k": K, "F": (204, 128, 78), "f": (164, 96, 60), "W": (255, 248, 236), "w": (246, 226, 204),
       "P": (246, 178, 168), "n": (54, 34, 34), "H": (84, 58, 50), "e": K, "x": C.WET, "t": C.TEAR}


def fawn(mood='open'):
    return C.moods(FAWN_STAND, FAWN_EYES, mood, wet='x', fur='F')


def fawn_lie(mood='closed'):
    return C.moods(FAWN_LIE, FAWN_EYES, mood, wet='x', fur='F')


# the lake's reed greens (forest.reeds), a darker one for the roots, a light tip
GREENS = [(60, 110, 66), (84, 140, 76), (112, 168, 86)]
TIP, ROOT = (150, 198, 100), (44, 88, 56)
CAT, CAT_SHADE, CAT_END = (168, 110, 70), (132, 82, 52), (96, 58, 40)


def reed_bed(seed, w=27, h=20):
    """A thick clump of marsh reeds, dense enough for a fawn to lie down in."""
    rnd = random.Random(seed)
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))

    def px(x, y, c):
        if 0 <= x < w and 0 <= y < h:
            img.putpixel((x, y), c + (255,))
    cx = (w - 1) / 2
    # a dense core, so nothing shows through
    for x in range(w):
        d = abs(x - cx) / cx
        core = int(round(10.5 * math.sqrt(max(0, 1 - d ** 2.4)) + rnd.choice((-1, 0, 0, 1))))
        for k in range(core):
            px(x, h - 1 - k, ROOT if k < 1 or (k < 3 and (x + k) % 2) else GREENS[0])
    # blades from the back of the clump to the front: back ones dark and tall, front ones lighter and short
    blades = []
    for i in range(70):
        x0 = cx + (rnd.random() * 2 - 1) * (cx - 1)
        d = abs(x0 - cx) / cx
        depth = rnd.random()
        hgt = (13 - 4 * depth) * math.sqrt(max(0, 1 - d * d)) + rnd.uniform(-1.5, 1.5)
        if hgt < 2:
            continue
        lean = (x0 - cx) / cx * rnd.uniform(1, 3) + rnd.uniform(-1, 1)
        blades.append((depth, x0, hgt, lean))
    for depth, x0, hgt, lean in sorted(blades):
        c = GREENS[0] if depth < .25 else GREENS[1] if depth < .7 else GREENS[2]
        n = int(round(hgt))
        for k in range(n):
            f = k / max(1, n - 1)
            px(int(round(x0 + lean * f * f)), h - 1 - k, ROOT if k == 0 and depth < .8 else c)
        if depth > .5:
            px(int(round(x0 + lean)), h - n, TIP)
    # tall reeds through the middle, with cattails
    for i in range(4):
        x = int(round(cx + rnd.uniform(-.55, .55) * cx))
        hgt = rnd.randint(15, h - 1)
        lean = rnd.choice((-1, 0, 1))
        for k in range(hgt):
            px(x + (lean if k > hgt * .7 else 0), h - 1 - k, GREENS[1] if i % 2 else GREENS[0])
        top, xx = h - hgt, x + lean
        for y in range(top, top + 4):
            px(xx, y, CAT)
            px(xx + 1, y, CAT_SHADE)
        px(xx + 1, top + 3, CAT_END)
    return img


def sprites():
    out = {f'fawn_{m}': render(fawn(m), PAL) for m in ('open', 'teary', 'joy', 'closed')}
    out['fawn_lie'] = render(fawn_lie('closed'), PAL)
    out['fawn_rest'] = render(fawn_lie('open'), PAL)
    for i in range(5):
        out[f'fawn_bed{i}'] = reed_bed(i + 1)
    return out


def export(root):
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, 'game', 'zone', 'wild')
    sheet.save(os.path.join(d, 'fawn.png'))
    with open(os.path.join(d, 'fawn.json'), 'w') as f:
        json.dump(rects, f, separators=(',', ':'))
    return sheet, rects


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    sheet, rects = export(root)
    print(rects)
    if '--preview' in sys.argv:
        zoom(sheet, 10, bg=(120, 170, 100)).save(sys.argv[sys.argv.index('--preview') + 1])
