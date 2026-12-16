"""Tree sprites, drawn for the Everbloom's bundles and then set aside (the
dormouse took the job). Kept here in case they find another home. Only the
bundle parcel at the bottom is exported for the game (zone_export.py).

They were to live in the Everbloom's roots, one for each part of the tree: Moss (the roots), Acorn (the trunk), Bud (the
branches), Petal (the blossom) and Glow (the crown). Each is a round little
body with stubby arms and a crest of its own on top, in the friends' style
(critters.py): black outline, 1x2 eyes, pink blush.

Moods: idle (two frames, a gentle squash), joy (arms up, ^ ^), sleep (eyes
shut, sunk down a little), hold (arms out, for taking a gift). Plus the
bundle: a little cloth parcel tied with a ribbon, for the bundle list."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from PIL import Image
from pixel import check, render, zoom
from world.critters import mirror, moods, K

# the body, left half with the centre column (13 wide when mirrored); B body, S shade, H highlight
BODY = check(mirror([
    "....kkk",
    "..kkBBB",
    ".kBBBBB",
    ".kHBBBB",
    "kBHBBBB",
    "kBBBBBB",
    "kBBBBBB",
    "kBBBBBB",
    "kSBBBBB",
    ".kSBBBB",
    ".kSSBBB",
    "..kkSSS",
    "...kSkk",
    "...kk..",
]), "sprite body")
EYES = [(4, 5), (8, 5)]
BLUSH = [(3, 8), (9, 8)]

# crests: rows drawn over the top of the body (y can be negative: above it), centred on x=6
CRESTS = {
    "moss": [  # a two-leaf sprout
        (-4, "..kk.kk.."),
        (-3, ".kLLklLk."),
        (-2, ".kLlkLLk."),
        (-1, "..kkTkk.."),
        (0, "....k...."),
    ],
    "acorn": [  # an acorn cap with a stalk
        (-3, "....kk...."),
        (-2, "...kTk...."),
        (-1, ".kkkkkkkk."),
        (0, "kCcCcCcCck"),
        (1, "kcCcCcCcCk"),
        (2, ".kkkkkkkk."),
    ],
    "bud": [  # a closed rosebud on a green calyx
        (-5, "....kk..."),
        (-4, "...kRRk.."),
        (-3, "..kRrRRk."),
        (-2, "..kRRrRk."),
        (-1, "..kLRRLk."),
        (0, "...kLLk.."),
    ],
    "petal": [  # an open five-petal blossom
        (-6, "....kkk...."),
        (-5, "...kPpPk..."),
        (-4, ".kkkPpPkkk."),
        (-3, "kPpPkYkPpPk"),
        (-2, "kPPpYYYpPPk"),
        (-1, ".kPPkYkPPk."),
        (0, "..kPPkPPk.."),
    ],
    "glow": [  # a little star on a curl
        (-5, ".....k....."),
        (-4, "....kYk...."),
        (-3, ".kkkYYYkkk."),
        (-2, "..kYYwYYk.."),
        (-1, "...kYkYk..."),
        (0, "...kk.kk..."),
    ],
}
SPRITES = {
    "moss": {"B": (176, 220, 128), "S": (122, 176, 88), "H": (222, 244, 184), "L": (96, 170, 74), "l": (150, 210, 100), "T": (112, 84, 56)},
    "acorn": {"B": (232, 190, 136), "S": (190, 140, 92), "H": (250, 222, 180), "C": (128, 86, 52), "c": (168, 116, 70), "T": (112, 84, 56)},
    "bud": {"B": (252, 204, 212), "S": (226, 156, 174), "H": (255, 232, 236), "R": (228, 86, 128), "r": (250, 150, 182), "L": (110, 176, 84)},
    "petal": {"B": (255, 238, 242), "S": (238, 198, 214), "H": (255, 255, 255), "P": (246, 158, 192), "p": (252, 206, 222), "Y": (250, 212, 90)},
    "glow": {"B": (214, 198, 252), "S": (164, 144, 226), "H": (240, 232, 255), "Y": (255, 224, 110), "w": (255, 250, 220)},
}
NAMES = {"moss": "Moss", "acorn": "Acorn", "bud": "Bud", "petal": "Petal", "glow": "Glow"}
COMMON = {"k": K, "e": K, "b": (246, 150, 160), "x": (255, 255, 255)}
MOODS = ["idle0", "idle1", "joy", "sleep", "hold"]
TOP = 6   # rows of room above the body for crests and raised arms
W = 15    # 13-wide body plus a column each side for arms


def _grid(name, mood):
    """The whole sprite in one character grid, W wide, with the body's feet on the last row."""
    body = [list(r) for r in BODY]
    face = {"idle0": "open", "idle1": "open", "joy": "joy", "sleep": "closed", "hold": "open"}[mood]
    body = [list(r) for r in moods(["".join(r) for r in body], EYES, face, eye="e", fur="B")]
    if mood != "sleep":
        for x, y in BLUSH:
            body[y][x] = "b"
    if mood in ("idle0", "idle1", "hold", "sleep"):            # a tiny smile
        body[7][6] = "k"
    if mood == "idle1":                                          # squash: one row shorter, a little wider look
        body = body[:6] + body[7:]
    if mood == "sleep":
        body = body[:5] + body[6:]
    H = TOP + len(BODY) + 1
    g = [["."] * W for _ in range(H)]
    oy = H - len(body)
    for y, r in enumerate(body):
        for x, ch in enumerate(r):
            if ch != ".":
                g[oy + y][x + 1] = ch
    # arms: little nubs at the sides, up for joy, out for hold
    def nub(y, out):
        for side, d in ((0, 1), (W - 1, -1)):
            x = side + d * (1 - out)
            g[y - 1][x] = g[y - 1][x] if g[y - 1][x] != "." else "k"
            g[y][x - d * 0] = "k"; g[y + 1][x] = "k"
            g[y][x + d] = "B"; g[y + 1][x + d] = "B" if mood != "hold" else "S"
            g[y + 2][x + d] = g[y + 2][x + d] if g[y + 2][x + d] != "." else "k"
    ay = oy + 6 - (1 if mood == "idle1" else 0)
    if mood == "joy":
        for side, d in ((0, 1), (W - 1, -1)):
            g[oy + 1][side + d] = "k"; g[oy + 2][side] = "k"; g[oy + 2][side + d] = "B"; g[oy + 3][side] = "k"; g[oy + 3][side + d] = "B"
    elif mood == "hold":
        nub(ay + 1, 1)
    elif mood != "sleep":
        nub(ay, 1)
    # crest, centred on the body's middle column
    cx = 1 + 6
    for dy, row in CRESTS[name]:
        y = oy + dy
        x0 = cx - len(row) // 2
        for i, ch in enumerate(row):
            if ch == "." or y < 0:
                continue
            if ch == "k" and g[y][x0 + i] not in (".", "k"):
                continue                                         # don't cut lines through the body
            g[y][x0 + i] = ch
    return ["".join(r) for r in g]


