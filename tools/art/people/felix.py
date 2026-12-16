"""Felix, who keeps the general store and the post: a mint beanie with a
pom-pom, a fair fringe, freckles, a burgundy scarf, a mustard jumper, brown
trousers."""
from people.rig import Folk, pad, at, BLINK

PAL = {
    # skin (peach, freckled)
    "a": (238, 210, 186), "e": (228, 182, 172), "f": (240, 158, 164), "k": (203, 117, 153), "r": (206, 150, 120),
    # hair (fair)
    "l": (255, 236, 176), "b": (232, 198, 124), "c": (202, 160, 98), "x": (164, 120, 74),
    "g": (52, 102, 176), "z": (176, 214, 252),
    "i": (64, 44, 50), "o": (247, 248, 250), "O": (203, 219, 252),
    # beanie, pom, jumper, scarf, trousers, shoes
    "m": (150, 214, 186), "M": (108, 172, 152), "n": (255, 252, 246), "N": (222, 224, 230),
    "d": (226, 172, 74), "D": (188, 132, 54), "q": (246, 206, 114),
    "h": (176, 66, 84), "H": (134, 46, 66),
    "p": (128, 96, 74), "P": (96, 70, 56), "t": (74, 54, 50), "T": (54, 40, 40),
}

FRONT = pad([
    ".........nn",
    "........nnNn",
    "......mmmmmmmm",
    "....mmmmmmmmmmmM",
    "...mmmmmmmmmmmmmM",
    "..mmmmmmmmmmmmmmmM",
    "..MmMmMmMmMmMmMmMM",
    "..lbbblbbbbbbbbbbb",
    "..bbbbibbibbbbbbbc",
    "..cbbiaaaaiibbbbbc",
    "..cbaaaaaaaaabbbcc",
    "..cciiiaaiiiibbcc",
    "..cciooeeoooibbff",
    "..ccaogfegooaefff",
    "...caooeeooaaeffc",
    "..bcraeeeeaarcbbc",
    "...ccraaaaraacc",
    "........ff",
], 20)

SIDE = pad([
    "..........nn",
    ".........nnNn",
    ".......mmmmmmmm",
    ".....mmmmmmmmmmmM",
    "....mmmmmmmmmmmmmM",
    "...mmmmmmmmmmmmmmmM",
    "...MmMmMmMmMmMmMmMM",
    "..lbbbbbbbbbbbbbbbl",
    "..bbbbbbbbiibbbbbbb",
    "...bbaiaaaaaabbbbbb",
    "....aaaaeiiiabbbbbb",
    "....aiiaiOOOibfffbc",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecbbc",
    "....eeraaoaaacbc",
    ".....aaaaaaacc",
], 21)

BACK = pad([
    "..........nn",
    ".........nnNn",
    "........mmmmmmmm",
    "......mmmmmmmmmmmM",
    ".....mmmmmmmmmmmmmM",
    "....mmmmmmmmmmmmmmmM",
    "...MmMmMmMmMmMmMmMmM",
    "...bbbbbbbbbbbbbbbbb",
    "...bbbbcbbbbcbbbbcbb",
    "...bbbcbbbbcbbbbcbbb",
    "...bbbbcbbbbcbbbbcbb",
    "...bbbbcbbbbcbbbbcbb",
    "..fbbbbcbbbbcbbbbcbf",
    "..ffbbbbcbbbbcbbbbff",
    "...fcbbbbcbbbbcbbcf",
    "....cbbbbbbbbbbbbc",
    ".....cbcbbcbbcbc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "..hhhhhhhh..",
    ".hhHhhhhHhh.",
    "..ddhhHddd..",
    "..ddhHdddd..",
    "..ddhhdddD..",
    "..ddHhddDD..",
    "..ddhHdddD..",
    "..dddddddD..",
    ".qqqqqqqqqq.",
    ".pppppppppp.",
    ".ppppppppPP.",
    ".pppppPppPP.",
    ".pppP..PppP.",
]

TORSO_SIDE = [
    "..hhhhh....",
    ".hhhHhhhd..",
    ".hhddddddd.",
    ".hHddddddD.",
    ".hhddddddD.",
    "..HddddddD.",
    "..dddddddD.",
    "..dddddddD.",
    ".qqqqqqqqD.",
    ".pppppppppP",
    ".ppppppppPP",
    ".ppppppppPP",
    "..pppppPPP.",
]

TORSO_BACK = [
    "..hhhhhhhh..",
    ".hhHhhhhHhh.",
    "..dddddddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..dddddddd..",
    "..DddddddD..",
    ".qqqqqqqqqq.",
    ".pppppppppp.",
    ".PpppppppPP.",
    ".ppppPPpppP.",
    ".pppP..PppP.",
]

# His face: up to something. One brow low, a sideways look, freckles, a
# lopsided smirk and a pointed chin; when he's pleased, a wink and a grin.
FACE = {
    "down": {
        "open": {4: at(9, "b"), 5: at(10, "aa"), 6: at(9, "iiii"), 7: at(9, "aaaa"),
                 8: at(4, "ioo..iiii"), 9: at(4, "ago..gooa"), 10: at(11, "r"), 11: at(9, "kk"),
                 12: at(5, "ekkkarec"), 13: at(7, "eae")},
        "blink": {7: at(4, "aaa"), 8: at(4, "aaa..aaaa"), 9: at(4, "iii..iiii"),
                  10: at(4, "aaa..aara")},
        "joy": {8: at(9, "aiia"), 9: at(9, "iaai"), 10: at(9, "aara"), 11: at(6, "akook"),
                12: at(5, "eakkkrec")},
    },
    "side": {
        "open": {4: at(10, "bb"), 5: at(9, "iii"), 6: at(9, "aaa"), 7: at(4, "aiiaiiiii"),
                 8: at(9, "goo"), 9: at(4, "agoeegoe"), 10: at(4, "egof"), 11: at(8, "kk"),
                 12: at(5, "kkk")},
        "blink": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaaa"),
                  9: at(4, "iiieeiiie"), 10: at(4, "eaaf")},
        "joy": {6: at(9, "aaa"), 7: at(8, "aaaaa"), 8: at(9, "aii"), 9: at(9, "iaai"),
                11: at(5, "kook"), 12: at(6, "kk")},
    },
}

FOLK = Folk(
    "felix", "Felix", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 4, "side": 4, "up": 4},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "P", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long",
)
