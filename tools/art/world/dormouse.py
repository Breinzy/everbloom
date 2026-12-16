"""Hazel's dormouse, who lives in the Everbloom: sitting with his hazelnut in
every mood, curled up asleep, yawning, scurrying, his leaf nest, his little
door between the roots, and the keepsakes of Hazel's he trades.

Same style as the friends (critters.py): black outline, big round head,
1x2 eyes. Golden fur, cream muzzle and tummy, round pink ears, and a fluffy
tail that curls up behind him."""
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from PIL import Image
from pixel import check, render, zoom
from world.critters import mirror, moods, K, WET, TEAR

PAL = {"k": K, "O": (236, 172, 90), "o": (206, 138, 66), "C": (255, 242, 218), "P": (246, 176, 170),
       "c": (246, 150, 150), "n": (150, 80, 70), "h": (255, 214, 160), "m": (196, 84, 96),
       "N": (170, 104, 58), "M": (214, 150, 92), "H": (236, 210, 160), "e": K, "x": WET, "t": TEAR,
       "T": (250, 202, 132), "u": (226, 160, 92), "z": (255, 236, 200)}

# ------------------------------------------------------------------ sitting up, holding his hazelnut
SIT = check(mirror([
    ".kkk......",
    "kOOOk.....",
    "kOPPOk....",
    "kOPPOk.kkk",
    ".kOOkkkOOO",
    "..kkOOOOOO",
    "..kOOOOOOO",
    ".kOOOOOOOO",
    ".kOOOOOOOO",
    ".kOOOOOOOO",
    ".kOOCCCCCC",
    ".kOCcCCCCn",
    "..kOCCCCCC",
    "..kOOOCCCk",
    ".kOOOOOCkN",
    ".kOOOOOkMN",
    ".kOOOOhkNN",
    ".kOOOOhkHH",
    "..kOOOOkkk",
    "...kkkkk..",
]), "dormouse")
EYES = [(4, 8), (14, 8)]
TAIL = check([
    "..kkkk..",
    ".kOOOOk.",
    "kOOkkOOk",
    "kOk..kOk",
    ".k...kOk",
    "....kOOk",
    "...kOOk.",
    "..kOOOk.",
    ".kOOOk..",
    "kOOOOk..",
    "kOOOOk..",
    "kOOOOOk.",
    ".kOOOOk.",
    "..kkkk..",
], "dormouse tail")


MOODS = ["open", "joy", "closed", "talk", "yawn", "teary"]


def _face(mood):
    """open, joy, closed, teary like the friends; talk (a little open mouth)
    and yawn (eyes squeezed shut, mouth wide)."""
    base = {"talk": "open", "yawn": "closed"}.get(mood, mood)
    g = [list(r) for r in moods(SIT, EYES, base, wet="x", tear="t")]
    mid = len(g[0]) // 2
    if mood == "talk":
        g[12][mid] = "m"
    if mood == "yawn":
        for y, x in [(12, mid - 1), (12, mid), (12, mid + 1), (13, mid), (13, mid - 1), (13, mid + 1)]:
            g[y][x] = "m"
        g[11][mid] = "n"
    return ["".join(r) for r in g]


def sit(mood="open"):
    body, tail = render(_face(mood), PAL), render(TAIL, PAL)
    im = Image.new("RGBA", (body.width + 6, body.height), (0, 0, 0, 0))
    im.alpha_composite(tail, (body.width - 2, body.height - tail.height - 2))
    im.alpha_composite(body, (0, 0))
    return im


# ------------------------------------------------------------------ curled up asleep, his tail wrapped round him like a scarf
CURL = check([
    "...kkk.......kkk...",
    "..kOPOk.....kOPOk..",
    "..kOPOkkkkkkkOPOk..",
    ".kkOOOOOOOOOOOOOkk.",
    "kOOOOOOOOOOOOOOOOOk",
    "kOOOeeOOOOOOOeeOOOk",
    "kzTcOOOCCnCCOOOcOOk",
    "kzTToOOCCCCCOOOOoTk",
    "kTTTToOOOOOOOOOoTTk",
    "kTTuTToooooooooTTTk",
    ".kTTuTTTTuTTTTuTTk.",
    "..kkTTTTTTTTTTTkk..",
    "....kkkkkkkkkkk....",
], "dormouse asleep")
# breathing out: a pixel flatter, ears dipped
CURL_OUT = check(["." * 19] + CURL[:2] + [CURL[3]] + CURL[4:], "dormouse asleep, out")


