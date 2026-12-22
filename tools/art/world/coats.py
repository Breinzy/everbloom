"""Coats for the seven friends who raise families (the Game Guide's "Coats to
collect"). Every coat is the friend she already knows, recoloured: a palette
swap, and for some coats a pattern painted over the fur (the cross fox's dark
chest, a Dutch bunny's patches, a pinto hedgehog's white spines). The
Everbloom coat, the shiny, is petal pink with little flowers in its fur.

Each kind lists the poses the ranch draws it in (sitting in three moods, and
asleep), so a partner, a visitor at the arch or a grown youngster can be drawn
anywhere the friend is. Babies are in babies.py.

Coat tiers: common and rare come from genes, sky from the night in the nest,
bloom from the ranch's own magic.
"""
from PIL import Image

from pixel import render
from world import critters as CR, fawn as FW, owl as OW, brookfriends as BF, fox as FX

MOODS = ("open", "joy", "closed")
POSES = MOODS + ("sleep",)

# ------------------------------------------------------------------ the poses, as layers
# a pose is ([(grid, x, y), ...], (w, h)): layers drawn in order, later ones on top


def one(rows):
    return [(rows, 0, 0)], (len(rows[0]), len(rows))


def with_tail(body, tail, dx, dy_from_bottom, extra):
    """A body with its tail tucked behind it on the right (red panda, otter)."""
    w, h = len(body[0]) + extra, len(body)
    return [(tail, len(body[0]) + dx, h - len(tail) - dy_from_bottom), (body, 0, 0)], (w, h)


def pose(kind, p):
    if kind == "fox":
        return one(FX.CURL if p == "sleep" else FX.sit(p))
    if kind == "bunny":
        return one(CR.BUNNY_LOAF if p == "sleep" else CR.bunny(p))
    if kind == "hedgehog":
        return one(CR.HEDGE_BALL if p == "sleep" else CR.hedgehog(p))
    if kind == "redpanda":
        if p == "sleep":
            return one(CR.redpanda_curl())
        return with_tail(CR.redpanda(p), CR.PANDA_TAIL, -4, 1, 4)
    if kind == "fawn":
        return one(FW.fawn_lie("closed") if p == "sleep" else FW.fawn(p))
    if kind == "owl":
        return one(OW.sleep() if p == "sleep" else OW.owl(p))
    if kind == "otter":
        if p == "sleep":
            return one(BF.otter_curl())
        return with_tail(BF.otter(p), BF.OTTER_TAIL, -3, 0, 5)
    raise KeyError(kind)


BASE = {"fox": FX.PALETTE, "bunny": CR.BUNNY_PAL, "hedgehog": CR.HEDGE_PAL, "redpanda": CR.PANDA_PAL,
        "fawn": FW.PAL, "owl": OW.PAL, "otter": BF.OTTER_PAL}
# the keys that are fur (patterns only paint over these)
FUR = {"fox": "OorcCd", "bunny": "WwsC", "hedgehog": "Sst", "redpanda": "RrWDdT", "fawn": "FfWw",
       "owl": "ODoc", "otter": "BbLcC"}


# ------------------------------------------------------------------ pattern helpers
def grid(rows):
    return [list(r) for r in rows]


def rows_of(g):
    return ["".join(r) for r in g]


def speck(x, y, seed, every):
    return (x * 73 + y * 151 + seed * 37 + (x * y) % 7) % every == 0


def paint_where(g, test, to):
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if test(x, y, ch):
                g[y][x] = to


# ------------------------------------------------------------------ fox
def fox_cross(g, p, part):
    """A cross fox: red, with a charcoal chest and legs and dark-tipped ears."""
    h = len(g)
    if p == "sleep":   # curled: the chest is hidden; darken the legs and the shoulder
        paint_where(g, lambda x, y, ch: ch == "c" and y >= 10, "X")
        paint_where(g, lambda x, y, ch: ch == "O" and 11 <= x <= 13 and y <= 9, "Y")
        return
    nose = next(y for y, r in enumerate(g) if "n" in r)
    paint_where(g, lambda x, y, ch: ch in "cC" and y > nose, "X")         # the dark chest
    paint_where(g, lambda x, y, ch: ch == "O" and y >= h - 4, "Y")        # dark socks
    paint_where(g, lambda x, y, ch: ch == "O" and y in (5, 6) and (x in (2, 3, 15, 16)), "Y")


