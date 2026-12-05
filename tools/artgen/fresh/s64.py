"""64 px tall version, the most detail. Canvas 46 x 64, centre between cols 22|23."""
import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
from kit import *
W, H = 46, 64
def flip(parts): return [(y, W - x - len(s), s[::-1]) for y, x, s in parts]
def half(rows, top):
    """rows: 23-char left halves (cols 0-22); mirrored to 46."""
    out = []
    for i, r in enumerate(rows):
        assert len(r) == 23, (i, len(r), r)
        out.append((top + i, 0, r + r[::-1]))
    return out
def full(rows, top=0):
    out = []
    for i, r in enumerate(rows):
        assert len(r) == W, (i, len(r), r)
        out.append((top + i, 0, r))
    return out

HAIR_BACK = grid(mirror([
    (2, 14, "qqqqqqqqq"), (3, 12, "qqqqqqqqqqq"), (4, 10, "rqqqqqqqqqqqq"), (5, 9, "rtqqqqqqqqqqqq"),
    (6, 8, "rttqqqqqqqqqqqq"), (7, 8, "rtyt"), (8, 7, "rtyt"), (9, 7, "rtytt"), (10, 7, "rttt"), (11, 8, "rttt"),
    (12, 8, "rtytt"), (13, 7, "rtyttt"), (14, 7, "rtyttrrrrrrrrrrr"), (15, 8, "rttrrrrrrrrrrrr"),
    (16, 8, "rtyrrrrrrrrrrrr"), (17, 7, "rttrrrrrrrrrrrrr"), (18, 7, "rtttrrrrrrrrrrrr"),
    (19, 7, "rtytrrrrrrrrrrrr"), (20, 8, "rttrrrrrrrrrrrr"), (21, 8, "rtttrrrrrrrrrrr"), (22, 8, "rtyt"),
    (23, 8, "rttt"), (24, 9, "rtt"), (25, 9, "rtyt"), (26, 8, "rttt"), (27, 8, "rtyt"), (28, 9, "rtt"),
    (29, 9, "rttt"), (30, 8, "rtyt"), (31, 8, "rtt"), (32, 9, "rtt"), (33, 9, "rtr"), (34, 10, "rr"),
], W), W, H)

HEAD = grid(mirror([
    (1, 19, "SSSS"), (2, 17, "SSSSSS"), (3, 16, "SSSSSSS")] +
    [(y, 15, "SSSSSSSS") for y in range(4, 16)] + [
    (16, 15, "sSSSSSSS"), (17, 16, "sSSSSSS"), (18, 17, "sSSSSS"), (19, 18, "ssSSS"), (20, 20, "sss"),
    (21, 21, "ss"), (22, 21, "sS"), (23, 21, "SS"),
], W) + [(13, 15, "l"), (14, 15, "l")], W, H)

BODY = grid(half([
    "..............VXWWXWWSS",  # 23
    ".............VXWWXXWWWW",  # 24
    ".............VXWXXXCWWX",  # 25
    "............VXXXXVXCCCC",  # 26
    ".............VVVV.XBCCC",  # 27
    "..................XBCCD",  # 28
    "..................XBCCD",  # 29
    "..................XBCDD",  # 30
    ".................ABBBBB",  # 31 waistband
    ".................BCCDCC",  # 32
    ".................BCCDCC",  # 33
    "................BCCCDCC",  # 34
    "................BCCCDCC",  # 35
    "...............BCBCCDCC",  # 36
    "...............BCBCCDCC",  # 37
    "..............BCCBCCDCC",  # 38
    "..............BCCBCCDCC",  # 39
    ".............BBCCBCCDCC",  # 40
    ".............AABBBBBBBB",  # 41 hem
] + ["...................sSS." for _ in range(12)] + [   # 42-53 legs
    ".................zzzzz.",  # 54
    ".................ZZZZZ.",
    ".................ZzZZZ.",
    ".................ZzZZZ.",
    ".................ZZZZZ.",
    ".................ZZZZZ.",
    ".................ZZZZZ.",
    "................YZZZZZ.",
    "................YZZZZZ.",
    "................YYYYYY.",  # 63
], 23) + [(26, 20, "h"), (26, 25, "h"), (28, 21, "D"), (29, 21, "D")], W, H)

DOWN = [(28, 14, "sSS"), (29, 14, "sSS"), (30, 14, "sSS"), (31, 13, "sSS"), (32, 13, "sSS"), (33, 13, "sSS"),
        (34, 13, "sSS"), (35, 13, "sSS"), (36, 12, "sSS"), (37, 12, "SSS"), (38, 12, "SSSS"), (39, 13, "SS")]
UP = [(27, 13, "SSS"), (26, 12, "sSS"), (25, 11, "sSS"), (24, 11, "sSS"), (23, 10, "sSS"), (22, 10, "sSS"),
      (21, 9, "sSS"), (20, 9, "sSS"), (19, 8, "sSS"), (18, 7, "sSS"), (17, 7, "sSS"), (16, 6, "sSSS"),
      (15, 5, "SSSSS"), (14, 5, "SSSSS"), (13, 5, "S.S.S"), (12, 5, "S...S")]
