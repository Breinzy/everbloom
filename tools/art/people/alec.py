"""Alec, who came up to the cabin with her: dark brown hair pushed up into
a quiff, short and faded at the back, strong brows over steady brown eyes,
clean shaven with a squarer jaw; a black leather jacket over a white tee,
dark jeans and brown boots. He's 5'9", so he stands a little taller than her
(`tall`: a row more in the chest and two in the legs), and his jacket gives
him a pixel more shoulder each side than her rig."""
from people.rig import Folk, pad, at, IDLE_FRONT

PAL = {
    # skin (fair)
    "a": (246, 214, 192), "e": (230, 184, 164), "f": (236, 160, 154), "k": (186, 98, 100), "r": (206, 148, 122),
    # hair (dark brown)
    "l": (122, 86, 62), "b": (88, 60, 46), "c": (64, 42, 36), "x": (44, 30, 28),
    # eyes: the same as everyone's in the valley, a dark brown pupil
    "g": (58, 40, 36),
    "i": (44, 32, 34), "o": (247, 248, 250), "O": (214, 224, 248),
    # leather jacket and its lapels, the tee under it, jeans, boots
    "d": (54, 46, 50), "D": (34, 28, 32), "q": (96, 86, 92), "y": (236, 236, 240), "Y": (196, 198, 208),
    "p": (56, 66, 96), "P": (40, 46, 70), "j": (74, 86, 122),
    "t": (96, 66, 50), "T": (62, 42, 34),
    # the book he's always halfway through
    "v": (176, 86, 74), "V": (128, 58, 54),
}

# a quiff: the front pushed up and back, lighter where the light catches it,
# short at the sides. His own face, not hers: straight dark brows, eyes under
# a heavier lid (no white above the pupil), a nose, a plain mouth and a
# squarer jaw. The two blank rows on top keep the face where the rig expects it.
FRONT = pad([
    "",
    "",
    "......lll",
    "....llbbbl",
    "...cbbllbbbb",
    "..cbbbbbllbbbc",
    "..ccbbbbbbbbbcc",
    "..xcbbbbbbbbbcx",
    "..cxxxxaaxxxxxc",
    "..caaaaaaaaaaac",
    "..eaiiiaaiiiiae",
    "..eaogiaaigoaee",
    "..eaaaaeeaaaaee",
    "...eaaaeeaaaae",
    "...eaaaeeaaaae",
    "...eeaarrraaee",
    "....eeaaaaaee",
], 20)

# three-quarters, facing left: the quiff rising at the front, a nose, the
# jaw tapering back to the ear and the faded nape
SIDE = pad([
    "",
    "",
    "........lll",
    "......llbbbll",
    ".....cbbllbbbbbb",
    "....cbbbbbbbllbbbb",
    "...cbbbbbbbbbbbbbbc",
    "...xcbbbbbbbbbbbbbc",
    "...ccxxaxxxxbbbbbbc",
    "....aaaaaaaabbbbbbc",
    "....aiiaiiiibbeeebc",
    "....aogaaogabbearcc",
    "...aaaaeeaaaebbeccx",
    "....aaaeeeeeeecccx",
    "....eaaaaaaaee",
    "....eerraaaee",
    ".....eeaaee",
], 21)

# from behind: swept back to the crown, faded dark at the nape, ears out
BACK = pad([
    "",
    "",
    ".........lll",
    ".......llbbbll",
    ".....cbbbllbbbbc",
    "....cbbbbbbllbbbc",
    "....cbbbbbbbbbbbbc",
    "....cbbcbbbbcbbbbc",
    "....cbcbbbcbbbcbbc",
    "....cbcbbcbbbbcbbc",
    "...ecccbbcbbbcbcce",
    "...ecccbcbbbbcbcce",
    "....cccccbccccccc",
    ".....xccccccccccx",
    "......xcccccccx",
    ".......eaaaae",
], 22)

# his eyes shut and his smile, painted over the face above (rows counted
# from the witch's head row, so three less than the drawings')
FACE = {
    "down": {"open": {}, "blink": {7: at(4, "aaaaaaaaa"), 8: at(4, "iiiaaiiii")},
             "joy": {11: at(6, "r...r")}},
    "side": {"open": {}, "blink": {7: at(5, "aa.aaaa"), 8: at(5, "ii.iiii")},
             "joy": {11: at(8, "r"), 12: at(5, "rrr")}},
}

# the jacket hangs open on the tee; its shoulders sit a pixel past her arms
# each side (the drawing starts a column left of her torso), then jeans
TORSO_FRONT = [
    ".dddqeeeeqddd.",
    "ddddqyyyyqdddD",
    "ddddqyyyyqdddD",
    "dddDdyyyydDddD",
    ".ddDdyyyydDdd.",
    ".ddDdyyyydDdd.",
    ".ddDdyyyydDdd.",
    ".ddDdYYYYdDdD.",
    ".DDDDYYYYDDDD.",
    "..pppppppppp..",
    "..ppppppppPP..",
    "..pppppPppPP..",
    "..pppP..PppP..",
]

# from the side: the open jacket and a strip of tee, the jeans inside the
# line of the jacket's back, stepping in again to the legs (the rig's stock
# hips stick out behind); a column left of hers, as from the front
TORSO_SIDE = [
    "..eeqqq.....",
    ".dddqyddd...",
    "ddddqyddddD.",
    "dddDyyddddDD",
    ".ddDyyddddDD",
    ".ddDyydddDD.",
    ".ddDyydddDD.",
    ".ddDYYdddDD.",
    ".DDDYYDDDDD.",
    ".ppppppPP...",
    ".ppppppPP...",
    ".pppppPPP...",
    "..ppppPP....",
]

TORSO_BACK = [
    "..ddqqqqqqdd..",
    "dddddddddddddD",
    "dddddddddddddD",
    "dddddddddddDDD",
    ".dddddddddddD.",
    ".dddDddddDddD.",
    ".dddDddddDddD.",
    ".dddDddddDdDD.",
    ".DDDDDDDDDDDD.",
    "..pppppppppp..",
    "..PpppppppPP..",
    "..ppppPPpppP..",
    "..pppP..PppP..",
]

# sitting: the lap and thighs towards us, knees, shins into his boots (a
# column left of hers, with the jacket)
LAP = [
    "..pppppppppP.",
    ".jjjjjjjjjjjP",
    ".jjjjjPjjjjjP",
    ".pjjjpPpjjjpP",
    "..PPP...PPP..",
    "..PpP...PpP..",
    "..tTt...tTt..",
    ".tttT..tttT..",
    ".TTTT..TTTT..",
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
    top={"down": 3, "side": 3, "up": 3}, face=FACE,
    torso={"down": (TORSO_FRONT, -1, 0), "side": (TORSO_SIDE, -1, 0), "up": (TORSO_BACK, -1, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "t", "H": "T"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long", tall=3,
    lap=LAP, extra=EXTRA,
)
