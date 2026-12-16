"""More friends to rescue: dog pups (two shapes, several breeds each), an
alpaca cria, and animals from further away: a seal pup (the cove), a capybara
(the marsh), a penguin chick (the ice shore) and a sloth (the jungle).

Drawn to sit with the fox kit, the critters and the pets: black outline, big
head, small body, 1x2 eyes. Every one is a list of rows; moods come from
critters.moods (open, teary, joy, closed).
"""
from pixel import check, render
from world.critters import mirror, moods, K, WET, TEAR

# ------------------------------------------------------------------ pups with upright ears (corgi, husky, shiba)
# Keys: k outline, O coat, o coat light, r coat shade, i inner ear,
# c white (blaze, muzzle, chest, paws), C its shade, n nose, t tongue, e eyes
PRICK_SIT = check(mirror([
    "..k.......",
    ".kok......",
    ".kiok.....",
    "kOiiok....",
    "kOiiiOk...",
    "kOiiiOOkkk",
    "kOOiOOOOOc",
    "kOOOOOOOOc",
    "kOOOOOOOOc",
    "kOOOOOeOOc",
    "kcOOOOeOcc",
    "kccOOOOccc",
    ".kccccccnn",
    "..kkccccct",
    "...kOccccc",
    "..kOOccccc",
    "..kOOcCccc",
    "..kOOkccck",
    "...kkkkkkk",
]), "pup with upright ears")
PRICK_EYES = [(6, 9), (12, 9)]

# ------------------------------------------------------------------ pups with floppy ears (dalmatian, beagle, golden)
# Keys: as above, plus E ears, s spots
FLOP_SIT = check(mirror([
    ".....kkkkk",
    "...kkOOOOO",
    "..kOOOOOOO",
    ".kEkOOOOOO",
    "kEEkOOOOOO",
    "kEEEkOOOOO",
    "kEEEkOeOOO",
    "kEEEkOeOcc",
    "kEEEkOOccc",
    ".kEEkOcccn",
    "..kkkccccc",
    "....kkccct",
    "....kOcccc",
    "...kOOcccc",
    "...kOOCccc",
    "...kOOkcck",
    "....kkkkkk",
]), "pup with floppy ears")
FLOP_EYES = [(6, 6), (12, 6)]

PUP_BASE = {"k": K, "e": K, "n": K, "t": (240, 120, 140), "x": WET, "w": WET, "T": TEAR}
BREEDS = {
    # upright ears
    "corgi": ("prick", {"O": (232, 146, 66), "o": (246, 182, 110), "r": (196, 112, 48), "i": (250, 200, 180),
                        "c": (255, 250, 242), "C": (232, 222, 210)}),
    "husky": ("prick", {"O": (122, 128, 146), "o": (160, 166, 184), "r": (90, 94, 112), "i": (240, 200, 204),
                        "c": (250, 250, 252), "C": (220, 224, 234), "e": (70, 150, 220)}),
    "shiba": ("prick", {"O": (222, 140, 70), "o": (240, 176, 110), "r": (184, 106, 50), "i": (248, 214, 186),
                        "c": (255, 244, 226), "C": (236, 216, 190)}),
    # floppy ears
    "dalmatian": ("flop", {"O": (252, 250, 246), "E": (60, 56, 62), "c": (255, 255, 255), "C": (222, 222, 230),
                           "s": (52, 50, 58)}),
    "beagle": ("flop", {"O": (226, 156, 82), "E": (170, 98, 52), "c": (255, 250, 242), "C": (230, 222, 212),
                        "s": (70, 54, 52)}),
    "golden": ("flop", {"O": (240, 196, 118), "E": (214, 160, 82), "c": (255, 240, 212), "C": (238, 214, 172)}),
}


def _spots(rows, cells):
    g = [list(r) for r in rows]
    for x, y in cells:
        if g[y][x] in "Oc":
            g[y][x] = "s"
    return ["".join(r) for r in g]


