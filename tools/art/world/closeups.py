"""The close-ups: each rescue's puzzle on a screen of its own (the mockups: a card
with the scene up top and a cream panel below). A sheet of its own like the
brook's: game/zone/wild/closeup.png + closeup.json.

Each backdrop is the place itself, close up, made from the zone's own art (its
ground and its props), so it matches what she's just walked through:
  cu_meadow   Clover Meadow by the bramble corner: the treeline along the top,
              grass and wildflowers, bushes in the bottom corners (the bunny)
  cu_oak      the foot of the Old Oak in Whisperwood: its trunk and hollow up
              top, a stump, ferns and bluebells, painted for the night (the owl)
And the pieces the puzzles put on them:
  cu_stake, cu_stake_lit   a post of the old berry cage, seen from above: a ring
              of sawn wood with the twine knotted round it
  cu_pad1..3  a dark patch of earth under a singing mushroom, with one, two or
              three cream dots: which note it is, even in the dark
  cu_wood     the grass by the hollow log, a trodden spot at every step (the fox)
  cu_cover, cu_twigs, cu_snug   a bush to hide in, dry twigs, and the corner of
              pink blanket it drags home to its basket
  cu_hollow   the cold hollow by the leaf pile, and cu_leaf_*, eight leaves of
              different shapes to tuck in round it (the hedgehog)
  cu_crag     the ledge on Mistpine Ridge, with cu_stone (steady) and cu_crack
              (cracked) to pile into steps (the goat kid)
  cu_slot, cu_slot_on      a note's place in the owl's song: a pale stone with
              a dash, and lit (the one that's wanted next)
  cu_note_red/blue/pink    a note in its place: its colour, and its dots

    python3 tools/art/world/closeups.py [--preview out.png]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image

from pixel import check, zoom


def render(rows, pal):
    """Rows of letters to pixels; a colour may carry its own alpha (a soft shadow)."""
    im = Image.new("RGBA", (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal:
                c = tuple(pal[ch])
                im.putpixel((x, y), c if len(c) == 4 else c + (255,))
    return im

from world import brookfriends as B  # noqa: E402  (the logs)

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..")
ZONES = os.path.join(ROOT, "game", "zone", "zones")
W, H = 96, 100


def zone(zid):
    with open(os.path.join(ZONES, zid, "zone.json")) as f:
        z = json.load(f)
    z["_atlas"] = Image.open(os.path.join(ZONES, zid, "atlas.png")).convert("RGBA")
    z["_ground"] = Image.open(os.path.join(ZONES, zid, "ground.png")).convert("RGBA")
    return z


def part(z, name, flip=False):
    x, y, w, h = z["sprites"][name][:4]
    im = z["_atlas"].crop((x, y, x + w, y + h))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def put(im, z, name, x, base, flip=False):
    """A prop stood on its feet: x is its middle, base its bottom row."""
    p = part(z, name, flip)
    im.alpha_composite(p, (int(round(x - p.width / 2)), int(base - p.height + 1)))


# ------------------------------------------------------------------ Clover Meadow, for the bunny
def meadow():
    z = zone("meadow")
    g = z["_ground"]
    im = g.crop((150, 22, 150 + W, 22 + H)).copy()
    put(im, z, "bush2", 3, 97)
    put(im, z, "bush4", 94, 99, flip=True)
    put(im, z, "shrooms_pink", 22, 97)
    put(im, z, "tallf3", 74, 96)
    put(im, z, "grass2", 60, 28)
    return im


# ------------------------------------------------------------------ the Old Oak, for the owl
# Painted for the night here, not darkened by the game: a navy glade, the trees a
# muted green, and the stump left warm, so the owl on it is what she looks at.
NAVY = [(30, 32, 66), (40, 43, 84), (50, 55, 102), (60, 66, 116), (84, 92, 146)]


def lum(c):
    return .3 * c[0] + .59 * c[1] + .11 * c[2]


def night(im, tint, keep=1.0):
    """The colours of an image by moonlight: times a tint, some of its colour let go."""
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a:
                l = lum((r, g, b))
                c = [(v * keep + l * (1 - keep)) * t / 255 for v, t in zip((r, g, b), tint)]
                px[x, y] = tuple(int(max(0, min(255, v))) for v in c) + (a,)
    return im


def glade(im):
    """Its grass, by night: each green to a step of navy by how light it is."""
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            l = lum((r, g, b))
            if g > r and g > b:
                n = 0 if l < 105 else 1 if l < 132 else 2 if l < 162 else 3 if l < 185 else 4
                px[x, y] = NAVY[n] + (a,)
            else:                                                       # a flower: its own colour, dimmed
                px[x, y] = (int(r * .62), int(g * .6), int(b * .82), a)
    return im


def oak():
    z = zone("whisperwood")
    im = glade(z["_ground"].crop((36, 214, 36 + W, 214 + H)))

    def at(name, x, base, tint, flip=False, keep=.7):
        p = night(part(z, name, flip), tint, keep)
        paste(im, p, x - p.width // 2, base - p.height + 1)
    trees, near = (150, 176, 196), (112, 140, 176)
    at("bush3", 1, 34, near)
    at("bush5", 95, 36, near, flip=True)
    at("oak", 48, 34, trees)                                       # its crown along the top, its trunk behind the owl
    at("bigfern1", 9, 58, near)
    at("bigfern3", 88, 60, near, flip=True)
    at("flowers_b1", 5, 80, (150, 150, 200))
    at("flowers_b3", 92, 82, (150, 150, 200))
    st = night(plain_stump(z), (232, 214, 224), .95)               # where the owl sits, in front of it
    paste(im, st, 48 - st.width // 2, 53 - st.height + 1)
    return im


def paste(im, p, x, y):
    """alpha_composite that may hang off the edges."""
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0)); layer.paste(p, (x, y)); im.alpha_composite(layer)


# The wood's stump has a little door in it (someone lives there); the owl's is
# just a stump: the door painted out with its bark, the moss kept
STUMP_INK = {"a": (58, 38, 36), "c": (236, 206, 150), "e": (212, 174, 118), "f": (152, 106, 72),
             "g": (118, 80, 56), "h": (184, 136, 92), "o": (84, 56, 44)}
# (row: first column, the bark that goes there)
STUMP_FIX = {6: (12, "cec"), 7: (11, "ggggg"), 8: (11, "fffgggggg"), 9: (11, "fffgggoggg"),
             10: (11, "fffgggoggg"), 11: (11, "fffff"), 12: (11, "fffff"), 13: (10, "ffffooo")}


def plain_stump(z):
    im = part(z, "stump")
    for y, (x0, r) in STUMP_FIX.items():
        for i, ch in enumerate(r):
            im.putpixel((x0 + i, y), STUMP_INK[ch] + (255,))
    return im


# ------------------------------------------------------------------ the mill pond, for the otter
def pond():
    """The bank along the top, reeds and pads at the edges, and open water for the jam."""
    z = zone("town")
    g = z["_ground"]
    w, h, bank = 99, 108, (122, 104, 72)
    lite = g.getpixel((60, 690))[:3]; deep = g.getpixel((130, 690))[:3]; shade = g.getpixel((130, 641))[:3]
    im = Image.new("RGBA", (w, h), lite + (255,))
    im.paste(zone("meadow")["_ground"].crop((150, 60, 150 + w, 90)), (0, 0))
    edge = [21, 21, 21, 21, 20, 20, 20, 20, 20, 19, 19, 19, 19, 19, 19, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18]
    px = im.load()
    for x in range(w):
        e = edge[min(24, min(x, w - 1 - x) // 2)]
        px[x, e] = bank + (255,); px[x, e + 1] = shade + (255,); px[x, e + 2] = shade + (255,)
        for y in range(e + 3, h):
            d = ((x - 52) / 47) ** 2 + ((y - 70) / 34) ** 2
            px[x, y] = (deep if d < 1 else lite) + (255,)
    for (sx, sy), (x, y) in {(110, 675): (1, 100), (170, 679): (88, 101), (150, 715): (44, 102)}.items():   # its lily pads
        im.alpha_composite(lily(g, sx, sy), (x, y))
    for n, x, b in (("reeds0", 6, 24), ("reeds3", 14, 23), ("reeds2", 74, 22), ("grass2", 30, 17), ("bush2", 45, 15)):
        put(im, z, n, x, b)
    return im


def lily(g, x, y):
    """A pad off the pond, its water left behind."""
    c = g.crop((x, y, x + 10, y + 7)).copy(); px = c.load()
    for j in range(c.height):
        for i in range(c.width):
            r, gg, b, a = px[i, j]
            if b > gg:
                px[i, j] = (0, 0, 0, 0)
    return c


# ------------------------------------------------------------------ the old pine, for the red panda
PINE_LIT, PINE_MID, PINE_DARK, PINE_INK = (130, 184, 164), (84, 146, 134), (58, 112, 110), (30, 58, 66)
BARK_K, BARK_L, BARK_M, BARK_D = (64, 38, 36), (176, 118, 78), (142, 90, 60), (104, 64, 48)
BOUGHS = [25, 52, 79, 105]                                          # where things stand: the panda's bough, two more, the ground


def pine():
    """Close in among the boughs of the old pine: misty trees behind, its trunk up the
    middle, and three long branches with the needles hanging under them."""
    w, h = 96, 124
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):                                              # the mist, a little lighter lower down
        c = [(150, 192, 200), (164, 204, 206), (180, 214, 210), (194, 222, 212)][min(3, y // 28)]
        for x in range(w):
            px[x, y] = c + (255,)
    z = zone("ridge")
    for n, x, b, k in (("pine15", 10, 66, .52), ("pine34", 86, 60, .52), ("pine6", 30, 104, .4), ("pine23", 70, 106, .4), ("pine27", 2, 110, .34), ("pine31", 95, 112, .34)):
        p = part(z, n); q = p.load()                                # far pines, faded into the mist
        for j in range(p.height):
            for i in range(p.width):
                r, g, bb, a = q[i, j]
                if a:
                    q[i, j] = tuple(int(v * k + m * (1 - k)) for v, m in zip((r, g, bb), (160, 200, 204))) + (255,)
        paste(im, p, x - p.width // 2, b - p.height + 1)
    px = im.load()
    for y in range(0, 108):                                         # the trunk
        x0 = 41 - y // 40; x1 = 54 + y // 40
        for x in range(x0, x1 + 1):
            c = BARK_K if x in (x0, x1) else BARK_L if x < x0 + 4 else BARK_D if x > x1 - 5 else BARK_M
            if BARK_K != c and (x * 3 + y // 4 * 5) % 11 == 0 and y % 4 != 0:
                c = BARK_D
            px[x, y] = c + (255,)
    for i, b in enumerate(BOUGHS[:3]):                              # the branches, a fringe of needles hanging under each
        for x in range(w):
            sag = abs(x - 48) // 22
            y0 = b + sag
            depth = [7, 9, 6, 8, 5, 9, 7, 6][(x // 3 + i * 3) % 8] - (1 if x % 3 != 1 else 0)
            for y in range(y0 + 3, y0 + 3 + depth):
                k = y - y0 - 3
                c = PINE_LIT if k < 2 and x % 5 else PINE_MID if k < 4 else PINE_DARK
                px[x, y] = (PINE_INK if k == depth - 1 else c) + (255,)
            for k, c in enumerate((BARK_K, BARK_L, BARK_M, BARK_D)):
                px[x, y0 + k - 1 + 1] = c + (255,) if k else BARK_K + (255,)
    g = z["_ground"].crop((290, 372, 290 + w, 372 + 20))            # the grass at its foot
    im.paste(g, (0, 104))
    for x in range(w):
        if (x * 5) % 7 < 3:
            px[x, 103] = im.getpixel((x, 105))
    return im


def outlined(rows, pal, ink):
    """A fill drawn in letters, given its dark outline all round (1 px bigger each way)."""
    w, h = len(rows[0]) + 2, len(rows) + 2
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    full = {(x + 1, y + 1): ch for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != "."}
    for (x, y) in full:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in full:
                px[x + dx, y + dy] = ink + (255,)
    for (x, y), ch in full.items():
        px[x, y] = pal[ch] + (255,)
    return im


# what's caught in the branches, six kinds: each its own shape as well as its own colour
BITS = {
    "cone": (check(["....hbb....", "...hbdbb...", "..hbhbdbd..", ".hbdbhbdbd.", ".bdbhbdbhd.", "hbhbdbhbdbd", "bdbdbhbdbhd", ".bhbdbdbhd.", ".dbdbhbdbd.", "..dbdbdbd..", "....ddd...."], "cone"),
             {"h": (222, 164, 108), "b": (178, 116, 70), "d": (122, 74, 50)}, (70, 40, 36)),
    "maple": (check([".....r.....", "r...rrr...r", "rr..rhr..rr", "rrr.rhr.rrr", ".rrrrhrrrr.", ".rhrrhrrhr.", "rrrhrhrhrrr", "rrrrhhhrrrr", "..rrrhrrr..", ".rrrrhrrrr.", ".....d.....", ".....d....."], "maple"),
              {"r": (232, 78, 62), "h": (255, 150, 116), "d": (150, 48, 48)}, (98, 28, 40)),
    "ginkgo": (check([".yyy...yyy.", "yyhyy.yyhyy", "yhyyy.yyyhy", "yyhyyyyyhyy", "yyyhyyyhyyy", ".yyhyyyhyy.", ".yyyhyhyyy.", "..yyyhyyy..", "...yyyyy...", ".....d.....", ".....d.....", "......d...."], "ginkgo"),
               {"y": (250, 204, 72), "h": (255, 238, 150), "d": (190, 134, 48)}, (118, 74, 34)),
    "berry": (check(["......gGg..", "....sgGg...", "..bb.s.bb..", ".bhbbsbhbb.", "bhbbbbhbbbb", "bbbbbbbbbbd", "bbbbdbbbbdd", ".bbdbbbddd.", "...bhbbb...", "...bbbbd...", "....bdd...."], "berry"),
              {"b": (88, 128, 232), "h": (190, 216, 255), "d": (58, 84, 180), "g": (120, 196, 96), "G": (74, 150, 78), "s": (74, 120, 70)}, (34, 38, 92)),
    "bloom": (check(["....ppp....", "...pphpp...", ".ppphppppp.", "pphppppphpp", "phppyyyphpp", "ppppyoyyppp", ".pppyyyppp.", ".pppppppqp.", "pphpp.pphpq", "pppq...pppq", ".qq.....qq."], "bloom"),
              {"p": (250, 148, 196), "h": (255, 214, 232), "q": (218, 100, 160), "y": (255, 222, 104), "o": (232, 160, 60)}, (112, 40, 84)),
    "cap": (check(["...vvvvv...", "..vhvvvwv..", ".vhvvwvvvv.", "vvvvvvvvwvv", "vwvvvwvvvvu", "uvvvvvvvvuu", ".uuuuuuuuu.", "....ccd....", "....ccd....", "...cccdd...", "...ccddd..."], "cap"),
            {"v": (156, 108, 214), "h": (206, 170, 246), "w": (240, 226, 255), "u": (112, 72, 168), "c": (255, 240, 214), "d": (222, 194, 166)}, (62, 34, 92)),
}


def bit(name):
    return outlined(*BITS[name])


def tray():
    """Her basket for them: five places."""
    w, h = 91, 19
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    for y in range(h):
        for x in range(w):
            if (x in (0, w - 1) and y in (0, 1, h - 1, h - 2)) or (x in (1, w - 2) and y in (0, h - 1)):
                continue
            edge = x in (0, w - 1) or y in (0, h - 1) or (x in (1, w - 2) and y in (1, h - 2))
            c = BARK_K if edge else (214, 160, 104) if y == 1 else (150, 96, 62) if y == h - 2 else (186, 130, 82)
            i = (x - 3) % 17
            if 2 <= y <= h - 3 and 3 <= x < 88 and i < 16:
                inner = 0 < i < 15 and 2 < y < h - 3
                c = (104, 66, 50) if not inner else (246, 226, 190) if y > 4 else (222, 192, 152)
            px[x, y] = c + (255,)
    return im


# ------------------------------------------------------------------ Whisperwood, for the fox's trail
# Six patches across and seven down (game/zone/trail.js, which has the same map):
# S the log's mouth, B a bush to hide in, t dry twigs, r something in the way, G the blanket
TRAIL = ["LLLSrB", "tB...B", "B.tt.t", "t..B.B", ".B.tt.", "rrt.B.", "GGB..."]
TW, TH, TX, TY = 15, 15, 3, 13                                     # a patch's size, and where the first one starts


def wood():
    """Close in on the grass by the hollow log, a trodden spot at every step of the way."""
    z = zone("whisperwood"); w, h = 96, TY + TH * 7 + 2
    g = z["_ground"]
    im = Image.new("RGBA", (w, h)); im.paste(g.crop((300, 476, 396, 536)), (0, 0)); im.paste(g.crop((300, 476, 396, 536)).transpose(Image.FLIP_LEFT_RIGHT), (0, 60))
    px = im.load()
    lit, edge = (172, 214, 118), (160, 206, 110)
    for r, row in enumerate(TRAIL):
        for c, ch in enumerate(row):
            if ch in "LrG":
                continue
            cx, cy = TX + c * TW + 7, TY + r * TH + 10
            for y in range(-3, 4):
                for x in range(-6, 7):
                    d = (x / 6.4) ** 2 + (y / 3.4) ** 2
                    if d < 1 and 0 <= cx + x < w and 0 <= cy + y < h:
                        px[cx + x, cy + y] = (lit if d < .55 else edge if (x + y) % 2 else px[cx + x, cy + y][:3]) + (255,)
    put(im, z, "flowers_b1", 8, 96) if "flowers_b1" in z["sprites"] else None
    st = plain_stump(z)
    paste(im, st, TX + 7 - 4, TY + 5 * TH - 3)                       # in the way: a stump, and a couple of stones
    rk = part(z, "rock")
    paste(im, rk, TX + 4 * TW + 1, TY + 4); paste(im, rk, TX + 4 * TW + 6, TY + 8)
    return im


def blob(w, h, balls, ink, pal):
    """A bush: round clumps of leaves, back to front, each lit from the top left and
    shaded where it tucks under the next; the dark line only round the outside."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load(); on = set()
    for cx, cy, r in balls:
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                dx, dy = x - cx, (y - cy) * 1.1
                d = math.hypot(dx, dy)
                if d > r:
                    continue
                k = (dx * .6 + dy) / r
                c = pal[3] if d > r - .9 and k > .1 else pal[0] if k < -.55 else pal[1] if k < .42 else pal[2]
                px[x, y] = c + (255,); on.add((x, y))
    for x, y in on:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in on:
                px[x + a, y + b] = ink + (255,)
    return im


