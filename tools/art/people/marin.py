"""Dr. Marin, who runs the Critter Clinic: long straight blonde hair that
fades to pink at the ends, a full fringe, little silver earrings, a white
coat over a pink top, and a pen in her pocket.

(Her key stays "mari", so saves made before she was Marin still know her.)"""
import witch_back as B
import witch_side as S
from people.rig import Folk, pad, at, remap, BLINK, SMILE

PAL = {
    # skin (fair)
    "a": (252, 232, 218), "e": (244, 204, 194), "f": (244, 166, 176), "k": (214, 104, 132), "r": (226, 160, 140),
    # hair (honey blonde)
    "l": (255, 240, 178), "b": (240, 204, 120), "c": (208, 160, 86), "x": (166, 118, 70),
    # the pink ends
    "m": (252, 184, 210), "n": (236, 126, 174), "s": (196, 84, 146),
    # eyes (rose)
    "g": (194, 72, 122), "z": (255, 196, 208),
    "i": (70, 40, 58), "o": (247, 248, 250), "O": (214, 224, 248),
    # earrings
    "y": (236, 240, 252), "Y": (160, 170, 196),
    # coat, top, trousers, shoes, pen
    "W": (252, 252, 248), "V": (210, 216, 226),
    "d": (242, 134, 168), "D": (206, 96, 136), "q": (255, 188, 208),
    "p": (64, 62, 92), "P": (46, 44, 70),
    "t": (58, 48, 60), "T": (38, 32, 44), "R": (120, 200, 210),
}

PINK = {"l": "m", "b": "m", "c": "n", "x": "s"}
FADE = {"b": "m", "c": "n"}          # the row where blonde starts to turn


def tips(rows, n, fade=1):
    """The last `n` drawn rows turn pink, with `fade` rows half-turned above."""
    drawn = [i for i, r in enumerate(rows) if r.strip(".")]
    last = drawn[-1]
    out = list(rows)
    for i in range(len(rows)):
        if i > last - n:
            out[i] = remap([rows[i]], PINK)[0]
        elif i > last - n - fade:
            out[i] = "".join(FADE.get(ch, ch) if (x + i) % 2 else ch for x, ch in enumerate(rows[i]))
    return out


FRONT = pad([
    "......llbbbbbbb",
    "....llbbbbbbbbbbb",
    "...lbllbbbbbbbbbbb",
    "..lbllbbbbbbbbbbcbb",
    "..bbbbbbbbbbbbbbbcbb",
    ".bbbbcbbbcbbbcbbbcbb",
    ".bbcbabbbabbbabcbcbb",
    ".bbciiiaaiiiicbbbcbb",
    ".bbciooeeoooiaffcbb",
    ".bbcaogfegooaeffcbb",
    ".bbcaooeeooaaefycbb",
    ".bbcaaeeeeaaaccYcbb",
    ".bbccaaaaaaacccbbcb",
    ".bbbc..........cbb",
    ".bbc............cb",
    ".bc..............c",
], 20)

# behind her: straight hair to her hips, dark behind her neck
BEHIND_FRONT = tips(pad([
    "",
    "",
    "",
    "",
    "..bbbbbbbbbbbbbbbbb",
    ".bbbbbbbbbbbbbbbbbbb",
    ".bbbbbbbbbbbbbbbbbbb",
    ".bbbbbbbbbbbbbbbbbbb",
    ".bbxxxxxxxxxxxxxxbbb",
    ".bbxxxxxxxxxxxxxxcbb",
    ".bbxxxxxxxxxxxxxxcbb",
    ".bbxxxxxxxxxxxxxxcbb",
    ".bbcxxxxxxxxxxxxxcbb",
    ".bbcxxxxxxxxxxxxxcbb",
    ".bbcxxxxxxxxxxxxcbbb",
    ".bbcxxxxxxxxxxxxcbb",
    ".bbc............cbb",
    ".bcb............bcb",
    ".bbc............cbb",
    ".bcb............bcb",
    ".bbc............cbb",
    ".bcb............bcb",
    ".bbc............cbb",
    "..cb............bc",
], 20), 3, 2)

SIDE = list(S.HEAD)
# her fringe falls straight, not swept forward like the witch's
SIDE[4] = SIDE[4].replace("ii", "xx")      # fair brows under the fringe
SIDE[5] = "..." + SIDE[5][3:6] + "x" + SIDE[5][7:]
SIDE[6] = "..." + SIDE[6][3:]
SIDE[7] = "..." + SIDE[7][3:]
SIDE = pad(SIDE[:10] + [
    SIDE[10][:15] + "ybbbbb",
    SIDE[11][:15] + "Ybcbbb",
    SIDE[12],
], 21)
SIDE_BEHIND = tips(pad([
    "....xxxxbbbb",
    "...xxxxxcbbbb",
    "...xxxxxcbbbb",
    "...xxxxcbbbbb",
    "...xxxxcbbcbb",
    "...xxxcbbbcbb",
    "...xxxcbbcbbb",
    "...xxxcbbcbbb",
    "...xxcbbbcbbc",
    "...xxcbbcbbbc",
    "....cbbbcbbbc",
    "....cbbcbbbc",
    "....cbbcbbbc",
    "....cbcbbbc",
    ".....cbcbcc",
    ".....c.c.c",
], 18), 4, 2)

# her hair covers her ears from behind
BACK = tips(pad([r.replace("f", "b") for r in B.HAIR[:14]] + [
    "...cbbbbbbbbcbbbbbc",
    "...cbbbbbbbbcbbbbbc",
    "....cbbbbbbcbbbbbc",
    "....cbbbcbbbcbbbbc",
    "....cbbcbbbbbcbbbc",
    "....cbcbbbbcbbbbcc",
    "....cbcbbbbcbbbbcc",
    "....cbcbbbcbbbbcbc",
    "....cbcbcbbbbcbbcc",
    ".....cbcbcbbcbbc",
    ".....c.cbc.cbc.c",
], 22), 4, 2)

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

# Her face: big bright rose eyes and an easy open smile.
FACE = {
    "down": {
        "open": {11: at(7, "kk")},
        "blink": BLINK["down"],
        "joy": {**SMILE["down"], 11: at(6, "akka"), 12: at(7, "ff")},
    },
    "side": {
        "open": {11: at(5, "kf")},
        "blink": BLINK["side"],
        "joy": {**SMILE["side"], 11: at(5, "kff")},
    },
}

FOLK = Folk(
    "mari", "Dr. Marin", PAL,
    head={"down": (FRONT, 0, 0), "side": (SIDE, 0, 0), "up": (BACK, 0, 0)},
    behind={"down": (BEHIND_FRONT, 0, 0),
            "side": (SIDE_BEHIND, S.HAIR_X - S.HEAD_X, S.HAIR_Y - S.HEAD_Y)},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    leg={"a": "p", "e": "P"}, band={"h": "p", "H": "P"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "W", "e": "V"}, sleeve_side="long",
)