def pup(breed, mood="open"):
    shape, _ = BREEDS[breed]
    rows, eyes = (PRICK_SIT, PRICK_EYES) if shape == "prick" else (FLOP_SIT, FLOP_EYES)
    rows = moods(rows, eyes, mood, wet="x", fur="O")
    if breed == "dalmatian":
        rows = _spots(rows, [(5, 3), (11, 1), (13, 4), (8, 4), (12, 5), (13, 7), (5, 8), (4, 13), (14, 12), (7, 14), (12, 15)])
    if breed == "husky":                                # a white mask: brows, cheeks and muzzle
        g = [list(r) for r in rows]
        for x, y in ((6, 8), (12, 8), (1, 10), (2, 10), (3, 10), (17, 10), (16, 10), (15, 10), (2, 11), (16, 11),
                     (1, 9), (17, 9), (7, 11), (11, 11)):
            if g[y][x] in "Oo":
                g[y][x] = "c"
        rows = ["".join(r) for r in g]
    if breed == "beagle":                               # the black saddle on its back, and a white blaze
        g = [list(r) for r in rows]
        for y in range(12, 16):
            for x in range(len(g[0])):
                if g[y][x] == "O":
                    g[y][x] = "s"
        for y in range(0, 6):
            g[y][9] = "c" if g[y][9] == "O" else g[y][9]
        rows = ["".join(r) for r in g]
    return rows


def pup_pal(breed):
    return dict(PUP_BASE, **BREEDS[breed][1])


# ------------------------------------------------------------------ the alpaca cria
# Keys: k outline, W fleece, w fleece shade, s deeper shade, P inner ear,
# c muzzle, n nose and mouth, e eyes, p blush
ALPACA_SIT = check(mirror([
    "..kk...kk",
    ".kWPk.kWW",
    ".kWPkkWwW",
    "..kWkWWWw",
    "..kWWwWwW",
    ".kWWWWWWW",
    ".kWWWWWWW",
    ".kWWeWWWW",
    ".kWWeWWWW",
    ".kpWWWccc",
    "..kWWccnc",
    "..kWWcccn",
    "...kkcccc",
    "....kWWWW",
    "....kwWwW",
    "...kkwWWW",
    "..kwWWWwW",
    ".kwWwWWWW",
    "kwWWWWwWW",
    "kwWwWWWWW",
    "kswWWwWWW",
    "kswwWkWWW",
    ".kkkkkkkk",
]), "alpaca cria")
ALPACA_EYES = [(4, 7), (12, 7)]
ALPACA_PAL = {"k": K, "W": (255, 248, 236), "w": (236, 222, 204), "s": (206, 186, 166), "P": (240, 170, 170),
              "c": (232, 206, 176), "n": (120, 84, 76), "e": K, "p": (250, 190, 190), "x": WET, "t": TEAR}


def alpaca(mood="open"):
    return moods(ALPACA_SIT, ALPACA_EYES, mood, wet="x", fur="W")


# ------------------------------------------------------------------ the seal pup (the cove)
# Keys: k outline, W white fluff, w its shade, s deeper, F flippers, n nose, e eyes, p blush
SEAL_SIT = check(mirror([
    "......kkkk",
    "....kkWWWW",
    "...kWWWWWW",
    "..kWWWWWWW",
    "..kWWWWWWW",
    ".kWWWeWWWW",
    ".kWWWeWWWW",
    ".kWpWWWWnn",
    "kWWWWWWWWn",
    "kwWWWWWWWW",
    "kFwWWWWWWW",
    "kFFwwWWWWW",
    ".kkkkkkkkk",
]), "seal pup")
SEAL_EYES = [(5, 5), (13, 5)]
SEAL_PAL = {"k": K, "W": (252, 252, 255), "w": (220, 226, 240), "s": (190, 198, 218), "F": (150, 158, 180),
            "n": (60, 54, 64), "e": K, "p": (250, 196, 206), "x": WET, "t": TEAR}


def seal(mood="open"):
    return moods(SEAL_SIT, SEAL_EYES, mood, wet="x", fur="W")


# ------------------------------------------------------------------ the capybara (the marsh)
# Keys: k outline, B brown, b its shade, d deeper, E ears, N nose, e eyes,
# Y yuzu on its head, y its shine, G leaf
CAPY_SIT = check(mirror([
    "......kkk",
    ".....kYyY",
    ".kk..kYYY",
    "kEEkkkGkk",
    "kBBBBBBBB",
    "kBBeBBBBB",
    "kBBeBBBBB",
    "kBBBBBBBB",
    "kpBBBBBBB",
    "kBBBBBBBB",
    "kbBBBBBBB",
    "kbBBBBNBB",
    "kbBBBBBBB",
    ".kbBBBBkB",
    "..kbbBBBk",
    "..kkbbbbb",
    ".kBBkkkkk",
    "kbBBBBBBB",
    "kbBBBBBBB",
    "kbbBkbBBB",
    ".kkkkkkkk",
]), "capybara")
CAPY_EYES = [(3, 5), (13, 5)]
CAPY_PAL = {"k": K, "B": (176, 124, 84), "b": (146, 100, 68), "d": (118, 80, 56), "E": (118, 80, 56),
            "N": (70, 46, 40), "e": K, "p": (226, 150, 130), "Y": (252, 176, 52), "y": (255, 220, 120), "G": (110, 170, 80),
            "x": WET, "t": TEAR}


