"""Alec, who came up to the cabin with her: short, messy brown hair swept
across his forehead, clean shaven, brown eyes, a slate-navy hoodie with its
drawstrings out, dark jeans and white trainers. He's 5'9", so he stands a
little taller than her (`tall`: a row more in the chest and two in the
legs)."""
from people.rig import Folk, pad, IDLE_FRONT

PAL = {
    # skin (fair)
    "a": (246, 214, 192), "e": (230, 184, 164), "f": (236, 160, 154), "k": (186, 98, 100), "r": (206, 148, 122),
    # hair (mid brown)
    "l": (150, 106, 76), "b": (112, 76, 56), "c": (82, 54, 44), "x": (58, 38, 34),
    # eyes: the same as everyone's in the valley, a dark brown pupil
    "g": (74, 50, 42),
    "i": (60, 40, 46), "o": (247, 248, 250), "O": (214, 224, 248),
    # hoodie, its drawstrings, jeans, trainers
    "d": (80, 98, 140), "D": (58, 72, 110), "q": (110, 130, 172), "y": (236, 238, 244),
    "p": (66, 74, 98), "P": (48, 54, 74),
    "t": (246, 246, 248), "T": (190, 194, 206), "j": (88, 98, 128),
    # the book he's always halfway through
    "v": (176, 86, 74), "V": (128, 58, 54),
}

# short and messy: a few tufts sticking up, the fringe swept across from a
# patch of forehead on his right, short at the sides with his ear showing.
# The two blank rows on top keep the face where the rig expects it. His face
# is hers: her eyes, her brows peeking through the fringe, the soft shade
# under her nose for a mouth, with a jaw a row longer.
FRONT = pad([
    "",
    "",
    "........l.b.b",
    ".....bbbllbbbbb",
    "...bbbllbbbbbbbb",
    "..bbllbbbbbbbbbbbc",
    "..cbbbbbbbbbcbbbbc",
    "..cbaaibbibbbcbbbc",
    "..caaiaabbiibbcbcc",
    "..caaaaaabbbbbbaac",
    "..caiiiaaiiiiaef",
    "..cciooeeoooiaeff",
    "...eaogfegooaeff",
    "...eaooeeooaaef",
    "....aaeeeeaaae",
    ".....aaaaaaae",
    "......eeeee",
], 20)

SIDE = pad([
    "",
    "",
    "...........l.b",
    "........bbllbbbb",
    ".....bbbllbbbbbbb",
    "...bbllbbbbbbbbbbb",
    "..bbbbbbbbbbbcbbbbc",
    "...cbbbbbbbiibbbbbc",
    "...caaiaaaaabbbbbbc",
    "....aaaaeiiibbbbbbc",
    "....aiiaiOOOibfffbc",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecbbc",
    "....eeeaaaaaaae",
    ".....eaaaaaaee",
], 21)

BACK = pad([
    "",
    "",
    ".........l.b.b",
    "......bbbllbbbbb",
    ".....bbllllbbbbbbb",
    "....bblllbbbbbbbbbb",
    "...bbbllbbbbbbcbbbbb",
    "...bbbbbbbcbbbcbbbbb",
    "...bbbbcbbcbbbbcbbbb",
    "...bbcbbbcbbbbbcbbbb",
    "...bbcbbbcbbbbcbbbcb",
    "..fbbcbbcbbbbbcbbcbf",
    "..ffcbbbcbbbcbbcbbff",
    "...fccbbbbbcbbbbbccf",
    ".....ccbbbbcbbbbcc",
    "......ccbbbbbbbcc",
    "........cacacac",
    ".........aaaa",
], 22)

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

# sitting: the lap and thighs towards us, knees, shins to the floor
LAP = [
    ".pppppppppP.",
    "jjjjjjjjjjjP",
    "jjjjjPjjjjjP",
    "pjjjpPpjjjpP",
    ".PPP...PPP..",
    ".PpP...PpP..",
    ".PpP...PpP..",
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
    top={"down": 3, "side": 3, "up": 3},
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "p", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long", tall=3,
    lap=LAP, extra=EXTRA,
)
