"""Old Bram, who fishes off the jetty: a bucket hat, a big white beard and
bushy brows, a sunny yellow raincoat, rolled trousers and boots."""
from people.rig import Folk, pad, at

PAL = {
    # skin (fair and weathered, rosy nose)
    "a": (246, 218, 198), "e": (232, 186, 170), "f": (236, 150, 152), "k": (196, 112, 128), "r": (214, 160, 140),
    # hair and beard (snowy)
    "l": (255, 255, 255), "b": (230, 232, 240), "c": (192, 196, 214), "x": (150, 154, 176),
    "g": (70, 96, 140), "z": (190, 214, 240),
    "i": (88, 70, 90), "o": (247, 248, 250), "O": (203, 219, 252),
    # raincoat, buttons, trousers, boots, hat
    "d": (246, 204, 84), "D": (212, 158, 56), "q": (255, 232, 150), "A": (150, 104, 50),
    "p": (86, 98, 128), "P": (62, 70, 98),
    "t": (84, 104, 84), "T": (60, 76, 64),
    "m": (150, 160, 104), "M": (114, 124, 80), "n": (196, 120, 70), "N": (156, 88, 56),
}

FRONT = pad([
    "......mmmmmmm",
    ".....mmmmmmmmmM",
    ".....mmmmmmmmmM",
    ".....nnnnnnnnnN",
    "...mmmmmmmmmmmmmM",
    "..MMMMMMMMMMMMMMMM",
    "..cbbaaaaaaaaabbc",
    "..cbaaaaaaaaaaabc",
    "..cbaaaaaaaaaabbc",
    "..cblllaaallllbbc",
    "...ciiiaaiiiibbc",
    "...ciooeeoooibbff",
    "...caogfegooaefff",
    "...caooeeooaaeff",
    "...lllllllllllbc",
    "..lbbbbblbbbbbc",
    "..cbbbbbbbbbbbc",
    "...cbbbbbbbbbc",
    "....cbbbcbbbc",
    "......cbbbc",
], 20)

SIDE = pad([
    ".......mmmmmmm",
    "......mmmmmmmmmM",
    "......mmmmmmmmmM",
    "......nnnnnnnnnN",
    "..mmmmmmmmmmmmmmmmM",
    ".MMMMMMMMMMMMMMMMMM",
    "....baaaaaaabbbbbbc",
    "....aaaaaallabbbbbc",
    "....allaaaaaabbbbbc",
    "....aaaaeiiiabbbbbc",
    "....aiiaiOOOibfffbc",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "...llllllleeeecbbc",
    "..lbbbbbbbbaaacbc",
    "..lbbbbbbbbbacc",
    "...cbbbbbbbbc",
    "....cbbbbbbc",
    "......ccc",
], 21)

BACK = pad([
    "......mmmmmmmmmm",
    ".....MmmmmmmmmmmM",
    ".....MmmmmmmmmmmM",
    ".....NnnnnnnnnnnN",
    "...MmmmmmmmmmmmmmmM",
    "..MMMMMMMMMMMMMMMMMM",
    "...xccccccccccccccx",
    "...lbbblbbbblbbblbb",
    "...bbbcbbbbcbbbbcbb",
    "...bbbcbbbbcbbbbcbb",
    "...bbcbbbbcbbbbcbbb",
    "..fbbcbbbbcbbbbcbbbf",
    "..ffbcbbbcbbbbcbbbff",
    "...fcbbbcbbbbcbbbbf",
    "....cbbbbbbbbbbbbc",
    ".....ccaaaaaaaacc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".dddddddddd.",
    ".ddddqddddd.",
    "..ddddAdddD.",
    "..dddddddDD.",
    "..ddddAdddD.",
    "..dDDddddDD.",
    "..ddddAdddD.",
    ".ddddddddDD.",
    ".ddddddddDDD",
    ".dddddDddDDD",
    ".ddddDDddDDD",
    ".dddD..DdDDD",
    ".DDD....DDD.",
]

TORSO_SIDE = [
    "...ff......",
    "..dddddddd.",
    ".ddddddddDD",
    ".dAdddddddD",
    ".ddddddddDD",
    ".dAddddddDD",
    "ddddDDdddDD",
    ".dAddddddDD",
    "dddddddddDD",
    "ddddddddDDD",
    "ddddddddDDD",
    "qdddddddDDD",
    "qdddddddDDD",
    ".DDDDDDDDD.",
]

TORSO_BACK = [
    "....eeee....",
    ".dddddddddd.",
    ".dddddddddd.",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..dddddddd..",
    "..DDDDDDDD..",
    ".dddddddddd.",
    ".dddddddddD.",
    "DddddDdddDDD",
    "DdddDDDddDDD",
    "DddD...DdDDD",
    ".DDD....DDD.",
]

# His eyes: a kind squint under big snowy brows. When he smiles the brows go
# up and the eyes crinkle shut.
FACE = {
    "down": {
        "open": {5: at(4, "llaaaaall"), 6: at(4, "llllaallll"), 7: at(4, "cccaacccc"),
                 8: at(4, "iiieeiiii"), 9: at(4, "aogfegoaa"), 10: at(4, "aaaeeaaaa")},
        "blink": {8: at(4, "aaaeeaaaa"), 9: at(4, "iiifeiiii")},
        "joy": {4: at(4, "llaaaaall"), 5: at(4, "lllaaallll"), 6: at(4, "lllaaallll"), 7: at(4, "aaaaaaaaa"),
                8: at(4, "aiieeiiia"), 9: at(4, "iaafeaaai")},
    },
    "side": {
        "open": {4: at(9, "llll"), 5: at(4, "allaallll"), 6: at(8, "ecccc"), 7: at(4, "aiiaiiiii"),
                 8: at(4, "aogaaogo"), 9: at(4, "aaaeeaaee")},
        "blink": {7: at(4, "aaaaaaaaa"), 8: at(4, "aiiaaiii")},
        "joy": {6: at(8, "eaaaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aiiaaaii"), 9: at(4, "iaaieiaai")},
    },
}

FOLK = Folk(
    "bram", "Bram", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 3, "side": 3, "up": 3},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "t", "H": "T"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long",
)
