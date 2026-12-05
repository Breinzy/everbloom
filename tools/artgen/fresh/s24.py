"""24 px tall version. Canvas 18 x 24, centre between cols 8|9."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
W, H = 18, 24
def flip(parts): return [(y, W - x - len(s), s[::-1]) for y, x, s in parts]

HAIR_BACK = grid(mirror([
    (1, 6, "qqq"), (2, 4, "rqqqq"), (3, 3, "rtqqqq"), (4, 3, "rt"), (5, 2, "rty"), (6, 2, "rtrr"),
    (7, 2, "rtrrrr"), (8, 3, "rt"), (9, 3, "rt"), (10, 3, "rty"), (11, 3, "rt"), (12, 4, "r"),
], W), W, H)
HEAD = grid(mirror([
    (1, 7, "SS"), (2, 6, "SSS"), (3, 5, "SSSS"), (4, 5, "SSSS"), (5, 5, "SSSS"), (6, 5, "sSSS"),
    (7, 6, "sSS"), (8, 8, "s"),
], W), W, H)
LEGS = grid(mirror([(y, 7, "s") for y in range(15, 19)] + [(y, 6, "S") for y in range(15, 19)], W), W, H)
OUTFIT = grid(mirror([
    (8, 5, "XWX"), (9, 4, "VXW"), (9, 7, "CC"), (10, 7, "CC"), (11, 6, "BCC"), (12, 6, "BCC"),
    (13, 5, "BCCC"), (14, 5, "ABBB"),
], W) + [(9, 7, "h"), (9, 10, "h"), (12, 7, "D")], W, H)
BOOTS = grid(mirror([(19, 6, "zz"), (20, 6, "ZZ"), (21, 6, "ZZ"), (22, 5, "YZZ"), (23, 5, "YYY")], W), W, H)
DOWN = [(10, 5, "sS"), (11, 4, "sS"), (12, 4, "SS")]
UP = [(8, 3, "S"), (7, 2, "sS"), (6, 2, "sS"), (5, 1, "SS")]
HIP = [(10, 5, "S"), (11, 4, "sS"), (12, 5, "S")]
ARMS = {"down": grid(DOWN + flip(DOWN), W, H), "wave": grid(DOWN + flip(UP), W, H),
        "cheer": grid(UP + flip(UP), W, H), "hip": grid(HIP + flip(UP), W, H)}
FACES = {
    "smile": grid([(4, 6, "e"), (4, 11, "e"), (5, 6, "v"), (5, 11, "v"), (6, 5, "b"), (6, 12, "b"), (6, 8, "mm")], W, H),
    "laugh": grid([(4, 6, "e"), (4, 11, "e"), (5, 5, "e"), (5, 7, "e"), (5, 10, "e"), (5, 12, "e"),
                   (6, 5, "b"), (6, 12, "b"), (6, 8, "ww"), (7, 8, "pp")], W, H),
    "wink": grid([(4, 6, "e"), (5, 6, "v"), (5, 10, "eee"), (6, 5, "b"), (6, 12, "b"), (6, 8, "mp")], W, H),
    "surprised": grid([(4, 6, "e"), (4, 11, "e"), (5, 6, "v"), (5, 11, "v"), (6, 5, "b"), (6, 12, "b"),
                       (6, 8, "M"), (7, 8, "M")], W, H),
    "shy": grid([(5, 6, "v"), (5, 11, "v"), (6, 5, "bb"), (6, 11, "bb"), (6, 8, "m"), (7, 9, "m")], W, H),
}
HAIR_FRONT = grid([
    (0, 6, "rttttr"), (1, 4, "rtyyyttr"), (2, 3, "rtyuuyttyr"), (3, 3, "rtt.tyt.tr"),
    (4, 3, "rt"), (4, 13, "tr"), (5, 3, "rt"), (5, 13, "tr"), (6, 3, "rt"), (6, 13, "tr"),
    (7, 4, "r"), (7, 13, "r"), (1, 11, "f"), (2, 12, "h"),
], W, H)

def sprite(face="smile", arms="down"):
    return render([HAIR_BACK, HEAD, LEGS, BOOTS, OUTFIT, ARMS[arms], FACES[face], HAIR_FRONT], W, H)
POSES = [("smile", "down"), ("laugh", "cheer"), ("wink", "wave"), ("surprised", "down"), ("shy", "hip")]