def fox_marble(g, p, part):
    """A marble fox: white, with a smoky mask through the eyes, smoky ear backs
    and grey marbling down its sides."""
    if p == "sleep":
        mask = {(3, 6), (4, 6), (7, 6), (8, 6), (2, 5), (9, 5)}
        paint_where(g, lambda x, y, ch: ch in "Oo" and ((x, y) in mask or (x >= 12 and speck(x, y, 3, 4))), "M")
        return
    mask = {(4, 9), (5, 9), (4, 10), (5, 8), (13, 9), (14, 9), (14, 10), (13, 8), (8, 7), (10, 7), (9, 6)}
    paint_where(g, lambda x, y, ch: ch == "O" and (x, y) in mask, "M")
    paint_where(g, lambda x, y, ch: ch == "O" and y >= 14 and (x <= 5 or x >= 13) and speck(x, y, 2, 3), "M")


def fox_silver(g, p, part):
    """Silver: black fur frosted with silver tips, and a white tail tip."""
    if p == "sleep":
        paint_where(g, lambda x, y, ch: ch == "O" and x >= 11 and speck(x, y, 5, 5), "S")
        return
    paint_where(g, lambda x, y, ch: ch == "O" and y >= 13 and speck(x, y, 5, 4), "S")


# ------------------------------------------------------------------ bunny
def bunny_dutch(g, p, part):
    """Dutch: coloured ears and cheeks with a white blaze between, and coloured
    haunches; a white collar and front."""
    W = len(g[0])
    mid = W // 2
    if p == "sleep":
        paint_where(g, lambda x, y, ch: ch in "Wws" and (x >= 8 or y <= 2) and not (y <= 2 and x == 7), "X")
        paint_where(g, lambda x, y, ch: ch == "P", "x")
        return
    paint_where(g, lambda x, y, ch: ch in "WwsP" and y <= 5, "X")                          # ears
    paint_where(g, lambda x, y, ch: ch in "Wws" and 6 <= y <= 10 and abs(x - mid) >= 2, "X")  # cheeks, round the eyes
    paint_where(g, lambda x, y, ch: ch in "Wws" and y >= 14 and abs(x - mid) >= 4, "X")    # haunches
    paint_where(g, lambda x, y, ch: ch == "P", "x")


def bunny_speckled(g, p, part):
    """Speckled (English spot): white, with dark ears, eye rings, a butterfly
    nose and a scatter of spots down its sides."""
    W = len(g[0])
    mid = W // 2
    if p == "sleep":
        paint_where(g, lambda x, y, ch: ch in "Wws" and (speck(x, y, 1, 5) or y <= 1), "X")
        return
    paint_where(g, lambda x, y, ch: ch in "Wws" and y <= 5, "X")
    for ex in (4, 10):
        for x, y in ((ex - 1, 8), (ex - 1, 9), (ex + 1, 8), (ex + 1, 9), (ex, 7)):
            if 0 <= x < W and g[y][x] in "Wws":
                g[y][x] = "X"
    paint_where(g, lambda x, y, ch: ch in "Wws" and y >= 11 and abs(x - mid) >= 3 and speck(x, y, 4, 4), "X")


# ------------------------------------------------------------------ hedgehog
def hog_pinto(g, p, part):
    """Pinto: white patches through the spines."""
    blobs = ((4, 3, 1.6), (12, 2, 1.5), (14, 7, 1.5), (8, 4, 1.1))
    paint_where(g, lambda x, y, ch: ch in "Sst" and any((x - bx) ** 2 + (y - by) ** 2 <= r * r for bx, by, r in blobs), "Q")


# ------------------------------------------------------------------ fawn
def fawn_menil(g, p, part):
    """Menil: paler, with more, brighter spots."""
    paint_where(g, lambda x, y, ch: ch == "F" and y >= 12 and speck(x, y, 6, 4), "W")


def fawn_piebald(g, p, part):
    """Piebald: big white patches, a white blaze and white socks."""
    if p == "sleep":
        paint_where(g, lambda x, y, ch: ch in "Ff" and (x <= 5 or (y >= 10 and x >= 12) or x == 8), "W")
        return
    W = len(g[0])
    mid = W // 2
    paint_where(g, lambda x, y, ch: ch in "Ff" and (x == mid and y <= 8), "W")             # blaze
    paint_where(g, lambda x, y, ch: ch in "Ff" and y >= 13 and x <= mid - 1, "W")          # one side
    paint_where(g, lambda x, y, ch: ch in "Ff" and y >= 17, "W")                           # socks


def fawn_moonlit(g, p, part):
    """Moonlit: silvery blue, its spots shining."""
    paint_where(g, lambda x, y, ch: ch == "W" and y >= 12, "G")


