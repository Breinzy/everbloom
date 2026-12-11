"""Rosie, the baker at the Honey Bun: pink hair up in a bun with a red
ribbon, a rose dress with puffed sleeves, a flour-dusted apron."""
from people.rig import Folk, pad, at

PAL = {
    # skin (golden)
    "a": (228, 184, 142), "e": (214, 154, 126), "f": (210, 126, 122), "k": (170, 88, 104), "r": (184, 124, 88),
    # hair (pink)
    "l": (252, 196, 214), "b": (232, 146, 182), "c": (202, 110, 156), "x": (156, 76, 126),
    # eyes (brown)
    "g": (96, 58, 42), "z": (220, 176, 136),
    "i": (55, 31, 74), "o": (247, 248, 250), "O": (203, 219, 252),
    # dress, apron, ribbon, shoes
    "d": (198, 88, 112), "D": (156, 60, 90), "q": (226, 126, 140),
    "W": (252, 246, 232), "V": (224, 208, 192),
    "R": (226, 66, 84), "t": (140, 94, 68), "T": (104, 66, 52),
}

FRONT = [
    ".......lbbbb........",
    "......lbbbbbbc......",
    ".....lbbbbbbbbc.....",
    ".....bbbbbbbbbc.....",
    "......cbbbbbcc......",
    ".......RcccR........",
    "....llbbbbbbbbbb....",
    "...llllbbbbbbbbbbc..",
    "..llllbbbbbbbbbbbc..",
    "..lbbaaaaaaabbbbbc..",
    "..bbaaiaaiaaabbbbc..",
    "..bbaiaaaaiiabbbcc..",
    "..cbaaaaaaaaabbcc...",
    "..cciiiaaiiiibbccc..",
    "..cciooeeoooibbff...",
    "..ccaogfegooaefff...",
    "...caooeeooaaeffc...",
    "...caaeeeeaaaccc....",
    "....caaaaaaacc......",
    "........ff..........",
]

SIDE = pad([
    "..............lbbb",
    ".............lbbbbc",
    ".............bbbbbc",
    "..............cRRc",
    "........llllbbbbb",
    "......llllbbbbbbbb",
    ".....llbbbbbbbbbbbc",
    "....lbaaaaaabbbbbbc",
    "...laaaaaaiiabbbbbc",
    "....aaiaaaaaabbbbbc",
    "....aaaaeiiiabbbbbc",
    "....aiiaiOOOibfffbc",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecbbc",
    "....eeeaaoaaacbc",
    ".....aaaaaaacc",
], 21)

BACK = pad([
    ".........lbbb",
    "........lbbbbc",
    "........bbbbbc",
    ".........cRRc",
    ".......llbbbbbbb",
    ".....lllbbbbbbbbb",
    "....llbbbcbbbcbbbb",
    "...llbbbbcbbbcbbbbb",
    "...lbbbbcbbbbbcbbbb",
    "...bbbbbcbbbbbcbbbb",
    "...bbbbbcbbbbbcbbbc",
    "..fbbbbbcbbbbbcbbbcf",
    "..ffbbbbbcbbbcbbbbff",
    "...fcbbbbcbbbcbbbcf",
    "....cbbbbbbbbbbbbc",
    ".....ccbbbbbbbcc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".dddWWWWddd.",
    "..ddWWWWdd..",
    "..ddWWWWdd..",
    "..dDWWWWDd..",
    "..ddWWWWdD..",
    "..VVVVVVVV..",
    ".dWWWWWWWWd.",
    ".dWWWWWWWWD.",
    ".dWWWWWWWWD.",
    "ddWWWWWWWWDD",
    "ddWWWWWWWVDD",
    "ddWWWWWWWVDD",
    "ddVWWWWWWVDD",
    "dddVVVVVVDDD",
    "dddddddddDDD",
    "qdqddqddqdDD",
]

TORSO_SIDE = [
    "...ff......",
    "..ddddddd..",
    ".Wdddddddd.",
    ".WWddddddD.",
    ".WWddddddD.",
    "..WddddddD.",
    ".VVVVVVVVD.",
    ".WWdddddDD.",
    "WWWddddddD.",
    "WWWdddddddD",
    "WWWddddddDD",
    "WWWdddddDDD",
    "WWVddddddDD",
    "VVVdddddDDD",
    "ddddddddDDD",
    "qdqddqddqDD",
]

TORSO_BACK = [
    "....eeee....",
    ".dddddddddd.",
    "..dddddddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..VVWWWWVV..",
    ".ddWVddVWdd.",
    ".dddddddddd.",
    ".dddddddddd.",
    "ddddddddddDD",
    "ddddddddddDD",
    "dddddddddDDD",
    "dddddddddDDD",
    "dddddddddDDD",
    "DdddddddddDD",
    "qdqddqddqdDD",
]

# Her face: warm and round. Big brown eyes with a flick of lashes, soft pink
# brows, rosy cheeks and a smile; a blink is a contented curve, and she laughs
# with her whole face.
FACE = {
    "down": {
        "open": {4: at(4, "axxaaxxaa"), 5: at(4, "xaaaaaaxa"), 6: at(3, "i........i"),
                 10: at(4, "fogeegoaf"), 11: at(4, "fakeekaf"), 12: at(4, "eaakkaaae")},
        "blink": {6: at(3, "b........a"), 7: at(4, "aaaaaaaaa"), 8: at(4, "iaaeeaaai"),
                  9: at(4, "aiifeiiia"), 10: at(4, "faaeeaaaf")},
        "joy": {6: at(3, "b........a"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aiieeiiia"),
                9: at(4, "iaafeaaai"), 10: at(4, "faaeeaaaf"), 11: at(4, "fakkkkaf"),
                12: at(4, "eaakkaaae")},
    },
    "side": {
        "open": {4: at(10, "xx"), 5: at(6, "x"), 11: at(4, "fkeekaa"), 12: at(5, "akka")},
        "blink": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaaa"),
                  9: at(4, "iiieeiiie"), 10: at(4, "eaaf")},
        "joy": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaii"),
                9: at(4, "aiieeiaai"), 10: at(4, "iaai"), 11: at(4, "fkkkkaa"),
                12: at(5, "akka")},
    },
}

FOLK = Folk(
    "rosie", "Rosie", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    top={"down": 6, "side": 4, "up": 4},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    band={"h": "W", "H": "V"}, foot={"a": "t", "e": "T"},
    sleeve=2, sleeve_keys={"a": "d", "e": "D"}, sleeve_side=True,
    skirt=True,
)
