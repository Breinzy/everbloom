"""Queso. His shape began as the artist's cat (top right of art/reference/cats_sheet.webp);
his coat is his own, from a photo of him: long warm white fur, faint apricot wisps on
his forehead, a little more under his eyes and beside his nose, a white blaze down to
a pink nose, and orange rings on a plume of a tail. No collar, just fluff.

Body 20x18 (whiskers included), tail piece 9x11. Keys:
  k outline   e eyes   n nose   c white   C white in shade
  p q r       apricot, light -> dark        i inside his ears
  w whiskers  m a soft line, white on white  t tongue   W a glint of blue in a wide eye
"""
from pixel import check

BODY = check([
    ".....kk.....kk......",
    "....kpck...kcpk.....",
    "...kciickkkciick....",
    "...kcicpqcqpcick....",
    "..kccccpqcqpcccck...",
    "..kcccccpcpccccck...",
    ".kccccccccccccccck..",
    "wwwcccecccccecccwww.",
    ".kccccepcncpecccck..",
    "wwwccppcccccppccwww.",
    ".kccCccccccccCccck..",
    "..kkccCCCcCCCcckk...",
    "...kccccCCCcccck....",
    "...kcccccCccccck....",
    "..kCcccccccccccCk...",
    "..kCcCcccCcccCcCk...",
    "...kcCccckcccCck....",
    "....kkCCCkCCCkk.....",
], "cat body")

TAIL = check([
    "....k....",
    "...kck...",
    "..kccck..",
    ".kqqqrrk.",
    "kccccccCk",
    "kqqqqqrrk",
    "kccccccCk",
    "kqqqqqrrk",
    ".kccccCk.",
    ".kqqqrrk.",
    "..kkkkk..",
], "cat tail")

# The artist's own colours, for checking against the sheet.
ARTIST = {
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0),
    "c": (249, 232, 219), "C": (238, 214, 198),
    "p": (214, 150, 127), "q": (167, 115, 97), "r": (130, 83, 63), "s": (103, 50, 30),
    "w": (251, 197, 198), "R": (183, 3, 3), "Y": (249, 196, 11), "y": (255, 236, 18),
}

# His own: warm white, shaded a soft rosy cream, and apricot where he has any.
PALETTE = {
    "k": (97, 55, 55), "e": (46, 29, 48), "n": (222, 122, 128),
    "c": (255, 250, 246), "C": (236, 221, 216), "i": (247, 190, 186),
    "p": (253, 218, 182), "q": (246, 188, 132), "r": (226, 156, 96),
    "w": (246, 208, 200), "m": (196, 160, 156), "t": (240, 128, 140), "W": (112, 176, 222),
}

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
    _over({9: "......mmmt", 10: ".....mcccm", 11: ".....mcccm", 12: ".....mcccm", 13: ".....CcccC"}),
    _over({10: "......mmm", 11: ".....mcccm", 12: ".....mcccm", 13: ".....mcccm", 14: ".....CcccC"}),
]


# ------------------------------------------------------------------ side (facing left)
# His head with the face turned two pixels toward the way he walks; outline unchanged.
SIDE_HEAD = check([
    ".....kk.....kk......",
    "....kpck...kcpk.....",
    "...kciickkkciick....",
    "...kcpqcqpcccick....",
    "..kccpqcqpcccccck...",
    "..kcccpcpccccccck...",
    ".kccccccccccccccck..",
    "wwwcecccccecccccww..",
    ".kccepcncpecccccck..",
    "wwwppcccccppccccww..",
], "cat side head")

# Body from the ruff down; legs are drawn separately per frame.
SIDE_BODY = check([
    ".kccCccccccCcccckkkkkk..",
    "..kccCCCcCCCcccccccccck.",
    ".kccccCCCcccccccccccccck",
    ".kcccccCcccccccccccccCCk",
    ".kCcccCCcCCCcCCCccCCCCk.",
    "..kkkkkkkkkkkkkkkkkkkk..",
], "cat side body")
SIDE_BODY_Y = 10

# Slim tail held up behind him, ringed like his tail piece.
SIDE_TAIL = check([
    "...kk..",
    "..kcck.",
    ".kccck.",
    ".kqqrk.",
    "kccccCk",
    "kqqqrrk",
    "kccccCk",
    "kqqqrrk",
    ".kccCk.",
    ".kqqrk.",
    ".kcCk..",
], "cat side tail")

# One leg, 4 wide with its outlines: colour is filled in per leg (far legs darker).
LEG = ["k@@k", "k@@k", "k@@k", ".kk."]
LEG_LIFTED = ["k@@k", "k@@k", ".kk."]


# ------------------------------------------------------------------ back (walking away)
# Same outline as his front; no face, a little apricot behind his ears.
BACK = check([
    ".....kk.....kk......",
    "....kppk...kppk.....",
    "...kpccckkkcccpk....",
    "...kccccccccccck....",
    "..kccccccccccccck...",
    "..kccccccccccccck...",
    ".kccccccccccccccck..",
    "wwwcccccccccccccwww.",
    ".kccccccccccccccck..",
    "wwwcccccccccccccwww.",
    ".kccCcCcccccCcCcck..",
    "..kkCcCcCcCcCcCkk...",
    "...kccccccccccck....",
    "...kccccccccccck....",
    "..kCcccccccccccCk...",
    "..kCCcccccccccCCk...",
    "...kCccckkkcccCk....",
    "....kkCCk.kCCk......",
], "cat back")
BACK_TAIL = check([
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
], "cat back tail")
BACK_TAIL_AT = (6, 7)