def cover(kind=0):
    """A little bush, big enough for a fox kit to vanish behind: plain, or in flower."""
    im = blob(21, 16, [(6, 6.5, 4.6), (14.5, 6, 4.6), (10, 5, 4.4), (4.6, 10.5, 3.9), (16, 10.4, 3.9), (10.4, 10, 5)],
              (36, 74, 66), [(150, 206, 108), (112, 178, 96), (84, 150, 88), (62, 122, 82)])
    px = im.load()
    for x, y in ((5, 4), (13, 3), (9, 7), (3, 9), (15, 9), (11, 11)):     # leaves catching the light
        px[x, y] = (186, 228, 130, 255); px[x + 1, y + 1] = (170, 218, 120, 255)
    if kind:
        for x, y in ((7, 5), (14, 6), (5, 11), (12, 9), (17, 11)):
            for a, b in ((0, 0), (1, 0), (0, 1), (1, 1)):
                px[x + a, y + b] = ((255, 214, 232) if a + b == 0 else (244, 150, 190)) + (255,)
    return im


TWIGS = check([
    "..........kkk.",
    "kkk.....kkhbk.",
    "kbhkk.kkhbkk..",
    ".kkbhkhbkk....",
    "...kkbbhkkk...",
    "..kkhbkkbhkkk.",
    ".khbkk..kkbhbk",
    ".kkk......kkk.",
], "twigs")
TWIG_PAL = {"k": (88, 58, 44), "b": (176, 126, 82), "h": (222, 180, 126), "d": (130, 88, 58)}


