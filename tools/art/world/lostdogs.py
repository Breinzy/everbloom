"""The townspeople's dogs, and what Yuuki digs and Pika sniffs out.

Each neighbour's dog is one of the pup shapes from newfriends, in a coat of
its own and with a collar and tag (so a lost pet never looks like a stray):
  biscuit     Rosie's corgi, fawn and white, a pink collar
  clementine  June's beagle, lemon and white (no black saddle), a green collar
  domino      Felix's dalmatian, liver spots, a red collar
  juniper     Bram's husky, copper red with a white mask, a blue collar
In the moods the critters have (open, teary, joy, closed), sat facing her.

And for the stories:
  burrow      Biscuit stuck head first in a rabbit burrow: a fluffy corgi bum
              and two short legs sticking out of an earth bank (two frames,
              the tail nub wagging)
  drift       Juniper up to her chin in a snowdrift, ears and a sad face (two
              frames: a blink, a shiver of snow off her ears)
  ferns       a bed of ferns with Clementine's tail wagging out of it (two frames)
  boat        an old rowing boat, keel up on the sand, with Domino's spotty tail
              sticking out from under it (two frames)
  truffle     what Pika sniffs out: a knobbly black truffle, cut to show the
              marbling (a bag icon)
  lead        a dog's lead, coiled, with its clasp (the scent Pika follows)
  bone        what Yuuki digs up and keeps
"""
import math

from PIL import Image

from pixel import check, render
from world.critters import K
from world import newfriends as NF

DOGS = {
    "biscuit": dict(breed="corgi", collar=(236, 104, 150),
                    coat={"O": (236, 184, 112), "o": (250, 212, 150), "r": (204, 146, 80), "i": (250, 210, 186)}),
    "clementine": dict(breed="beagle", collar=(98, 176, 98),
                       coat={"O": (240, 198, 128), "E": (224, 160, 92), "s": (240, 198, 128)}),
    "domino": dict(breed="dalmatian", collar=(222, 72, 76),
                   coat={"E": (138, 84, 60), "s": (138, 84, 60)}),
    "juniper": dict(breed="husky", collar=(80, 144, 222),
                    coat={"O": (190, 108, 70), "o": (222, 150, 106), "r": (148, 78, 52)}),
}
ORDER = list(DOGS)
MOODS = ("open", "teary", "joy", "closed")
GOLD = (250, 206, 70)


def _collar(rows, breed):
    """A collar round the first row under the chin, and a gold tag hanging from it."""
    y = 14 if NF.BREEDS[breed][0] == "prick" else 12
    g = [list(r) for r in rows]
    xs = [x for x, ch in enumerate(g[y]) if ch != "." and ch != "k"]
    for x in xs:
        g[y][x] = "L"
    mid = (xs[0] + xs[-1]) // 2
    g[y][mid] = "g"
    if g[y + 1][mid] not in ".k":
        g[y + 1][mid] = "g"
    return ["".join(r) for r in g]


def dog_rows(name, mood="open"):
    d = DOGS[name]
    return _collar(NF.pup(d["breed"], mood), d["breed"])


def dog_pal(name):
    d = DOGS[name]
    return dict(NF.pup_pal(d["breed"]), **d["coat"], L=d["collar"], g=GOLD)


def dog(name, mood="open"):
    return render(dog_rows(name, mood), dog_pal(name))


# ------------------------------------------------------------------ Biscuit, stuck in a burrow
# A grassy mound with a dark hole in its front, and Biscuit's back end
# plugging it: a fawn rump, white fluffy trousers with a cleft, two short legs
# with pink toe beans, kicking, and a nub of a tail wagging on top.
# Built from shapes (ellipses), then outlined, so the pieces fit.
def _ell(cx, cy, rx, ry):
    return lambda x, y: ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1


