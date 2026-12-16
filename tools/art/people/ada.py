"""Ada, Theo's mum and Bramblebrook's carpenter: a big puff of black curls with
a coral band and a little bow; gold hoops; a chambray work shirt
with the sleeves rolled up, a leather tool belt with a hammer in it, olive work
trousers and sturdy tan boots. A pencil lives behind her ear."""
from people.rig import Folk, pad, at, BLINK, SMILE

PAL = {
    # skin (brown, like Theo's)
    "a": (172, 116, 84), "e": (150, 96, 72), "f": (164, 88, 88), "k": (116, 58, 66), "r": (126, 80, 56),
    # hair (black curls)
    "l": (104, 98, 128), "b": (64, 58, 84), "c": (46, 40, 64), "x": (30, 26, 46),
    # eyes (dark brown)
    "g": (80, 48, 36), "z": (222, 180, 140),
    "i": (40, 24, 40), "o": (247, 248, 250), "O": (203, 219, 252),
    # headband and bow, hoops, pencil
    "m": (240, 112, 98), "M": (200, 78, 76), "n": (255, 246, 236), "Z": (246, 200, 84), "y": (252, 220, 120),
    # shirt (chambray), belt and hammer, trousers, boots
    "d": (136, 170, 214), "D": (100, 132, 182), "q": (178, 204, 236),
    "A": (150, 96, 62), "R": (118, 72, 50), "H": (172, 176, 190),
    "p": (122, 128, 82), "P": (94, 100, 62),
    "t": (196, 146, 96), "T": (152, 104, 70),
}

FRONT = pad([
    "......lbbbbbbc",
    "....llbbbbbbbbbc",
    "...lbbbbbcbbbbbbc",
    "..lbbcbbbbbbbcbbbc",
    ".lbbbbbbbbbbbbbbbbc",
    ".lbbbbbbcbbbbbcbbbbc",
    "..bMmMbbcbbbbbbbbbbc",
    "..cmmmmmmmmmmmmmmmMc",
    "..cMMMMMMMMMMMMMMMMc",
    "..cbaaaaaaaaaabbbbc",
    "..cbaaaaaaaaaabbbcc",
    "..cciiiaaiiiibbccy",
    "..cciooeeoooibbffy",
    "...caogfegooaefff",
    "...caooeeooaaeffc",
    "...eaaeeeeaaaecZ",
    "....eaaaaaaaee.Z",
    "........ff",
], 20)

SIDE = pad([
    "..........lbbbbbc",
    "........llbbbbbbbbc",
    "......lbbbbcbbbbbbbc",
    ".....lbbbbbbbbbcbbbbc",
    "....lbbbbbbbbcbbbbbbc",
    "...lbbbbcbbbbbbbbbbbc",
    "...mmmmmmmmmmmmmMMbbc",
    "...MMMMMMMMMMMMMMMMbc",
    "...lbbaabbiibbbbbbbbc",
    "...bbaiabbbbbbbbbbbc",
    "...baaaaeiiibbbbbbbc",
    "....aiiaiOOOibfffbbc",
    "....iOOaaogobbfffbbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecZbc",
    "....eeeaaoaaacZc",
    ".....aaaaaaacc",
], 21)

# from behind: the puff, the band and its bow, the curls at her nape
BACK = pad([
    "........lbbbbbbc",
    "......lbbbbbbbbbbc",
    ".....lbbbbcbbbbbbbc",
    "......lbbbbcbbbbbbc",
    ".....lbbbcbbbbbcbbbc",
    "....lbbbbbbbcbbbbbbbc",
    "...bbbbcbbbbbbbMmMbbbc",
    "...mmmmmmmmmmmmmmmmmmm",
    "...MMMMMMMMMMMMMMMMMMM",
    "...bbcbbbcbbbcbbbcbbbb",
    "..fbbbcbbbcbbbcbbbcbbf",
    "..ffbbbbcbbbcbbbcbbbff",
    "...fcbbcbbbcbbbcbbbcf",
    "....cbbbbbbbbbbbbbbc",
    ".....ccbcbbcbbcbcc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".ddqdeedqdd.",
    "..ddqddqdd..",
    "..dddqqddd..",
    "..ddddddDd..",
    "..ddddddDD..",
    "..ddddddDD..",
    "..dddddddD..",
    ".AARAAAARAA.",
    ".ppHHpppppp.",
    ".ppHRppppPP.",
    ".pppRppPpPP.",
    ".pppP..PppP.",
]

TORSO_SIDE = [
    "...ff......",
    "..qqddddd..",
    ".ddddddddD.",
    ".dqddddddD.",
    ".dddddddDD.",
    "..ddddddDD.",
    "..dddddddD.",
    "..ddddddDD.",
    ".AARAAAARA.",
    ".HHpppppPP.",
    ".pRpppppPP.",
    ".pRppppPPP.",
    "..ppppPP...",
]

TORSO_BACK = [
    "....eeee....",
    ".ddddddddDd.",
    "..dddddddd..",
    "..ddDddDdd..",
    "..dddDDddd..",
    "..dddddddd..",
    "..Dddddddd..",
    "..DddddddD..",
    ".AARAAAARAA.",
    ".pppppppppp.",
    ".PpppppppPP.",
    ".ppppPPpppP.",
    ".pppP..PppP.",
]

# Her face: bright, sure eyes, a quick lopsided grin; she laughs with her whole face.
FACE = {
    "down": {
        "open": {11: at(7, "kkk")},
        "blink": BLINK["down"],
        "joy": {**SMILE["down"], 11: at(6, "akfka"), 12: at(7, "kk")},
    },
    "side": {
        "open": {11: at(5, "kk")},
        "blink": BLINK["side"],
        "joy": {**SMILE["side"], 11: at(5, "kff"), 12: at(6, "k")},
    },
}

FOLK = Folk(
    "ada", "Ada", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 4, "side": 4, "up": 4},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "t", "H": "T"}, foot={"a": "t", "e": "T"},
    sleeve=2, sleeve_keys={"a": "d", "e": "D"}, sleeve_side=True,
)