# ------------------------------------------------------------------ owl
def owl_speckled(g, p, part):
    paint_where(g, lambda x, y, ch: ch in "OD" and y % 2 == 1 and (x + (y // 2) * 2) % 4 == 0, "x")
    paint_where(g, lambda x, y, ch: ch == "o" and speck(x, y, 7, 5), "c")


def owl_snowy(g, p, part):
    paint_where(g, lambda x, y, ch: ch in "OD" and speck(x, y, 3, 5), "c")
    paint_where(g, lambda x, y, ch: ch == "o" and speck(x, y, 9, 6), "c")


# ------------------------------------------------------------------ everbloom: petal pink, with flowers
# where the flowers grow on each kind's sitting pose (x, y), and asleep
BLOOM_AT = {   # (x, y) of the flower tucked by its ear, then a bud with a leaf on its fur
    "fox": {"sit": [(7, 5), (14, 15)], "sleep": [(6, 2), (15, 6)]},
    "bunny": {"sit": [(5, 5), (10, 14)], "sleep": [(4, 2), (11, 5)]},
    "hedgehog": {"sit": [(5, 2), (12, 3)], "sleep": [(5, 2), (12, 3)]},
    "redpanda": {"sit": [(5, 4), (5, 15)], "sleep": [(6, 2), (15, 6)]},
    "fawn": {"sit": [(5, 2), (13, 14)], "sleep": [(6, 2), (13, 11)]},
    "owl": {"sit": [(4, 3), (11, 13)], "sleep": [(4, 1), (11, 9)]},
    "otter": {"sit": [(4, 1), (8, 15)], "sleep": [(5, 2), (15, 6)]},
}


def bloom_pattern(kind):
    def f(g, p, part):
        if part:   # the tail: a petal or two
            paint_where(g, lambda x, y, ch: ch in FUR[kind] and speck(x, y, 1, 9), "Q")
            return
        at = BLOOM_AT[kind]["sleep" if p == "sleep" else "sit"]
        H, W = len(g), len(g[0])
        (x, y), (bx, by) = at
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):   # a flower: a gold heart and four white petals
            if 0 <= x + dx < W and 0 <= y + dy < H:
                g[y + dy][x + dx] = "Q"
        g[y][x] = "y"
        if g[by][bx] != ".":                                  # a bud with a leaf
            g[by][bx] = "Q"
            if bx + 1 < W and g[by][bx + 1] not in ".k":
                g[by][bx + 1] = "g"
    return f


BLOOM_INK = {"Q": (255, 255, 255), "y": (255, 196, 64), "g": (104, 186, 116)}


# ------------------------------------------------------------------ the coats
def c(id_, name, tier, pal=None, pattern=None, sky=None, hint=""):
    return {"id": id_, "name": name, "tier": tier, "pal": pal or {}, "pattern": pattern, "sky": sky, "hint": hint}


PINK = {"hi": (255, 214, 228), "mid": (246, 164, 196), "lo": (222, 120, 166), "deep": (190, 86, 140), "cream": (255, 240, 244)}

COATS = {
    "fox": [
        c("red", "Red", "common"),
        c("amber", "Amber", "common", {"O": (242, 166, 70), "o": (252, 208, 128), "r": (214, 126, 50), "d": (120, 74, 46)}),
        c("cross", "Cross", "rare", {"O": (204, 100, 52), "r": (150, 64, 38), "X": (74, 60, 62), "Y": (50, 40, 44), "d": (44, 34, 36)},
          fox_cross, hint="A dark cross over its shoulders. Likelier when you share something you cooked."),
        c("marble", "Marble", "rare", {"O": (248, 246, 244), "o": (255, 255, 255), "r": (214, 212, 220), "d": (108, 106, 118),
                                       "M": (132, 130, 146), "C": (226, 224, 232)},
          fox_marble, hint="White, marbled with smoke. Likelier when you share something you cooked."),
        c("silver", "Silver", "sky", {"O": (70, 68, 80), "o": (116, 114, 128), "r": (44, 42, 52), "d": (30, 28, 36),
                                     "c": (206, 210, 222), "C": (172, 176, 192), "S": (190, 196, 214)},
          fox_silver, sky="moon", hint="Laid on a night of the full moon."),
        c("arctic", "Arctic", "sky", {"O": (244, 246, 252), "o": (255, 255, 255), "r": (210, 218, 232), "d": (176, 186, 206),
                                     "c": (255, 255, 255), "C": (222, 228, 240)},
          sky="snow", hint="Laid on a snowy night."),
    ],
    "bunny": [
        c("snowdrop", "Snowdrop", "common"),
        c("chestnut", "Chestnut", "common", {"W": (194, 140, 96), "w": (164, 112, 76), "s": (130, 88, 60), "p": (230, 150, 140), "P": (232, 158, 150)}),
        c("dutch", "Dutch", "rare", {"X": (88, 80, 86), "x": (140, 120, 132)}, bunny_dutch,
          hint="A white blaze and collar, dark ears and cheeks. Likelier when you share something you cooked."),
        c("speckled", "Speckled", "rare", {"X": (120, 96, 84)}, bunny_speckled,
          hint="White, with freckles down its sides. Likelier when you share something you cooked."),
        c("lilac", "Lilac", "sky", {"W": (214, 202, 230), "w": (188, 174, 210), "s": (160, 146, 186)},
          sky="fog", hint="Laid on a foggy night."),
    ],
    "hedgehog": [
        c("saltpepper", "Salt and pepper", "common"),
        c("cinnamon", "Cinnamon", "common", {"S": (200, 132, 82), "s": (162, 98, 60), "t": (248, 214, 166)}),
        c("champagne", "Champagne", "rare", {"S": (226, 200, 162), "s": (198, 170, 134), "t": (255, 244, 224)},
          hint="Pale as cream. Likelier when you share something you cooked."),
        c("pinto", "Pinto", "rare", {"Q": (252, 250, 246)}, hog_pinto, hint="Patches of white spines. Likelier when you share something you cooked."),
        c("snowflake", "Snowflake", "sky", {"S": (238, 240, 248), "s": (196, 202, 220), "t": (255, 255, 255), "p": (250, 190, 196)},
          sky="snow", hint="Laid on a snowy night."),
    ],
    "redpanda": [
        c("classic", "Classic", "common"),
        c("ruby", "Ruby", "common", {"R": (200, 64, 48), "r": (152, 44, 36), "T": (238, 158, 124), "D": (66, 30, 34)}),
        c("ginger", "Ginger", "rare", {"R": (238, 156, 84), "r": (206, 120, 62), "T": (252, 218, 170), "D": (132, 78, 54), "I": (150, 90, 64)},
          hint="Sandy and gold. Likelier when you share something you cooked."),
        c("frost", "Frost", "sky", {"R": (248, 228, 214), "r": (224, 196, 180), "T": (255, 250, 246), "D": (178, 166, 174),
                                    "d": (146, 134, 144), "I": (204, 180, 180)}, sky="snow", hint="Laid on a snowy night."),
        c("storm", "Storm", "sky", {"R": (86, 84, 104), "r": (60, 58, 76), "T": (164, 160, 190), "D": (36, 34, 46),
                                    "d": (26, 24, 34), "I": (54, 50, 70), "W": (220, 222, 236)},
          sky="storm", hint="Laid on a night of thunder."),
    ],
    "fawn": [
        c("spotted", "Spotted", "common"),
        c("menil", "Menil", "common", {"F": (226, 162, 104), "f": (190, 126, 80)}, fawn_menil),
        c("piebald", "Piebald", "rare", {}, fawn_piebald, hint="Big white patches. Likelier when you share something you cooked."),
        c("white", "White", "rare", {"F": (248, 246, 242), "f": (222, 218, 214), "W": (255, 255, 255), "H": (156, 134, 128)},
          hint="White all over. Likelier when you share something you cooked."),
        c("moonlit", "Moonlit", "sky", {"F": (150, 164, 214), "f": (112, 124, 180), "W": (230, 240, 255), "w": (214, 222, 246),
                                        "G": (255, 250, 214)}, fawn_moonlit, sky="moon", hint="Laid on a night of the full moon."),
    ],
    "owl": [
        c("tawny", "Tawny", "common"),
        c("grey", "Grey", "common", {"O": (152, 148, 144), "D": (112, 108, 108), "o": (220, 214, 206), "c": (172, 166, 160)}),
        c("pale", "Pale", "rare", {"O": (216, 188, 150), "D": (184, 152, 118), "o": (250, 238, 216), "c": (228, 208, 176)},
          hint="Pale as straw. Likelier when you share something you cooked."),
        c("speckled", "Speckled", "rare", {}, owl_speckled, hint="Dappled with white. Likelier when you share something you cooked."),
        c("snowy", "Snowy", "sky", {"O": (248, 248, 252), "D": (212, 216, 228), "o": (255, 255, 255), "c": (96, 96, 108)},
          owl_snowy, sky="snow", hint="Laid on a snowy night."),
        c("storm", "Storm", "sky", {"O": (74, 78, 98), "D": (50, 54, 72), "o": (154, 160, 186), "c": (104, 110, 136), "W": (200, 204, 222)},
          sky="storm", hint="Laid on a night of thunder."),
    ],
    "otter": [
        c("brown", "Brown", "common"),
        c("chestnut", "Chestnut", "common", {"B": (168, 96, 58), "b": (130, 70, 44), "c": (246, 222, 192), "C": (222, 194, 164)}),
        c("sandy", "Sandy", "rare", {"B": (200, 164, 112), "b": (164, 128, 86), "c": (250, 238, 216), "C": (230, 214, 190)},
          hint="Sandy as the shore. Likelier when you share something you cooked."),
        c("pale", "Pale", "rare", {"B": (208, 198, 186), "b": (174, 164, 154), "c": (252, 248, 242), "C": (230, 224, 216)},
          hint="Pale as river foam. Likelier when you share something you cooked."),
        c("silver", "Silver", "sky", {"B": (142, 148, 164), "b": (108, 114, 132), "c": (228, 234, 244), "C": (196, 204, 220)},
          sky="moon", hint="Laid on a night of the full moon."),
    ],
}

# the Everbloom coat for every kind: petal pink, the cream kept soft
BLOOM_PAL = {
    "fox": {"O": PINK["mid"], "o": PINK["hi"], "r": PINK["lo"], "d": PINK["deep"], "c": PINK["cream"], "C": (246, 214, 226)},
    "bunny": {"W": (255, 226, 236), "w": (246, 194, 214), "s": (230, 164, 194), "P": (240, 130, 170)},
    "hedgehog": {"S": PINK["mid"], "s": PINK["lo"], "t": PINK["hi"]},
    "redpanda": {"R": PINK["mid"], "r": PINK["lo"], "T": PINK["hi"], "D": (156, 70, 116), "d": (124, 52, 94), "I": PINK["deep"]},
    "fawn": {"F": PINK["mid"], "f": PINK["lo"], "w": PINK["cream"]},
    "owl": {"O": PINK["mid"], "D": PINK["lo"], "o": PINK["cream"], "c": PINK["hi"]},
    "otter": {"B": PINK["mid"], "b": PINK["lo"], "c": PINK["cream"], "C": (246, 214, 226)},
}
for kind, coats in COATS.items():
    coats.append(c("bloom", "Everbloom", "bloom", {**BLOOM_PAL[kind], **BLOOM_INK}, bloom_pattern(kind),
                   hint="The ranch's own magic. It comes in the end."))

BY_ID = {kind: {co["id"]: co for co in coats} for kind, coats in COATS.items()}


def coat_img(kind, coat_id, p="open"):
    """The friend in a coat and pose, as an image."""
    co = BY_ID[kind][coat_id]
    layers, (w, h) = pose(kind, p)
    pal = {**BASE[kind], **co["pal"]}
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for i, (rows, x, y) in enumerate(layers):
        g = grid(rows)
        if co["pattern"]:
            co["pattern"](g, p, 1 if len(layers) > 1 and i == 0 else 0)
        im.alpha_composite(render(rows_of(g), pal), (x, y))
    return im


def sprites():
    """Every kind, coat and pose: coat_{kind}_{coat}_{pose}."""
    return {f"coat_{kind}_{co['id']}_{p}": coat_img(kind, co["id"], p) for kind, coats in COATS.items() for co in coats for p in POSES}


def table():
    """What the game needs to know about each coat."""
    return {kind: [{"id": co["id"], "name": co["name"], "tier": co["tier"], "sky": co["sky"], "hint": co["hint"]} for co in coats]
            for kind, coats in COATS.items()}


def preview(path, scale=6):
    """Every coat of every kind, each pose, on grass."""
    pad, rowh = 3, 24
    kinds = list(COATS)
    cols = max(len(v) for v in COATS.values())
    cellw = 4 * 26
    sheet = Image.new("RGBA", (cols * cellw + pad, len(kinds) * rowh + pad), (118, 168, 104, 255))
    for r, kind in enumerate(kinds):
        for i, co in enumerate(COATS[kind]):
            x = pad + i * cellw
            for p in POSES:
                im = coat_img(kind, co["id"], p)
                sheet.alpha_composite(im, (x, pad + r * rowh + (rowh - pad - im.height)))
                x += im.width + 2
    sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST).save(path)


if __name__ == "__main__":
    import sys
    preview(sys.argv[1] if len(sys.argv) > 1 else "coats.png")
    print(sum(len(v) for v in COATS.values()), "coats")
