"""Queso. His shape is the artist's cat (top right of art/reference/cats_sheet.webp);
his coat is his own: white all over, a touch of orange down his forehead, and
orange rings on his tail.

Body 20x18 (whiskers included), tail piece 7x10. Keys:
  k outline   e eyes   n nose   c white   C white in shade
  p q r       orange, light -> dark        i inside his ears
  w whiskers  R collar   Y bell   y bell shine
"""
from pixel import check

BODY = check([
    ".....kk.....kk......",
    "....kcck...kcck.....",
    "...kciickkkciick....",
    "...kcicpqqqpcick....",
    "..kcccccpqpccccck...",
    "..kcccccpppccccck...",
    ".kcccccccpccccccck..",
    "wwwcccecccccecccwww.",
    ".kcccceccnccecccck..",
    "wwwCcccccccccccCwww.",
    "..kkRRRRYRYRRRRkk...",
    "....kccYYYyYcck.....",
    "...kccccYYYcccck....",
    "...kcccccYccccck....",
    "..kCcccccccccccCk...",
    "..kCcCcccCcccCcCk...",
    "...kcCccckcccCck....",
    "....kkCCCkCCCkk.....",
], "cat body")

TAIL = check([
    "...k...",
    "..kck..",
    ".kccck.",
    ".kqqrk.",
    "kcccCck",
    "kqqqrrk",
    "kcccCck",
    "kqqqrrk",
    ".kccCk.",
    "..kkk..",
], "cat tail")

# The artist's own colours, for checking against the sheet.
ARTIST = {
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0),
    "c": (249, 232, 219), "C": (238, 214, 198),
    "p": (214, 150, 127), "q": (167, 115, 97), "r": (130, 83, 63), "s": (103, 50, 30),
    "w": (251, 197, 198), "R": (183, 3, 3), "Y": (249, 196, 11), "y": (255, 236, 18),
}

# Her cat: white, the shade a cool lilac, and warm orange where he has any.
PALETTE = dict(ARTIST, **{
    "k": (97, 55, 55), "e": (46, 29, 48), "n": (206, 106, 116),
    "c": (255, 252, 248), "C": (226, 216, 232), "i": (250, 186, 186),
    "R": (184, 63, 77), "Y": (247, 179, 62), "y": (255, 232, 143),
    "p": (252, 206, 156), "q": (244, 164, 92), "r": (222, 128, 66), "s": (190, 96, 48),
    "t": (240, 128, 140), "W": (112, 176, 222),              # W: a glint of blue, when his eyes go wide
})

# ------------------------------------------------------------------ his two moods
# Spaz: the tail puffs up into a bottle brush, fur on end (the outline zigzags).
PUFF_TAIL = check([
    "..k.k.k..",
    ".kckckck.",
    "kccccccck",
    ".kqqqqrk.",
    "kqqqqqrrk",
    ".kccccck.",
    "kcccccCck",
    ".kqqqrrk.",
    "kqqqqrrrk",
    ".kccccCk.",
    "kqqqqrrrk",
    ".kqqrrrk.",
    "..kkkkk..",
], "cat puffed tail")
PUFF_TAIL_AT = (13, 2)

SIDE_PUFF_TAIL = check([
    "..k.k..",
    ".kckck.",
    "kccccck",
    ".kqqrk.",
    "kqqqrrk",
    ".kccck.",
    "kccccCk",
    ".kqqrk.",
    "kqqrrk.",
    ".kccCk.",
    "kqqrrk.",
    "kqrk...",
], "cat side puffed tail")
SIDE_PUFF_TAIL_AT = (17, 0)

# Cuddly: grooming, one paw up to his mouth and a little pink tongue.
def _over(lines, h=18, w=20):
    rows = ["." * w] * h
    for y, r in lines.items():
        rows[y] = (r + "." * w)[:w]
    return check(rows, "cat overlay")


GROOM = [
    _over({9: ".......CCt", 10: "......CcccC", 11: "......kccCk", 12: ".......kkk"}),
    _over({10: ".......CC", 11: "......CcccC", 12: "......kccCk", 13: ".......kkk"}),
]


# ------------------------------------------------------------------ side (facing left)
# His head with the face turned two pixels toward the way he walks; outline unchanged.
SIDE_HEAD = check([
    ".....kk.....kk......",
    "....kcck...kcck.....",
    "...kciickkkciick....",
    "...kcpqqqpcccick....",
    "..kcccpqpccccccck...",
    "..kcccpppccccccck...",
    ".kcccccpccccccccck..",
    "wwwcecccccecccccww..",
    ".kcceccncceccccccck.",
    "wwwcccccccccccccww..",
], "cat side head")

# Body from the collar down; legs are drawn separately per frame.
SIDE_BODY = check([
    "..kkRRYRYRRRRRRkkkkkk...",
    "..kccYYYyYccccccccccck..",
    ".kccccYYYccccccccccccck.",
    ".kcccccYcccccccccccccCk.",
    ".kCcccCCCCCCCCCCCCcCCk..",
    "..kkkkkkkkkkkkkkkkkkk...",
], "cat side body")
SIDE_BODY_Y = 10

# Slim tail held up behind him, ringed like his tail piece.
SIDE_TAIL = check([
    "..kk..",
    ".kcck.",
    ".kqrk.",
    ".kcck.",
    "kqrk..",
    "kcck..",
    "kqrk..",
    "kcCk..",
    "kqrk..",
], "cat side tail")

# One leg, 4 wide with its outlines: colour is filled in per leg (far legs darker).
LEG = ["k@@k", "k@@k", "k@@k", ".kk."]
LEG_LIFTED = ["k@@k", "k@@k", ".kk."]


# ------------------------------------------------------------------ back (walking away)
# Same outline as his front; no face, collar all the way round.
BACK = check([
    ".....kk.....kk......",
    "....kCck...kcCk.....",
    "...kCccckkkcccCk....",
    "...kCcccccccccCk....",
    "..kccccccccccccck...",
    "..kccccccccccccck...",
    ".kccccccccccccccck..",
    "wwwcccccccccccccwww.",
    ".kccccccccccccccck..",
    "wwwCCcccccccccCCwww.",
    "..kkRRRRRRRRRRRkk...",
    "....kCcccccccCk.....",
    "...kccccccccccck....",
    "...kccccccccccck....",
    "..kCcccccccccccCk...",
    "..kCCcccccccccCCk...",
    "...kCccckkkcccCk....",
    "....kkCCk.kCCk......",
], "cat back")
BACK_TAIL_AT = (6, 7)
