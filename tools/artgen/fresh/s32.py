"""32 px tall version. Canvas 24 x 32, centre between cols 11|12."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
W, H = 24, 32
def flip(parts): return [(y, W - x - len(s), s[::-1]) for y, x, s in parts]

HAIR_BACK = grid(mirror([
    (1, 8, "qqqq"), (2, 6, "qqqqqq"), (3, 5, "rqqqqqq"), (4, 4, "rtqqqqqq"), (5, 4, "rtt"), (6, 3, "rtyt"),
    (7, 3, "rtt"), (8, 4, "rttrr"), (9, 3, "rttrrrr"), (10, 3, "rtyrrr"), (11, 4, "rtt"), (12, 4, "rtt"),
    (13, 4, "rty"), (14, 5, "rtt"), (15, 4, "rtt"), (16, 5, "rr"),
], W), W, H)
HEAD = grid(mirror([
    (1, 10, "SS"), (2, 8, "SSSS"), (3, 7, "SSSSS"), (4, 7, "SSSSS"), (5, 7, "SSSSS"), (6, 7, "SSSSS"),
    (7, 7, "SSSSS"), (8, 7, "sSSSS"), (9, 8, "sSSS"), (10, 10, "ss"), (11, 11, "s"),
], W), W, H)
LEGS = grid(mirror([(y, 9, "sS") for y in range(20, 26)], W), W, H)
OUTFIT = grid(mirror([
    (11, 7, "XWX"), (11, 10, "C"), (12, 6, "VXWX"), (12, 10, "CC"), (13, 7, "VX"), (13, 10, "CC"),
    (14, 10, "BC"), (15, 9, "BCC"), (16, 9, "BCC"), (17, 8, "BCCC"), (18, 8, "BCCC"), (19, 7, "ABBBB"),
], W) + [(13, 11, "D"), (16, 10, "D"), (17, 10, "D"), (18, 9, "D"), (17, 14, "B"), (18, 14, "B"),
         (12, 10, "h"), (12, 13, "h")], W, H)
BOOTS = grid(mirror([(26, 8, "zzz"), (27, 8, "ZZZ"), (28, 8, "ZZZ"), (29, 8, "ZZZ"), (30, 7, "YZZZ"),
                     (31, 7, "YYYY")], W) + [(27, 9, "z"), (27, 14, "z")], W, H)
DOWN = [(14, 7, "sS"), (15, 7, "sS"), (16, 6, "sS"), (17, 6, "sS"), (18, 6, "SS")]
UP = [(12, 6, "SS"), (11, 5, "sS"), (10, 4, "sS"), (9, 3, "sS"), (8, 2, "sS"), (7, 1, "SS"), (6, 0, "SSS"), (5, 0, "S.S")]
HIP = [(14, 7, "sS"), (15, 6, "sS"), (16, 6, "sSS"), (17, 7, "SS")]
ARMS = {"down": grid(DOWN + flip(DOWN), W, H), "wave": grid(DOWN + flip(UP), W, H),
        "cheer": grid(UP + flip(UP), W, H), "hip": grid(HIP + flip(UP), W, H)}
OPEN_L, OPEN_R = [(5, 8, "eee"), (6, 9, "wv")], [(5, 13, "eee"), (6, 13, "vw")]
SHUT_L, SHUT_R = [(5, 9, "e"), (6, 8, "e"), (6, 10, "e")], [(5, 14, "e"), (6, 13, "e"), (6, 15, "e")]
BL = [(7, 7, "b"), (7, 16, "b")]
FACES = {
    "smile": grid(OPEN_L + OPEN_R + BL + [(4, 9, "e"), (4, 14, "e"), (8, 10, "m"), (8, 13, "m"), (9, 11, "mm")], W, H),
    "laugh": grid(SHUT_L + SHUT_R + BL + [(3, 9, "e"), (3, 14, "e"), (8, 10, "wwww"), (9, 11, "pp")], W, H),
    "wink": grid(OPEN_L + SHUT_R + BL + [(4, 9, "e"), (4, 14, "e"), (8, 10, "m"), (8, 13, "m"), (9, 11, "mp")], W, H),
    "surprised": grid([(5, 9, "ee"), (5, 13, "ee"), (6, 9, "wv"), (6, 13, "vw")] + BL +
                      [(3, 8, "e"), (3, 15, "e"), (8, 11, "MM"), (9, 11, "MM")], W, H),
    "shy": grid([(5, 8, "eee"), (5, 13, "eee"), (6, 8, "vw"), (6, 13, "vw"), (7, 7, "bb"), (7, 15, "bb"),
                 (8, 10, "m"), (8, 12, "m"), (9, 11, "m"), (9, 13, "m")], W, H),
}
HAIR_FRONT = grid([
    (0, 8, "rrttttrr"), (1, 6, "rtyyytttttrr"), (2, 5, "rtyuuyyttyyttr"), (3, 5, "rttyytrttttytr"),
    (4, 5, "rtt"), (4, 10, "ytt"), (4, 16, "ttr"),
    (5, 5, "rt"), (5, 17, "tr"), (6, 5, "rty"), (6, 16, "ytr"), (7, 5, "rt"), (7, 17, "tr"),
    (8, 5, "rtt"), (8, 16, "ttr"), (9, 6, "rt"), (9, 16, "tr"), (10, 6, "rtt"), (10, 15, "ttr"),
    (11, 7, "rt"), (11, 15, "tr"), (12, 7, "r"), (12, 16, "r"),
    (1, 15, "f"), (2, 14, "fhf"), (3, 16, "o"),
], W, H)

def sprite(face="smile", arms="down"):
    return render([HAIR_BACK, HEAD, LEGS, BOOTS, OUTFIT, ARMS[arms], FACES[face], HAIR_FRONT], W, H)
POSES = [("smile", "down"), ("laugh", "cheer"), ("wink", "wave"), ("surprised", "down"), ("shy", "hip")]
