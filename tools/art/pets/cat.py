"""The cat: the artist's Siamese (top right of art/reference/cats_sheet.webp),
copied pixel for pixel, with his points recoloured orange/peach (flame point).

Body 20x18 (whiskers included), tail piece 7x10. Keys:
  k outline   e eyes   n nose   c cream   C cream shade
  p q r s     points, light -> darkest
  w whiskers  R collar   Y bell   y bell shine
"""
from pixel import check

BODY = check([
    ".....kk.....kk......",
    "....ksqk...kqsk.....",
    "...kqsqpkkkpqsqk....",
    "...ksppcccccppsk....",
    "..kqpcccccccccpqk...",
    "..kpcccccccccccpk...",
    ".kpcccpppppppcccpk..",
    "wwwccpeqrrrqepccwww.",
    ".kcccpeqrnrqepccck..",
    "wwwcccpppppppcccwww.",
    "..kkRRRRYRYRRRRkk...",
    "....kccYYYyYcck.....",
    "...kccccYYYcccck....",
    "...kcccccYccccck....",
    "..krcccccccccccrk...",
    "..ksrcpppcpppcrsk...",
    "...kscrrrkrrrcsk....",
    "....kkssskssskk.....",
], "cat body")

TAIL = check([
    "...k...",
    "..kck..",
    ".kccck.",
    ".kpppk.",
    "kprprpk",
    "krrrrrk",
    "ksrsrsk",
    "ksssssk",
    ".ksssk.",
    "..kkk..",
], "cat tail")

# The artist's own colours, for checking against the sheet.
ARTIST = {
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0),
    "c": (249, 232, 219), "C": (238, 214, 198),
    "p": (214, 150, 127), "q": (167, 115, 97), "r": (130, 83, 63), "s": (103, 50, 30),
    "w": (251, 197, 198), "R": (183, 3, 3), "Y": (249, 196, 11), "y": (255, 236, 18),
}

# Her cat: cream with orange/peach points instead of brown.
PALETTE = dict(ARTIST, **{
    "k": (97, 55, 55), "e": (46, 29, 48), "n": (85, 41, 52),
    "R": (184, 63, 77), "Y": (247, 179, 62), "y": (255, 232, 143),
    "p": (247, 190, 142), "q": (238, 150, 92), "r": (214, 112, 58), "s": (176, 80, 40),
    "t": (240, 128, 140), "W": (255, 248, 224),
})

# ------------------------------------------------------------------ his two moods
# Spaz: the tail puffs up into a bottle brush, fur on end (the outline zigzags).
PUFF_TAIL = check([
    "..k.k.k..",
    ".kckckck.",
    "kccccccck",
    ".kcpppck.",
    "kpppppppk",
    ".kprprpk.",
    "kprprprpk",
    ".krrrrrk.",
    "krsrsrsrk",
    ".ksrsrsk.",
    "ksssssssk",
    ".ksssssk.",
    "..kkkkk..",
], "cat puffed tail")
PUFF_TAIL_AT = (13, 2)

SIDE_PUFF_TAIL = check([
    "..k.k..",
    ".kckck.",
    "kccccck",
    ".kpppk.",
    "kpqpqpk",
    ".kqqqk.",
    "kqrqrqk",
    ".krrrk.",
    "krsrsk.",
    ".ksssk.",
    "kssssk.",
    "kssk...",
], "cat side puffed tail")
SIDE_PUFF_TAIL_AT = (17, 0)

# Cuddly: grooming, one paw up to his mouth and a little pink tongue.
def _over(lines, h=18, w=20):
    rows = ["." * w] * h
    for y, r in lines.items():
        rows[y] = (r + "." * w)[:w]
    return check(rows, "cat overlay")


GROOM = [
    _over({9: ".......kkt", 10: "......kpppk", 11: "......kpprk", 12: ".......kcC", 13: ".......cC"}),
    _over({10: ".......kk", 11: "......kpppk", 12: "......kpprk", 13: ".......kcC"}),
]


# ------------------------------------------------------------------ side (facing left)
# His head with the face turned two pixels toward the way he walks; outline unchanged.
SIDE_HEAD = check([
    ".....kk.....kk......",
    "....ksqk...kqsk.....",
    "...kqsqpkkkpqsqk....",
    "...ksppcccccppsk....",
    "..kqpcccccccccpqk...",
    "..kpcccccccccccpk...",
    ".kpcpppppppcccccpk..",
    "wwwpeqrrrqepccccww..",
    ".kcpeqrnrqepccccck..",
    "wwwcpppppppcccccww..",
], "cat side head")

# Body from the collar down; legs are drawn separately per frame.
SIDE_BODY = check([
    "..kkRRYRYRRRRRRkkkkkk...",
    "..kccYYYyYccccccccccck..",
    ".kccccYYYccccccccccccpk.",
    ".kcccccYccccccccccccppk.",
    ".krcccCCCCCCCCCCCCcppk..",
    "..kkkkkkkkkkkkkkkkkkk...",
], "cat side body")
SIDE_BODY_Y = 10

# Slim tail held up behind him, same colours as his tail piece (cream tip, dark base).
SIDE_TAIL = check([
    "..kk..",
    ".kcck.",
    ".kppk.",
    ".kqqk.",
    "kqqk..",
    "krrk..",
    "krrk..",
    "kssk..",
    "kssk..",
], "cat side tail")

# One leg, 4 wide with its outlines: colour is filled in per leg (far legs darker).
LEG = ["k@@k", "k@@k", "kssk", ".kk."]
LEG_LIFTED = ["k@@k", "kssk", ".kk."]


# ------------------------------------------------------------------ back (walking away)
# Same outline as his front; ear backs dark, no face, collar all the way round.
BACK = check([
    ".....kk.....kk......",
    "....ksrk...krsk.....",
    "...ksrrpkkkprrsk....",
    "...krppcccccpprk....",
    "..kqpcccccccccpqk...",
    "..kpcccccccccccpk...",
    ".kpcccccccccccccpk..",
    "wwwcccccccccccccwww.",
    ".kccccccccccccccck..",
    "wwwCCcccccccccCCwww.",
    "..kkRRRRRRRRRRRkk...",
    "....kCcccccccCk.....",
    "...kccccccccccck....",
    "...kccccccccccck....",
    "..krcccccccccccrk...",
    "..ksrcccccccccrsk...",
    "...kscrrkkkrrcsk....",
    "....kkssk.kssk......",
], "cat back")
BACK_TAIL_AT = (6, 7)
