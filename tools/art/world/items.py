"""Small item sprites: the lure (tart, blanket), ingredients and UI icons.
Black outline like the pets so they read as 'things you can pick up'."""
from pixel import check, render

TART = check([
    "...kkkkkk...",
    ".kkcbcpbcck.",
    "kcbpbcbpcbck",
    "kHbcpbcbpbHk",
    "kHHHHHHHHHHk",
    ".kTTTTTTTTk.",
    "..kkkkkkkk..",
], "tart")

BLANKET = check([
    "......kkkkkkkkkkkkkkkkkkkkk.",
    ".....kpPppPppPppPppPppPppPk.",
    "....kPPPPPPPPPPPPPPPPPPPPPk.",
    "...kppPppPppPppPppPppPppPk..",
    "...kppPppPppPppPppPppPppPk..",
    "..kPPPPPPPPPPPPPPPPPPPPPPk..",
    ".kppPppPppPppPppPppPppPppk..",
    ".kppPppPppPppPppPppPppPpk...",
    "kPPPPPPPPPPPPPPPPPPPPPPPk...",
    "kffffffffffffffffffffffk....",
    ".kkkkkkkkkkkkkkkkkkkkkk.....",
], "blanket")

BERRY = check([
    "..gk.",
    ".kgk.",
    "kRRRk",
    "kRwRk",
    "kRRDk",
    ".kkk.",
], "berry")

HONEY = check([
    ".kkkk.",
    "kLLLLk",
    ".kkkk.",
    "kyYYyk",
    "kYwYYk",
    "kYYYyk",
    ".kkkk.",
], "honey")

PAL = {
    "k": (40, 28, 36),
    "c": (250, 226, 168), "H": (226, 176, 104), "T": (184, 196, 210),
    "b": (126, 44, 92), "p": (226, 72, 106),
    "P": (248, 170, 186), "f": (236, 128, 154),
    "R": (226, 64, 100), "w": (255, 200, 214), "D": (170, 40, 76), "g": (96, 160, 90),
    "L": (196, 156, 112), "y": (240, 168, 48), "Y": (252, 200, 72),
}

# Blanket: soft pink with a cream check
PAL_BLANKET = dict(PAL, p=(250, 220, 228), P=(242, 156, 178), f=(222, 120, 150))


def tart():
    return render(TART, PAL)


def blanket():
    return render(BLANKET, PAL_BLANKET)


def berry():
    return render(BERRY, PAL)


def honey():
    return render(HONEY, PAL)
