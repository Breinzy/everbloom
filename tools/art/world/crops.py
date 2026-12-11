"""The farm: soil beds, ten crops in four growth stages, and their bag icons.

    python3 -m world.crops OUT.png      a check sheet at 6x

Crops come in four families that share their early stages:
  root    radish, carrot             leaves first, then a shoulder showing
  bush    strawberry, dewberry       a low mound, flowers, then berries
  vine    pumpkin, honeymelon        big leaves, a green fruit, then ripe
  flower  lavender, sunflower,       a shoot, a bud, then the bloom
          moonbloom, star lily

stages: 0 seed (a little mound), 1 sprout, 2 young, 3 grown, 4 ripe.
Every sprite's bottom middle pixel is where it stands in the bed.
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import paint
from world.paint import rgba

# ------------------------------------------------------------------ colours
OUT = (40, 92, 64)
LEAVES = {"k": OUT, "g": (166, 222, 122), "G": (112, 184, 98), "d": (72, 142, 86), "s": (92, 160, 88)}
FERNY = {"k": OUT, "g": (184, 232, 136), "G": (132, 198, 106), "d": (86, 156, 90), "s": (100, 170, 92)}
BLUE_LEAVES = {"k": (38, 74, 82), "g": (168, 222, 190), "G": (110, 176, 150), "d": (70, 134, 120), "s": (92, 150, 130)}
SILVER = {"k": (54, 70, 92), "g": (196, 224, 216), "G": (140, 186, 170), "d": (96, 146, 140), "s": (112, 160, 150)}
GOLD_LEAVES = {"k": (54, 88, 48), "g": (190, 226, 110), "G": (136, 192, 84), "d": (92, 150, 70), "s": (104, 162, 72)}

SOIL_DRY = {"o": (118, 80, 60), "L": (214, 168, 122), "l": (196, 148, 104), "m": (176, 128, 90),
            "d": (148, 104, 76), "D": (128, 88, 66), "p": (226, 190, 150)}
SOIL_WET = {"o": (72, 46, 46), "L": (150, 106, 86), "l": (132, 92, 76), "m": (114, 78, 66),
            "d": (94, 62, 56), "D": (82, 54, 50), "p": (176, 186, 210)}

PW, PH = 22, 14                    # one bed
PLANT_AT = (11, 9)                 # where a crop stands in its bed


# ------------------------------------------------------------------ beds
def bed(wet=False, seed=1):
    """A soft, pillowy mound of dug earth: a lit top, two broken furrows, a
    shaded side below. Wet soil is darker and cooler, with a little shine."""
    pal = SOIL_WET if wet else SOIL_DRY
    rnd = random.Random(seed)
    img = Image.new("RGBA", (PW, PH), (0, 0, 0, 0))
    cx, cy, a, b = (PW - 1) / 2, (PH - 1) / 2, PW / 2, PH / 2
    inside = {(x, y) for y in range(PH) for x in range(PW)
              if abs((x - cx) / a) ** 3 + abs((y - cy) / b) ** 3 <= 1}
    for (x, y) in inside:
        edge = any((x + dx, y + dy) not in inside for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        v = (y - cy) / b
        if edge:
            k = "d" if v < -.3 else "o"
        else:
            k = "L" if v < -.6 else "D" if v > .55 else "m"
        img.putpixel((x, y), rgba(pal[k]))
    for fy in (4, 8):                                   # furrows: dashes of shadow with a lit ridge above
        x = 3 + rnd.randrange(2)
        while x < PW - 4:
            n = rnd.choice((2, 3, 3, 4))
            for i in range(n):
                if x + i < PW - 3 and (x + i, fy) in inside:
                    img.putpixel((x + i, fy), rgba(pal["d"]))
                    img.putpixel((x + i, fy - 1), rgba(pal["l"]))
            x += n + rnd.choice((1, 2))
    for _ in range(5):                                  # clods
        x, y = rnd.randrange(4, PW - 4), rnd.choice((2, 6, 10))
        img.putpixel((x, y), rgba(pal["p"] if not wet else pal["l"]))
    if wet:
        for x, y in ((6, 3), (7, 3), (14, 7), (15, 7), (9, 10)):
            img.putpixel((x, y), rgba(pal["p"]))
    return img


def wild_bed(seed=1):
    """A bed nobody has dug yet: a darker patch of tufty grass and a stone."""
    rnd = random.Random(seed)
    img = Image.new("RGBA", (PW, PH), (0, 0, 0, 0))
    dark = [(110, 160, 82), (92, 140, 74), (74, 120, 66)]
    for y in range(2, PH - 1):
        for x in range(1, PW - 1):
            if ((x - 10.5) / 10) ** 2 + ((y - 7.5) / 5.6) ** 2 <= 1:
                img.putpixel((x, y), rgba(dark[1] if (x * 7 + y * 3) % 5 else dark[2]))
    for _ in range(9):                                  # tufts
        x, y = rnd.randrange(2, PW - 3), rnd.randrange(3, PH - 3)
        for dx, dy, c in ((0, 0, dark[0]), (1, -1, (138, 186, 98)), (2, 0, dark[0]), (1, 0, dark[2])):
            if img.getpixel((x + dx, y + dy))[3]:
                img.putpixel((x + dx, y + dy), rgba(c))
    for dx, dy, c in ((15, 4, (182, 182, 190)), (16, 4, (214, 214, 214)), (15, 5, (146, 146, 160)), (16, 5, (182, 182, 190)),
                      (5, 9, (240, 220, 120)), (12, 10, (250, 250, 250))):      # a stone and two weed flowers
        img.putpixel((dx, dy), rgba(c))
    return img


# ------------------------------------------------------------------ shared early stages
MARKER = check([
    ".kkk.",
    "kCCck",
    "kCwck",
    "kcCck",
    ".kkk.",
    "..S..",
    "..S..",
    ".mSm.",
], "plant marker")

SPROUT = check([
    "kk...kk",
    "kgGkGgk",
    ".kGsGk.",
    "...s...",
    "...s...",
], "sprout")

YOUNG = {
    "root": check([
        "....kk.....",
        "...kgGk....",
        "kk.kGGk.kk.",
        "kgkkGdkkGgk",
        "kGGkGdkGGdk",
        ".kdGksdkGk.",
        "..kkdsdkk..",
        "....kkk....",
    ], "young root"),
    "flower": check([
        "....kk...",
        "...kgGk..",
        "...kGdk..",
        "kk..ks.kk",
        "kgk.s.kgk",
        "kGGks.kGk",
        ".kdGsGdk.",
        "...ksk...",
    ], "young flower"),
}


def young_mound(ramp, out, seed, r=3.6, spread=4):
    circles = [(5, 5, r), (5 + spread, 5, r), (5 + spread / 2, 3, r + .4)]
    img, _ = paint.puffs(circles, ramp, out, seed=seed, ticks=.0)
    return img


# ------------------------------------------------------------------ root crops
ROOT_GROWN = check([
    ".....kkk.....",
    "....kgGGk....",
    ".kk.kgGGk.kk.",
    "kgGkkGGdkkGgk",
    "kgGGkGGdkGGdk",
    "kGGdkGdskGGdk",
    ".kGdGksdkGdk.",
    "..kkdGsdGkk..",
    "....kdsdk....",
    ".....kkk.....",
], "root grown")

CARROT_GROWN = check([
    "..k...k...k..",
    ".kgk.kgk.kgk.",
    ".kGgkkGkkgGk.",
    "kgkGkgGgkGkgk",
    "kGgkGkGkGkgGk",
    ".kGkGgsgGkGk.",
    "..kdkGsGkdk..",
    "...kkdsdkk...",
    "....kdsdk....",
    ".....kkk.....",
], "carrot grown")

RADISH_TOP = check([
    "..kkkkk..",
    ".kRwRRRk.",
    "kRwRRRRrk",
    "kRRRRRrrk",
    ".kRRRrrk.",
    "..kkkkk..",
], "radish top")
RADISH_PAL = {"R": (236, 74, 120), "r": (184, 44, 96), "w": (255, 190, 214)}

CARROT_TOP = check([
    ".kkkkkk.",
    "kOwOOOok",
    "kOOOOook",
    ".kOOOok.",
    "..kkkk..",
], "carrot top")
CARROT_PAL = {"O": (255, 150, 56), "o": (220, 102, 40), "w": (255, 206, 130)}


# ------------------------------------------------------------------ bushes
def bush_body(seed, ramp, out):
    circles = [(5, 7, 4.2), (13, 7, 4.2), (9, 5, 4.8), (7, 9, 3.6), (11, 9, 3.6)]
    img, _ = paint.puffs(circles, ramp, out, seed=seed, ticks=.06)
    return img


STRAWBERRY = check([
    ".kgk.",
    "kRgRk",
    "kRwRk",
    "kRRrk",
    ".krk.",
    "..k..",
], "strawberry")
STRAWBERRY_PAL = {"R": (240, 64, 86), "r": (186, 36, 66), "w": (255, 220, 200), "g": (110, 184, 96), "k": (110, 30, 50)}

DEWBERRY = check([
    ".kkk.",
    "kBwBk",
    "kBBbk",
    "kbBbk",
    ".kkk.",
], "dewberry")
DEWBERRY_PAL = {"B": (140, 132, 236), "b": (96, 84, 196), "w": (226, 232, 255), "k": (52, 40, 110)}

BLOSSOM = check([
    ".W.",
    "WyW",
    ".W.",
], "blossom")
BLOSSOM_PAL = {"W": (255, 255, 255), "y": (255, 210, 90)}


# ------------------------------------------------------------------ vines
VINE = check([
    "........kkkkk........",
    "......kkgGGGdkk......",
    "..kkk.kgGGkGGGk.kkk..",
    ".kgGGkkGGGkGGdkkGGgk.",
    "kgGGGGkkGGkGdkkGGGGdk",
    "kGGkGGGdkkkkkkGdGGkGk",
    "kGGGkGGdk.s.kGdGGkGGk",
    ".kdGGkddk.s.kdkdGGdk.",
    "..kkdddk.sss.kddkk...",
    "....kk..s...s..kk....",
], "vine")
VINE_FLOWER = check([
    "y.y",
    ".Y.",
    "y.y",
], "vine flower")


PUMPKIN = check([
    ".....kdk....",
    "..kkkkdkkk..",
    ".kOOOkOOOok.",
    "kOwOOkOOOook",
    "kOwOoOOOoook",
    "kOOOoOOOoook",
    "kOOOoOOoooOk",
    ".kooooooook.",
    "..kkkkkkkk..",
], "pumpkin")
PUMPKIN_PAL = {"O": (255, 160, 60), "o": (226, 112, 40), "w": (255, 214, 140), "k": (124, 56, 32), "d": (96, 120, 64)}
PUMPKIN_GREEN = {"O": (150, 196, 96), "o": (104, 156, 78), "w": (196, 226, 140), "k": (44, 88, 58), "d": (96, 120, 64)}

PUMPKIN_SMALL = check([
    "...kdk..",
    ".kkkdkk.",
    "kOwOkOok",
    "kOOOoOok",
    "kOOoOook",
    ".kkkkkk.",
], "small pumpkin")


def melon(ripe=True, outline=None):
    """An oval melon with three pale stripes that curve round it."""
    w, h = (13, 9) if ripe else (9, 6)
    pal = MELON_PAL if ripe else MELON_GREEN
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    cx, cy, a, b = (w - 1) / 2, (h - 1) / 2, w / 2, h / 2
    inside = {(x, y) for y in range(h) for x in range(w) if ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1}
    for (x, y) in inside:
        edge = any((x + dx, y + dy) not in inside for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if edge:
            c = outline or pal["k"]
        else:
            u, v = (x - cx) / a, (y - cy) / b
            half = math.sqrt(max(0, 1 - v * v))
            stripe = any(abs(u - math.sin(lon) * half) < .12 for lon in (-.72, 0, .72))
            c = pal["s"] if stripe else pal["w"] if u + v < -.75 else pal["m"] if u + v * .6 > .35 else pal["M"]
        img.putpixel((x, y), rgba(c))
    return img


MELON = check([
    "....kkkkk....",
    "..kkMMMmMkk..",
    ".kMwMMmMMMmk.",
    "kMwMMmMMMmMmk",
    "kMMMmMMMmMMmk",
    "kMMmMMMmMMmmk",
    ".kmMMMmMMmmk.",
    "..kkmmmmmkk..",
    "....kkkkk....",
], "melon")
MELON_PAL = {"M": (250, 214, 96), "m": (222, 168, 64), "w": (255, 240, 170), "s": (172, 182, 78), "k": (120, 88, 40)}
MELON_GREEN = {"M": (170, 208, 116), "m": (126, 170, 90), "w": (204, 232, 160), "s": (96, 150, 80), "k": (54, 96, 60)}


# ------------------------------------------------------------------ flowers
LAVENDER = check([
    ".P...P...P.",
    "PpP.PpP.PpP",
    ".pP.Pp..pP.",
    "Pp..pP..Pp.",
    ".pPkPpk.pP.",
    "Ppk.pPk.Pp.",
    ".pk.Ppkkpk.",
    "..sk.s.ks..",
    "...s.s.s...",
    "...ks.sk...",
    "....sss....",
    "....ksk....",
], "lavender")
LAVENDER_PAL = {"P": (186, 150, 236), "p": (136, 98, 200)}
LAVENDER_BUD = {"P": (150, 190, 150), "p": (108, 158, 112)}


def stem_plant(h, leaves, head, head_pal, leaf_pal, bend=0, leaf_rows=None):
    """A stalk h tall with a pair of leaves and a head on top.
    Returns the sprite, bottom middle at (w // 2, h_total - 1)."""
    hw, hh = len(head[0]), len(head)
    w = max(hw, 2 * len(leaves[0]) + 5)
    total = hh + h
    img = Image.new("RGBA", (w, total), (0, 0, 0, 0))
    cx = w // 2
    s, k = leaf_pal["s"], leaf_pal["k"]
    for y in range(hh - 1, total):                       # the stalk, with a dark edge on its right
        x = cx + round(bend * math.sin((total - y) / total * math.pi))
        img.putpixel((x, y), rgba(s))
        img.putpixel((x + 1, y), rgba(leaf_pal["d"]))
    for (ly, side) in (leaf_rows or [(hh + h // 3, -1), (hh + h * 2 // 3 - 1, 1)]):
        rows = leaves if side > 0 else [r[::-1] for r in leaves]
        lx = cx + 2 if side > 0 else cx - len(leaves[0])
        for dy, row in enumerate(rows):
            for dx, ch in enumerate(row):
                if ch != ".":
                    img.putpixel((lx + dx, ly + dy - len(leaves) + 1), rgba(leaf_pal[ch]))
    hx = cx + round(bend * math.sin(0)) - hw // 2 + 1
    for dy, row in enumerate(head):
        for dx, ch in enumerate(row):
            if ch != ".":
                img.putpixel((hx + dx, dy), rgba(head_pal[ch]))
    return img


LEAF_R = check([
    "...kk",
    ".kgGk",
    "kGGdk",
    "kdk..",
], "leaf")
LEAF_BIG = check([
    "....kkk",
    "..kkgGk",
    ".kgGGdk",
    "kGGddk.",
    "kdkkk..",
], "big leaf")

SUNFLOWER = check([
    "....YYY....",
    "..YyYYYyY..",
    ".YYyYYYYyY.",
    ".yYobbboYy.",
    "YYobBbbboYY",
    "YyobbBbboyY",
    "YYobbbbboYY",
    ".yYobbboYy.",
    ".YyYYYYYyY.",
    "..YyYYYyY..",
    "....YYY....",
], "sunflower")
SUNFLOWER_PAL = {"Y": (255, 214, 64), "y": (236, 160, 40), "o": (150, 86, 44), "b": (110, 62, 40), "B": (170, 110, 60)}
SUNFLOWER_BUD = check([
    "...kkk...",
    "..kgGGk..",
    ".kgGGGdk.",
    ".kGGGddk.",
    "..kdddk..",
    "...kkk...",
], "sunflower bud")

MOONBLOOM = check([
    "....kk.....",
    "...kWWk....",
    ".kkkWwk.kk.",
    "kWWkkWkkWWk",
    "kWwWkykWwck",
    ".kccyYykck.",
    "kWwWkykWwck",
    "kccckWkkcck",
    ".kk.kWck.k.",
    "....kcck...",
    ".....kk....",
], "moonbloom")
MOONBLOOM_PAL = {"k": (70, 88, 150), "W": (236, 244, 255), "w": (255, 255, 255), "c": (176, 200, 246),
                 "y": (255, 236, 160), "Y": (255, 250, 214)}
MOON_BUD = check([
    "..kk..",
    ".kWck.",
    "kWwcck",
    "kWccck",
    ".kcck.",
    "..kk..",
], "moon bud")

STARLILY = check([
    ".....k.....",
    "....kWk....",
    "k...kWk...k",
    "kWk.kWk.kWk",
    ".kWkkpkkWk.",
    "..kWpYpWk..",
    "kkkpYyYpkkk",
    "kWWWpYpWWWk",
    ".kkWkpkWkk.",
    "...kWkWk...",
    "...kWk.Wk..",
    "....k...k..",
], "star lily")
STARLILY_PAL = {"k": (140, 90, 130), "W": (255, 250, 252), "p": (255, 182, 214), "Y": (255, 220, 110), "y": (255, 248, 210)}
STAR_BUD = check([
    "..kk..",
    ".kWpk.",
    ".kWpk.",
    "kWWppk",
    ".kWpk.",
    "..kk..",
], "star bud")


# ------------------------------------------------------------------ the crops
CROPS = ["radish", "carrot", "strawberry", "pumpkin", "lavender", "sunflower",
         "dewberry", "moonbloom", "honeymelon", "starlily"]
FAMILY = {"radish": "root", "carrot": "root", "strawberry": "bush", "dewberry": "bush",
          "pumpkin": "vine", "honeymelon": "vine",
          "lavender": "flower", "sunflower": "flower", "moonbloom": "flower", "starlily": "flower"}
LEAF_PAL = {"radish": LEAVES, "carrot": FERNY, "strawberry": LEAVES, "dewberry": BLUE_LEAVES,
            "pumpkin": LEAVES, "honeymelon": GOLD_LEAVES, "lavender": SILVER, "sunflower": LEAVES,
            "moonbloom": BLUE_LEAVES, "starlily": LEAVES}
RAMP = lambda p: [p["g"], p["G"], p["d"], p["k"]]
COLOUR = {"radish": (236, 74, 120), "carrot": (255, 150, 56), "strawberry": (240, 64, 86), "dewberry": (140, 132, 236),
          "pumpkin": (255, 160, 60), "honeymelon": (250, 214, 96), "lavender": (186, 150, 236), "sunflower": (255, 214, 64),
          "moonbloom": (176, 200, 246), "starlily": (255, 182, 214)}


def _over(base, top, x, y):
    base.alpha_composite(top, (x, y))
    return base


def _canvas(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def stage(crop, n):
    """The crop at stage n (0 seed .. 4 ripe)."""
    lp = LEAF_PAL[crop]
    fam = FAMILY[crop]
    if n == 0:
        main = COLOUR[crop]
        return render(MARKER, {"k": (92, 58, 46), "C": main, "c": tuple(round(v * .78) for v in main), "w": (255, 255, 255),
                               "s": (196, 150, 100), "S": (150, 104, 72), "m": SOIL_DRY["d"]})
    if n == 1:
        return render(SPROUT, lp)
    if n == 2:
        if fam in ("root", "flower"):
            return render(YOUNG[fam], lp)
        return young_mound(RAMP(lp)[:4], lp["k"], seed=3, r=3.2 if fam == "bush" else 3.6, spread=4 if fam == "bush" else 6)
    ripe = n == 4
    if crop == "radish":
        leaves = render(ROOT_GROWN, lp)
        if not ripe:
            return leaves
        img = _canvas(13, 13)
        _over(img, leaves, 0, 0)
        return _over(img, render(RADISH_TOP, {"k": (120, 30, 70), **RADISH_PAL}), 2, 7)
    if crop == "carrot":
        leaves = render(CARROT_GROWN, lp)
        if not ripe:
            return leaves
        img = _canvas(13, 13)
        _over(img, leaves, 0, 0)
        return _over(img, render(CARROT_TOP, {"k": (120, 52, 30), **CARROT_PAL}), 2, 8)
    if fam == "bush":
        body = bush_body(11 if crop == "strawberry" else 12, RAMP(lp), lp["k"])
        img = _canvas(body.width, body.height + 3)
        _over(img, body, 0, 0)
        spots = [(1, 6), (7, 8), (12, 5)] if crop == "strawberry" else [(2, 5), (7, 7), (12, 4), (10, 9)]
        if not ripe:
            for x, y in spots:
                _over(img, render(BLOSSOM, BLOSSOM_PAL), x, y)
            return img
        fruit = render(STRAWBERRY, STRAWBERRY_PAL) if crop == "strawberry" else render(DEWBERRY, DEWBERRY_PAL)
        for x, y in spots:
            _over(img, fruit, x, y)
        return img
    if fam == "vine":
        body = render(VINE, lp)
        if crop == "pumpkin":
            fruit = render(PUMPKIN, PUMPKIN_PAL) if ripe else render(PUMPKIN_SMALL, PUMPKIN_GREEN)
        else:
            fruit = melon(ripe)
        img = _canvas(body.width, body.height + 4)
        _over(img, body, 0, 0)
        if not ripe:                                    # a blossom or two, and a small green fruit
            for x, y in ((3, 3), (16, 4)):
                _over(img, render(VINE_FLOWER, {"y": (255, 214, 72), "Y": (236, 150, 40)}), x, y)
        return _over(img, fruit, (img.width - fruit.width) // 2, img.height - fruit.height)
    # flowers
    if crop == "lavender":
        return render(LAVENDER, {**lp, **(LAVENDER_PAL if ripe else LAVENDER_BUD)})
    if crop == "sunflower":
        head = SUNFLOWER if ripe else SUNFLOWER_BUD
        hp = SUNFLOWER_PAL if ripe else lp
        return stem_plant(15, LEAF_BIG, head, hp, lp)
    if crop == "moonbloom":
        head = MOONBLOOM if ripe else MOON_BUD
        hp = MOONBLOOM_PAL if ripe else {**MOONBLOOM_PAL}
        return stem_plant(8, LEAF_R, head, hp, lp, bend=1)
    if crop == "starlily":
        head = STARLILY if ripe else STAR_BUD
        return stem_plant(9, LEAF_R, head, STARLILY_PAL, lp)
    raise KeyError(crop)


# ------------------------------------------------------------------ bag icons (black outline, like the other items)
K = (40, 28, 36)
PRODUCE = {
    "radish": (check([
        "...kk.kk...",
        "..kgGkGgk..",
        "...kGdGk...",
        "..kkkGkkk..",
        ".kRwRRRRrk.",
        "kRwRRRRRRrk",
        "kRRRRRRRrrk",
        "kRRRRRRrrrk",
        ".kRRRRrrrk.",
        "..kkWWWkk..",
        "....kWk....",
        ".....k.....",
    ], "radish icon"), {"k": K, "g": LEAVES["g"], "G": LEAVES["G"], "d": LEAVES["d"], "W": (255, 240, 244), **RADISH_PAL}),
    "carrot": (check([
        "......k.k.k",
        ".....kgkgGk",
        "......kGdk.",
        ".....kOOk..",
        "....kOwOok.",
        "...kOwOook.",
        "...kOOook..",
        "..kOOook...",
        "..kOook....",
        ".kOook.....",
        ".kook......",
        "..kk.......",
    ], "carrot icon"), {"k": K, "g": FERNY["g"], "G": FERNY["G"], "d": FERNY["d"], **CARROT_PAL}),
    "strawberry": (check([
        "..kk.kk..",
        ".kgGkGgk.",
        "kkGgGgGkk",
        "kRRkGkRRk",
        "kRwRRRyRk",
        "kRRRyRRrk",
        "kRyRRRyrk",
        ".kRRyRrk.",
        "..kRRrk..",
        "...kkk...",
    ], "strawberry icon"), {"k": K, "g": LEAVES["g"], "G": LEAVES["G"], "R": (240, 64, 86), "r": (186, 36, 66),
                           "w": (255, 214, 214), "y": (255, 226, 140)}),
    "dewberry": (check([
        "....kk.....",
        "...kGgk....",
        "..kkkGkkk..",
        ".kBwBkBwBk.",
        ".kBBbkBBbk.",
        "kkkbkBkbkkk",
        "kBwBkBwBk.k",
        "kBBbkBBbk..",
        ".kbkBwBkk..",
        "..kkBBbk...",
        "....kkk....",
    ], "dewberry icon"), {"k": K, "g": BLUE_LEAVES["g"], "G": BLUE_LEAVES["G"], **DEWBERRY_PAL, "k": K}),
    "pumpkin": (check([
        ".....kk.....",
        "....kdk.....",
        "..kkkdkkk...",
        ".kOOOkOOOkk.",
        "kOwOOkOOOook",
        "kOwOoOOOoook",
        "kOOOoOOOoook",
        "kOOOoOOooook",
        ".kooooooook.",
        "..kkkkkkkk..",
    ], "pumpkin icon"), {**PUMPKIN_PAL, "k": K}),
    "honeymelon": None,
    "lavender": (check([
        "....kk....",
        "...kPPk.kk",
        "...kpPkkPk",
        "..kPpPkPpk",
        "..kpPpkpPk",
        "..kPpPkPk.",
        "...kpPkpk.",
        "...kPkskk.",
        "....kssk..",
        "...kskk...",
        "..kgskgk..",
        "...kskk...",
        "...kk.....",
    ], "lavender icon"), {"k": K, **LAVENDER_PAL, "s": SILVER["d"], "g": SILVER["G"]}),
    "sunflower": None,
    "moonbloom": (check([
        "....kkk....",
        "...kWwWk...",
        ".kkkWwWkkk.",
        "kWwWkWkWwck",
        "kWWckykccck",
        ".kkkyYykkk.",
        "kWwWkykWwck",
        "kWccckkcccK".replace("K", "k"),
        ".kkk.k.kkk.",
    ], "moonbloom icon"), {"k": (60, 64, 120), **{k: v for k, v in MOONBLOOM_PAL.items() if k != "k"}}),
    "starlily": (check([
        ".....k.....",
        "....kWk....",
        "kk..kWk..kk",
        "kWkkkpkkkWk",
        ".kWkpYpkWk.",
        "..kpYyYpk..",
        "kkWWpYpWWkk",
        "kWWkkpkkWWk",
        ".kk.kWk.kk.",
        "...kWkWk...",
        "...kk.kk...",
    ], "star lily icon"), {**STARLILY_PAL, "k": (110, 60, 100)}),
}

SEED_PACKET = check([
    ".kkkkkkkkkk.",
    "kfffffffffgk",
    "kkkkkkkkkkkk",
    "kPPPPPPPPPpk",
    "kPWWWWWWWPpk",
    "kPW......Wpk",
    "kPW......Wpk",
    "kPW......Wpk",
    "kPW......Wpk",
    "kPW......Wpk",
    "kPW......Wpk",
    "kPWWWWWWWPpk",
    "kLLLLLLLLLlk",
    ".kkkkkkkkkk.",
], "seed packet")
GLYPHS = {          # 6 x 6 pictures for the packets
    "radish": (["..gg..", ".gGGg.", ".RRRR.", "RwRRRr", ".RRRr.", "..r..."], {"R": (236, 74, 120), "r": (184, 44, 96), "w": (255, 190, 214)}),
    "carrot": (["...g.g", "...gg.", "..OO..", ".OwO..", ".OO...", "O....."], {"O": (255, 150, 56), "w": (255, 206, 130)}),
    "strawberry": (["..gg..", ".RgRR.", "RwRRyR", "RRyRRr", ".RRRr.", "..Rr.."], {"R": (240, 64, 86), "r": (186, 36, 66), "w": (255, 214, 214), "y": (255, 226, 140)}),
    "dewberry": (["..g...", ".BwB..", ".BBbBw", "BwBBBb", "BBbBb.", ".bb..."], {"B": (140, 132, 236), "b": (96, 84, 196), "w": (226, 232, 255)}),
    "pumpkin": (["..d...", ".OOdOO", "OwOoOo", "OOOoOo", "OOoooo", ".oooo."], {"O": (255, 160, 60), "o": (226, 112, 40), "w": (255, 214, 140), "d": (96, 120, 64)}),
    "honeymelon": (["......", ".MsMsM", "MwsMsm", "MMsMsm", ".MsMs.", "......"], {"M": (250, 214, 96), "m": (222, 168, 64), "w": (255, 240, 170), "s": (255, 250, 224)}),
    "lavender": (["P.P.P.", "pPpPpP", "P.p.P.", "p.P.p.", ".sss..", "..s..."], {"P": (186, 150, 236), "p": (136, 98, 200), "s": (140, 186, 170)}),
    "sunflower": ([".YYYY.", "YYbbYY", "YbBbbY", "YbbbbY", "YYbbYY", ".YYYY."], {"Y": (255, 214, 64), "b": (110, 62, 40), "B": (170, 110, 60)}),
    "moonbloom": (["..cc..", ".cWWc.", "cWyyWc", "cWyyWc", ".cWWc.", "..cc.."], {"W": (255, 255, 255), "c": (150, 180, 240), "y": (255, 236, 160)}),
    "starlily": (["..p...", "..W...", "pWYWp.", ".WYW..", ".p.p..", "p...p."], {"W": (255, 250, 252), "p": (255, 182, 214), "Y": (255, 210, 90)}),
}


def seed_icon(crop):
    """A paper seed packet with a picture of the crop on the front and a band of its colour."""
    main = COLOUR[crop]
    img = render(SEED_PACKET, {"k": K, "P": (240, 220, 180), "p": (208, 180, 136), "W": (255, 250, 240),
                               "f": (226, 200, 156), "g": (196, 166, 122),
                               "L": main, "l": tuple(round(v * .76) for v in main)})
    rows, pal = GLYPHS[crop]
    pic = render(check(rows, crop + " glyph"), {"g": LEAVES["G"], "G": LEAVES["d"], **pal})
    bg = Image.new("RGBA", (6, 6), rgba((255, 250, 240)))
    bg.alpha_composite(pic)
    img.alpha_composite(bg, (3, 5))
    return img


def outlined(img, colour=K):
    """The sprite with a 1 px outline round it."""
    out = Image.new("RGBA", (img.width + 2, img.height + 2), (0, 0, 0, 0))
    out.alpha_composite(img, (1, 1))
    a = out.load()
    for y in range(out.height):
        for x in range(out.width):
            if a[x, y][3]:
                continue
            if any(0 <= x + dx < out.width and 0 <= y + dy < out.height and a[x + dx, y + dy][3] and a[x + dx, y + dy][:3] != colour
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                a[x, y] = rgba(colour)
    return out


def produce(crop):
    if crop == "honeymelon":
        return melon(True, outline=K)
    if crop == "sunflower":
        return outlined(render(SUNFLOWER, SUNFLOWER_PAL))
    rows, pal = PRODUCE[crop]
    return render(rows, pal)


def sheet(scale=6):
    """Every crop's stages in a bed, dry beds and wet beds, and the icons."""
    cols = 6
    cw, ch = 30, 34
    img = Image.new("RGBA", (cols * cw + 8, len(CROPS) * ch + 70), (120, 176, 92, 255))
    for r, crop in enumerate(CROPS):
        for n in range(5):
            x0, y0 = 4 + n * cw, 4 + r * ch
            b = bed(wet=n in (1, 3), seed=r * 5 + n)
            img.alpha_composite(b, (x0 + 2, y0 + ch - PH - 2))
            s = stage(crop, n)
            ax, ay = x0 + 2 + PLANT_AT[0], y0 + ch - PH - 2 + PLANT_AT[1]
            img.alpha_composite(s, (ax - s.width // 2, ay - s.height + 1))
        img.alpha_composite(produce(crop), (4 + 5 * cw + 2, 4 + r * ch + 4))
        img.alpha_composite(seed_icon(crop), (4 + 5 * cw + 16, 4 + r * ch + 16))
    y = len(CROPS) * ch + 10
    img.alpha_composite(bed(False), (6, y)); img.alpha_composite(bed(True), (34, y)); img.alpha_composite(wild_bed(), (62, y))
    from pixel import zoom
    return zoom(img, scale)


if __name__ == "__main__":
    import sys
    sheet().save(sys.argv[1])