HIP = [(28, 14, "sSS"), (29, 13, "sSS"), (30, 12, "sSS"), (31, 11, "sSS"), (32, 11, "sSSS"), (33, 12, "sSSS"),
       (34, 15, "SS")]
ARMS = {"down": grid(DOWN + flip(DOWN), W, H), "wave": grid(DOWN + flip(UP), W, H),
        "cheer": grid(UP + flip(UP), W, H), "hip": grid(HIP + flip(UP), W, H)}

def eye(x, rows): return [(11 + i, x, r) for i, r in enumerate(rows)]
OPEN = ["eeeee", "wwvvw", "wvvvw", ".xxx."]
SHUT = [".....", ".eee.", "e...e", "....."]
BLUSH = [(15, 15, "bbb"), (15, 28, "bbb")]
BROWS = [(10, 17, "eee"), (10, 26, "eee")]
FACES = {
    "smile": grid(BROWS + eye(16, OPEN) + eye(25, OPEN) + BLUSH + [(11, 15, "e"), (11, 30, "e"),
                  (15, 22, "s"), (17, 20, "m"), (17, 25, "m"), (18, 21, "mmmm")], W, H),
    "laugh": grid([(9, 17, "eee"), (9, 26, "eee")] + eye(16, SHUT) + eye(25, SHUT) + BLUSH +
                  [(16, 20, "wwwwww"), (17, 20, "MMppMM"), (18, 21, "Mppp"), (19, 22, "MM")], W, H),
    "wink": grid(BROWS + eye(16, OPEN) + eye(25, SHUT) + BLUSH + [(11, 15, "e"),
                 (15, 22, "s"), (17, 20, "m"), (17, 25, "m"), (18, 21, "mmmm"), (19, 23, "pp")], W, H),
    "surprised": grid([(7, 17, "eee"), (7, 26, "eee"), (10, 16, "eeeee"), (10, 25, "eeeee"),
                       (11, 16, "wwvww"), (11, 25, "wwvww"), (12, 16, "wwvww"), (12, 25, "wwvww"),
                       (13, 16, "wwxww"), (13, 25, "wwxww"), (14, 17, "www"), (14, 26, "www")] + BLUSH +
                      [(17, 22, "MM"), (18, 21, "MMMM"), (19, 22, "MM")], W, H),
    "shy": grid([(10, 17, "ee"), (9, 19, "e"), (10, 26, "ee"), (9, 28, "e")] +
                eye(16, ["eeeee", "vvwww", "vvvww", "xx..."]) + eye(25, ["eeeee", "vvwww", "vvvww", "xx..."]) +
                [(15, 15, "bbbb"), (15, 27, "bbbb"), (17, 20, "m"), (17, 22, "m"), (18, 21, "m"), (18, 23, "m"),
                 (17, 24, "m"), (18, 25, "m")], W, H),
}

HAIR_FRONT = grid(full([
    "..................rrttttttrr..................",  # 0
    "...............rrttyyyyttttttrr...............",  # 1
    ".............rttyyuuuyyyttttttttr.............",  # 2
    "............rtyyuuuuyyttttyytttttr............",  # 3
    "...........rttyyuuyyttttyyyytttttrr...........",  # 4
    "..........rttyyyyyttttyyyyttttttrtrr..........",  # 5
    "..........rtttyyttrttttyyttrtttttrtr..........",  # 6
    "..........rttttrttrtttyttrttyttrtttr..........",  # 7
    "..........rtttrtyttrttyttrtytttrrttr..........",  # 8
    "..........rtttrtyt.tytr.rtyt.tyrtttr..........",  # 9
    "..........rtttrt.....tr........rtttr..........",  # 10
    "...........rttt................tttr...........",  # 11
    "...........rtyt................tytr...........",  # 12
    "...........rttt................tttr...........",  # 13
    "...........rtt..................ttr...........",  # 14
    "...........rtt..................ttr...........",  # 15
    "...........rtyt................tytr...........",  # 16
    "............rtt................ttr............",  # 17
    "............rttt..............tttr............",  # 18
    "............rtyt..............tytr............",  # 19
    ".............rtt..............ttr.............",  # 20
    ".............rttt............tttr.............",  # 21
    "..............rtt............ttr..............",  # 22
    "..............rtyt..........tytr..............",  # 23
    "...............rtt..........ttr...............",  # 24
    "...............rtt..........ttr...............",  # 25
    "................rt..........tr................",  # 26
    "................r............r................",  # 27
]) + [(1, 32, "ff"), (2, 31, "fhhf"), (3, 31, "fhhf"), (4, 32, "ff"), (4, 34, "o"), (5, 34, "oo")], W, H)

def sprite(face="smile", arms="down"):
    return render([HAIR_BACK, HEAD, BODY, ARMS[arms], FACES[face], HAIR_FRONT], W, H)
POSES = [("smile", "down"), ("laugh", "cheer"), ("wink", "wave"), ("surprised", "down"), ("shy", "hip")]
