"""Back view (walking away from the camera). Same template as the front:
legs and arms reuse the front drawings; hair covers the back and is drawn
over the torso."""
from pixel import check

# Head + long hair, 22 wide, at template x5, y4. Rows >= HAIR_SPLIT lag.
HAIR_X, HAIR_Y, HAIR_SPLIT = 5, 5, 17
HAIR = check([
    "........bbb.bbb.......",
    ".....bbblllbbbbb......",
    "....bbllllbbcbbbbb....",
    "...bbllbbbbbcbbbcbbb..",
    "..bbllbbbbcbbbbbbcbbb.",
    ".bblbbbbcbbbbbbcbbcbb.",
    ".bbbbbbbcbbbbbbbbcbbb.",
    ".bbbbbbbbcbbbbbbbcbbb.",
    ".ffbbbbbbcbbbbbbbbbff.",
    ".bfffbbbbcbbbbbbbfffb.",
    "..bffbbbbbcbbbbbbffb..",
    "..bbbbbbbbcbbbbbbbbb..",
    "..cbbbbbbbbcbbbbbbbc..",
    "..cbbbbbbbbcbbbbbbbc..",
    "...cbbbbbbbbcbbbbbc...",
    "...cbbbbbbbbcbbbbbc...",
    "....cbbbbbbbbcbbbc....",
    "....cbbbbcbbbcbbbc....",
    "....cbbbcbbbbbcbbc....",
    ".....cbbcbbbcbbbc.....",
    ".....cbcbbbcbbcbc.....",
    "......c.cbc.cbc.c.....",
    "........c....c........",
], "back hair")

# Raised legs seen from behind: the calf and the sole of the foot.
LEGS = {
    "knee_mid": [
        "aaae.",
        "aaae.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".eee.",
        ".fff.",
    ],
    "knee_high": [
        "aaae.",
        "aaae.",
        ".aae.",
        ".hhH.",
        ".Hhh.",
        ".eee.",
        ".fff.",
    ],
}

TORSO_X, TORSO_Y = 10, 19
TORSO = check([
    "....eeee....",
    ".aaaaaaaaaa.",
    "..dddddddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..EEhhhhhh..",
    "..EhHHHHHH..",
    ".dddddddddd.",
    ".dddddddddd.",
    ".DddddddddD.",
    ".dddDDDDddd.",
    ".dddD..Dddd.",
], "back torso")
