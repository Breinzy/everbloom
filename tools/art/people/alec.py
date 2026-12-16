"""Alec, who came up to the cabin with her, drawn the way the villagers are:
her head and face (the same eyes, the same rosy cheek), with short brown hair
parted on one side and cut short over the ears; a grey hoodie with its
drawstrings out, jeans and brown boots. He's 5'9", so he stands a little taller
than her (`tall`: a row more in the chest and two in the legs)."""
from people.rig import Folk, pad, at, BLINK, SMILE, IDLE_FRONT

PAL = {
    # skin (fair)
    "a": (246, 214, 192), "e": (230, 184, 164), "f": (236, 160, 154), "k": (184, 104, 104), "r": (206, 148, 122),
    # hair (mid brown)
    "l": (150, 106, 76), "b": (112, 76, 56), "c": (82, 54, 44), "x": (58, 38, 34),
    # eyes: a warm brown pupil
    "g": (74, 50, 42), "z": (220, 180, 140),
    "i": (60, 40, 46), "o": (247, 248, 250), "O": (214, 224, 248),
    # hoodie (heather grey), its hood and drawstrings, jeans, boots
    "d": (150, 154, 166), "D": (116, 120, 134), "q": (184, 188, 198), "y": (246, 246, 250),
    "p": (70, 86, 124), "P": (52, 64, 96), "j": (90, 106, 146),
    "t": (112, 78, 56), "T": (80, 56, 44),
    # the book he's always halfway through
    "v": (176, 86, 74), "V": (128, 58, 54),
}

# Like Dr. Nora's head: her side parting and the witch's face, but cut short,
# so the sides stop at his ears and his jaw shows
FRONT = pad([
    "......llbbbbbbb",
    "....lllbbbbbbbbbb",
    "...llbbbbbbbbbbbbb",
    "..llbbbcbbbbbbbbcb",
    "..lbbbbcbbbbbbbbbc",
    "..cbbbbaabbbbbbbbc",
    "..cbbaaaaaaabbbbcc",
    "..cciiiaaiiiibbcc",
    "..cciooeeoooibbff",
    "...caogfegooaefff",
    "...eaooeeooaaeffc",
    "...eraeeeeaarec",
    "....eraaaarae",
    "........ff",
], 20)

# the witch's three-quarter head with the hair cut short at the back
SIDE = pad([
    "........bbbbbbbb",
    "....bbbbbbbbbbbbl",
    "...llbbbbbbbbbbbll",
    "...llbbcbbbbbbllll",
    "...lbbaabbiiblllbbb",
    "...bbaiabbbbbbbbbbb",
    "...baaaaeiiibbbbbbb",
    "...caiiaiOOOibfffbb",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecbbc",
    "....eeeaaaaaaae",
    ".....eaaaaaaee",
], 21)

BACK = pad([
    ".......bbbbbbb",
    ".....bbllllbbbbb",
    "....bllllbbbbbbbb",
    "...bllbbbbbbbbbbbb",
    "...bbbbcbbbbcbbbbc",
    "...bbbcbbbbcbbbbcb",
    "...bbbbcbbbbcbbbbc",
    "...bbbbcbbbbcbbbbc",
    "..fbbbbcbbbbcbbbbcf",
    "..fbbbbbcbbbbcbbbbf",
    "...cbbbbcbbbbcbbbc",
    "....cbbbbbbbbbbbc",
    ".....cbcbbcbbcbc",
    "........aaaa",
], 22)

# a mouth, and the villagers' shared blink and smile
FACE = {
    "down": {"open": {11: at(7, "kk")}, "blink": BLINK["down"], "joy": {**SMILE["down"], 11: at(6, "akka")}},
    "side": {"open": {11: at(5, "kf")}, "blink": BLINK["side"],
             "joy": {**SMILE["side"], 11: at(5, "kaf"), 12: at(6, "k")}},
}

