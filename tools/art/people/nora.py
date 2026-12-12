"""Dr. Nora, who runs the Critter Clinic: dark brown hair swept to one side and
tied back in a low ponytail with a teal scrunchie, warm brown eyes, a white
coat over teal scrubs, and a stethoscope round her neck.

(Her key stays "mari", so saves made before she was Nora still know her.)"""
import witch_side as S
from people.rig import Folk, pad, at, BLINK, SMILE

PAL = {
    # skin (warm peach)
    "a": (248, 216, 194), "e": (236, 186, 164), "f": (238, 154, 152), "k": (196, 96, 108), "r": (204, 142, 116),
    # hair (dark espresso brown)
    "l": (112, 82, 76), "b": (74, 52, 50), "c": (50, 34, 38), "x": (34, 24, 30),
    # eyes (warm brown)
    "g": (110, 70, 46), "z": (220, 180, 140),
    "i": (58, 34, 38), "o": (247, 248, 250), "O": (214, 224, 248),
    # scrunchie
    "s": (78, 176, 168), "S": (52, 132, 130),
    # coat, scrubs, shoes, stethoscope
    "W": (252, 252, 248), "V": (210, 216, 226),
    "d": (78, 176, 168), "D": (52, 132, 130), "q": (132, 212, 198),
    "p": (64, 140, 138), "P": (46, 106, 108),
    "t": (92, 72, 72), "T": (64, 50, 54),
    "R": (112, 120, 140), "y": (208, 214, 228),
}

# a side parting on her right; the rest swept across and tucked behind her ear
FRONT = pad([
    "......llbbbbbbb",
    "....lllbbbbbbbbbb",
    "...llbbbbbbbbbbbbb",
    "..llbbbcbbbbbbbbcbb",
    "..lbbbbcbbbbbbbbbcb",
    "..bbbbbaabbbbbbbbcb",
    "..bbbaaaaaaabbbbbcb",
    "..bciiiaaiiiibbbccb",
    "..bciooeeoooibbffb",
    "..bcaogfegooaefffb",
    "..bcaooeeooaaeffcb",
    "..bcaaeeeeaaacccb",
    "...ccaaaaaaacc",
    "........ff",
], 20)

SIDE = list(S.HEAD)
SIDE[5] = "..." + SIDE[5][3:]          # no fringe swept out past her face
SIDE[6] = "..." + SIDE[6][3:]
SIDE[7] = "..." + SIDE[7][3:]
SIDE = pad(SIDE[:10] + [
    "..bbeogfeeeeeecbbbbb",
    "..bbeeeaaoaaaccbbbcc",
    "...bbaaaaaaaccccc",
], 21)
# the ponytail, gathered low at the back of her head
SIDE_BEHIND = pad([
    "",
    "",
    "...........sS",
    "..........cbbc",
    ".........cbbbc",
    ".........cbbc",
    ".........cbbc",
    "..........cbc",
    "..........cc",
], 16)
BACK = pad([
    ".......bbbbbbb",
    ".....bbllllbbbbb",
    "....bllllbbbbbbbbb",
    "...bllbbbbbbbbbbbbb",
    "..bllbbbcbbbbbcbbbbb",
    "..blbbbbbcbbbcbbbbbb",
    ".bbbbbbbbcbbbcbbbbbbb",
    ".bbcbbbbbbcbcbbbbbcbb",
    "fbbbcbbbbbcbcbbbbcbbbf",
    "fbbbbcbbbbbcbbbbcbbbbf",
    ".bbbbbcbbbbcbbbcbbbbb",
    "..cbbbbcbbbcbbcbbbbc",
    "...cbbbbcbbcbcbbbbc",
    "....cccbbsssbbbccc",
    ".........cbbc",
    ".........cbbbc",
    ".........cbbbc",
    "..........cbbc",
    "..........cbbc",
    "..........cbc",
    "...........c",
], 22)
TORSO_FRONT = [
    "....eeee....",
    ".WWRdeedRWW.",
    "..WRddddRW..",
    "..WWddddyV..",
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
    "..RWWWWWW..",
    ".dRWWWWWWV.",
    ".dRWWWWWWV.",
    ".dyWWWWWWV.",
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
    ".WWRRRRRRWW.",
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

# Her face: kind brown eyes and a small, warm smile.
FACE = {
    "down": {
        "open": {11: at(7, "kk")},
        "blink": BLINK["down"],
        "joy": {**SMILE["down"], 11: at(6, "akka")},
    },
    "side": {
        "open": {11: at(5, "kf")},
        "blink": BLINK["side"],
        "joy": {**SMILE["side"], 11: at(5, "kaf"), 12: at(6, "k")},
    },
}

FOLK = Folk(
    "mari", "Dr. Nora", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    behind={"side": (SIDE_BEHIND, S.HAIR_X - S.HEAD_X, S.HAIR_Y - S.HEAD_Y)},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "p", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "W", "e": "V"}, sleeve_side="long",
)
