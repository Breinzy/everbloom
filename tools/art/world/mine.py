"""What she brings up from the mine, as bag icons (game/zone/mine.js).

Ore is a lump of grey stone with nuggets in it, one colour per depth:
  copper (the Mossy Hollows), iron (the Old Workings), silver (the Crystal
  Caves), gold (the Ember Deep), moonsteel (the Frost Vaults).
Each depth's gem has a shape of its own:
  quartz     three clear points
  amber      a honey drop with something tiny caught inside
  amethyst   purple points on a bit of rock
  fireopal   a polished oval with flecks of flame
  frostpearl a round pearl with a cold blue sheen
  starshard  a pale gold shard with a bright core (only in the Deep)
What plain rocks give up, now and then:
  stone      a lump of good grey stone, for building
  coal       a big black lump in front of a small one
  glowcap    the pale mint mushroom that grows at the foot of a rock
  geode      a round rock with a violet crack: crack it open from the bag
  fossils    a fern frond and a little fish pressed into slabs, and a spiral shell
The rocks themselves are drawn in code (game/zone/mine.js), and the cave walls,
floors, landing props and her pickaxe in game/zone/mineart.js.
"""
import math
from pixel import check, render

K = (40, 28, 36)
STONE = {"L": (196, 190, 180), "B": (160, 154, 145), "b": (124, 118, 110), "s": (96, 90, 86)}

ORE = check([
    "....kkkkk...",
    "..kkLLBBBkk.",
    ".kLLBOoBBBbk",
    ".kLBOOodBBbk",
    "kLBBBodBBOok",
    "kBBBBBBBOOdk",
    "kBOoBBBBBddk",
    "kBOOdBBBbbbk",
    ".kbddbbbbbk.",
    "..kkbbbsskk.",
    "....kkkkk...",
], "ore")
ORES = {
    "copper": {"O": (250, 192, 136), "o": (222, 136, 78), "d": (156, 82, 46)},
    "iron": {"O": (184, 192, 208), "o": (98, 106, 126), "d": (156, 86, 60)},          # dark metal, rusting at the edges
    "silver": {"O": (255, 255, 255), "o": (232, 240, 250), "d": (168, 186, 214)},
    "gold": {"O": (255, 242, 168), "o": (240, 190, 62), "d": (176, 116, 28)},
    "moonsteel": {"O": (232, 240, 255), "o": (146, 178, 255), "d": (84, 104, 196)},
}

QUARTZ = check([
    "......k......",
    ".....kWk.....",
    ".....kWck....",
    ".kk..kWck....",
    "kWck.kWck.kk.",
    "kWWckkWcckWck",
    ".kWckkWcckWck",
    ".kWcckWcckcck",
    "..kWckWcckck.",
    "..kkkkkkkkkk.",
    ".kLBBBBBBbbk.",
    "..kkkkkkkkk..",
], "quartz")
AMETHYST = QUARTZ
AMBER = check([
    "....kkk....",
    "...kOOOk...",
    "..kOWOoOk..",
    ".kOWOooook.",
    ".kOOoooook.",
    "kOOoodooook",
    "kOooddoodok",
    "kOoooooodok",
    ".kooooddok.",
    "..kdddddk..",
    "...kkkkk...",
], "amber")
OPAL = check([
    "...kkkkkk...",
    ".kkOWWOOOkk.",
    "kOWWOOOOOOok",
    "kOWOOyOOOOok",
    "kOOOOOOOrOok",
    "kOOrOOOOOook",
    "kooOOOOOoook",
    ".kkoooooookk",
    "...kkkkkk...",
], "fireopal")
PEARL = check([
    "...kkkk...",
    ".kkPPPPkk.",
    ".kPWWPPpk.",
    "kPWWPPPppk",
    "kPWPPPPppk",
    "kPPPPPppdk",
    "kPPPPpppdk",
    ".kpppppdk.",
    ".kkpdddkk.",
    "...kkkk...",
], "frostpearl")
SHARD = check([
    ".....k.....",
    "....kWk....",
    "....kYk....",
    "...kYWOk...",
    ".kkYYWYOkk.",
    "kWYWWWWWOok",
    ".kkOOWOokk.",
    "...kOOok...",
    "....kok....",
    "....kdk....",
    ".....k.....",
], "starshard")


def ore(name):
    return render(ORE, dict(STONE, k=K, **ORES[name]))


def gem(name):
    if name == "quartz":
        return render(QUARTZ, dict(STONE, k=K, W=(255, 255, 255), c=(214, 208, 236)))
    if name == "amethyst":
        return render(AMETHYST, dict(STONE, k=K, W=(226, 196, 255), c=(150, 98, 214)))
    if name == "amber":
        return render(AMBER, {"k": K, "W": (255, 246, 214), "O": (255, 206, 110), "o": (232, 150, 52), "d": (168, 92, 30)})
    if name == "fireopal":
        return render(OPAL, {"k": K, "W": (255, 240, 220), "O": (255, 128, 86), "o": (206, 78, 56), "r": (255, 214, 120), "y": (255, 92, 140)})
    if name == "frostpearl":
        return render(PEARL, {"k": K, "W": (255, 255, 255), "P": (222, 240, 255), "p": (176, 212, 242), "d": (128, 166, 210)})
    if name == "starshard":
        return render(SHARD, {"k": K, "W": (255, 255, 255), "Y": (255, 250, 214), "O": (255, 232, 140), "o": (232, 190, 80), "d": (176, 132, 48)})
    raise KeyError(name)


ICONS = {"m_" + n: (lambda n: lambda: ore(n))(n) for n in ORES}
ICONS.update({"m_" + n: (lambda n: lambda: gem(n))(n) for n in ("quartz", "amber", "amethyst", "fireopal", "frostpearl", "starshard")})