def sprite(name, mood):
    pal = dict(COMMON)
    pal.update(SPRITES[name])
    return render(check(_grid(name, mood), f"{name} {mood}"), pal)


# ------------------------------------------------------------------ the bundle: a cloth parcel tied with a ribbon
BUNDLE = check([
    "......kk.kk.....",
    ".....kRkkRk.....",
    "......kRRk......",
    "....kkkRRkkk....",
    "..kkFFkRRkFFkk..",
    ".kFFFFkRRkFFFFk.",
    "kFfFFFkRRkFFFfFk",
    "kFfFFFkRRkFFFfFk",
    "kRRRRRRRRRRRRRRk",
    "kFfFFFkRRkFFFFFk",
    "kFfFFFkRRkFFFFFk",
    ".kfFFFkRRkFFFFk.",
    "..kkffkRRkffkk..",
    "....kkkkkkkk....",
], "bundle")
BUNDLE_PAL = {"k": K, "F": (244, 226, 190), "f": (214, 190, 146), "R": (236, 110, 150)}


def bundle():
    return render(BUNDLE, BUNDLE_PAL)


ICONS = {f"spr_{n}_{m}": (lambda n=n, m=m: sprite(n, m)) for n in SPRITES for m in MOODS}
ICONS["bundle"] = bundle

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "sprites.png"
    rows = []
    for n in SPRITES:
        rows.append([zoom(sprite(n, m), 8) for m in MOODS])
    rows.append([zoom(bundle(), 8)])
    W_ = max(sum(i.width + 16 for i in r) for r in rows)
    H_ = sum(max(i.height for i in r) + 16 for r in rows)
    sheet = Image.new("RGBA", (W_, H_), (150, 198, 100, 255))
    y = 8
    for r in rows:
        x = 8
        for im in r:
            sheet.alpha_composite(im, (x, y))
            x += im.width + 16
        y += max(i.height for i in r) + 16
    sheet.save(out)
