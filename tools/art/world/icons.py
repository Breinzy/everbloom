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
    # her hearts down the mine: a full heart, half of one, and one spent (dark, so it reads as gone)
    "heart_half": (check([
        ".kk...kk.",
        "kRRk.kPPk",
        "kRwRkPPPk",
        "kRRRkPPPk",
        ".kRRkPPk.",
        "..kRkPk..",
        "...kkk...",
        "....k....",
    ], "heart_half"), {"k": K, "R": (240, 96, 140), "w": (255, 210, 226), "P": (126, 98, 118)}),
    "heart_spent": (check([
        ".kk...kk.",
        "kPPk.kPPk",
        "kPpPkPPPk",
        "kPPPPPPPk",
        ".kPPPPPk.",
        "..kPPPk..",
        "...kPk...",
        "....k....",
    ], "heart_spent"), {"k": K, "P": (126, 98, 118), "p": (156, 128, 148)}),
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


# heads of the friends still to find (shown as silhouettes until she meets them)
ANIMALS = {
    "a_bunny": (check([
        "..kk...kk..",
        ".kWPk.kPWk.",
        ".kWPk.kPWk.",
        ".kWPk.kPWk.",
        "..kWkkkWk..",
        ".kWWWWWWWk.",
        "kWWkWWWkWWk",
        "kWPWWnWWPWk",
        ".kWWWWWWWk.",
        "..kkkkkkk..",
    ], "bunny"), {"k": K, "W": (250, 246, 240), "P": (246, 170, 190), "n": (230, 120, 150)}),
    "a_hedgehog": (check([
        "...k.k.k.k...",
        "..kSkSkSkSk..",
        ".kSSsSSsSSsk.",
        "kSsSSsSSsSSSk",
        "kSSFFFFFFFSsk",
        "kSFFkFFFkFFSk",
        ".kFFFFnFFFFk.",
        "..kFFFFFFFk..",
        "...kkkkkkk...",
    ], "hedgehog"), {"k": K, "S": (150, 104, 72), "s": (110, 74, 56), "F": (246, 222, 190), "n": (60, 40, 40)}),
    "a_fawn": (check([
        "kk.........kk",
        "kTTk.....kTTk",
        ".kTTkkkkkTTk.",
        "..kkTTTTTkk..",
        "..kTTwTTwTk..",
        ".kTTkTTTkTTk.",
        ".kTTTTTTTTTk.",
        "..kTTCCCTTk..",
        "...kCCnCCk...",
        "....kkkkk....",
    ], "fawn"), {"k": K, "T": (214, 150, 96), "w": (255, 244, 230), "C": (246, 226, 200), "n": (60, 40, 40)}),
    "a_owl": (check([
        "k.........k",
        "kOk.....kOk",
        "kOOkkkkkOOk",
        "kOWWWOWWWOk",
        "kWYkYOYkYWk",
        "kOWWWbWWWOk",
        "kOOOObOOOOk",
        "kOoOoOoOoOk",
        ".kOoOoOoOk.",
        "..kkkkkkk..",
    ], "owl"), {"k": K, "O": (170, 120, 84), "o": (220, 186, 140), "W": (255, 250, 240), "Y": (255, 206, 84), "b": (240, 160, 60)}),
    "a_goat": (check([
        "....k...k....",
        "...khk.khk...",
        "kkkkBBkBBkkkk",
        "kPPkBBWBBkPPk",
        ".kkBBBWBBBkk.",
        "...kBkWkBk...",
        "...kBBWBBk...",
        "....kWWWk....",
        "....kWnWk....",
        ".....kkk.....",
    ], "goat"), {"k": K, "B": (214, 156, 98), "W": (255, 250, 240), "P": (246, 176, 170), "h": (230, 214, 186), "n": (120, 80, 80)}),
    "a_redpanda": (check([
        ".kk.......kk.",
        "kWRk.....kRWk",
        "kRRkkkkkkkRRk",
        ".kRRRRRRRRRk.",
        "kRWWRRRRRWWRk",
        "kRWkWRRRWkWRk",
        "kRRWWWnWWWRRk",
        ".kRRWWWWWRRk.",
        "..kkRRRRRkk..",
        "....kkkkk....",
    ], "red panda"), {"k": K, "R": (214, 96, 52), "W": (255, 248, 240), "n": (40, 28, 36)}),
    "a_stag": (check([
        "k.k.k...k.k.k",
        "kAkAk...kAkAk",
        ".kAAk...kAAk.",
        "..kAk...kAk..",
        "..kAkkkkkAk..",
        ".kkWWWWWWWkk.",
        "kWWkWWWWWkWWk",
        ".kkWkWWWkWkk.",
        "...kWWWWWk...",
        "...kWsWsWk...",
        "....kWnWk....",
        ".....kkk.....",
    ], "stag"), {"k": K, "A": (236, 214, 170), "W": (244, 244, 250), "s": (206, 212, 230), "n": (90, 80, 100)}),
}
ICONS.update(ANIMALS)


LOG_END = [
    "..kkk..",
    ".kBBBk.",
    "kBRRRBk",
    "kBRrRBk",
    "kBRRRBk",
    ".kBBBk.",
    "..kkk..",
]
LOG_PAL = {"k": (92, 58, 44), "B": (150, 98, 62), "R": (236, 196, 136), "r": (206, 158, 100), "W": (248, 222, 172)}


def wood():
    """Three logs stacked, ends out: the wood from clearing the woods."""
    from PIL import Image
    end = render(LOG_END, LOG_PAL)
    img = Image.new("RGBA", (13, 12), (0, 0, 0, 0))
    for x, y in ((3, 0), (0, 5), (6, 5)):
        img.alpha_composite(end, (x, y))
    return img


def icon(name):
    if name == "wood":
        return wood()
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


NAMES = list(ICONS) + ["berry", "honey", "tart", "blanket", "wood"]
