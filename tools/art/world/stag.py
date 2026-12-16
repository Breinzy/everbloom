"""The white stag: the valley's oldest friend, who only shows himself to someone
every creature trusts. Front-on like the fawn and the other friends, but
grander: a long white face, a soft ruff at his chest, slender legs, and wide
pale-gold antlers with a little star glinting at each tip.

A sheet of his own (game/zone/wild/stag.png + stag.json): standing in each
mood, his head bowed (for the wreath), wearing the starlight wreath, a step
(two frames, for walking up to her), and grazing, for his visits to the ranch.

    python3 tools/art/world/stag.py [--preview out.png]
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image  # noqa: E402
from pixel import check, render, zoom  # noqa: E402
from world import critters as C  # noqa: E402

K = (0, 0, 0)
# k outline, W coat, s its cool shade, d deeper shade, w pale muzzle, P inner ear,
# n nose, e eyes, A antler, a antler shade, Y the star at a tip, H hooves
PAL = {"k": K, "W": (246, 246, 252), "s": (212, 216, 236), "d": (178, 184, 218), "w": (234, 222, 232),
       "P": (244, 186, 196), "n": (104, 90, 118), "e": K, "A": (240, 220, 170), "a": (204, 178, 124),
       "Y": (255, 246, 190), "H": (150, 146, 172), "x": C.WET, "t": C.TEAR,
       "g": (80, 150, 90), "G": (120, 190, 110), "o": (246, 200, 70), "p": (232, 110, 160), "f": (255, 255, 255)}

# the left half, its last column the middle (critters.mirror). The antlers are
# drawn bare and outlined by stand_rows(): A antler, a its shade, Y a star tip.
ANTLER = [
    "..Y........",
    ".A....Y....",
    ".A....A....",
    ".A....A....",
    ".A....A.Y..",
    ".aA...A.A..",
    "..aA..A.A..",
    "...aAAAAa..",
    ".....aAA...",
    "......AA...",
]
HEAD = [
    "......kkkkk",
    "kkk..kWWWWW",
    "kPPk.kWWWWA",
    "kPPPkWWWWAY",
    ".kPPkWWWWWA",
    "..kkkWWWWWW",
    "....kWWeWWW",
    "....kWWeWWW",
    "....ksWWWWW",
    ".....ksWWWW",
    ".....ksWWWW",
    "......kswww",
    "......kswnn",
    ".....kkkwww",
    ".....kWskkk",
]
BODY = [
    ".....kWsddd",
    "....kWWWsss",
    "...kWWWWWWW",
    "...ksWWsWWW",
    "...ksWWWsWW",
    "...ksWWWWsW",
    "...ksWWWWWs",
    "....ksWWWWW",
    "....kskskkk",
    "....kWkWk..",
    "....kWkWk..",
    "....kWkWk..",
    "....ksksk..",
    "....kHkHk..",
]
EYES = [(7, 16), (13, 16)]


def stand_rows(antler=ANTLER, head=HEAD, body=BODY):
    half = [list(r) for r in antler] + [list(r) for r in head] + [list(r) for r in body]
    n = len(antler)
    # outline the antlers: any empty pixel touching one
    pts = [(x, y) for y in range(n) for x in range(11) if half[y][x] in "AaY"]
    for x, y in pts:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            X, Y = x + dx, y + dy
            if 0 <= X < 11 and 0 <= Y < len(half) and half[Y][X] == ".":
                half[Y][X] = "k"
    return C.mirror(["".join(r) for r in half])


STAND = check(stand_rows(), "stag stand")
TOP = len(ANTLER) + len(HEAD)          # the antlers and head; the body below


def lowered(d, rows=STAND):
    """His head and antlers lowered d pixels over his chest (a bow, or grazing)."""
    head, body = rows[:TOP], rows[TOP:]
    # body below, the lowered head over it
    out = [list("." * len(rows[0])) for _ in range(TOP)] + [list(r) for r in body]
    for y, r in enumerate(head):
        for x, c in enumerate(r):
            if c != "." and y + d < len(out):
                out[y + d][x] = c
    return ["".join(r) for r in out]


# the starlight wreath round his neck: leaves, star lilies, a gold star, a pink bow
WREATH = C.mirror([
    "....gk.....",
    "....Ggk....",
    "....kGgk...",
    ".....kfGgk.",
    "......kGoGg",
    ".......kgGp",
    "........kpp",
])


def wreathed(rows):
    g = [list(r) for r in rows]
    y0 = len(ANTLER) + 12
    for dy, r in enumerate(WREATH):
        for x, c in enumerate(r):
            if c != ".":
                g[y0 + dy][x] = c
    return ["".join(r) for r in g]


LEGS = (5, 7, 13, 15)


def step(lift):
    """A step: the legs in lift come up a pixel off the ground."""
    g = [list(r) for r in STAND]
    b = len(g) - 1
    for c in lift:
        g[b - 2][c], g[b - 1][c], g[b][c] = "s", "H", "."
    planted = [c for c in LEGS if c not in lift]
    for x in range(len(g[b])):
        if g[b][x] == "k" and not any(abs(x - c) == 1 for c in planted):
            g[b][x] = "."
    return ["".join(r) for r in g]


def stag(mood="open"):
    return C.moods(STAND, EYES, mood, wet="x", fur="W")


def sprites():
    out = {f"stag_{m}": render(stag(m), PAL) for m in ("open", "teary", "joy", "closed")}
    out["stag_step0"] = render(C.moods(step((5, 13)), EYES, "open", fur="W"), PAL)
    out["stag_step1"] = render(C.moods(step((7, 15)), EYES, "open", fur="W"), PAL)
    bow = [(x, y + 4) for x, y in EYES]
    out["stag_bow"] = render(C.moods(lowered(4), bow, "closed", fur="W"), PAL)
    out["stag_wreath"] = render(wreathed(C.moods(STAND, EYES, "joy", fur="W")), PAL)
    out["stag_wreath_closed"] = render(wreathed(C.moods(STAND, EYES, "closed", fur="W")), PAL)
    graze = [(x, y + 9) for x, y in EYES]
    out["stag_graze"] = render(C.moods(lowered(9), graze, "closed", fur="W"), PAL)
    return out


def export(root):
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, H - im.height)); rects[name] = [x, H - im.height, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, "game", "zone", "wild")
    sheet.save(os.path.join(d, "stag.png"))
    with open(os.path.join(d, "stag.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    return sheet, rects


if __name__ == "__main__":
    if "--preview" in sys.argv:
        ims = sprites()
        W = sum(i.width + 2 for i in ims.values()); H = max(i.height for i in ims.values())
        sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0)); x = 0
        for im in ims.values():
            sheet.alpha_composite(im, (x, H - im.height)); x += im.width + 2
        zoom(sheet, 10, bg=(46, 70, 74)).save(sys.argv[sys.argv.index("--preview") + 1])
    else:
        root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        print(export(root)[1])
