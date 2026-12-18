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
The floors and rocks themselves are placeholder tiles drawn in code for now.
"""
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