def snug():
    """At home, its basket: a corner of the pink blanket, dragged in over the rim."""
    rows = check([".kkkkkkkk..", "kPwPwPwPwk.", "kwPwPwPwPk.", "kPwPwPwPwk.", ".kPwPwPwk..", "..kwPwPk...", "...kPwk....", "....kk....."], "snug")
    return render(rows, {"k": (170, 74, 112), "P": (240, 146, 180), "w": (255, 218, 230)})


# ------------------------------------------------------------------ Clover Meadow, for the hedgehog's nest
# Eight leaves, each its own shape, stem down (game/zone/nest.js turns them by
# quarters, and makes the gaps out of the same shapes). All 15 by 15.
LEAVES = {
    "oak": (["....oo.....", "...ohoo....", ".ooohooo.o.", "oohoohooooo", ".oohohohoo.", "..ooohooo..", ".oohohohoo.", "ooooohooooo", "ohooohooohr", ".rr.oho.rr.", ".....d....."],
            {"o": (214, 132, 62), "h": (250, 190, 108), "r": (176, 98, 50), "d": (120, 70, 44)}, (92, 48, 34)),
    "willow": (["..g..", ".ggg.", ".ghg.", "gghgg", "gghgr", "gghgr", "gghgr", "gghgr", "gghgr", ".ghr.", ".ghr.", "..h..", "..d.."],
               {"g": (122, 190, 96), "h": (204, 236, 150), "r": (82, 150, 84), "d": (60, 104, 70)}, (34, 76, 62)),
    "heart": ([".....p.....", "....phr....", "...pphrr...", "..pphhrrr..", ".pphphprrr.", "ppphphphrrr", "pphpphpprhr", "ppppphprrrr", ".pppphrrrr.", "..pp.d.rr..", ".....d....."],
              {"p": (240, 104, 124), "h": (255, 188, 190), "r": (204, 66, 98), "d": (130, 44, 70)}, (98, 28, 56)),
    "fern": ([".....g.....", "...g.h.g...", "...gghgg...", ".g..ghg..g.", ".gg..h..gg.", "..gg.h.gg..", "g..gghgg..g", "gg..ghg..gg", ".gg..h..gg.", "..ggghggg..", "....ghg....", ".....d....."],
             {"g": (74, 164, 130), "h": (170, 226, 178), "d": (44, 100, 84)}, (24, 70, 66)),
    "birch": ([".....y.....", "....yhy....", "...yyhyo...", ".y.yyhyo.o.", ".yyhyhyhoo.", "yyyyhhhyooo", ".yyyyhyyoo.", "yyhyyhyyhoo", ".yyyhhhyoo.", "..y.yhy.o..", ".....d....."],
              {"y": (248, 206, 78), "h": (255, 244, 170), "o": (222, 160, 56), "d": (150, 96, 44)}, (116, 70, 34)),
    "clover": (["...cc.cc...", "..chccchc..", "..cchchcc..", "...cchcc...", ".cc..h..cc.", "chcc.h.ccrc", "cchhchchhcr", "ccrc.h.crrc", ".cr..h..rr.", ".....h.....", ".....d....."],
               {"c": (110, 196, 118), "h": (214, 246, 186), "r": (72, 156, 98), "d": (52, 112, 78)}, (28, 82, 66)),
}