def curl(out=False):
    return render(CURL_OUT if out else CURL, PAL)


# ------------------------------------------------------------------ scurrying, side on, facing right
RUN = [check(r, f"dormouse run {i}") for i, r in enumerate([
    [
        "..kkk.................",
        ".kOOOk................",
        "kOOkOOk.......kkk.....",
        "kOk.kOk......kOPOk....",
        ".k..kOk...kkkkOPOk....",
        "....kOOkkkOOOOkOkkk...",
        ".....kOOOOOOOOOOOOOkk.",
        ".....kOOOOOOOOOOOeOOk.",
        ".....kOOOOOOOOOOOeOOOk",
        ".....kOOOOOOOOOOcCCCnk",
        "......kOOOOOOOOCCCCCk.",
        "......kOOOOOCCCCCCkk..",
        ".....kOOkkkkkkkkOOk...",
        "......kk........kk....",
    ],
    [
        "......................",
        "..kkk.................",
        ".kOOOk........kkk.....",
        "kOOkOOk......kOPOk....",
        "kOk.kOk...kkkkOPOk....",
        ".k..kOOkkkOOOOkOkkk...",
        "....kOOOOOOOOOOOOOOkk.",
        ".....kOOOOOOOOOOOeOOk.",
        ".....kOOOOOOOOOOOeOOOk",
        ".....kOOOOOOOOOOcCCCnk",
        "......kOOOOOOOOCCCCCk.",
        ".....kOkOOOOCCCCCkkk..",
        "....kOk.kkkkkkkkOOk...",
        ".....k.........kk.....",
    ],
])]


RUN = [[r[:8] + r[11:] for r in f] for f in RUN]


def run(i):
    return render(RUN[i % 2], PAL)


# ------------------------------------------------------------------ his leaf nest, at the foot of the young tree
NEST = check([
    "......kk..kkk.........",
    "....kkGGkkgggk..kk....",
    "..kkgGGGgkLLggkkGGk...",
    ".kLLgggkkLLLLkgGGGGkk.",
    "kGLLLgkbbbbbbkkgGGgLLk",
    "kGGGkbbBBBBBBbbkgggLLk",
    ".kGGkbBBBBBBBBBkGGGLk.",
    "..kkkkbbbbbbbbkkkkkk..",
    ".....kkkkkkkkkk.......",
], "leaf nest")
NEST_PAL = {"k": (52, 70, 44), "G": (122, 182, 92), "g": (92, 150, 72), "L": (164, 206, 110), "b": (150, 110, 74),
            "B": (190, 146, 96)}


def nest():
    return render(NEST, NEST_PAL)


# ------------------------------------------------------------------ his door between the roots: round-topped, with a brass knob
DOOR = check([
    "..ooooo..",
    ".oHDdDHo.",
    "oHDDdDDDo",
    "oDDDdDDDo",
    "oDdDdDdDo",
    "oDdDdDdDo",
    "oDdDdDdYo",
    "oDdDdDdDo",
    "oDdDdDdDo",
    "oSSSSSSSo",
    ".ooooooo.",
], "door")
DOOR_PAL = {"o": (74, 46, 48), "D": (214, 150, 96), "d": (176, 112, 70), "H": (236, 186, 132), "Y": (255, 214, 110),
            "S": (150, 150, 140)}


def door():
    return render(DOOR, DOOR_PAL)


# ------------------------------------------------------------------ a "z" that floats up while he sleeps
ZED = check(["kkkkkk", "kzzzzk", "kkkzkk", ".kzkk.", "kzkkkk", "kzzzzk", "kkkkkk"], "z")


def zed():
    return render(ZED, {"k": (90, 70, 110), "z": (255, 250, 240)})



