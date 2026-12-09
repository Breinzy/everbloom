"""Pixel UI icons for the mockups (and later the game HUD)."""
from pixel import check, render
from world import items

K = (40, 28, 36)
ICONS = {
    "paw": (check([
        "..xx...xx..",
        ".xxxx.xxxx.",
        ".xxxx.xxxx.",
        "..xx...xx..",
        "xx.......xx",
        "xxx.xxx.xxx",
        "xx.xxxxx.xx",
        "..xxxxxxx..",
        ".xxxxxxxxx.",
        ".xxxxxxxxx.",
        "..xxx.xxx..",
    ], "paw"), {"x": (110, 78, 60)}),
    "fur": (check([
        "..k..k..k.",
        ".kOkkOkkck",
        ".kOoOoOOck",
        "kOooooooOk",
        "kOoocccoOk",
        "kOocccccOk",
        ".kOcccccOk",
        "..kOOOOOk.",
        "...kkkkk..",
    ], "fur"), {"k": K, "O": (236, 132, 58), "o": (250, 178, 104), "c": (252, 242, 228)}),
    "bush": (check([
        "...kkkkk...",
        "..kgggGGk..",
        ".kggGGGGGk.",
        "kggGGkGGGGk",
        "kgGGkGGGdGk",
        "kGGGGGGGGdk",
        ".kGdGGGdGk.",
        "..kkkbkkk..",
        "....kbk....",
        "....kbk....",
        "....kkk....",
    ], "bush"), {"k": K, "g": (150, 206, 112), "G": (104, 170, 94), "d": (76, 138, 84), "b": (112, 64, 86)}),
    "heart": (check([
        ".kk...kk.",
        "kRRk.kRRk",
        "kRwRkRRRk",
        "kRRRRRRRk",
        ".kRRRRRk.",
        "..kRRRk..",
        "...kRk...",
        "....k....",
    ], "heart"), {"k": K, "R": (240, 96, 140), "w": (255, 210, 226)}),
    "heart_empty": (check([
        ".kk...kk.",
        "kPPk.kPPk",
        "kPPPkPPPk",
        "kPPPPPPPk",
        ".kPPPPPk.",
        "..kPPPk..",
        "...kPk...",
        "....k....",
    ], "heart_empty"), {"k": (150, 120, 140), "P": (246, 226, 236)}),
    "sun": (check([
        ".....y.....",
        ".y...y...y.",
        "..y.....y..",
        "....kkk....",
        "...kYYYk...",
        "yy.kYwYk.yy",
        "...kYYYk...",
        "....kkk....",
        "..y.....y..",
        ".y...y...y.",
        ".....y.....",
    ], "sun"), {"k": (214, 126, 40), "Y": (255, 206, 84), "w": (255, 240, 190), "y": (252, 178, 60)}),
    "moon": (check([
        "...kkkk..",
        "..kMMk...",
        ".kMMk....",
        "kMMMk....",
        "kMMMk....",
        "kMMMMk...",
        ".kMMMMkkk",
        "..kMMMMMk",
        "...kkkkk.",
    ], "moon"), {"k": (120, 104, 160), "M": (250, 238, 190)}),
    "book": (check([
        ".kkkkkkkkkk.",
        "kGGGGGGGGGck",
        "kGgggggggGck",
        "kGgGGGGGgGck",
        "kGgGLLGGgGck",
        "kGgGLLLGgGck",
        "kGgGGLGGgGck",
        "kGgggggggGck",
        "kGGGGGGGGGck",
        "kddddddddddk",
        ".kkkkkkkkkk.",
    ], "book"), {"k": K, "G": (122, 80, 132), "g": (160, 112, 168), "L": (150, 206, 112),
                 "c": (250, 238, 212), "d": (84, 50, 96)}),
    "bag": (check([
        "...kkkkk...",
        "..kk...kk..",
        ".kkkkkkkkk.",
        "kBBBBBBBBBk",
        "kBbbbYbbbBk",
        "kBbbbbbbbBk",
        "kBbbbbbbbBk",
        "kBbbbbbbbBk",
        ".kkkkkkkkk.",
    ], "bag"), {"k": K, "B": (176, 120, 80), "b": (206, 152, 100), "Y": (252, 200, 72)}),
    "pot": (check([
        "..g...g...",
        ".kkkkkkkk.",
        "kIbbBbbbIk",
        ".kIIIIIIk.",
        "kiiiiiiiik",
        "kiIiiiiiik",
        "kiiiiiiiik",
        ".kiiiiiik.",
        "..kkkkkk..",
    ], "pot"), {"k": (30, 26, 40), "i": (74, 68, 92), "I": (118, 110, 138), "b": (196, 120, 220),
                "B": (238, 186, 248), "g": (238, 186, 248)}),
    "fox": (check([
        "k.......k",
        "kdk...kdk",
        "kOOkkkOOk",
        "kOOOOOOOk",
        "kOeOOOeOk",
        "kccOnOcck",
        ".kcccccк.".replace("к", "k"),
        "..kkkkk..",
    ], "fox head"), {"k": (0, 0, 0), "d": (78, 46, 40), "O": (236, 132, 58), "e": (0, 0, 0),
                     "n": (0, 0, 0), "c": (252, 242, 228)}),
}


def icon(name):
    if name == "berry":
        return items.berry()
    if name == "honey":
        return items.honey()
    if name == "tart":
        return items.tart()
    if name == "blanket":
        return items.blanket()
    rows, pal = ICONS[name]
    return render(rows, pal)


NAMES = list(ICONS) + ["berry", "honey", "tart", "blanket"]