def leaf(name):
    im = bit(name) if name in BITS else outlined([r.ljust(max(map(len, LEAVES[name][0])), ".") for r in LEAVES[name][0]], *LEAVES[name][1:])
    out = Image.new("RGBA", (15, 15), (0, 0, 0, 0))
    out.alpha_composite(im, ((15 - im.width) // 2, (15 - im.height) // 2))
    return out


def hollow():
    """The hollow by the leaf pile where it's curled up: bare cold earth, a rim of
    straw round it, and a clear patch of grass below for the leaves."""
    z = zone("meadow"); w, h = 96, 118
    g = z["_ground"].crop((150, 46, 246, 134))
    im = Image.new("RGBA", (w, h)); im.paste(g, (0, 0)); im.paste(g.transpose(Image.FLIP_LEFT_RIGHT), (0, 80))
    px = im.load()
    straw = [(238, 208, 134), (214, 176, 100), (250, 228, 168), (190, 148, 84)]
    for y in range(h):
        for x in range(w):
            wob = 1.4 * math.sin(math.atan2(y - 40, x - 48) * 9) + .8 * math.sin(math.atan2(y - 40, x - 48) * 23)
            d = math.hypot((x - 48) / 1.2, (y - 40)) + wob * .5
            if d > 38:
                continue
            if d > 34.5:
                n = (x * 7 + y * 13 + (x * y) % 5) % 7
                c = straw[n % 4] if n < 6 else px[x, y][:3]
            elif d > 33:
                c = (110, 74, 54)
            else:
                n = (x * 11 + y * 17 + (x * x + y) % 13) % 41
                c = (164, 116, 78) if n > 2 else (142, 98, 68) if n else (190, 142, 98)
                if d > 30.5:
                    c = (142, 98, 68)
            px[x, y] = c + (255,)
    return im


def leaflet():
    """The tiny leaf that rides about on its back, at home."""
    return outlined(["..p..", ".php.", "pphpp", ".phr."], LEAVES["heart"][1], LEAVES["heart"][2])


# ------------------------------------------------------------------ Mistpine Ridge, for the goat's steps
ROCK = {"k": (64, 62, 88), "l": (214, 218, 226), "m": (172, 176, 192), "d": (132, 134, 160), "e": (104, 106, 134)}
SAND = {"k": (96, 62, 52), "l": (240, 210, 162), "m": (214, 172, 122), "d": (178, 132, 94), "e": (146, 102, 78)}


def crag():
    """The misty ridge, close in: the ledge it's stuck on down the left (a line across
    it at every stone's height), and room for four piles on the grass beside it."""
    w, h = 96, 118
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):
        c = [(150, 192, 200), (164, 204, 206), (180, 214, 210), (194, 222, 212)][min(3, y // 26)]
        for x in range(w):
            px[x, y] = c + (255,)
    z = zone("ridge")
    for n, x, b, k in (("pine15", 34, 84, .34), ("pine34", 90, 78, .34), ("pine6", 62, 92, .26), ("pine23", 20, 96, .3), ("pine27", 80, 100, .3)):
        p = part(z, n); q = p.load()
        for j in range(p.height):
            for i in range(p.width):
                r, g, bb, a = q[i, j]
                if a:
                    q[i, j] = tuple(int(v * k + m * (1 - k)) for v, m in zip((r, g, bb), (164, 204, 206))) + (255,)
        paste(im, p, x - p.width // 2, b - p.height + 1)
    im.paste(z["_ground"].crop((300, 412, 300 + w, 412 + 22)), (0, 97))
    px = im.load()
    for x in range(w):
        if (x * 5) % 7 < 3:
            px[x, 96] = im.getpixel((x, 98))
    for y in range(34, 104):                                          # the ledge
        edge = 17 + (1 if (y // 5) % 3 == 0 else 0) - (1 if y == 34 else 0)
        for x in range(0, edge + 1):
            k = (y - 34) % 14
            c = ROCK["k"] if x == edge or y == 34 or y == 103 else ROCK["e"] if k == 0 and x > 3 else ROCK["l"] if y < 38 else ROCK["d"] if x > edge - 5 else ROCK["m"]
            if c == ROCK["m"] and (x * 7 + y * 5) % 19 == 0:
                c = ROCK["d"]
            px[x, y] = c + (255,)
    for x in range(0, 17):                                            # moss along the top of it
        for y in range(35, 36 + (x * 5 % 3)):
            px[x, y] = ((132, 188, 92) if (x + y) % 3 else (164, 212, 112)) + (255,)
    return im


def stone(kind, v=0):
    """A flat-topped stone, a pile's worth high (14): steady and grey, or sandy and cracked."""
    P = SAND if kind == "c" else ROCK
    w, h = 18, 15
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    for y in range(h):
        inset = {0: 2, 1: 1, h - 1: 2, h - 2: 1}.get(y, 0)
        for x in range(inset, w - inset):
            edge = x in (inset, w - 1 - inset) or y in (0, h - 1) or (y in (1, h - 2) and x in (inset, w - 1 - inset))
            c = P["k"] if edge else P["l"] if y < 5 - (x + v) % 5 // 4 else P["d"] if x > 11 + v or y > 11 else P["m"]
            if not edge and y > 5 and (x * 5 + y * 3 + v * 4) % 13 == 0:
                c = P["e"]
            px[x, y] = c + (255,)
    if kind == "c":
        for x, y in ((8, 1), (8, 2), (7, 3), (7, 4), (8, 5), (9, 6), (9, 7), (8, 8), (7, 9), (7, 10), (8, 11), (10, 7), (11, 8), (12, 8), (6, 4), (5, 5), (4, 5)):
            px[x, y] = P["k"] + (255,)
        for x, y in ((9, 2), (8, 3), (10, 6), (9, 8), (8, 9)):
            px[x, y] = P["l"] + (255,)
    elif v:                                                          # a little moss on some of the steady ones
        for x in range(3, 9):
            px[x, 1] = (132, 188, 92, 255)
        for x in (4, 6, 7):
            px[x, 2] = (110, 166, 84, 255)
    return im


# ------------------------------------------------------------------ the pieces
STAKE_PAL = {"k": (74, 46, 36), "w": (232, 196, 140), "r": (196, 140, 86), "c": (166, 104, 58),
             "d": (120, 76, 44), "s": (0, 0, 0, 60), "t": (214, 176, 116), "T": (250, 230, 180)}
STAKE = check([
    "...kkkkk...",
    "..kwwwwwk..",
    ".kwrrrrrwk.",
    "kwrrcccrrwk",
    "kwrcrrrcrwk",
    "kwrrcccrrwk",
    ".kwrrrrrwk.",
    "kdkwwwwwkdk",
    "kddkkkkkddk",
    "kdddddddddk",
    ".kdddddddk.",
    "..sssssss..",
], "stake")


def stake(lit=False):
    pal = dict(STAKE_PAL)
    if lit:
        pal.update({"w": (255, 236, 176), "r": (248, 204, 120), "c": (226, 160, 82)})
    return render(STAKE, pal)


PAD_PAL = {"k": (40, 26, 34), "m": (64, 42, 50), "o": (255, 244, 214), "s": (0, 0, 0, 50)}


def pad(n):
    w = 19
    rows = ["..kkkkkkkkkkkkkkk..",
            ".kmmmmmmmmmmmmmmmk.",
            "kmmmmmmmmmmmmmmmmmk",
            "kmmmmmmmmmmmmmmmmmk",
            ".kmmmmmmmmmmmmmmmk.",
            "..kkkkkkkkkkkkkkk.."]
    g = [list(r) for r in rows]
    xs = {1: [9], 2: [6, 11], 3: [4, 8, 12]}[n]
    for x in xs:
        for dx in (0, 1):
            for dy in (2, 3):
                g[dy][x + dx] = "o"
    return render(["".join(r) for r in g], PAD_PAL)


SLOT_PAL = {"k": (74, 46, 60), "p": (255, 246, 226), "q": (226, 208, 190), "h": (255, 255, 248), "m": (150, 120, 124),
            "o": (255, 246, 226), "s": (0, 0, 0, 55)}
SLOT = check([
    "...kkkkkkkk...",
    ".kkppppppppkk.",
    "khhppppppppppk",
    "khppppppppppqk",
    "kppppppppppppk",
    "kppppppppppppk",
    "kppppppppppppk",
    "kqppppppppppqk",
    ".kkqqqqqqqqkk.",
    "...kkkkkkkk...",
    "..ssssssssss..",
], "slot")
# a note in its place: the note's own colour, and its one, two or three dots
NOTE_PALS = {
    "red": {"k": (98, 34, 44), "p": (236, 92, 84), "q": (196, 60, 64), "h": (255, 168, 156)},
    "blue": {"k": (40, 52, 104), "p": (104, 168, 236), "q": (70, 124, 204), "h": (190, 226, 255)},
    "pink": {"k": (104, 40, 84), "p": (240, 140, 196), "q": (206, 98, 160), "h": (255, 210, 234)},
}


def slot(lit=False, note=None, dots=0):
    g = [list(r) for r in SLOT]
    pal = dict(SLOT_PAL)
    if note:
        pal.update(NOTE_PALS[note])
        for x in {1: [6], 2: [4, 8], 3: [2, 6, 10]}[dots]:
            for dx in (0, 1):
                for dy in (4, 5):
                    g[dy][x + dx] = "o"
    else:
        for x in range(5, 9):
            g[5][x] = "m"                                           # an empty place: a little dash
        if lit:
            pal.update({"p": (255, 236, 168), "q": (240, 200, 120), "m": (214, 150, 80), "k": (140, 84, 50)})
    return render(["".join(r) for r in g], pal)


def sprites():
    return {
        "cu_meadow": meadow(), "cu_oak": oak(),
        "cu_stake": stake(), "cu_stake_lit": stake(True),
        "cu_pad1": pad(1), "cu_pad2": pad(2), "cu_pad3": pad(3),
        "cu_slot": slot(), "cu_slot_on": slot(True),
        "cu_pond": pond(),
        "cu_log_h2": B.log_h(2, 1, 10), "cu_log_h2b": B.log_h(2, 5, 10), "cu_log_v2": B.log_v(2, 2, 12), "cu_log_v2b": B.log_v(2, 7, 12), "cu_log_v3": B.log_v(3, 3, 12),
        "cu_pine": pine(), "cu_tray": tray(), **{"cu_bit_" + n: bit(n) for n in BITS},
        "cu_wood": wood(), "cu_cover": cover(), "cu_cover_b": cover(1), "cu_twigs": render(TWIGS, TWIG_PAL), "cu_snug": snug(),
        "cu_hollow": hollow(), "cu_leaflet": leaflet(), **{"cu_leaf_" + n: leaf(n) for n in ("maple", "ginkgo", *LEAVES)},
        "cu_crag": crag(), "cu_stone": stone("s"), "cu_stone_b": stone("s", 1), "cu_crack": stone("c"),
        "cu_note_red": slot(note="red", dots=1), "cu_note_blue": slot(note="blue", dots=2), "cu_note_pink": slot(note="pink", dots=3),
    }


def export():
    ims = sprites()
    Wd = sum(i.width + 1 for i in ims.values()); Hd = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(ROOT, "game", "zone", "wild")
    sheet.save(os.path.join(d, "closeup.png"))
    with open(os.path.join(d, "closeup.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    return ims


if __name__ == "__main__":
    ims = export()
    if "--preview" in sys.argv:
        out = sys.argv[sys.argv.index("--preview") + 1]
        strip = Image.new("RGBA", (W * 2 + 12, H + 40), (40, 30, 40, 255))
        strip.alpha_composite(ims["cu_meadow"], (0, 0)); strip.alpha_composite(ims["cu_oak"], (W + 12, 0))
        x = 2
        for n in ["cu_stake", "cu_stake_lit", "cu_pad1", "cu_pad2", "cu_pad3", "cu_slot", "cu_slot_on", "cu_note_red", "cu_note_blue", "cu_note_pink"]:
            strip.alpha_composite(ims[n], (x, H + 14)); x += ims[n].width + 6
        zoom(strip, 5).save(out)