# ------------------------------------------------------------------ what plain rocks give up
ROCK = check([
    "...kkkkk...",
    "..kLLLBBkk.",
    ".kLWLBBBBbk",
    "kLLBBBBBBbk",
    "kLBBBBBBbbk",
    "kBBBBBBbbsk",
    "kBBBbBbbssk",
    ".kbbbbbsssk",
    "..kkssskkk.",
    "....kkk....",
], "stone")
COAL = check([
    ".......kkkk..",
    "......kCCcdk.",
    "..kkkkkCccddk",
    ".kCCCcckccddk",
    "kCWCccccckddk",
    "kCCcccccccdk.",
    "kccccccccddk.",
    ".kcccccdddk..",
    "..kkkkkkkk...",
], "coal")
GLOWCAP = check([
    "...kkkk...",
    ".kkRRrrkk.",
    "kRRWRrrrrk",
    "kRWRrrrrdk",
    "kkuuuuuukk",
    "...kSSk...",
    "...kSsk...",
    "..kSSssk..",
    "..kkkkkk..",
], "glowcap")
GEODE = check([
    "...kkkkk...",
    "..kLLBBkk..",
    ".kLWLBkPBk.",
    "kLLBBBkpBbk",
    "kLBBBkPBbbk",
    "kBBBBkpbbbk",
    "kBBBBBkPbsk",
    ".kBbbbkpsk.",
    "..kksssskk.",
    "....kkkk...",
], "geode")


def slab(w=15, h=11):
    """A flat, pale slab with rounded corners, for a fossil to be pressed into."""
    corners = [(1, 1), (w - 2, 1), (1, h - 2), (w - 2, h - 2)]
    g = []
    for y in range(h):
        row = []
        for x in range(w):
            edge = (y in (0, h - 1) and 2 <= x < w - 2) or (x in (0, w - 1) and 2 <= y < h - 2) or (x, y) in corners
            inside = 0 < x < w - 1 and 0 < y < h - 1 and (x, y) not in corners
            row.append("k" if edge else ("L" if 1 in (x, y) else "b" if (y == h - 2 or x == w - 2) else "B") if inside else ".")
        g.append(row)
    return g


def fern():
    g = slab()
    pts = [(7, y) for y in range(2, 10)]                         # the stem
    for y, n in ((9, 3), (7, 3), (5, 2), (3, 1)):                # leaflets in pairs, swept up toward the tip
        for i in range(1, n + 1):
            pts += [(7 - i, y - i), (7 + i, y - i)]
    for x, y in pts:
        g[y][x] = "f"
    return check(["".join(r) for r in g], "fernfossil")


def fish():
    g = slab()
    pts = [(x, 5) for x in range(4, 12)]                         # the spine
    pts += [(2, 4), (3, 4), (1, 5), (2, 6), (3, 6), (3, 5)]      # the skull
    for x in (5, 7, 9):                                          # ribs, swept back
        pts += [(x, 4), (x - 1, 3), (x, 6), (x - 1, 7)]
    pts += [(12, 4), (13, 3), (12, 6), (13, 7), (12, 5)]         # the tail
    S = set(pts)
    for x, y in pts:
        g[y][x] = "f"
    for x, y in pts:                                             # a lit edge under each groove
        if (x + 1, y + 1) not in S and g[y + 1][x + 1] in "BL":
            g[y + 1][x + 1] = "F"
    g[5][2] = "e"                                                # the eye
    return check(["".join(r) for r in g], "fishfossil")


def ammonite(R=5.6, pitch=2.2):
    """A spiral shell: an Archimedean groove, lit from the top left."""
    n = int(R * 2 + 2)
    c = (n - 1) / 2
    rows = []
    for y in range(n):
        row = ""
        for x in range(n):
            dx, dy = x - c, y - c
            r = math.hypot(dx, dy)
            if r > R + .5:
                row += "."
            elif r > R - .5:
                row += "k"
            else:
                v = r / pitch - (math.atan2(dy, dx) + math.pi) / (2 * math.pi)
                row += "d" if abs(v - round(v)) * pitch < .5 and r > .8 else "S" if dx + dy < -1.5 else "s" if dx + dy > 2.5 else "M"
        rows.append(row)
    return check(rows, "shellfossil")


FOSSIL = {"k": K, "L": (220, 206, 182), "B": (196, 180, 154), "b": (164, 148, 124), "f": (120, 102, 84), "F": (240, 230, 210), "e": (84, 66, 54)}
FINDS = {
    "stone": lambda: render(ROCK, dict(STONE, k=K, W=(228, 224, 216))),
    "coal": lambda: render(COAL, {"k": K, "C": (98, 94, 112), "c": (64, 60, 74), "d": (44, 40, 52), "W": (184, 186, 206)}),
    "glowcap": lambda: render(GLOWCAP, {"k": (46, 60, 44), "R": (226, 251, 210), "r": (159, 212, 138), "W": (255, 255, 255), "d": (112, 168, 96),
                                        "u": (196, 226, 172), "S": (239, 232, 216), "s": (204, 194, 172)}),
    "geode": lambda: render(GEODE, {"k": K, "L": (206, 186, 160), "B": (172, 150, 126), "b": (138, 118, 100), "s": (106, 90, 78),
                                    "W": (232, 218, 196), "P": (236, 214, 255), "p": (166, 116, 226)}),
    "fernfossil": lambda: render(fern(), FOSSIL),
    "fishfossil": lambda: render(fish(), FOSSIL),
    "shellfossil": lambda: render(ammonite(), {"k": K, "S": (238, 214, 172), "M": (214, 182, 136), "s": (180, 146, 104), "d": (132, 98, 66)}),
}
ICONS.update({"m_" + n: f for n, f in FINDS.items()})