# the hoodie: its hood bunched round the neck, the strings hanging down, a
# front pocket and a ribbed hem, then jeans
TORSO_FRONT = [
    ".qqqeeeeqqq.",
    ".dddqeeqddd.",
    "..ddyddyddD.",
    "..ddyddyddD.",
    "..ddddddddD.",
    "..dDDDDDDdD.",
    "..dDddddDdD.",
    "..dDDDDDDDD.",
    ".DDqDqDqDqD.",
    ".pppppppppp.",
    ".ppppppppPP.",
    ".pppppPppPP.",
    ".pppP..PppP.",
]

# from the side the jeans sit inside the line of the hoodie's back and step
# in again to the legs (the rig's stock hips stick out behind)
TORSO_SIDE = [
    "..eeqqq....",
    ".qqqdddqd..",
    ".qdddddddD.",
    ".ddyddddDD.",
    ".ddyddddDD.",
    "..dddddddD.",
    "..DDDDDddD.",
    "..ddddddDD.",
    ".DqDqDqDqD.",
    ".ppppppPP..",
    ".ppppppPP..",
    ".pppppPPP..",
    "..ppppPP...",
]

TORSO_BACK = [
    "..qqqqqqqq..",
    ".qdDddddDdq.",
    "..dDDddDDd..",
    "..dddDDddd..",
    "..dddddddd..",
    "..Dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    ".DqDqDqDqDD.",
    ".pppppppppp.",
    ".PpppppppPP.",
    ".ppppPPpppP.",
    ".pppP..PppP.",
]

# sitting: the lap and thighs towards us, knees, shins into his boots
LAP = [
    ".pppppppppP.",
    "jjjjjjjjjjjP",
    "jjjjjPjjjjjP",
    "pjjjpPpjjjpP",
    ".PPP...PPP..",
    ".PpP...PpP..",
    ".tTt...tTt..",
    "tttT..tttT..",
    "TTTT..TTTT..",
]

SIT = [dict(sit=True, bob=0, armL="down", armR="down"), dict(sit=True, bob=0, armL="down", armR="down"),
       dict(sit=True, bob=1, armL="down", armR="down"), dict(sit=True, bob=1, armL="down", armR="down", eyes="blink")]
READ = [dict(sit=True, bob=0, armL="fwd", armR="fwd", book=True, eyes="blink"),
        dict(sit=True, bob=1, armL="fwd", armR="fwd", book=True, eyes="blink"),
        dict(sit=True, bob=0, armL="fwd", armR="fwd", book=True, eyes="blink"),
        dict(sit=True, bob=1, armL="fwd", armR="fwd", book="turn", eyes="blink")]
DOZE = [dict(sit=True, bob=0, head=1, armL="down", armR="down", eyes="blink"),
        dict(sit=True, bob=1, head=1, armL="down", armR="down", eyes="blink")]
# eyes open in the hug, as hers are
HUG = [dict(bob=0, legN="under", legF="under", armN="hug", armF="down"),
       dict(bob=1, legN="under", legF="under", armN="hug", armF="down")]
GRIN = [dict(IDLE_FRONT[0], eyes="joy"), dict(IDLE_FRONT[2], eyes="joy")]
SITGRIN = [dict(sit=True, bob=0, armL="down", armR="down", eyes="joy"), dict(sit=True, bob=1, armL="down", armR="down", eyes="joy")]
EXTRA = {"sit": ("down", SIT, [700, 300, 450, 150]), "grin": ("down", GRIN, [600, 600]), "sitgrin": ("down", SITGRIN, [600, 600]), "read": ("down", READ, [1400, 1400, 1400, 500]),
         "doze": ("down", DOZE, [1300, 1300]), "hug": ("side", HUG, [500, 500])}

FOLK = Folk(
    "alec", "Alec", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "t", "H": "T"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long", tall=3,
    lap=LAP, extra=EXTRA,
)
