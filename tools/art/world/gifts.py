"""What the ranch friends bring her, and the bits of UI that point the way.

The gifts are bag icons first (drawn at 4x for the UI) and the same drawing
again at 1x, lying by a friend's home in the morning:
  mushroom  the hedgehog's: a red toadstool with white spots
  pinecone  the red panda's: a fat brown cone with a sprig of needles
  shiny     the fox kit's treasure: a glass marble with a swirl
  berries3  the fox kit's everyday gift: three wild berries on a leaf
And for the game itself:
  dig       a little hole the fox kit dug, with the earth heaped beside it
  arrow     the "this way" arrow, pointing right (the game turns it)
"""
from pixel import check, render

K = (40, 28, 36)

MUSHROOM = check([
    "...kkkkk...",
    "..kRRwRRk..",
    ".kRwRRRwRk.",
    "kRRRRwRRRRk",
    "kRwRRRRRwDk",
    "kDDRRRRDDDk",
    ".kkkcCCkkk.",
    "...kcCCk...",
    "...kcCCk...",
    "..kccCCCk..",
    "...kkkkk...",
], "mushroom")

PINECONE = check([
    "....gk....",
    "...kgGk...",
    "..kkBBkk..",
    ".kBbBBbBk.",
    ".kbBbbBbk.",
    "kBbBBBBbBk",
    "kbBbbbbBbk",
    "kBbBBBBbBk",
    ".kbBbbBbk.",
    ".kBbBBbBk.",
    "..kbBBbk..",
    "...kbbk...",
    "....kk....",
], "pinecone")

SHINY = check([
    "..kkkk..",
    ".kWwSSk.",
    "kWwSSsSk",
    "kwSSsSSk",
    "kSSsSSDk",
    "kSsSSDDk",
    ".kSDDDk.",
    "..kkkk..",
], "shiny")

BERRIES3 = check([
    "........gk..",
    "...gk..kgk..",
    "..kgk.kRRRk.",
    ".kRRRkkRwRk.",
    ".kRwRgkRRDk.",
    ".kRRkgkkkk..",
    "..kkRRRkLLk.",
    "...kRwRkLLLk",
    "...kRRDklLk.",
    "....kkkkkk..",
], "berries3")

DIG = check([
    "................",
    "........kkkkkk..",
    ".......keeeeeek.",
    "..kkk.kekkkkkkek",
    ".kEeekkEkHHHHkEk",
    "kEeeEEkEEkkkkEEk",
    "kEEEEEkkEEEEEEk.",
    ".kkkkk..kkkkkk..",
], "dig")

ARROW_S = check([
    ".....k.....",
    ".....kk....",
    ".....kWk...",
    "kkkkkkWPk..",
    "kWWWWWPPPk.",
    "kPPPPPPPPPk",
    "kPPPPPPPPk.",
    "kkkkkkPPk..",
    ".....kPk...",
    ".....kk....",
    ".....k.....",
], "arrow_s")

PAL = {
    "k": K,
    # toadstool
    "R": (226, 72, 86), "D": (178, 44, 70), "w": (255, 240, 236), "c": (252, 238, 214), "C": (226, 204, 172),
    # pine cone
    "g": (96, 160, 90), "G": (140, 198, 110), "B": (170, 110, 66), "b": (122, 74, 48),
    # the marble
    "W": (255, 255, 255), "S": (120, 196, 236), "s": (196, 236, 255),
    # leaf under the berries
    "l": (76, 138, 78), "L": (120, 182, 100),
    # earth
    "E": (150, 104, 70), "e": (196, 148, 100), "h": (78, 52, 40), "H": (52, 34, 30),
    # the arrow: pink, a white edge on its lit side
    "P": (242, 112, 150),
}
PAL_SHINY = dict(PAL, D=(70, 128, 196))
PAL_BERRY = dict(PAL, R=(226, 64, 100), w=(255, 200, 214), D=(170, 40, 76))


def mushroom():
    return render(MUSHROOM, PAL)


def pinecone():
    return render(PINECONE, PAL)


def shiny():
    return render(SHINY, PAL_SHINY)


def berries3():
    return render(BERRIES3, PAL_BERRY)


def dig():
    return render(DIG, PAL)


def arrow_s():
    return render(ARROW_S, PAL)


ICONS = {"mushroom": mushroom, "pinecone": pinecone, "shiny": shiny}           # in the bag
WORLD = {"gift_berries": berries3, "dig": dig, "arrow": arrow_s}   # only in the world (the arrow points right; the game turns it)
