"""Theo, eight and a half, who wants a puppy more than anything: a red cap,
messy black hair, a yellow tee, blue dungarees rolled at the ankle, and
bright white sneakers. A child: same head, smaller body."""
from people.rig import Folk, pad, at

PAL = {
    # skin (brown)
    "a": (172, 116, 84), "e": (150, 96, 72), "f": (164, 88, 88), "k": (116, 58, 66), "r": (126, 80, 56),
    # hair (black)
    "l": (104, 98, 128), "b": (64, 58, 84), "c": (46, 40, 64), "x": (30, 26, 46),
    "g": (90, 54, 40), "z": (226, 184, 140),
    "i": (40, 24, 40), "o": (247, 248, 250), "O": (203, 219, 252),
    # tee, dungarees, cap, sneakers
    "d": (250, 212, 100), "D": (222, 172, 70), "q": (255, 236, 152),
    "p": (90, 136, 204), "P": (64, 102, 168), "A": (150, 188, 236), "B": (110, 150, 210),
    "m": (226, 80, 80), "M": (180, 54, 64), "n": (255, 250, 240),
    "t": (246, 246, 250), "T": (196, 198, 216),
}

FRONT = pad([
    "......mmmmmmm",
    "....mmmmmmmmmmM",
    "...mmmmmnnmmmmmM",
    "..mmmmmmmmmmmmmmM",
    "..mmmmmmmmmmmmmmMb",
    "MMMMMMMMMMMMmmmMbbb",
    ".bcbbcbbcbbbbMbbbl",
    "..cbbabbbabbbcbbbbb",
    "..cbaiaaaaiiabbbbb",
    "..cbaaaaaaaaabbbcb",
    "..cciiiaaiiiibbcc",
    "..cciooeeoooibbff",
    "..ccaogfegooaefff",
    "...caooeeooaaeffc",
    "...caaeeeeaaacbb",
    "....caaaaaaacc",
], 20)

SIDE = pad([
    "......mmmmmmmm",
    "....mmmmmmmmmmmM",
    "...mmmmmmmmmmmmmM",
    "..mmmmmmmmmmmmmmmM",
    "MMMMMMMmmmmmmmmmMb",
    "....bbbbbbbbbbbbbbbl",
    "...bcbbbbbbbbbbbbbbb",
    "...bbbaaaaiiabbbbbbb",
    "....aiaaaaaaabbbbbb",
    "....aaaaeiiiabbbbbbb",
    "....aiiaiOOOibfffbbc",
    "....iOOaaogobbfffbbc",
    "....aogeeogeeeffbbbc",
    "....eogfeeeeeecbbbc",
    "....eeeaaoaaacbbc",
    ".....aaaaaaacc",
], 21)

BACK = pad([
    ".......mmmmmmmm",
    ".....mmmmmmmmmmmM",
    "....mmmmmmmmmmmmmM",
    "...MmmmmmmmmmmmmmmM",
    "...MmmmmmmmmmmmmmmM",
    "...MMMMMMnbbnMMMMMM",
    "...bbbbbbbbbbbbbbbbl",
    "...bbcbbbbcbbbbcbbbb",
    "..bbbbcbbbbcbbbbcbbb",
    "..bbbbbcbbbbcbbbbcbb",
    "..bbbbbcbbbbcbbbbcbb",
    "..fbbbbcbbbbcbbbbcbf",
    "..ffbbbbcbbbbcbbbbff",
    "...fcbbbbcbbbbcbbcf",
    "....cbbbbbbbbbbbbc",
    ".....cbcbbcbbcbc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".dddddddddd.",
    "..pddddddp..",
    "..pppppppP..",
    "..ppAAppPP..",
    "..ppAAppPP..",
    ".ppppppppPP.",
    ".ppppppppPP.",
    ".ppppPPpppP.",
    ".pppP..PppP.",
]

TORSO_SIDE = [
    "...ff......",
    "..ddddddd..",
    ".ddddddpdd.",
    ".pppppppDd.",
    ".pAAppppPD.",
    ".pAApppppP.",
    ".ppppppppP.",
    ".ppppppppP.",
    ".pppppppPP.",
    "..pppppPP..",
]

TORSO_BACK = [
    "....eeee....",
    ".dddddddddd.",
    "..dpddddpd..",
    "..ddpddpdd..",
    "..dddppddd..",
    "..ddpppPdd..",
    ".ppppppppPP.",
    ".ppppppppPP.",
    ".ppppPPpppP.",
    ".pppP..PppP.",
]

# His face: big bright eyes with a glint, chubby cheeks and a toothy grin;
# when he's happy he laughs out loud.
FACE = {
    "down": {
        "open": {5: at(4, "aaaaaaaa"), 6: at(4, "aiiaaiiia"), 7: at(4, "iooaaoooi"),
                 8: at(4, "izgeezgoi"), 9: at(4, "aggfeggoa"), 10: at(4, "aooeeooaa"),
                 11: at(3, "aaakookaaaa"), 12: at(4, "eaakkaaae")},
        "blink": {6: at(4, "aaaaaaaaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaeeaaaa"),
                  9: at(4, "iiifeiiii"), 10: at(4, "aaaeeaaaa")},
        "joy": {6: at(4, "aaaaaaaaa"), 7: at(4, "aiiaaiiia"), 8: at(4, "iaaeeaaai"),
                9: at(4, "aaafeaaaa"), 10: at(4, "aaaeeaaaa"), 11: at(3, "aaakookaaaa"),
                12: at(4, "eakffkaae")},
    },
    "side": {
        "open": {8: at(9, "zgo"), 9: at(9, "ggo"), 10: at(9, "oo"), 11: at(5, "kookaa"),
                 12: at(5, "akka")},
        "blink": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaaa"),
                  9: at(4, "iiieeiiie"), 10: at(4, "eaafeaa")},
        "joy": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaii"),
                9: at(4, "aiieeiaai"), 10: at(4, "iaaieaa"), 11: at(5, "kookaa"),
                12: at(5, "kffk")},
    },
}

FOLK = Folk(
    "theo", "Theo", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 3, "side": 3, "up": 3},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "A", "H": "p"}, foot={"a": "t", "e": "T"},
    sleeve=2, sleeve_keys={"a": "d", "e": "D"}, sleeve_side=True,
    drop=7, legs=4,
)
