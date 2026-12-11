"""Dr. Mari, who runs the Critter Clinic: a big cloud of curls, round
glasses, a white coat over a teal top, a pen in her pocket."""
from people.rig import Folk, pad, glasses, at

PAL = {
    # skin (deep)
    "a": (124, 80, 60), "e": (104, 64, 52), "f": (138, 70, 76), "k": (84, 40, 50), "r": (86, 52, 40),
    # hair (dark curls)
    "l": (122, 90, 84), "b": (78, 56, 54), "c": (56, 38, 40), "x": (38, 24, 28),
    "g": (60, 34, 26), "z": (214, 170, 130),
    "i": (36, 20, 30), "o": (247, 248, 250), "O": (214, 224, 248),
    "G": (226, 156, 112),
    # coat, top, trousers, shoes, pen
    "W": (252, 252, 248), "V": (210, 216, 226),
    "d": (72, 168, 162), "D": (50, 130, 130), "q": (120, 206, 196),
    "p": (74, 76, 106), "P": (54, 56, 82),
    "t": (100, 66, 66), "T": (72, 48, 50), "R": (230, 84, 96),
}

FRONT = pad([
    "......lbbblbbb",
    "....lbbcbbbbcbblb",
    "...lbcbbblbbbbcbbb",
    "..lbbbbcbbbcblbbbcb",
    ".lbcbblbbbbbbbbcbbb",
    ".bbbbbbbcbbblbbbbcbb",
    "lbcbbbbbbbbbbbcbbbbb",
    "bbbbcbaaaaaaabbbbcbb",
    "bcbbbaiaaiaaabbcbbbb",
    "bbbbaiaaaaiiabbbbcbb",
    "cbbbaaaaaaaaabbbbbbc",
    "cbbciiiaaiiiibbbcbbc",
    ".bcciooeeoooibbffbc",
    ".bbcaogfegooaefffbc",
    "..bcaooeeooaaeffcb",
    "..bcaaeeeeaaacbbc",
    "...bcaaaaaaacbc",
    "........ff",
], 20)

SIDE = pad([
    ".......lbbblbbb",
    ".....lbbcbbbbcbblb",
    "....lbcbbblbbbbcbbbb",
    "...lbbbbcbbbcblbbbcb",
    "..lbcbblbbbbbbbbcbbbb",
    "..bbbbbbbcbbblbbbbcbb",
    "..lbbbbbbbbbbbbcbbbbb",
    "..bbbaaaaaabbbbbbbcbb",
    "..bbaaaaaaiiabbbbbcbb",
    "...baaiaaaaaabbbcbbbb",
    "...caaaaeiiiabbbbcbbb",
    "...baiiaiOOOibfffbbcb",
    "...biOOaaogobbfffbbcb",
    "...baogeeogeeeffbbbcb",
    "...beogfeeeeeecbbbbcb",
    "...beeeaaoaaacbbbcbb",
    "....baaaaaaacbcbb",
], 21)

BACK = pad([
    ".........lbbbl",
    "......lbbbcbbbblb",
    ".......lbbblbbblb",
    ".....lbbcbbbbcbblbb",
    "....lbcbbblbbbbcbbbb",
    "...lbbbbcbbbcblbbbcbb",
    "..lbcbblbbbbbbbbcbbbbb",
    "..bbbbbbbcbbblbbbbcbbb",
    ".lbcbbbbbbbbbbbcbbbbbb",
    ".bbbbcbbblbbcbbbbcbbcb",
    ".bcbbbbcbbbbbbcbbbbbbb",
    ".bbbbcbbbbcbbbbbcbbcbb",
    ".fbbbbbbcbbbbcbbbbbbbf",
    ".ffbcbbbbbbcbbbbbcbbff",
    "..fbbbbcbbbbbbcbbbbbf",
    "..cbbcbbbbcbbbbbcbbc",
    "...cbbbbcbbbbcbbbbc",
    "....ccbbbbbbbbbbcc",
    ".......ccaaaacc",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".WWWddddWWW.",
    "..WWddddWW..",
    "..WWddddWVR.",
    "..WWddddWVV.",
    "..WWddddWV..",
    "..WWddddWV..",
    ".WWWddddWVV.",
    ".WWWddddWWV.",
    ".WWWWddWWWV.",
    ".WWW....WWV.",
    ".WWW....WWV.",
    ".WVW....WVV.",
    ".VVV....VVV.",
]

TORSO_SIDE = [
    "...ff......",
    "..WWWWWWW..",
    ".dWWWWWWWV.",
    ".ddWWWWWWV.",
    ".ddWWWWWWV.",
    ".ddWWWWWVV.",
    ".ddWWWWWWV.",
    ".WWWWWWWWV.",
    "WWWWWWWWWV.",
    "WWWWWWWWWVV",
    "WWWWWWWWVVV",
    "WWWWWWWWWVV",
    "WVWWWWWWVVV",
    "VVVVVVVVVV.",
]

TORSO_BACK = [
    "....eeee....",
    ".WWWWWWWWWW.",
    "..WWWWWWWW..",
    "..WWWWWWWW..",
    "..WWWWWWWW..",
    "..VWWWWWWV..",
    "..WWWWWWWW..",
    "..VVVVVVVV..",
    ".WWWWWWWWWW.",
    ".WWWWWWWWWV.",
    ".WWWWVWWWWV.",
    ".WWWWVWWWWV.",
    ".WWWVVVWWVV.",
    ".VVVV..VVVV.",
]

# Her face: calm almond eyes behind her glasses under level brows, a small
# full-lipped smile, a longer chin and a little gold earring.
FACE = {
    "down": {
        "open": {4: at(5, "aaaaaaa"), 5: at(4, "aiiaaiiia"), 8: at(4, "aii..iiia"),
                 9: at(4, "iog..ogoi"), 10: at(4, "aao..ooaa"), 11: at(15, "G"),
                 12: at(6, "kffk"), 13: at(6, "eaae")},
        "blink": {8: at(4, "aaa..aaaa"), 9: at(4, "iii..iiii"), 10: at(4, "aaa..aaaa")},
        "joy": {8: at(4, "aii..iiia"), 9: at(4, "iaa..aaai"), 10: at(4, "aaa..aaaa"),
                12: at(5, "akffka"), 13: at(6, "eaae")},
    },
    "side": {
        "open": {7: at(9, "iii"), 8: at(5, "ii"), 9: at(9, "age"), 10: at(5, "ag"),
                 11: at(9, "a"), 12: at(5, "kffa"), 13: at(6, "eaa")},
        "blink": {7: at(9, "aaa"), 8: at(5, "aa..aaa"), 9: at(5, "ii..iii"), 10: at(5, "aa")},
        "joy": {7: at(9, "aaa"), 8: at(5, "aa..aia"), 9: at(5, "ai..iai"), 10: at(5, "iai"),
                11: at(9, "a"), 12: at(5, "kffk"), 13: at(6, "eaa")},
    },
}

FOLK = Folk(
    "mari", "Dr. Mari", PAL,
    head={"down": (glasses(FRONT, "down", 4), 0, 0), "side": (glasses(SIDE, "side", 4), 0, 0), "up": (BACK, 0, 0)},
    top={"down": 4, "side": 4, "up": 4},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "p", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "W", "e": "V"}, sleeve_side="long",
)