# ------------------------------------------------------------------ Hazel's keepsakes, from his stash under the roots
KO = (40, 28, 36)
KEEPSAKES = {
    "photo": (check([
        "kkkkkkkkkkkkk",
        "kWWWWWWWWWWWk",
        "kWbbPPPbbbbWk",
        "kWbPPpPPbbbWk",
        "kWbbPPPbbbbWk",
        "kWbbbTbbbbbWk",
        "kWgggTggOOgWk",
        "kWgggggggggWk",
        "kWWWWWWWWWWWk",
        "kWWWWWWWWWWWk",
        "kkkkkkkkkkkkk",
    ], "photo"), {"k": KO, "W": (250, 244, 228), "b": (206, 222, 230), "P": (238, 176, 200), "p": (250, 206, 222),
                  "T": (140, 104, 84), "g": (184, 206, 146), "O": (232, 150, 80)}),
    "bell": (check([
        ".....k.....",
        "....kRk....",
        "...kRRRk...",
        "...kkYkk...",
        "..kYYYYyk..",
        "..kYWYYyk..",
        "..kYWYYyk..",
        ".kYYYYYYyk.",
        "kYYYYYYYYyk",
        "kkkkkkkkkkk",
        "....kyk....",
        ".....k.....",
    ], "bell"), {"k": KO, "R": (222, 92, 116), "Y": (242, 198, 92), "y": (204, 150, 62), "W": (255, 242, 196)}),
    "recipe": (check([
        "kkkkkkkkkkkkk",
        "kWWWWWWWWWWWk",
        "kWllllllWWWWk",
        "kWWWWWWWWWWWk",
        "kWllWWWkkkWWk",
        "kWWWWWkCRCkWk",
        "kWllllkCCCkWk",
        "kWWWWWWkkkWWk",
        "kWllllllWWhWk",
        "kkkkkkkkkkkkk",
    ], "recipe"), {"k": KO, "W": (255, 248, 232), "l": (172, 150, 196), "C": (232, 174, 104), "R": (210, 80, 112),
                   "h": (240, 200, 112)}),
    "blossom": (check([
        ".....kkk.....",
        "....kPPPk....",
        "..kkkPpPkkk..",
        ".kPPPkPkPPPk.",
        ".kPpPPYPPpPk.",
        "..kPPYYYPPk..",
        "..kPPPYPPPk..",
        ".kPPPkkkPPPk.",
        ".kPpPk.kPpPk.",
        "..kkk...kkk..",
    ], "blossom"), {"k": KO, "P": (246, 170, 202), "p": (255, 218, 232), "Y": (250, 214, 120)}),
    "bowl": (check([
        ".kkkkkkkkkkk.",
        "kSSSSSSSSSSSk",
        "kBBBBBBBBBBBk",
        ".kBpBBBpBBbk.",
        ".kBBBBBBBBbk.",
        "..kBBBpBBbk..",
        "...kkkkkkk...",
    ], "bowl"), {"k": KO, "S": (112, 150, 190), "B": (156, 198, 232), "b": (124, 166, 206), "p": (246, 150, 190)}),
    "rosette": (check([
        "...kkkkk...",
        "..kYYYYYk..",
        ".kYOOOOOYk.",
        "kYOWWWWWOYk",
        "kYOWpppWOYk",
        "kYOWpppWOYk",
        "kYOWWWWWOYk",
        ".kYOOOOOYk.",
        "..kYYYYYk..",
        "..kOkkkOk..",
        "..kOk.kOk..",
        "..kk...kk..",
    ], "rosette"), {"k": KO, "Y": (242, 198, 92), "O": (112, 152, 222), "W": (255, 250, 240), "p": (238, 140, 60)}),
}


def keepsake(name):
    rows, pal = KEEPSAKES[name]
    return render(rows, pal)

if __name__ == "__main__":
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/dormouse.png"
    figs = [sit(m) for m in ("open", "joy", "closed", "talk", "yawn", "teary")] + [curl(), curl(True), run(0), run(1), nest(), door(), zed()] + [keepsake(n) for n in KEEPSAKES]
    k = 8
    W = sum(f.width for f in figs) * k + 5 * k * len(figs)
    H = max(f.height for f in figs) * k + 6 * k
    s = Image.new("RGBA", (W, H), (164, 206, 118, 255))
    x = 3 * k
    for f in figs:
        s.alpha_composite(zoom(f, k), (x, H - 3 * k - f.height * k))
        x += f.width * k + 5 * k
    s.save(out)
