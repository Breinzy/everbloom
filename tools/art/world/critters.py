"""The wild friends after the fox kit: the bunny and the hedgehog (Clover
Meadow), Mari's goat kid and the red panda (Mistpine Ridge). Drawn to sit
with the fox kit and the pets: black outline, big head, small body, 1x2 eyes.

Each friend has a few poses, every one a list of rows:
  bunny     sit (with moods), tangled (caught in old netting), loaf (asleep)
  hedgehog  ball (curled up tight), sit (with moods), sleep
  goat      stand (with moods), bleat
  redpanda  sit (with moods), cling (hugging a pine branch), curl (asleep)
"""
from pixel import check, render


def mirror(rows):
    """Left halves include the centre column; mirror without repeating it."""
    return [r + r[:-1][::-1] for r in rows]


def moods(rows, eyes, mood, wet="w", tear="t", eye="e", fur=None):
    """The same face with a mood: open, teary (big shiny scared eyes), joy
    (^ ^), closed. eyes: the top pixel of each 1x2 eye; the side away from
    the nose is the one that grows when it's scared."""
    g = [list(r) for r in rows]
    mid = len(rows[0]) // 2
    for x, y in eyes:
        under = fur or g[y][x - 1 if x < mid else x + 1]
        g[y][x] = g[y + 1][x] = under
        out = -1 if x < mid else 1
        if mood == "open":
            g[y][x] = g[y + 1][x] = eye
        elif mood == "teary":
            for dx in (0, out):
                g[y][x + dx] = g[y + 1][x + dx] = eye
            g[y][x + out] = wet
            g[y + 2][x + out] = tear
        elif mood == "joy":
            g[y][x] = eye
            g[y + 1][x - 1] = g[y + 1][x + 1] = eye
        elif mood == "closed":
            g[y + 1][x] = g[y + 1][x + out] = eye
    return ["".join(r) for r in g]


K = (0, 0, 0)
WET, TEAR = (255, 255, 255), (150, 206, 240)

# ------------------------------------------------------------------ the bunny
# Keys: k outline, W white fur, w its shade, s deeper shade, P inner ear,
# p blush, n nose, e eyes, C cream belly
BUNNY_SIT = check(mirror([
    "...kk...",
    "..kWPk..",
    "..kWPk..",
    "..kWPk..",
    "..kWPk..",
    "..kWWkkk",
    ".kWWWWWW",
    "kwWWWWWW",
    "kwWWWWWW",
    "kwWWWWWW",
    "kwpWWWWn",
    ".kwWWWWW",
    "..kkwWWW",
    "..kswWWW",
    ".kswWWWW",
    ".kswWWWW",
    "kssWkWWW",
    "kssWkWWk",
    ".kkkkkkk",
]), "bunny sit")
BUNNY_EYES = [(4, 8), (10, 8)]
BUNNY_PAL = {"k": K, "W": (252, 250, 246), "w": (226, 220, 228), "s": (196, 186, 204), "P": (246, 170, 190),
             "p": (250, 196, 206), "n": (230, 120, 150), "e": K, "C": (255, 255, 255), "t": TEAR, "x": WET}


def bunny(mood="open"):
    return moods(BUNNY_SIT, BUNNY_EYES, mood, wet="x", fur="W")


# old garden netting, wrapped round her: drawn over the sitting bunny
NET = check([
    "...............",
    "...............",
    "...............",
    "...............",
    "....r..........",
    "....r.....r....",
    ".....r...r.....",
    "......rr.r.....",
    "........r......",
    "...............",
    "...............",
    "rr..........r..",
    "..rr.......r...",
    "....rr...rr.R..",
    "......rRr...R..",
    "....rr..rr..R..",
    "..rr......rr...",
    "rr...........rr",
    "...............",
], "net")
NET_PAL = {"r": (70, 124, 92), "R": (46, 92, 70)}


def bunny_tangled():
    rows = [list(r) for r in bunny("teary")]
    for y, r in enumerate(NET):
        for x, ch in enumerate(r):
            if ch != "." and rows[y][x] not in ("e", "x", "t"):
                rows[y][x] = ch
    return ["".join(r) for r in rows]


# asleep in a loaf, ears laid back
BUNNY_LOAF = check([
    ".....kkkkk.....",
    "...kkWPPPWkk...",
    "..kWWkkkkkWWk..",
    ".kWWWWWWWWWWWk.",
    "kWWkkWWWWWWWWwk",
    "knWWWWWWWWWWWwk",
    "kWpWWWWWWWWWwsk",
    ".kkWWWWwWWWwwk.",
    "...kkkkkkkkkk..",
], "bunny loaf")


