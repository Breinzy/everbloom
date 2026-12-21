"""The owl: a little tawny owlet from the Old Oak in Whisperwood, with a hurt wing.

Drawn to sit with the other critters and to match its journal icon (a_owl):
black outline, big round head, little ear tufts, a pale face disc, round
yellow eyes, an orange beak, a speckled cream chest.

A small sheet of its own (game/zone/wild/owl.png + owl.json), like the fawn's:
  owl_<mood>        perched, wings folded (open, teary, joy, closed, hoot)
  owl_hurt_<mood>   its left wing hanging limp (teary, open, joy, hoot)
  owl_band_<mood>   the wing wrapped in Nora's bandage (open, joy, closed, hoot)
                    (hoot: eyes shut, beak open, its white throat puffed out)
  owl_fly0/1        wings out: up and down
  owl_hurt_tilt, owl_band_tilt  its head cocked: "that's not it…" (a wrong note)
  owl_sleep         fluffed round, eyes shut, head sunk in
  owl_hole          its sleepy face, just fitting the nest box's hole (by day)
And Nora's wing salve, a bag icon (ICONS, exported by zone_export).

    python3 tools/art/world/owl.py [--preview out.png]
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image  # noqa: E402
from pixel import check, render, zoom  # noqa: E402
from world import critters as C  # noqa: E402

K = (0, 0, 0)
# k outline, O brown, D its shade, o cream chest, W face disc, Y eye ring,
# e eyes, x shine, b beak, T toes, t tear, p blush, m inside the beak,
# B bandage, g its shade
OWL = check(C.mirror([
    ".k......",
    ".kk.....",
    ".kOk.kkk",
    "kOOOkOOO",
    "kOOOOOOO",
    "kOWWWWOO",
    "kWWYYWWD",
    "kWYeeYWD",
    "kWYeeYWb",
    "kWWYYWWb",
    ".kOWWWOO",
    ".kDOoooo",
    "kDDOocco",
    "kDDOoooo",
    ".kDDccoc",
    "..kDOooo",
    "...kkTTk",
    "....kkk.",
]), "owl")
EYES = [(3, 7), (10, 7)]           # the top-left pixel of each 2x2 pupil


def face(rows, mood, eyes=EYES):
    """Owl eyes are the whole face: big round ones with a shine (open), bigger
    and wet (teary), happy arcs ^ ^ (joy), sleepy arcs (closed)."""
    g = [list(r) for r in rows]
    for x, y in eyes:
        for dy in range(-1, 3):                    # clear the ring and pupil to the disc
            for dx in range(-1, 3):
                g[y + dy][x + dx] = 'W'
        if mood in ('open', 'teary'):
            for dy in range(-1, 3):
                for dx in range(-1, 3):
                    edge = dy in (-1, 2) or dx in (-1, 2)
                    corner = dy in (-1, 2) and dx in (-1, 2)
                    if edge and not corner:
                        g[y + dy][x + dx] = 'Y'
            for dy in (0, 1):
                for dx in (0, 1):
                    g[y + dy][x + dx] = 'e'
            g[y][x] = 'x'                          # the light from the top left, in both eyes
            if mood == 'teary':
                g[y + 1][x + 1] = 'x'
                g[y + 2][x - 1 if x < 7 else x + 2] = 't'
                g[y + 3][x - 1 if x < 7 else x + 2] = 't'
        elif mood == 'joy':
            g[y + 1][x - 1] = g[y + 1][x + 2] = 'e'
            g[y][x] = g[y][x + 1] = 'e'
            g[y + 2][x - 1 if x < 7 else x + 2] = 'p'
        elif mood == 'closed':
            g[y][x - 1] = g[y][x + 2] = 'e'
            g[y + 1][x] = g[y + 1][x + 1] = 'e'
        elif mood == 'sleep':
            for dx in range(-1, 3):
                g[y + 1][x + dx] = 'e'
    return [''.join(r) for r in g]


def owl(mood='open'):
    return face(OWL, mood)


def paint(rows, marks, dx=0):
    """Draw marks {y: (x0, 'pixels')} over rows ('.' leaves what's there)."""
    g = [list(r) for r in rows]
    for y, (x0, s) in marks.items():
        for i, ch in enumerate(s):
            if ch != '.' and 0 <= y < len(g) and 0 <= x0 + dx + i < len(g[y]):
                g[y][x0 + dx + i] = ch
    return [''.join(r) for r in g]


def base(mood):
    """The face in a mood, or hooting."""
    return hoot() if mood == 'hoot' else face(OWL, mood)


def hurt(mood='teary'):
    """Its left wing hangs limp off its shoulder, the long feathers trailing."""
    p = 4
    rows = [list('.' * p + r) for r in base(mood)]
    for y in range(11, 16):                       # its side, with no wing folded against it
        for x in range(p, p + 4):
            if rows[y][x] == 'D':
                rows[y][x] = 'O' if x == p + 2 or rows[y][x - 1] == 'k' else 'o'
    rows = [''.join(r) for r in rows]
    return paint(rows, {                          # out and down from the shoulder, overlapping it
        10: (3, '..k'),
        11: (2, '.kOODk'),
        12: (1, '.kOoODk'),
        13: (1, 'kOooDk'),
        14: (0, 'kOoODk'),
        15: (0, 'kDODk'),
        16: (0, 'kDkDk'),
        17: (0, 'k.k.k'),
    })


def bandaged(mood='open'):
    """Nora's bandage: the left wing wrapped snug, a sling across its chest, a pink pin."""
    rows = base(mood)
    return paint(rows, {
        11: (1, 'kgB'),
        12: (0, 'kBgBB'),
        13: (0, 'kgBgBBB'),
        14: (1, 'kBgBpBB'),
        15: (2, 'kgB'),
    })


def hoot():
    """Eyes shut, beak open (hoo-hoo), its white throat puffed out."""
    rows = face(OWL, 'closed')
    return paint(rows, {
        8: (7, 'b'),
        9: (6, 'bmb'),
        10: (5, 'WWbWW'),
        11: (5, 'WWWWW'),
        12: (6, 'WoW'),
    })


def tilt(rows, p=0):
    """Its head cocked, puzzled: the left half of its head, tuft and all, a
    pixel higher than the right, so one eye sits above the other."""
    W = len(rows[0])
    g = [list('.' * W)] + [list(r) for r in rows]
    for x in range(p, p + 6):
        for y in range(0, 12):
            g[y][x] = g[y + 1][x]
    return [''.join(r) for r in g]


def wing_shape(poly, W, H):
    """A wing from a polygon: filled brown, its pale underside by the body,
    darker long feathers at the far end, notched between, outlined."""
    from PIL import ImageDraw
    m = Image.new('L', (W, H), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    inside = lambda x, y: 0 <= x < W and 0 <= y < H and m.getpixel((x, y)) > 0
    tipx = min(p[0] for p in poly)
    out = {}
    for y in range(H):
        for x in range(W):
            if not inside(x, y):
                continue
            edge = not all(inside(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            far = (x - tipx) / max(1, 9 - tipx)
            if edge:
                out[(x, y)] = 'k'
            elif far < .35:
                out[(x, y)] = 'D' if (x + y) % 3 else 'O'
            elif far < .7:
                out[(x, y)] = 'O' if (x * 2 + y) % 5 else 'D'
            else:
                out[(x, y)] = 'o' if (x + 2 * y) % 4 else 'O'
    return out


def fly(up):
    """Front on, wings out: up (raised beside its head) or down (swept low)."""
    body = paint(face(OWL, 'open'), {y: (0, 'k') for y in range(12, 15)})
    body = paint(body, {12: (1, 'oo'), 13: (1, 'oO'), 14: (1, 'oo'), 15: (2, 'o')})
    body = [r[:-3] + ''.join('o' if c == 'D' else c for c in r[-3:]) if 11 <= i <= 15 else r for i, r in enumerate(body)]
    W, H = 33, 19
    rows = [list('.' * 9 + r + '.' * 9) for r in body] + [list('.' * W)]
    if up:
        poly = [(11, 14), (11, 10), (6, 5), (1, 0), (0, 2), (1, 6), (3, 9), (6, 12), (9, 15)]
    else:
        poly = [(11, 11), (11, 14), (8, 15), (4, 17), (1, 18), (0, 16), (2, 13), (6, 11)]
    shape = wing_shape(poly, W, H)
    for (x, y), ch in shape.items():
        for xx in (x, W - 1 - x):
            if rows[y][xx] in '.kDO':
                rows[y][xx] = ch
    if up:                                        # its feathers' ends, notched
        for x, y in ((1, 6), (3, 9)):
            for xx in (x, W - 1 - x):
                rows[y][xx] = '.'
    else:
        for x, y in ((2, 18), (4, 18)):
            for xx in (x, W - 1 - x):
                rows[y][xx] = '.'
    return [''.join(r) for r in rows]


def sleep():
    """Fluffed into a ball: the tufts flat, the head sunk, eyes shut."""
    rows = face(OWL, 'sleep')
    body = rows[3:]
    body[0] = '..kkkkkkkkkkk..'
    body = paint(body, {1: (0, '.k'), 2: (0, 'k')})
    body = paint(body, {1: (13, 'k.')})
    return body


HOLE = check([
    "kOOk",
    "WeeW",
    "WWbW",
    "OWWO",
], "owl in the hole")

PAL = {"k": K, "O": (170, 120, 84), "D": (128, 84, 58), "o": (232, 200, 154), "W": (252, 246, 232),
       "Y": (255, 206, 84), "e": K, "x": (255, 255, 255), "b": (240, 160, 60), "T": (226, 150, 66),
       "t": C.TEAR, "p": (246, 170, 180), "m": (120, 52, 48), "B": (255, 255, 255), "g": (214, 218, 230), "c": (210, 166, 120)}


# Nora's wing salve, a little tin with a mint lid and a feather on the label: in the bag
SALVE = [
    "...aSSSSSS...",
    ".aSSSSSSSSSs.",
    ".sssssssssss.",
    ".ddddddddddd.",
    "..cCCCCCCCc..",
    "..cCCCCCFCc..",
    "..cCCCCFFCc..",
    "..cCCCFFFCc..",
    "..cCCFFFCCc..",
    "..cCfCCCCCc..",
    "...ccccccc...",
]


def salve():
    from world.fish import outline
    rows = outline(SALVE, m=1)
    return render(rows, {"k": K, "a": (196, 238, 216), "S": (150, 214, 186), "s": (112, 186, 156), "d": (78, 146, 120),
                         "c": (222, 200, 170), "C": (252, 240, 222), "f": (150, 104, 72), "F": (196, 146, 104)})


# the feather it leaves by the nest box: the same shape as the wild feather in
# the bag, but tawny with soft dark bars and a pale tip, so it's plainly the owl's
OWLFEATHER = [
    ".........aaa.",
    "........awwwa",
    ".......awcwwa",
    "......aecbeda",
    ".....abcbbda.",
    "....abceeda..",
    "...aecbbda...",
    "..abcbedda...",
    ".abceeda.....",
    ".afbdaa......",
    "afaaa........",
    ".a...........",
]


def owlfeather():
    return render(OWLFEATHER, {"a": (40, 28, 36), "b": (200, 150, 104), "c": (248, 230, 196), "d": (140, 94, 62),
                               "e": (100, 64, 46), "f": (255, 240, 236), "w": (236, 206, 160)})


ICONS = {"salve": salve, "owlfeather": owlfeather}   # in the bag


def sprites():
    out = {f'owl_{m}': render(owl(m), PAL) for m in ('open', 'teary', 'joy', 'closed')}
    out['owl_hoot'] = render(hoot(), PAL)
    for m in ('teary', 'open', 'joy', 'hoot'):
        out[f'owl_hurt_{m}'] = render(hurt(m), PAL)
    for m in ('open', 'joy', 'closed', 'hoot'):
        out[f'owl_band_{m}'] = render(bandaged(m), PAL)
    out['owl_hurt_tilt'] = render(tilt(hurt('open'), 4), PAL)
    out['owl_band_tilt'] = render(tilt(bandaged('open')), PAL)
    out['owl_fly0'] = render(fly(True), PAL)
    out['owl_fly1'] = render(fly(False), PAL)
    out['owl_sleep'] = render(sleep(), PAL)
    out['owl_hole'] = render(HOLE, PAL)
    return out


def export(root):
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, 'game', 'zone', 'wild')
    sheet.save(os.path.join(d, 'owl.png'))
    with open(os.path.join(d, 'owl.json'), 'w') as f:
        json.dump(rects, f, separators=(',', ':'))
    return sheet, rects


if __name__ == '__main__':
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
    sheet, rects = export(root)
    print(rects)
    if '--preview' in sys.argv:
        zoom(sheet, 10, bg=(44, 52, 86)).save(sys.argv[sys.argv.index('--preview') + 1])
