"""The fox kit: the first animal she rescues (Whisperwood). Drawn to sit with
the pets: black outline, big head, small body, 1x2 eyes.

Keys:
  k outline   e eyes   n nose   i inner ear   d dark points (ear tips, socks)
  o O r        orange, light -> dark
  c C          cream fur, shade
"""
from pixel import check
from pets.dog import mirror_half

# Sitting, facing the camera. Left halves include the centre column.
SIT = check(mirror_half([
    "..k.......",
    "..kk......",
    "..kdk.....",
    "..kdik....",
    "..kdiik...",
    ".kOdiiOkkk",
    ".kOOiOOOOO",
    "kOOOOOOOOO",
    "kOOOOOOOOO",
    "kOOOOOeOOO",
    "kcOOOOeOOO",
    "kccOOOOOOc",
    ".kccccccnn",
    "..kkcccccc",
    "...kOccccc",
    "...kOOcccc",
    "..kOOOOccc",
    "..kOOOdkcc",
    "..kOdddkdd",
    "...kkkkkkk",
]), "fox sit")

TAIL = check([
    "...kk..",
    "..kcck.",
    ".kcccck",
    ".krOOrk",
    "krOOOOk",
    "krOOOrk",
    "krrOrrk",
    ".krrrk.",
    "..kkk..",
], "fox tail")

PALETTE = {
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0),
    "i": (250, 206, 184), "d": (78, 46, 40),
    "o": (250, 178, 104), "O": (236, 132, 58), "r": (196, 92, 40),
    "c": (252, 242, 228), "C": (236, 216, 198),
}

# Curled up asleep: head on the left, tail wrapped round the front.
CURL = check([
    "...k....k...........",
    "..kdk..kdk..kkkkk...",
    "..kdikkidk.kOOOOOkk.",
    ".kOOOOOOOOkOOOOOOOOk",
    ".kOOOOOOOOOkOOOOOOOk",
    "kOOOOOOOOOOkOOOOOOrk",
    "kOkkOOOkkOOOkOOOOOrk",
    "kcOOOOOOOOcckOOOOrrk",
    "kcccccnncccckrOOOrrk",
    ".kkcccccccckkkrrrrk.",
    "kcckkkkkkkkrrOOOrrk.",
    "kcccccrrrOOOOOOOrk..",
    ".kkkkkkkkkkkkkkkk...",
], "fox curl")

EYES = [(6, 9), (12, 9)]       # top pixel of each 1x2 eye in SIT


def sit(mood="open"):
    """SIT with a mood: open, teary (big shiny scared eyes), joy (^ ^), closed."""
    g = [list(r) for r in SIT]
    for x, y in EYES:
        g[y][x] = g[y + 1][x] = "O"
        out = -1 if x < 9 else 1          # the side away from the nose
        if mood == "open":
            g[y][x] = g[y + 1][x] = "e"
        elif mood == "teary":
            for dx in (0, out):
                g[y][x + dx] = g[y + 1][x + dx] = "e"
            g[y][x + out] = "w"
            g[y + 2][x + out] = "t"
        elif mood == "joy":
            g[y][x] = "e"
            g[y + 1][x - 1] = g[y + 1][x + 1] = "e"
        elif mood == "closed":
            g[y + 1][x] = g[y + 1][x + out] = "e"
    return ["".join(r) for r in g]


PALETTE.update({"w": (255, 255, 255), "t": (150, 206, 240)})
