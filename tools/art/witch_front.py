"""Front-facing (walking toward the camera) parts of the witch.

Coordinates are in a 32-wide "template": body centre between x15 and x16,
ground under the feet at y45 (feet bottom row y44). The rig moves parts by
the body bob; legs stretch between the hips and the ground.
"""
from pixel import check

# ---------------------------------------------------------------- head
# The artist's own front-facing head (her "staff held low" pose), pixel for
# pixel, re-keyed for recolouring. Only her staff was removed (its flower
# covered the hair right of her jaw; that edge is filled with 4 hair pixels).
# Rows 13-17 are the locks that fall over her shoulders, in front of the body.
# 20 wide, placed at template x7, top at y6 (+ body bob): neck lands on x15-16.
HEAD_X, HEAD_Y = 7, 6
LOCKS_ROW = 13
HEAD = check([
    "......bbbbbbbbb.....",
    "....lbbbbbbbbbbbb...",
    ".bblllbbcbbbbbbll...",
    ".bbbllllcbbllbblll..",
    ".bbbbbibaibbbbbbbb..",
    "..bbbibaabiibbbbbb..",
    "...caaaaabbbbbbcbb..",
    "..cciiiaaiiiibbccc..",
    "..cciooeeoooibbff...",
    "..ccaogfegooaefff...",
    "...caooeeooaaeffc...",
    "..bcaaeeeeaaacccb...",
    "..bccaaaaaaacccbb...",
    ".bbcccccffbbbccc....",
    ".bbcccc..bbbcc......",
    ".bbccc...bb.........",
    ".bbbc....bb.........",
    "..bb................",
], "head")

# Eye rows swapped in for a blink (lids closed into one dark line).
BLINK = {
    7: "..ccaaaaaaaaabbccc..",
    8: "..ccaaaeeaaaabbff...",
    9: "..cciiifeiiiiefff...",
    10: "...caaaeeaaaaeffc...",
}


def head(eyes="open"):
    rows = list(HEAD)
    if eyes == "blink":
        for y, r in BLINK.items():
            rows[y] = r
    return check(rows, "head:" + eyes)


# ---------------------------------------------------------------- hair behind
# 24 wide, placed at template x4, top at y8. Rows >= HAIR_SPLIT are the loose
# tips that lag behind the bob (follow-through).
HAIR_X, HAIR_Y, HAIR_SPLIT = 4, 8, 11
_HAIR_LEFT = [
    "..bbbbxxxxxx",
    ".bbbbxxxxxxx",
    ".bbbcxxxxxxx",
    "bbbbcxxxxxxx",
    "bbbcxxxxxxxx",
    "bbbbcxxxxxxx",
    "bbbbcxxxxxxx",
    "cbbbcxxxxxxx",
    "cbbbbcxxxxxx",
    "cbbbbcxxxxxx",
    ".cbbbbcxxxxx",
    ".cbbbbcxxxxx",
    ".cbbbcbcxxxx",
    "..cbbcbbcxxx",
    "..cbbcbbcxxx",
    "..cbc.cbbc..",
    "...c..cbc...",
    "......cc....",
]
_HAIR_RIGHT = [
    "xxxxxxbbbb..",
    "xxxxxxxbbbb.",
    "xxxxxxxcbbb.",
    "xxxxxxxcbbbb",
    "xxxxxxxxcbbb",
    "xxxxxxxcbbbb",
    "xxxxxxxcbbbb",
    "xxxxxxxcbbbc",
    "xxxxxxcbbbbc",
    "xxxxxxcbbbbc",
    "xxxxxcbbbbbc",
    "xxxxxcbbcbbc",
    "xxxxcbbcbbc.",
    "xxxcbbcbbbc.",
    "xxxcbbccbbc.",
    "...cbc.cbbc.",
    "....cc..cbc.",
    ".........cc.",
]
HAIR_BACK = check([l + r for l, r in zip(_HAIR_LEFT, _HAIR_RIGHT)], "hair_back")

# ---------------------------------------------------------------- torso
# 12 wide, placed at template x10, top at y19.
TORSO_X, TORSO_Y = 10, 19
TORSO = check([
    "....eeee....",
    ".aaaaaaaaaa.",
    "..qqqqqqqq..",
    "..dddddddd..",
    "..dddddddD..",
    "..ddddddDD..",
    "..hhhhhhEE..",
    "..HHHHHHhE..",
    ".dddddddddd.",
    ".dddddddddd.",
    ".ddddddddDD.",
    ".ddddDDdddD.",
    ".dddD..Dddd.",
], "torso")

# Sash tails hanging from the knot; placed at template x19, y27.
TAILS = {
    "rest": ["hH.", ".hH", ".hH", "..h"],
    "lift": ["hhh", ".HH", "...", "..."],
    "droop": ["hH.", "hH.", ".hH", ".hH", "..h"],
}

# ---------------------------------------------------------------- legs
# Drawn for the LEFT leg, 5 wide, placed at template x11 with the top row at
# the hip line (y32 + bob). The right leg is the mirror image at x16.
LEG_X = {"L": 11, "R": 16}
HIP_Y = 32
LEGS = {
    "stand": [
        "aaae.",
        "aaae.",
        ".aae.",
        ".aee.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".aae.",
        ".aee.",
        "eeee.",
    ],
    "bent": [
        "aaae.",
        "aaae.",
        ".aee.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".aae.",
        ".aee.",
        "eeee.",
    ],
    "tiptoe": [
        "aaae.",
        "aaae.",
        ".aae.",
        ".aee.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".aae.",
        ".aae.",
        ".eee.",
        "..e..",
    ],
    "knee_mid": [
        "aaae.",
        "aaaae",
        "aaaae",
        ".aae.",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".aae.",
        ".eee.",
    ],
    "knee_high": [
        ".aaa.",
        "aaaae",
        "aaaae",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".eee.",
    ],
}
# Rows above the hip line where a raised knee starts (drawn over the shorts).
LEG_RISE = {"knee_mid": 0, "knee_high": 2}

# ---------------------------------------------------------------- arms
# Drawn for the LEFT arm, 5 wide, placed at template x8, top at y21 (+ bob).
# The right arm is the mirror image at x19.
ARM_X = {"L": 8, "R": 19}
ARM_Y = 21
ARMS = {
    "down": [
        "..ae.",
        "..ae.",
        "..ae.",
        "..ae.",
        "..ae.",
        "..ae.",
        "..aa.",
        "..ae.",
    ],
    "fwd": [
        "..ae.",
        "..ae.",
        "..ae.",
        "..aea",
        "...aa",
        "...ae",
    ],
    "fwd_high": [
        "..ae.",
        "..ae.",
        "..aea",
        "...aa",
    ],
    "out": [
        "..ee.",
        ".ee..",
        ".ee..",
        "ee...",
        "e....",
    ],
    "back": [
        "..ee.",
        "..ee.",
        "..ee.",
        "..ee.",
        ".ee..",
        ".ee..",
        ".e...",
    ],
}

for _name, _rows in list(LEGS.items()) + list(ARMS.items()):
    check(_rows, _name)