# ------------------------------------------------------------------ the hedgehog
# Keys: k outline, S spines, s spine shade, t spine tips, F face, f face shade,
# n nose, e eyes, p blush, h hands and feet
HEDGE_SIT = check(mirror([
    "......k..",
    "...k.ktkk",
    "..kskSSsS",
    ".ktSSsSSS",
    ".ksSsSFFF",
    "ktSsSFFFF",
    "ksSSFFFFF",
    "ksSFFeFFF",
    "ktSFFeFFF",
    "ksSFpFFFn",
    ".ksSFFFFF",
    ".kkhkFFFF",
    "..khhkkkk",
    "...kkk...",
]), "hedgehog sit")
HEDGE_EYES = [(5, 8), (11, 8)]
HEDGE_PAL = {"k": K, "S": (156, 110, 76), "s": (116, 80, 58), "t": (222, 190, 150), "F": (250, 228, 196),
             "f": (232, 202, 168), "n": K, "e": K, "p": (246, 176, 170), "h": (206, 150, 120), "x": WET, "w": WET,
             "T": TEAR}


def hedgehog(mood="open"):
    return moods(HEDGE_SIT, HEDGE_EYES, mood, wet="x", tear="T", fur="F")


# curled up into a tight prickly ball, just a snout peeking out: the sitting
# hedgehog's spiky outline, all spines inside
def hedge_ball():
    g = [list(r) for r in HEDGE_SIT[:-2]]
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if ch in "FfepnhxT":
                g[y][x] = "s" if (x + y) % 3 == 0 else "t" if (x - 2 * y) % 7 == 0 else "S"
    h = len(g)
    g[h - 1] = list(".kk" + "k" * (len(g[0]) - 6) + "kk.")
    mid = len(g[0]) // 2
    g[h - 2][mid - 1:mid + 2] = list("FFn")
    g[h - 3][mid - 1:mid + 1] = list("kF")
    g[h - 2][mid + 2] = "k"
    return ["".join(r) for r in g]


HEDGE_BALL = check(hedge_ball(), "hedgehog ball")


# ------------------------------------------------------------------ the goat kid
# Keys: k outline, B caramel coat, b its shade, W white blaze and bib,
# w its shade, P inner ear, h horn nubs, H hooves, n nose, e eyes
GOAT_STAND = check(mirror([
    "......k..",
    ".....khk.",
    "....kBBkk",
    "...kBBBWW",
    "kkkBBBBWW",
    "kPPkBBBWW",
    ".kkkBeBBW",
    "...kBeBBW",
    "...kbBWWW",
    "....kWWWW",
    "....kwWWn",
    ".....kwWW",
    "....kbkkk",
    "....kbBWW",
    "...kbbBWW",
    "...kbbBBW",
    "...kbbBkk",
    "..kbkbBk.",
    "..kHkHHk.",
    "..kkkkkk.",
]), "goat stand")
GOAT_EYES = [(5, 6), (11, 6)]
GOAT_PAL = {"k": K, "B": (214, 156, 98), "b": (178, 120, 74), "W": (255, 250, 240), "w": (230, 220, 206),
            "P": (246, 176, 170), "h": (230, 214, 186), "H": (92, 70, 64), "n": (120, 80, 80), "e": K,
            "x": WET, "t": TEAR}


def goat(mood="open"):
    return moods(GOAT_STAND, GOAT_EYES, mood, wet="x", fur="B")


def goat_bleat():
    g = [list(r) for r in goat("closed")]
    g[11][7:10] = list("knk")
    return ["".join(r) for r in g]


# ------------------------------------------------------------------ the red panda
# Keys: k outline, R rust, r rust shade, W white, D dark legs and belly,
# d its shade, I inner ear, e eyes, n nose, T tail light ring
PANDA_SIT = check(mirror([
    "..........",
    ".kkk......",
    "kWWWk.....",
    "kWIIWk....",
    "kWIIWkkkkk",
    ".kWRRRRRRR",
    ".kRRRRRRRR",
    "kRRRRWWRRR",
    "kRRRRRRRRR",
    "kRRRRReRRR",
    "kWWRRReRRR",
    "kWWWWRrWWW",
    ".kWWWWWWnn",
    "..kkWWWWWW",
    "...kRDDDDD",
    "..kRrDDDDD",
    "..kRDDDDDD",
    "..kRDDDkDD",
    "..kDDDDkDD",
    "...kkkkkkk",
]), "red panda sit")
PANDA_EYES = [(6, 9), (12, 9)]
PANDA_PAL = {"k": K, "R": (222, 104, 54), "r": (176, 72, 40), "W": (255, 246, 236), "D": (78, 40, 40),
             "d": (54, 28, 32), "I": (92, 48, 44), "e": K, "n": K, "T": (246, 196, 150), "x": WET, "t": TEAR}


