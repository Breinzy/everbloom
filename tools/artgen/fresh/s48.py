"""48 px tall version (the reference density). Canvas 36 x 48, centre between cols 17|18."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
W, H = 36, 48

HAIR_BACK = grid(mirror([
    (2, 12, "qqqqqq"), (3, 10, "qqqqqqqq"), (4, 9, "qqqqqqqqq"), (5, 8, "rqqqqqqqqq"),
    (6, 7, "rtrqqqqqqqq"), (7, 7, "rtt"), (8, 6, "rtt"), (9, 6, "rtyt"), (10, 6, "rtt"), (11, 7, "rtt"),
    (12, 7, "rtttqq"), (13, 6, "rtttrrr"), (14, 6, "rtytrrrrr"), (15, 7, "rttrrrrrr"), (16, 7, "rtt"),
    (17, 7, "rtyt"), (18, 8, "rtt"), (19, 8, "rttt"), (20, 7, "rttt"), (21, 7, "rtyt"), (22, 8, "rtt"),
    (23, 8, "rttr"), (24, 9, "rtr"), (25, 9, "rr"),
], W), W, H)

HEAD = grid(mirror([
    (1, 15, "SSS"), (2, 13, "SSSSS"), (3, 12, "SSSSSS"), (4, 11, "SSSSSSS"), (5, 11, "SSSSSSS"),
    (6, 12, "SSSSSS"), (7, 12, "SSSSSS"), (8, 12, "SSSSSS"), (9, 12, "SSSSSS"), (10, 12, "SSSSSS"),
    (11, 12, "SSSSSS"), (12, 12, "sSSSSS"), (13, 13, "sSSSS"), (14, 15, "sss"), (15, 17, "s"),
    (16, 16, "Ss"),
], W), W, H)

LEGS = grid(mirror([(y, 14, "sSS") for y in range(30, 40)], W), W, H)

OUTFIT = grid(mirror([
    (16, 12, "VXWX"), (16, 16, "C"),             # puff sleeve, strap
    (17, 11, "VXWXX"), (17, 16, "C"),
    (18, 11, "VXXV"), (18, 15, "CCC"),           # bib top
    (19, 15, "CCC"), (20, 15, "CCC"), (21, 15, "BCC"),
    (22, 14, "BCCC"), (23, 14, "BCCC"), (24, 13, "BCCCC"), (25, 13, "BCCCC"),
    (26, 12, "BCCCCC"), (27, 12, "BCCCCC"), (28, 11, "BBCCCCC"), (29, 11, "AABBBBB"),
], W) + [
    (19, 16, "DD"), (20, 16, "DD"), (24, 15, "D"), (25, 15, "D"), (26, 15, "D"), (27, 14, "D"), (28, 14, "D"),   # light
    (24, 20, "B"), (25, 20, "B"), (26, 20, "B"), (27, 21, "B"), (28, 21, "B"),                                  # fold
    (18, 16, "h"), (18, 19, "h"),                                                                               # buttons
], W, H)

BOOTS = grid(mirror([
    (39, 13, "zzzz"), (40, 13, "ZZZZ"), (41, 13, "ZZZZ"), (42, 13, "ZZZZ"), (43, 13, "ZZZZ"),
    (44, 13, "ZZZZ"), (45, 12, "YZZZZ"), (46, 12, "YYYYY"),
], W) + [(40, 14, "z"), (41, 14, "z"), (40, 19, "z"), (41, 19, "z")], W, H)

def arm_down(side):     # side: 0 = her right (viewer's left), 1 = her left
    parts = [(19, 11, "sS"), (20, 11, "sS"), (21, 10, "sS"), (22, 10, "sS"), (23, 10, "sS"), (24, 10, "sS"),
             (25, 10, "SS"), (26, 10, "SSS")]
    return parts if side == 0 else [(y, W - x - len(s), s[::-1]) for y, x, s in parts]

def arm_up(side):       # raised, waving; hand open by the head
    parts = [(18, 10, "SS"), (17, 9, "SS"), (16, 9, "SS"), (15, 8, "sS"), (14, 8, "sS"), (13, 7, "sS"),
             (12, 7, "sS"), (11, 6, "SSS"), (10, 6, "SSS"), (9, 6, "S.S"), (8, 6, "S")]
    return parts if side == 0 else [(y, W - x - len(s), s[::-1]) for y, x, s in parts]

def arm_hip(side):      # hand on hip
    parts = [(19, 11, "sS"), (20, 10, "sS"), (21, 9, "sS"), (22, 9, "sS"), (23, 10, "sSS"), (24, 11, "SSS")]
    return parts if side == 0 else [(y, W - x - len(s), s[::-1]) for y, x, s in parts]

ARMS = {
    "down": grid(arm_down(0) + arm_down(1), W, H),
    "wave": grid(arm_down(0) + arm_up(1), W, H),
    "cheer": grid(arm_up(0) + arm_up(1), W, H),
    "hip": grid(arm_hip(0) + arm_up(1), W, H),
}

EYE_OPEN_L = [(8, 12, "eeee"), (9, 13, "wvv"), (10, 13, "wxx")]
EYE_OPEN_R = [(8, 20, "eeee"), (9, 20, "vvw"), (10, 20, "xxw")]
SHUT_L = [(9, 13, "eee"), (10, 12, "e"), (10, 16, "e")]          # happy arc
SHUT_R = [(9, 20, "eee"), (10, 19, "e"), (10, 23, "e")]
BLUSH = [(11, 12, "bb"), (11, 22, "bb")]
FACES = {
    "smile": grid([(7, 14, "ee"), (7, 20, "ee")] + EYE_OPEN_L + EYE_OPEN_R + BLUSH +
                  [(11, 17, "s"), (12, 16, "m"), (12, 19, "m"), (13, 17, "mm")], W, H),
    "laugh": grid([(6, 14, "ee"), (6, 20, "ee")] + SHUT_L + SHUT_R + BLUSH +
                  [(11, 16, "wwww"), (12, 16, "MMMM"), (13, 17, "pp")], W, H),
    "wink": grid([(7, 14, "ee"), (7, 20, "ee")] + EYE_OPEN_L + SHUT_R + BLUSH +
                 [(11, 17, "s"), (12, 16, "m"), (12, 19, "m"), (13, 17, "mp")], W, H),
    "surprised": grid([(6, 13, "ee"), (6, 21, "ee"), (8, 13, "eee"), (8, 20, "eee"),
                       (9, 13, "wvw"), (9, 20, "wvw"), (10, 13, "wxw"), (10, 20, "wxw")] + BLUSH +
                      [(12, 17, "MM"), (13, 17, "MM")], W, H),
    "shy": grid([(7, 14, "ee"), (7, 20, "ee"), (8, 13, "eee"), (8, 20, "eee"),
                 (9, 13, "vvw"), (9, 20, "vvw"), (10, 13, "xxw"), (10, 20, "xxw"),
                 (11, 12, "bbb"), (11, 21, "bbb"), (12, 16, "m"), (12, 18, "m"), (13, 17, "m"), (13, 19, "m")], W, H),
}

HAIR_FRONT = grid([
    (0, 14, "rrttttrr"),
    (1, 12, "rttyyyttttrr"),
    (2, 11, "rtyyuuyytttttr"),
    (3, 10, "rtyyuuyyttttyytr"),
    (4, 9, "rttyyyyttttyyyttrr"),
    (5, 9, "rtttyttrtttyyttrtr"),
    (6, 9, "rttyt.tyt.yt.trttr"),
    (7, 9, "rttt...tr.....rttr"),
    (8, 9, "rtt"), (8, 24, "ttr"),
    (9, 9, "rty"), (9, 24, "ytr"),
    (10, 9, "rtt"), (10, 24, "ttr"),
    (11, 9, "rt"), (11, 25, "tr"),
    (12, 9, "rtt"), (12, 24, "ttr"),
    (13, 10, "rtt"), (13, 23, "ttr"),
    (14, 10, "rty"), (14, 23, "ytr"),
    (15, 11, "rt"), (15, 23, "tr"),
    (16, 11, "rtt"), (16, 22, "ttr"),
    (17, 11, "rt"), (17, 23, "tr"),
    (18, 12, "r"), (18, 23, "r"),
    (1, 23, ".f."), (2, 22, "fhf"), (3, 23, "f"), (3, 24, "o"),
], W, H)

def sprite(face="smile", arms="down"):
    return render([HAIR_BACK, HEAD, LEGS, BOOTS, OUTFIT, ARMS[arms], FACES[face], HAIR_FRONT], W, H)

POSES = [("smile", "down"), ("laugh", "cheer"), ("wink", "wave"), ("surprised", "down"), ("shy", "hip")]
