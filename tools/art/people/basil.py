"""Basil, a young painter who came for one summer and never left: a red beret
over dark curls, a sky-blue smock spattered with paint, a red neckerchief,
oat trousers rolled at the ankle and red sneakers. Tall and a bit gangly
(`tall`), with a dreamy, faraway smile."""
from people.rig import Folk, pad, at, BLINK, SMILE

PAL = {
    # skin (light olive, a few freckles)
    "a": (236, 202, 168), "e": (220, 170, 144), "f": (230, 146, 140), "k": (186, 96, 104), "r": (228, 168, 140),
    # hair (dark brown curls)
    "l": (124, 90, 72), "b": (86, 60, 52), "c": (62, 42, 40), "x": (42, 28, 30),
    # eyes (hazel green)
    "g": (96, 120, 70), "z": (196, 214, 150),
    "i": (56, 36, 40), "o": (247, 248, 250), "O": (214, 224, 248),
    # beret and its stalk
    "R": (204, 70, 70), "Q": (160, 48, 58),
    # smock, paint on it, neckerchief, trousers and cuffs, sneakers
    "d": (176, 208, 234), "D": (132, 168, 208), "q": (210, 230, 246),
    "w": (240, 120, 160), "Y": (246, 206, 90), "U": (110, 182, 120),
    "h": (214, 76, 72), "H": (170, 52, 58),
    "p": (226, 210, 178), "P": (190, 172, 140), "n": (246, 236, 214),
    "t": (220, 72, 72), "T": (170, 50, 56),
}

# the beret sits tipped towards his left ear, curls spilling out under it
FRONT = pad([
    "..........QR",
    ".....RRRRRRRRRR",
    "...RRRRRRRRRRRRRR",
    "..RRRRRRRRRRRRRRRRR",
    "..QRRRRRRRRRRRRRRQQ",
    "..lbQQQQQQQQQQQQQbb",
    "..lbbcbbcbbcbbbbbbc",
    "..cbbabbaabbabbbbbc",
    "..cbbaaaaaaabbbbcc",
    "..cciiiaaiiiibbcc",
    "..cciooeeoooibbff",
    "...caogfegooaefff",
    "...eaooeeooaaeffc",
    "...eraeeeeaarec",
    "....eraaaarae",
    "........ff",
], 20)

SIDE = pad([
    "..........QR",
    "......RRRRRRRRR",
    "....RRRRRRRRRRRRRR",
    "...RRRRRRRRRRRRRRRRR",
    "...QQQQQQQQQRRRRRRRQ",
    "...lbbcbbcbQQQQQQQbb",
    "...lbbaabbiibbcbbbbb",
    "...bbaiabbbbbbbbbbbb",
    "...baaaaeiiibbbbbbbc",
    "...caiiaiOOOibfffbbc",
    "....iOOaaogobbfffbbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecbbc",
    "....eeeaaaaaaae",
    ".....eaaaaaaee",
], 21)

BACK = pad([
    "..........QR",
    ".......RRRRRRRRRR",
    ".....RRRRRRRRRRRRRR",
    "...RRRRRRRRRRRRRRRRRR",
    "...QRRRRRRRRRRRRRRRRQ",
    "...bQQQQQQQQQQQQQQQQb",
    "...bbbcbbbcbbbbcbbbbb",
    "...bbcbbbcbbbbcbbbbbc",
    "...bbbcbbbcbbbcbbbbbb",
    "...bbcbbbbcbbbcbbbbbc",
    "..fbbbbcbbbcbbbbcbbbf",
    "..ffbbcbbbbcbbbcbbbff",
    "...fcbbbcbbbcbbbbbcf",
    "....cbbbbbbbbbbbbbc",
    ".....ccbcbbcbbcbcc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".dhhhhhhhhd.",
    "..ddhHhhdd..",
    "..dddhhddd..",
    "..dUddddDd..",
    "..ddddddDD..",
    "..ddddYdDD..",
    ".ddwddddDDD.",
    ".ddddddUdDD.",
    ".ddddddddDD.",
    ".dddddddddD.",
    ".dYddddwddD.",
    ".ddddddddDD.",
    ".DDDDDDDDDD.",
]

TORSO_SIDE = [
    "...ff......",
    "..hhhhhdd..",
    ".hhddddddD.",
    ".dddddddDD.",
    ".dUddddDDD.",
    ".ddddddDDD.",
    ".ddddYdDDD.",
    ".dddddddDD.",
    "dddwddddDD.",
    "ddddddUdDD.",
    "dddddddddD.",
    "ddddddddDD.",
    "ddddddddDD.",
    "DDDDDDDDDD.",
]

TORSO_BACK = [
    "....eeee....",
    ".dhhhhhhhhd.",
    "..dddhhddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..dddddddd..",
    ".dddddddddD.",
    ".ddddddddDD.",
    ".ddddddddDD.",
    ".dddddddddD.",
    ".ddddddddDD.",
    ".ddddddddDD.",
    ".DDDDDDDDDD.",
]

# His face: soft, faraway eyes and a small dreamy smile.
FACE = {
    "down": {
        "open": {11: at(6, "akka")},
        "blink": BLINK["down"],
        "joy": {**SMILE["down"], 11: at(6, "kffk"), 12: at(7, "kk")},
    },
    "side": {
        "open": {11: at(5, "kka")},
        "blink": BLINK["side"],
        "joy": {**SMILE["side"], 11: at(5, "kff"), 12: at(6, "k")},
    },
}

FOLK = Folk(
    "basil", "Basil", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 2, "side": 2, "up": 2},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "n", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long", tall=2,
)