def _outline(g, keys):
    """A black edge round every pixel of `keys` that touches something that isn't."""
    h, w = len(g), len(g[0])
    out = [r[:] for r in g]
    for y in range(h):
        for x in range(w):
            if g[y][x] in keys:
                continue
            if any(0 <= y + dy < h and 0 <= x + dx < w and g[y + dy][x + dx] in keys
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out[y][x] = "k"
    return out


def burrow(frame=0):
    W, H = 26, 21
    g = [["."] * W for _ in range(H)]
    mound = _ell(13, 7.5, 12, 7)
    for y in range(H):
        for x in range(W):
            if mound(x, y):
                g[y][x] = "G" if y < 6 else "E"
    for x, y in ((5, 3), (9, 2), (16, 2), (20, 4), (7, 5), (18, 5)):            # tufts on top
        if g[y][x] == "G":
            g[y][x] = "g"
    for x, y in ((4, 9), (20, 10), (6, 12), (21, 8)):                          # pebbles in the earth
        if g[y][x] == "E":
            g[y][x] = "e"
    for y in range(6, 8):                                                     # the grass lip hangs over the earth
        for x in range(W):
            if g[y][x] == "E" and g[y - 1][x] == "G" and (x + y) % 3:
                g[y][x] = "G"
    g = _outline(g, "GgEe")
    hole = _ell(13, 10, 6.5, 4)
    for y in range(H):
        for x in range(W):
            if hole(x, y) and g[y][x] in "Ee":
                g[y][x] = "H"
    # her rump, coming out of the hole toward us
    rump = _ell(13, 13.5, 6, 5)
    body = [[None] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if rump(x, y):
                body[y][x] = "O" if y < 12 else "c"
    for y in range(12, 15):                                                    # the fawn comes down the middle a little
        for x in range(12, 15):
            if body[y][x] and y < 13 + (x == 13):
                body[y][x] = "O"
    for y in range(15, 19):                                                    # the cleft in the fluff
        if body[y][13]:
            body[y][13] = "C"
    body[11][10] = body[11][16] = "o"                                          # light on her back
    legs = [(9, 17), (15, 17)] if not frame else [(8, 16), (16, 17)]
    for lx, ly in legs:                                                        # short legs, a paw kicking
        for dy in range(3):
            for dx in range(3):
                body[ly + dy][lx + dx] = "c" if dy < 2 else "p"
        body[ly + 1][lx + 1] = "C"
    nub = 12 if frame else 14                                                  # her tail nub, wagging
    body[8][nub] = body[8][nub + 1] = "O"
    body[7][nub] = "o"
    mask = [[body[y][x] is not None for x in range(W)] for y in range(H)]
    for y in range(H):
        for x in range(W):
            if mask[y][x]:
                g[y][x] = body[y][x]
    for y in range(H):                                                         # outline her (not where she meets the dark of the hole)
        for x in range(W):
            if mask[y][x]:
                continue
            if any(0 <= y + dy < H and 0 <= x + dx < W and mask[y + dy][x + dx]
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                g[y][x] = "k"
    pal = dict(dog_pal("biscuit"), G=(126, 184, 92), g=(98, 156, 74), E=(150, 106, 72), e=(186, 140, 98),
               H=(46, 32, 28), C=(220, 206, 196), p=(240, 150, 170))
    return render(["".join(r) for r in g], pal)


# ------------------------------------------------------------------ Juniper, in a snowdrift
SNOW = {"S": (250, 252, 255), "s": (214, 228, 246), "q": (176, 198, 228)}
DRIFT = [
    "......kkkkkkkkkkkkkk......",
    "...kkkSSSSSSSSSSSSSSkkk...",
    ".kkSSSSSSSsSSSSSSsSSSSSkk.",
    "kSSSSsSSSSSSSSSSSSSSSsSSSk",
    "kSSSSSSSSSSSsSSSSSSSSSSSsk",
    "ksSSSSSSSSSSSSSSSSSSSSSSsk",
    "kqssSSSSsSSSSSSSSsSSSSssqk",
    ".kqqsssssssssssssssssssqk.",
    "..kkkkkkkkkkkkkkkkkkkkkk..",
]


def drift(frame=0):
    """Her head (the top 12 rows of the sitting husky, teary) over the drift; a
    blink and a few flakes shaken off her ears on the second frame."""
    head = dog_rows("juniper", "closed" if frame else "teary")[:13]
    w, h = len(DRIFT[0]), 12 + len(DRIFT)
    g = [["."] * w for _ in range(h)]
    ox = (w - len(head[0])) // 2
    for y, r in enumerate(head):
        for x, ch in enumerate(r):
            if ch != ".":
                g[y][ox + x] = ch
    for y, r in enumerate(DRIFT):                   # the drift comes up over her chin
        for x, ch in enumerate(r):
            if ch != ".":
                g[12 + y][x] = ch
    for x, y in ((ox + 3, 4), (ox + 15, 5), (ox + 9, 1)):      # snow caught in her fur
        if g[y][x] not in ".k":
            g[y][x] = "S"
    if frame:                                       # shaken off: flakes in the air by her ears
        for x, y in ((ox - 1, 2), (ox + 19, 1), (ox + 20, 4)):
            g[y][x] = "S"
    pal = dict(dog_pal("juniper"), **SNOW)
    return render(check(["".join(r) for r in g], "drift"), pal)


# ------------------------------------------------------------------ the finds
TRUFFLE = check([
    "...kkkkk..",
    "..kDdDdDk.",
    ".kDdDDdDdk",
    "kdDdDDdDDk",
    "kDDdDdDdDk",
    "kdDDdDdccK",
    ".kDdDdcmck",
    "..kDdcmcck",
    "...kkkkkk.",
], "truffle")
LEAD = check([
    "...kkkk...",
    "..kRRRRk..",
    ".kRkkkkRk.",
    "kRk....kRk",
    "kRk....kRk",
    ".kRkkkkRk.",
    "..kRRRRk..",
    "....kRk...",
    "....kSSk..",
    "...kSkkSk.",
    "....kSSk..",
    ".....kk...",
], "lead")
BONE = check([
    ".kk.....kk.",
    "kWWk...kWWk",
    "kWWWkkkWWWk",
    ".kWWWWWWWk.",
    "kWWWkkkWWsk",
    "kWsk...ksWk",
    ".kk.....kk.",
], "bone")
FIND_PAL = {"k": (40, 28, 36), "K": (40, 28, 36), "D": (66, 48, 44), "d": (98, 74, 64), "c": (228, 210, 186), "m": (178, 150, 128),
            "S": (200, 206, 220), "W": (252, 246, 232), "s": (220, 210, 190)}


def truffle():
    return render(TRUFFLE, FIND_PAL)


def lead(colour):
    return render(LEAD, dict(FIND_PAL, R=colour))


def bone():
    return render(BONE, FIND_PAL)


def fernbed(wag, front=False):
    """Ferns, and a tail: Clementine's in there, nose down. (front: just the ferns.)"""
    w, h = 27, 25; im = Image.new("RGBA", (w, h)); px = im.load()

    def frond(x0, y0, an, ln, tone):
        for k in range(ln):
            t_ = k / ln; x = x0 + math.cos(an) * k; y = y0 - math.sin(an) * k + t_ ** 3 * ln * .3; half = (1 - t_) * 3.1 * min(1, k / 2)
            for q in range(-int(half + .5), int(half + .5) + 1):
                nx, ny = int(round(x + math.sin(an) * q * .9)), int(round(y + math.cos(an) * q * .9 + abs(q) * .45))
                if 0 <= nx < w and 0 <= ny < h and (k % 2 == 0 or abs(q) < 1):
                    px[nx, ny] = ((tone[2] if q < 0 else tone[1]) if abs(q) > 0 else tone[0]) + (255,)
    dark = ((44, 84, 66), (54, 98, 70), (70, 118, 78)); lite = ((70, 124, 70), (92, 152, 80), (134, 192, 98))
    for an, ln in ((.62, 14), (1.05, 17), (1.55, 17), (2.05, 17), (2.52, 14)):
        frond(13, 23, an, ln, dark)
    if not front:                                                      # white-tipped, lemon at the bottom, and wagging
        for k in range(15):
            x = 13 + (wag * 2 - 1) * (k / 14) ** 1.6 * 4.5; y = 19 - k
            for q in (-2, -1, 0, 1, 2):
                a, b = int(x + q + .5), y
                if 0 <= a < w and 0 <= b < h:
                    px[a, b] = ((52, 38, 40) if abs(q) == 2 else (255, 252, 244) if k > 7 else (246, 208, 132) if q < 1 else (226, 178, 104)) + (255,)
        for q in (-1, 0, 1):
            px[int(13 + (wag * 2 - 1) * 4.5 + q + .5), 4] = (52, 38, 40, 255)
    for an, ln in ((.42, 13), (.85, 13), (1.35, 10), (1.8, 10), (2.3, 13), (2.72, 13)):
        frond(13, 24, an, ln, lite)
    return im


def boat(wag):
    """An old rowing boat, keel up, and a spotty tail out from under it."""
    w, h = 38, 21; im = Image.new("RGBA", (w, h)); px = im.load()
    put = lambda x, y, c: px.__setitem__((x, y), c + (255,)) if 0 <= x < w and 0 <= y < h else None
    for k in range(12):                                               # the tail
        x = 4.5 + (wag * 2 - 1) * (k / 11) ** 1.5 * 3 - k * .06; y = 17 - k
        for q in (-2, -1, 0, 1, 2):
            put(int(x + q + .5), y, (40, 28, 36) if abs(q) == 2 else (134, 84, 66) if (k in (3, 4) and q < 1) or (k in (7, 8) and q > -1) or k == 10 and q == 0 else (255, 252, 248) if q < 1 else (224, 218, 226))
    for q in (-1, 0, 1):
        put(int(4.5 + (wag * 2 - 1) * 3 - .7 + q + .5), 5, (40, 28, 36))
    for y in range(3, 20):
        for x in range(5, w):
            u = (x - 21.5) / 16; top = 5 + 9 * abs(u) ** 2.6
            if abs(u) <= 1 and top <= y <= 18:
                e = y < top + 1 or y == 18 or abs(u) > .95
                plank = (y - top) / (18.5 - top)
                c = (62, 40, 48) if e else (118, 188, 196) if plank < .2 else (84, 156, 172) if plank < .44 else (64, 128, 150) if plank < .7 else (244, 236, 220) if plank < .84 else (196, 96, 84)
                if not e and .2 < plank < .7 and (x * 7 + y * 3) % 23 < 2:
                    c = (178, 142, 112)                               # the paint's gone, here and there
                put(x, y, c)
    for x in range(9, 35):                                            # the keel
        if abs((x - 21.5) / 16) < .72:
            put(x, 5 + int(9 * abs((x - 21.5) / 16) ** 2.6) - 1, (62, 40, 48)); put(x, 5 + int(9 * abs((x - 21.5) / 16) ** 2.6), (206, 168, 128))
    for x in range(3, 38):                                            # settled in the sand
        if (x * 5) % 7 < 5:
            put(x, 19, (222, 190, 138))
        if (x * 3) % 5 < 2:
            put(x, 18, (240, 214, 164))
    return im


ICONS = {"truffle": truffle, "lead_domino": lambda: lead(DOGS["domino"]["collar"]),
         "lead_clementine": lambda: lead(DOGS["clementine"]["collar"])}        # in the bag
WORLD = {"bone": bone, "burrow0": lambda: burrow(0), "burrow1": lambda: burrow(1),
         "drift0": lambda: drift(0), "drift1": lambda: drift(1),
         "ferns0": lambda: fernbed(0), "ferns1": lambda: fernbed(1), "boat0": lambda: boat(0), "boat1": lambda: boat(1)}
for _n in ORDER:
    for _m in MOODS:
        WORLD[f"dog_{_n}_{_m}"] = (lambda n, m: lambda: dog(n, m))(_n, _m)