def redpanda(mood="open"):
    return moods(PANDA_SIT, PANDA_EYES, mood, wet="x", fur="R")


PANDA_TAIL = check([
    "..kk...",
    ".kRRk..",
    ".kTTRk.",
    "kRRRRk.",
    "kTTTTRk",
    "kRRRRRk",
    ".kTTTTk",
    ".kRRRRk",
    "..kTTk.",
    "..kkk..",
], "red panda tail")


def redpanda_img(mood="open"):
    """Sitting, with its ringed tail curled up behind, on the right."""
    from PIL import Image
    body, tail = render(redpanda(mood), PANDA_PAL), render(PANDA_TAIL, PANDA_PAL)
    im = Image.new("RGBA", (body.width + 4, body.height), (0, 0, 0, 0))
    im.alpha_composite(tail, (body.width - 4, body.height - tail.height - 1))
    im.alpha_composite(body, (0, 0))
    return im


def redpanda_curl():
    """Asleep, curled up nose to tail: the fox kit's curl in red panda
    colours, with rings round the tail."""
    from world import fox
    swap = {"O": "R", "r": "r", "c": "W", "d": "D", "i": "I"}
    g = [[swap.get(ch, ch) for ch in r] for r in fox.CURL]
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if x >= 12 and ch in "Rr" and x % 3 == 1:
                g[y][x] = "T"
    return ["".join(r) for r in g]


def sheet(scale=6):
    """Every pose, side by side on grass, for checking at zoom."""
    from PIL import Image
    from pixel import zoom
    from world import forest as F
    ims = [render(bunny(m), BUNNY_PAL) for m in ("open", "teary", "joy", "closed")]
    ims += [render(bunny_tangled(), BUNNY_PAL | NET_PAL), render(BUNNY_LOAF, BUNNY_PAL)]
    ims += [render(HEDGE_BALL, HEDGE_PAL)] + [render(hedgehog(m), HEDGE_PAL) for m in ("open", "teary", "joy")]
    ims += [render(goat(m), GOAT_PAL) for m in ("open", "teary", "joy")] + [render(goat_bleat(), GOAT_PAL)]
    ims += [redpanda_img(m) for m in ("open", "teary", "joy")] + [render(redpanda_curl(), PANDA_PAL)]
    W = sum(i.width for i in ims) + 6 * (len(ims) + 1)
    H = max(i.height for i in ims) + 12
    im = Image.new("RGBA", (W, H), F.GRASS[1] + (255,))
    x = 6
    for i in ims:
        im.alpha_composite(i, (x, H - 6 - i.height))
        x += i.width + 6
    return zoom(im, scale)


if __name__ == "__main__":
    sheet().save("/tmp/claude-0/s/411060991484/scratchpad/zones/critters.png")


# ------------------------------------------------------------------ the treats she leaves out
CRUNCH = check([
    "..O.o.O..",
    ".gOgoOog.",
    ".kOkoOkk.",
    "kkkkkkkkk",
    "kBbBBBBBk",
    ".kBBBBBk.",
    "..kkkkk..",
], "carrot crunch")
PIE = check([
    "..kkkkk..",
    ".kCcCcCk.",
    "kCPPPPPCk",
    "kCPpPPpCk",
    ".kCCCCCk.",
    "..kkkkk..",
], "pumpkin pie")
PARFAIT = check([
    ".kkkkk.",
    "kWWWWWk",
    "kGWBWGk",
    "kWGWGWk",
    ".kGWGk.",
    "..kWk..",
    "...k...",
    "..kkk..",
], "melon parfait")
TREAT_PAL = {"k": (70, 46, 46), "O": (246, 140, 60), "o": (255, 190, 110), "g": (110, 180, 90),
             "B": (150, 196, 232), "b": (110, 160, 210), "C": (236, 196, 132), "c": (206, 156, 96),
             "P": (246, 150, 70), "p": (255, 196, 120), "W": (255, 250, 240), "G": (176, 226, 140)}


def treats():
    from world import items, crops
    return {"treat_crunch": render(CRUNCH, TREAT_PAL), "treat_pie": render(PIE, TREAT_PAL),
            "treat_parfait": render(PARFAIT, TREAT_PAL), "treat_carrot": crops.produce("carrot"),
            "blanket": items.blanket()}