def capybara(mood="open"):
    return moods(CAPY_SIT, CAPY_EYES, mood, wet="x", fur="B")


# ------------------------------------------------------------------ the penguin chick (the ice shore)
# Keys: k outline, D black cap, W white mask, G grey down, g its shade,
# b beak, F feet, e eyes, p blush
PENGUIN_SIT = check(mirror([
    ".....kkkk",
    "...kkDDDD",
    "..kDDDDDD",
    ".kDDDDDDD",
    ".kDWWWDDD",
    "kDWWWWWWD",
    "kDWWeWWWW",
    "kDWWeWWWW",
    "kDpWWWWkb",
    ".kDWWWWWk",
    "..kGGGGGG",
    ".kGGGGGGG",
    "kGgGGGGGG",
    "kGgGGGGGG",
    "kGggGGGGG",
    ".kkFFkkkk",
    "...kkk...",
]), "penguin chick")
PENGUIN_EYES = [(4, 6), (12, 6)]
PENGUIN_PAL = {"k": K, "D": (44, 46, 58), "W": (255, 255, 255), "G": (196, 200, 212), "g": (164, 170, 186),
               "b": (60, 56, 64), "F": (110, 110, 124), "e": K, "p": (250, 190, 200), "x": WET, "t": TEAR}


def penguin(mood="open"):
    return moods(PENGUIN_SIT, PENGUIN_EYES, mood, wet="x", fur="W")


# ------------------------------------------------------------------ the sloth (the jungle)
# Keys: k outline, B brown fur, b its shade, c pale face, M eye patch,
# n nose, m smile, e eyes, H claws
SLOTH_SIT = check(mirror([
    "....kkkkk",
    "..kkBBBBB",
    ".kBBBBBBB",
    "kBBBccccc",
    "kBBcccccc",
    "kBccccccc",
    "kBcMeMccc",
    "kBcMeMccc",
    "kBMMccccc",
    ".kBMccccn",
    ".kBccccmc",
    "..kkBBccm",
    ".kBBkkkkk",
    "kBBbBBBBB",
    "kBkBbBBBB",
    "kBkkBbBBB",
    "kBBkHHbBB",
    ".kkkkkkkk",
]), "sloth")
SLOTH_EYES = [(4, 6), (12, 6)]
SLOTH_PAL = {"k": K, "B": (168, 132, 100), "b": (136, 104, 80), "c": (246, 230, 206), "M": (112, 80, 62),
             "n": (70, 48, 44), "m": (120, 80, 70), "e": K, "H": (240, 230, 210), "x": WET, "t": TEAR}


def sloth(mood="open"):
    return moods(SLOTH_SIT, SLOTH_EYES, mood, wet="x", fur="M")


ALL = [("corgi", lambda m: render(pup("corgi", m), pup_pal("corgi"))),
       ("husky", lambda m: render(pup("husky", m), pup_pal("husky"))),
       ("shiba", lambda m: render(pup("shiba", m), pup_pal("shiba"))),
       ("dalmatian", lambda m: render(pup("dalmatian", m), pup_pal("dalmatian"))),
       ("beagle", lambda m: render(pup("beagle", m), pup_pal("beagle"))),
       ("golden", lambda m: render(pup("golden", m), pup_pal("golden"))),
       ("alpaca", lambda m: render(alpaca(m), ALPACA_PAL)),
       ("seal", lambda m: render(seal(m), SEAL_PAL)),
       ("capybara", lambda m: render(capybara(m), CAPY_PAL)),
       ("penguin", lambda m: render(penguin(m), PENGUIN_PAL)),
       ("sloth", lambda m: render(sloth(m), SLOTH_PAL))]


def sheet(scale=6, moods_=("open",)):
    from PIL import Image
    from pixel import zoom
    from world import forest as F
    ims = [f(m) for _, f in ALL for m in moods_]
    W = sum(i.width for i in ims) + 6 * (len(ims) + 1)
    H = max(i.height for i in ims) + 12
    im = Image.new("RGBA", (W, H), F.GRASS[1] + (255,))
    x = 6
    for i in ims:
        im.alpha_composite(i, (x, H - 6 - i.height))
        x += i.width + 6
    return zoom(im, scale)


if __name__ == "__main__":
    import sys
    sheet(moods_=tuple(sys.argv[2:]) or ("open",)).save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/newfriends.png")
