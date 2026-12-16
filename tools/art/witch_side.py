"""Side (3/4, facing left) parts of the witch. Facing right is the mirror.

The head is the artist's own 3/4 drawing, re-keyed so it can be recoloured.
Limbs are drawn from joint positions; far limbs are flat pink, as in her art.
All coordinates are cell coordinates (40 x 52 cell, feet bottom row y48).
"""
from pixel import check

HEAD_X, HEAD_Y = 9, 9
HEAD = check([
    "........bbbbbbbb.....",
    "....bbbbbbbbbbbbl....",
    "...llbbbbbbbbbbbll...",
    "...llbbcbbbbbbllll...",
    "...lbbaabbiiblllbbb..",
    "bbbbbaiabbbbbbbbbbb..",
    "bbbbaaaaeiiibbbbbbb..",
    ".bbbaiiaiOOOibfffbb..",
    "...biOOaaogobbfffbb..",
    "...baogeeogeeeffbbb..",
    "..bbeogfeeeeeecbbbbbb",
    "..bbeeeaaoaaaccbbcbbb",
    "..bbbaaaaaaacccbbbcc.",
], "side head")

# The far eye sits a row lower than the near one (rows 8-10 vs 7-9),
# so closed-eye frames also redraw row 10.
BLINK = {
    7: ".bbbaaaaaaaaabfffbb..",
    8: "...baaaaaaaaabfffbb..",
    9: "...biiieeiiieeffbbb..",
    10: "..bbeaafeeeeeecbbbbbb",
}
# ^^ eyes, each arc inside its own eye so glasses frames don't cut them
JOY = {
    7: ".bbbaaaaaaaaabfffbb..",
    8: "...baaaaaaiabbfffbb..",
    9: "...baaieeiaieeffbbb..",
    10: "..bbeiaieeeeeecbbbbbb",
}


def head(eyes="open"):
    rows = list(HEAD)
    for y, r in {"blink": BLINK, "joy": JOY}.get(eyes, {}).items():
        rows[y] = r
    return check(rows, "side head:" + eyes)


# Hair falling down her back, behind everything. Placed at x18, y17 (+ bob).
# Three hand-drawn states; rows >= HAIR_SPLIT also stretch with the drag.
HAIR_X, HAIR_Y, HAIR_SPLIT = 18, 17, 5
HAIR = {
    "rest": [
        "....xxxxbbbbb.....",
        "...xxxxxcbbbbb....",
        "...xxxxxcbbbbbb...",
        "...xxxxccbbbbbbb..",
        "...xxxxcbbbbcbbb..",
        "...xxxcbbbbcbbbc..",
        "...xxxcbbbcbbbbc..",
        "...xxcbbbbcbbbc...",
        "...xxcbbbcbbbcc...",
        "....cbbbcbbbc.....",
        "....cbbcbbbc......",
        "....cbcbbcc.......",
        ".....c.cc.........",
    ],
    "flow": [
        "....xxxxbbbbb.....",
        "...xxxxxcbbbbbb...",
        "...xxxxxcbbbbbbbb.",
        "...xxxxccbbbbbbbbb",
        "...xxxxcbbbbcbbbbc",
        "...xxxcbbbbcbbbbc.",
        "...xxxcbbbcbbbbcc.",
        "...xxcbbbcbbbbc...",
        "....cbbbcbbbcc....",
        "....cbbcbbcc......",
        ".....cc.cc........",
        "..................",
        "..................",
    ],
    "up": [
        "....xxxxbbbbb..bb.",
        "...xxxxxcbbbbbbbc.",
        "...xxxxxcbbbbbbbc.",
        "...xxxxccbbbbbbc..",
        "...xxxxcbbbbcbbc..",
        "...xxxcbbbbcbbc...",
        "...xxxcbbbcbbbc...",
        "...xxcbbbbcbbc....",
        "....cbbbcbbc......",
        "....cbbcbc........",
        ".....cc.c.........",
        "..................",
        "..................",
    ],
}
for _k, _v in HAIR.items():
    check(_v, "side hair " + _k)

# Torso, sash and shorts. Placed at x14, y22 (+ bob).
TORSO_X, TORSO_Y = 14, 22
TORSO = check([
    "...ff......",
    "..aaaaaa...",
    ".qqqqqqdd..",
    ".ddddddddD.",
    ".ddddddddD.",
    "..dddddddD.",
    "..hhhhhhhEE",
    "..HHHHHHhEE",
    ".ddddddddD.",
    ".dddddddddD",
    ".ddddddddDD",
    ".dddddddDDD",
    "..dddddDDD.",
], "side torso")

# Sash tails trailing from the knot at the back (x24, y29 + bob).
TAILS = {
    "rest": ["hH..", ".hH.", "..hH", "...h"],
    "lift": ["hhHh", ".HhhH", "....."],
    "droop": ["hH..", "hH..", ".hH.", ".hH.", "..h."],
}
TAILS = {k: [r.ljust(5, ".") for r in v] for k, v in TAILS.items()}

# Joint offsets from the hip (forward is -x). Planted legs are re-solved so
# the foot sits on the ground; `foot` picks the foot shape.
#   knee, ankle, foot
LEG_POSES = {
    "under": ((-1, 6), (0, 11), "flat"),
    "fwd": ((-3, 6), (-4, 11), "heel"),
    "back": ((2, 6), (4, 10), "toe"),
    "pass": ((-3, 5), (1, 8), "point"),
    "knee_mid": ((-5, 3), (-4, 8), "point"),
    "knee_high": ((-6, 1), (-6, 6), "point"),
    "trail": ((1, 6), (3, 11), "point"),
}

# Arm joint offsets from the shoulder: elbow, hand.
ARM_POSES = {
    "down": ((0, 4), (0, 7)),
    "fwd": ((-2, 3), (-5, 5)),
    "fwd_high": ((-2, 3), (-5, 1)),
    "back": ((2, 3), (4, 6)),
    "back_high": ((3, 2), (6, 3)),
}

# Foot sprites, drawn with their top-right pixel at the ankle (facing left).
FEET = {
    "flat": ["..ae", "eeee"],
    "heel": [".aae", "eee."],
    "toe": ["aae", "ee."],
    "point": ["ae", "e."],
}
