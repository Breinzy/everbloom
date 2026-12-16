"""June, who keeps the flower cart and the glasshouse: a crown of flowers, a
thick ginger braid over one shoulder, freckles, a sage dress with a white
collar, and lace-up boots."""
from people.rig import Folk, pad, at, BLINK, SMILE

PAL = {
    # skin (porcelain, freckled)
    "a": (250, 230, 216), "e": (242, 202, 194), "f": (240, 168, 178), "k": (206, 124, 156), "r": (214, 150, 128),
    # hair (ginger)
    "l": (250, 172, 110), "b": (222, 120, 70), "c": (182, 84, 56), "x": (136, 58, 46),
    # eyes (green)
    "g": (46, 122, 78), "z": (172, 232, 172),
    "i": (60, 34, 50), "o": (247, 248, 250), "O": (203, 219, 252),
    # dress, collar, boots
    "d": (136, 178, 122), "D": (102, 142, 98), "q": (176, 210, 154),
    "W": (252, 250, 244), "V": (220, 224, 218),
    "t": (132, 86, 64), "T": (98, 62, 50),
    # flowers in her crown, leaves, the tie on her braid
    "y": (255, 246, 250), "Z": (246, 196, 84), "w": (241, 118, 153), "U": (246, 160, 190), "L": (104, 168, 96),
}

FRONT = pad([
    "......LwL..yZyL",
    "....wZwLyZyLwZwL",
    "....yZybbbbbbyZy",
    "....lbbbbbcbbbbbb",
    "...llllbbbcbbbbbll",
    "..lllbbbbaabbbbblll",
    "..lbbbiaaiaabbbbbbb",
    "..bbbiaaaaiiabbbbbb",
    "..cbaaaaaaaaabbbbcb",
    "..cciiiaaiiiibbccc",
    "..cciooeeoooibbff",
    "..ccaogfegooaefff",
    "...caooeeooaaeffc",
    "..bcraeeeeaarcbbb",
    "..bccraaaaraacbbbc",
    ".bbcccccffcbbbc",
    ".bbccc....cbbcb",
    "..bc......bcbb",
    "..........cbbc",
    "..........bbcb",
    "..........cbbc",
    "..........bbcb",
    "...........UU",
    "...........bb",
    "..........b.cb",
], 20)

SIDE = pad([
    "........LwL.yZy",
    "......wZwLyZyLwZw",
    "......yZybbbbbbbbyZ",
    "....bbbbbbbbbbbbbbl",
    "...llbbbbbbbbbbbbbll",
    "...llbaaaabbbbbbllll",
    "...lbaaaaaiiabllbbbb",
    "...baaiaaaaaabbbbbbb",
    "....aaaaeiiiabbbbbbb",
    "....aiiaiOOOibfffbbc",
    "....iOOaaogobbfffbbc",
    "....aogeeogeeeffbbbc",
    "....eogfeeeeeecbbbbc",
    "....eeraaoaaaccbbcbc",
    ".....aaaaaaacccbbbc",
    "...........cbbbcc",
    "..........cbbc",
    ".........cbbc",
    ".........bbcb",
    ".........cbbc",
    ".........bbcb",
    "..........UU",
    "..........bb",
    ".........b.cb",
], 21)

# her hair hangs down her back behind the body in the side view
SIDE_BEHIND = pad([
    "....xxxxbbbbb",
    "...xxxxxcbbbbb",
    "...xxxxxcbbbbb",
    "...xxxxccbbbbc",
    "...xxxxcbbbbc",
    "...xxxcbbbbc",
    "....xcbbbc",
], 15)

BACK = pad([
    ".......LwL.yZyLwL",
    ".....wZwLyZyLwZwLyZ",
    ".....yZybbbbbbbbbyZy",
    "....bbblllbbbbbbb",
    "...bbllllbbcbbbbbb",
    "..bbllbbbbbcbbbbcbbb",
    "..bllbbbbbcbbbbcbbbb",
    ".bbbbbbbbcbbbbcbbbbb",
    ".bbbbbbbcbbbbcbbbbbb",
    ".bbbbbbbcbbbcbbbbbbb",
    ".ffbbbbbcbbcbbbbbbff",
    ".bfffbbbbcbcbbbbbfff",
    "..bffbbbbbcbbbbbbffb",
    "..cbbbbbbbbbbbbbbbbc",
    "...cbbbbbbbbbbbbbcc",
    "...cbbbbbbcccccc",
    "..cbbbbcc",
    "..bbbcc",
    ".cbbc",
], 22)

TORSO_FRONT = [
    "....WWWW....",
    ".dWWWVVWWWd.",
    "..ddWWWWdd..",
    "..ddddddqd..",
    "..ddddddqD..",
    "..ddddddDD..",
    "..DddddddD..",
    ".dddddddddD.",
    ".ddddddddqD.",
    ".dddddddddD.",
    "dddddddddqDD",
    "ddddddddddDD",
    "dddddddddDDD",
    "qddddddddDDD",
    "dqddddddDDDD",
    "qqqqqqqqqqDD",
]

TORSO_SIDE = [
    "...WW......",
    "..WWWWWdd..",
    ".WWVddddd..",
    ".ddddddddD.",
    ".ddddddddD.",
    "..dddddddD.",
    "..DddddddD.",
    ".ddddddddD.",
    "ddddddddDD.",
    "ddddddddddD",
    "dddddddddDD",
    "ddddddddDDD",
    "dddddddDDDD",
    "qqqqqqqqqDD",
]

TORSO_BACK = [
    "....WWWW....",
    ".dWWWWWWWWd.",
    "..dddddddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..DDDDDDDD..",
    ".dddddddddd.",
    ".dddddddddd.",
    ".dddddddddD.",
    "ddddddddddDD",
    "ddddddddddDD",
    "dddddddddDDD",
    "DddddddddDDD",
    "DDddddddDDDD",
    "qqqqqqqqqqDD",
]

# Her eyes: dreamy, half-lidded, green and far away; faint brows up high.
FACE = {
    "down": {
        "open": {4: at(6, "caac"), 5: at(5, "aaaaaaa"), 7: at(4, "eeeaaeeee"), 8: at(4, "iiieeiiii"),
                 9: at(4, "iogfeogoi"), 10: at(4, "aozeeozaa")},
        "blink": BLINK["down"], "joy": SMILE["down"],
    },
    "side": {
        "open": {4: at(10, "cc"), 5: at(6, "c"), 6: at(9, "eee"), 7: at(4, "aeeaiiiii"), 8: at(4, "aiiaaogo"),
                 9: at(4, "aogeeoze"), 10: at(4, "eozf")},
        "blink": BLINK["side"], "joy": SMILE["side"],
    },
}

FOLK = Folk(
    "june", "June", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 2, "side": 2, "up": 2},
    face=FACE,
    behind={"side": (SIDE_BEHIND, 9, 8)},
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    band={"h": "t", "H": "T"}, foot={"a": "t", "e": "T"},
    sleeve=3, sleeve_keys={"a": "d", "e": "D"}, sleeve_side=True,
    skirt=True,
)
