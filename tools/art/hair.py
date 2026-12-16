"""Hairstyles for every view, split into layers around the face.

Front/side heads are drawn as: hair behind -> face -> hair in front -> ears.
All styles share the crown and bangs from the artist's design; they differ
below the ears and down the back.
"""
from pixel import check
import witch_front as F
import witch_side as S
import witch_back as B

HAIR_KEYS = set("lbcx")


def only(rows, keep):
    return ["".join(ch if keep(x, y, ch) else "." for x, ch in enumerate(r)) for y, r in enumerate(rows)]


def overlay(rows, top, y0=0):
    rows = list(rows)
    for dy, t in enumerate(top):
        y = y0 + dy
        while y >= len(rows):
            rows.append("." * len(rows[0]))
        rows[y] = "".join(b if b != "." else a for a, b in zip(rows[y], t))
    return rows


# ------------------------------------------------------------------ front
def _front_ear(x, y, ch):
    return ch == "f" and x >= 13 and y <= 11


def front_face(eyes="open"):
    head = F.head(eyes)[:F.LOCKS_ROW + 1]
    return only(head, lambda x, y, ch: ch not in HAIR_KEYS and not _front_ear(x, y, ch))


FRONT_EARS = only(F.HEAD, _front_ear)
_FRONT_HAIR = only(F.HEAD, lambda x, y, ch: ch in HAIR_KEYS)
_BLANK20 = "." * 20

# Rows below LOCKS_ROW are loose and lag behind the bob.
FRONT_HAIR = {
    "long": _FRONT_HAIR,
    "bob": _FRONT_HAIR[:14] + check(["..ccc......ccc......"], "bob front"),
    "ponytail": only(_FRONT_HAIR[:13], lambda x, y, ch: not (y >= 10 and (x <= 2 or x >= 15))),
}

# Hair behind the body: rows, lag split, offset from the head.
FRONT_BACK = {
    "long": ([_BLANK20], 1, 0, 0),
    "bob": ([_BLANK20], 1, 0, 0),
    "ponytail": (check([
        ".bbb.",
        "bbbbc",
        "bbbbc",
        ".bbbc",
        ".bbcc",
        ".bbc.",
        "cbbc.",
        "cbc..",
        "cbc..",
        ".c...",
    ], "pony back"), 3, 14, 8),
}

# ------------------------------------------------------------------ side
def _side_ear(x, y, ch):
    return ch == "f" and x >= 13


def side_face(eyes="open"):
    return only(S.head(eyes), lambda x, y, ch: ch not in HAIR_KEYS and not _side_ear(x, y, ch))


SIDE_EAR = only(S.HEAD, _side_ear)
_SIDE_HAIR = only(S.HEAD, lambda x, y, ch: ch in HAIR_KEYS)
_SIDE_CROWN = _SIDE_HAIR[:10]

SIDE_HAIR = {
    "long": _SIDE_HAIR,
    "bob": _SIDE_HAIR + check([
        "...........cbbbbbbc..",
        "............cccccc...",
    ], "bob side"),
    "ponytail": _SIDE_CROWN + check([
        "..bb..........cbb....",
        "..bb.........ccb.....",
        "..bbb.......ccc......",
    ], "pony side"),
}
# Hair tie on the ponytail, in sash colours (side head coordinates).
SIDE_TIE = (["hE", "Hh"], 17, 3)

# Loose hair behind the body: {state: rows}, placed at (x, y), split row.
SIDE_BACK = {
    "long": (S.HAIR, S.HAIR_X, S.HAIR_Y, S.HAIR_SPLIT),
    "bob": ({
        "rest": ["....xxxxbbbbb..", "...xxxxxcbbbbb.", "...xxxxxcbbbbb.", "....xxxcbbbbc..", ".....ccbbcbc...", "......cc.c....."],
        "flow": ["....xxxxbbbbb..", "...xxxxxcbbbbbb", "...xxxxxcbbbbbc", "....xxxcbbbbc..", ".....ccbcc.....", "..............."],
        "up": ["....xxxxbbbbbb.", "...xxxxxcbbbbbc", "...xxxxxcbbbbc.", "....xxxcbbbc...", ".....ccbc......", "..............."],
    }, S.HAIR_X, S.HAIR_Y, 3),
    "ponytail": ({
        "rest": [
            "bbb.......",
            "bbbb......",
            "cbbbb.....",
            ".cbbbb....",
            ".cbbbbb...",
            "..cbbbb...",
            "..cbbbb...",
            "..cbbbc...",
            "...cbbc...",
            "...cbbc...",
            "...cbc....",
            "....cc....",
            "....c.....",
        ],
        "flow": [
            "bbb.......",
            "bbbbbb....",
            "cbbbbbbb..",
            ".ccbbbbbb.",
            "...ccbbbbb",
            ".....cbbbc",
            "......cbbc",
            ".......cc.",
            "..........",
            "..........",
            "..........",
            "..........",
            "..........",
        ],
        "up": [
            "bbb...bbc.",
            "bbbb.bbbc.",
            "cbbbbbbc..",
            ".cbbbbc...",
            "..cbbc....",
            "..........",
            "..........",
            "..........",
            "..........",
            "..........",
            "..........",
            "..........",
            "..........",
        ],
    }, 27, 12, 4),
}
for _style, (_states, *_rest) in SIDE_BACK.items():
    for _k, _v in _states.items():
        check(_v, f"side back {_style} {_k}")

# ------------------------------------------------------------------ back view
_BACK_CROWN = B.HAIR[:13]
BACK_HAIR = {
    "long": (B.HAIR, B.HAIR_SPLIT),
    "bob": (_BACK_CROWN + check([
        "..cbbbbbbbbcbbbbbbbc..",
        "..cbbbbbbbbcbbbbbbbc..",
        "...cbbbbbbbcbbbbbbc...",
        "...ccbbbbbcbbbbbbcc...",
        ".....ccccccccccccc....",
    ], "bob back view"), 15),
    "ponytail": (check([
        "........bbb.bbb.......",
        ".....bbblllbbbbb......",
        "....bbllllbbcbbbbb....",
        "...bbllbbbbbcbbbcbbb..",
        "..bbllbbbbcbbbbbbcbbb.",
        ".bblbbbbbcbbbbbcbbcbb.",
        ".bbbbbbbbbcbbbbcbbbbb.",
        ".bbbbbbbbbhEbbbbbbbbb.",
        ".ffbbbbbbbHhbbbbbbbff.",
        ".bfffbbbbcbbcbbbbfffb.",
        "..bffcbbbcbbbcbbcffb..",
        "...ccbbbbcbbbcbbbcc...",
        ".....cbbbbbbbbbbc.....",
        "........cbbbbc........",
        "........cbbbbc........",
        ".........cbbbc........",
        ".........cbbbc........",
        ".........cbbbbc.......",
        ".........cbbbbc.......",
        "..........cbbbc.......",
        "..........cbbc........",
        "..........cbbc........",
        "...........cc.........",
    ], "pony back view"), 13),
}

STYLES = ["long", "bob", "ponytail"]
