"""EverBloom player character (v2, "whimsical chibi"), style exploration at Star Realms-like density.

Frame 32x40 (layers drawn 1 px down so the outline fits), pivot (16, 39). About two heads tall:
a big round head with bouncy hair and a curl on top, puff sleeves, a bell skirt, slim legs.
Views: down, up, right (left = mirror). Layers, back to front:
    hair back -> body -> outfit -> freckles -> hair front -> head accessory -> glasses
Every layer is a grid of letters resolved through deep.KEYS, so the creator can recolour it.
Slots: skin, hair, eyes; top = sleeves and bodice (or tee); bottom = skirt (or overalls);
trim = collar, cuffs, socks; acc = sash, bows, flower, boots; shoes = Mary Janes.
"""
from PIL import ImageOps
from deep import mirror_rows, canvas, compose

W, HH, OFF = 32, 40, 1
GH = 38                      # grid rows (frame rows minus the outline margin)
E16 = "." * 16


def M(rows, top=0):
    """Left halves (16 chars) -> mirrored 32-wide rows, padded to the grid height."""
    rows = [E16] * top + rows
    return mirror_rows(rows + [E16] * (GH - len(rows)))


def C(parts):
    return canvas(parts, W, GH)


def over(*grids):
    out = [list(r) for r in grids[0]]
    for g in grids[1:]:
        for y, r in enumerate(g):
            for x, ch in enumerate(r):
                if ch != ".":
                    out[y][x] = ch
    return ["".join(r) for r in out]


# =============================================================== FRONT (down) ======
F_BODY = M([
    "............SSSS",   # 4 skull (under hair)
    "..........SSSSSS",
    ".........SSSSSSS",
    "........SSSSSSSS",
    "........SSSSSSSS",   # 8
    "........SSSSSSSS",
    "........SSSSSSSS",
    "........SSSSSSSS",
    "........SSSSSSSS",   # 12 forehead strip under the bangs
    "........SSeeeeSS",   # 13 flat lid
    "........SSvwwvSS",   # 14 big sparkle
    "........SSvwvvSS",   # 15
    "........sSvvvvSS",   # 16
    "........sSxxxxSS",   # 17 glow
    "........sbbSSSmS",   # 18 blush, smile corner
    ".........sbSSSSm",   # 19 smile
    "..........ssSSSS",   # 20
    "............ssss",   # 21 chin
    "..............ss",   # 22 neck
    E16, E16, E16, E16, E16, E16, E16, E16, E16, E16,   # 23-32
    "...........SS...",   # 33 legs
    "...........SS...",
    "...........Ss...",
], top=4)

F_DOME = M([
    "............rrtt",   # 1
    "..........rttyyy",
    ".........rtyyuuy",   # 3 shine
    "........rtyyuuyy",
    ".......rtyyuyyyt",   # 5
    ".......rtyyyttrt",
    "......rttyttrtty",   # 7
    "......rtttrttrtt",
    "......rtrttrttrt",   # 9
    "......rtrtrtrttr",
    "......rtrtrrtrrt",   # 11 bang tips
    "......rtr.s.r..s",   # 12
], top=1)
F_CURL = C([(0, 16, "tt"), (1, 15, "t"), (1, 18, "t")])          # the curl on top

F_HAIR = {
    "long": (M([r.ljust(16, ".") for r in [
        "....rtyt", "....rtyt", "...rttyt", "...rtyyt", "...rtyt.", "...rtyt.",   # 20-25
        "..rtyt..", "..rtt...", ".rtt....", ".rr.....",
    ]], top=20), over(F_DOME, F_CURL, M([
        "......rtt.......", "......rty.......", "......rty.......", ".....rtyt.......",
        ".....rtyt.......", ".....rtt........", "....rtt.........", "....rty.........",
    ], top=13))),
    "bob": (None, over(F_DOME, F_CURL, M([
        "......rtt.......", "......rty.......", "......rty.......", ".....rtyt.......",
        ".....rtyt.......", "....rtyyt.......", "...rttyt........", "...rr.rr........",
    ], top=13))),
    "twintails": (None, over(F_DOME, F_CURL, M([
        "....dd.rtt......",   # 13 bow at the tie (accent)
        "...diid.rt......",
        "....dd..........",
        "...rtt..........",   # 16
        "..rtyt..........",
        "..rtyyt.........",
        "..rtyyt.........",
        "..rttyt.........",   # 20
        "..rtyyt.........",
        "...rtyt.........",
        "...rtt..........",
        "....rt..........",   # 24
        "...rt...........",
    ], top=13))),
    "buns": (None, over(F_DOME, F_CURL, M([
        "......rtt.......", "......rty.......", "......rt........", ".......r........",
    ], top=13), C([
        (0, 5, "rtyt"), (1, 4, "rtyuy"), (2, 4, "rtyyt"), (3, 4, "rttyt"), (4, 5, "did"),
        (0, 23, "tytr"), (1, 23, "yuytr"), (2, 23, "tyytr"), (3, 23, "tyttr"), (4, 24, "did"),
    ]))),
}

F_OUTFIT = {
    "dress": M([
        "............YYYY",   # 22 round collar
        ".........DDCYYZY",   # 23 puff sleeve
        "........DEEDBYYY",   # 24
        "........CDDCBCCD",   # 25
        ".........YXYCdii",   # 26 cuff, bodice, bow loops
        ".........lSBBaid",   # 27 hand, waist, sash knot
        ".........sSGJJaJ",   # 28 hand, skirt, bow tail
        ".........GJJKKJJ",   # 29 two soft folds
        "........GJJKKJJJ",   # 30
        ".......GJJJKJJJJ",   # 31
        ".......GJ.GJJ.JJ",   # 32 petal hem
        E16,
        "...........YX...",   # 34 socks
        "...........XW...",
        "..........pzpp..",   # 36 Mary Janes
        "..........gggg..",
    ], top=22),
    "overalls": M([
        "............DDDD",   # 22 tee neckline
        ".........DDCJDDE",   # 23 puff sleeve, strap
        "........DEEDJDEE",   # 24
        "........CDDChJJJ",   # 25 button, bib
        ".........BCBJKdi",   # 26 cuff, bib, pocket flower
        ".........lSJJKih",   # 27 hand
        ".........sSGGGGG",   # 28 waist seam
        ".........GJJKKJJ",   # 29
        "........GJJKKJJJ",   # 30
        ".......GJJJKJJJJ",   # 31
        ".......GGGGGGGGG",   # 32 hem
        E16,
        "...........dd...",   # 34 rain boots (accent)
        "...........di...",
        "..........adii..",
        "..........aaaa..",
    ], top=22),
}

# =============================================================== SIDE (right) ======
S_BODY = C([
    (4, 12, "SSSSSS"), (5, 10, "SSSSSSSSSS"), (6, 9, "SSSSSSSSSSSS"), (7, 8, "SSSSSSSSSSSSSS"),
    (8, 8, "SSSSSSSSSSSSSSS"), (9, 8, "SSSSSSSSSSSSSSS"), (10, 8, "SSSSSSSSSSSSSSS"),
    (11, 8, "SSSSSSSSSSSSSSS"), (12, 8, "SSSSSSSSSSSSSSS"),   # forehead slopes back under the bangs
    (13, 8, "SSSSSSSSSSSeeeSS"),    # flat lid; the cheek bulges to col 23
    (14, 8, "SSSSSSSSSSSvwvSS"),    # sparkle
    (15, 8, "SSSSSSSSSSSvvvSS"),
    (16, 8, "SSSSSSSSSSsvvvSS"),
    (17, 8, "SSSSSSSSSsbxxxSS"),    # glow, blush
    (18, 8, "sSSSSSSSSbbSmmS"),     # open smile
    (19, 9, "sSSSSSSSSSSbS"),       # tongue
    (20, 10, "ssSSSSSSSS"),
    (21, 13, "sssss"),              # chin
    (22, 14, "ss"),                 # neck
    (33, 13, "ss"), (33, 16, "SS"), (34, 13, "ss"), (34, 16, "SS"), (35, 13, "ss"), (35, 16, "Ss"),
])

S_DOME = C([
    (0, 15, "tt"), (1, 14, "t"),    # the curl
    (1, 11, "rrtt"), (2, 9, "rttyyyyt"), (3, 8, "rtyyuuyyytt"), (4, 7, "rtyyuuyyyyttt"),
    (5, 6, "rtyyuyyyttttrtt"), (6, 6, "rtyyyyttrttyrttt"), (7, 5, "rttyytrttrtyrtttt"),
    (8, 5, "rttyttrtrttrtytrtt"), (9, 5, "rtttrtrtrtrtrtrttr"), (10, 5, "rtrtrtrtrtrrtrrtrt"),
    (11, 5, "rtrttrtrtrr.r.s.r"),   # bang tips at the front
    (12, 5, "rtrttrtrs"), (13, 5, "rtrtyrts"), (14, 5, "rtrtyrt"), (15, 5, "rtrtyrt"),
    (16, 6, "rtyyrt"), (17, 6, "rttyrt"), (18, 7, "rtyt"), (19, 7, "rtt"),
])
S_HAIR = {
    "long": (None, over(S_DOME, C([
        (20, 6, "rtyt"), (21, 6, "rtyt"), (22, 6, "rtyyt"), (23, 7, "rtyt"), (24, 7, "rtyt"),
        (25, 7, "rtyt"), (26, 6, "rtyt"), (27, 5, "rtt"), (28, 4, "rtt"), (29, 4, "rr"),
    ]))),
    "bob": (None, over(S_DOME, C([(20, 6, "rtyt"), (21, 5, "rtyt"), (22, 4, "rtr")]))),
    "twintails": (None, over(S_DOME, C([
        (13, 5, "dd"), (14, 4, "diid"), (15, 5, "dd"),            # bow at the tie
        (16, 5, "rt"), (17, 4, "rtt"), (18, 4, "rtyt"), (19, 4, "rtyt"), (20, 4, "rtyt"),
        (21, 4, "rtyt"), (22, 5, "rtt"), (23, 5, "rt"), (24, 6, "rt"), (25, 5, "rt"),
    ]))),
    "buns": (None, over(S_DOME, C([
        (0, 9, "rtyt"), (1, 8, "rtyuy"), (2, 8, "rtyyt"), (3, 9, "rtt"), (4, 9, "did"),
    ]))),
}

S_OUTFIT = {
    "dress": C([
        (22, 13, "YYYYY"),                       # collar
        (23, 11, "BCCDDDCYY"),                   # back, puff sleeve, front
        (24, 11, "BCDEEDCCY"),
        (25, 11, "BCCDDCBCC"),
        (26, 11, "BBCYXYCCC"),                   # cuff
        (27, 9, "diBBlSBBaa"),                   # bow at the back, hand, sash
        (28, 8, "diaGsSJJJKJ"),
        (29, 9, "GJJJKKJJJJJG"),
        (30, 8, "GJJJKKJJJJJJG"),
        (31, 8, "GJJJJKJJJJJJJG"),
        (32, 8, "GJ.GJJ.GJJ.JJG"),               # petal hem
        (34, 13, "XW"), (34, 16, "YX"), (35, 13, "XW"), (35, 16, "XW"),
        (36, 12, "ggp"), (36, 16, "pzpp"), (37, 12, "ggg"), (37, 16, "gggg"),
    ]),
    "overalls": C([
        (22, 13, "DDDDD"),
        (23, 11, "BCCDDDJDD"),                   # sleeve, strap
        (24, 11, "BCDEEDJDE"),
        (25, 11, "BCCDDCJJJ"),                   # bib
        (26, 11, "BBCBCBJKJ"),                   # cuff
        (27, 11, "GJJlSJKJ"),                    # hand
        (28, 9, "GGGGsSGGGGG"),                  # waist seam
        (29, 9, "GJJJKKJJJJJG"),
        (30, 8, "GJJJKKJJJJJJG"),
        (31, 8, "GJJJJKJJJJJJJG"),
        (32, 8, "GGGGGGGGGGGGGG"),
        (34, 13, "aa"), (34, 16, "di"), (35, 13, "aa"), (35, 16, "di"),
        (36, 12, "aaa"), (36, 16, "adii"), (37, 12, "aaa"), (37, 16, "aaaa"),
    ]),
}

# =============================================================== BACK (up) =========
B_BODY = M([
    "............SSSS", "..........SSSSSS", ".........SSSSSSS", "........SSSSSSSS",   # 4-7
    "........SSSSSSSS", "........SSSSSSSS", "........SSSSSSSS", "........SSSSSSSS",
    "........SSSSSSSS", "........SSSSSSSS", "........SSSSSSSS", "........sSSSSSSS",
    "........sSSSSSSS", "........ssSSSSSS", "..........ssSSSS", "............ssss",   # 16-21
    "..............ss",   # 22 nape
    E16, E16, E16, E16, E16, E16, E16, E16, E16, E16,
    "...........sS...", "...........sS...", "...........sS...",   # 33-35 legs
], top=4)

B_DOME = M([
    "............rrtt",   # 1
    "..........rttyyy",
    ".........rtyyuuy",
    "........rtyyuuyy",
    ".......rtyyuyyyt",   # 5
    ".......rtyyyttyt",
    "......rttyytrtty",
    "......rtttyrttyt",
    "......rtrttyrtyt",   # 9
    "......rtrtytrtyt",
    "......rtrtyrttyt",
    "......rtrtyrtyyt",
    "......rtrtyrtyrt",   # 13
    "......rttyrttyrt",
    "......rtyyrtyyrt",
    "......rtyrttyrtt",
    ".......rtrtyrtrt",   # 17
    ".......rtrtrttrr",
    "........rrtrrtr.",
    ".........rr.rr..",   # 20
], top=1)
B_CURL = C([(0, 14, "tt"), (1, 13, "t"), (1, 16, "t")])
B_HAIR = {
    "long": (None, over(B_DOME, B_CURL, M([
        "........rtyyrtyy", ".......rtyyrtyyr", ".......rtyrttyrt", "......rtyrtyyrtt",   # 19-22
        "......rtyrtyyrty", "......rtyrtyrtyt", "......rttrtyrtyt", ".....rtyrttrtyrt",   # 23-26
        ".....rtrr.rtrtyr", "....rtr....rrtr.", "....rr......rr..",                        # 27-29
    ], top=19))),
    "bob": (None, over(B_DOME, B_CURL, M([".......rtyyrtyyr", "......rtyrttyrtt", ".....rttyrtyyrty",
                                          ".....rr.rr.rr.rr"], top=18))),
    "twintails": (None, over(B_DOME, B_CURL, M([
        "....dd..........", "...diid.........", "....dd..........",                        # 13-15 bows
        "...rtt..........", "..rtyt..........", "..rtyyt.........", "..rtyyt.........",
        "..rttyt.........", "..rtyyt.........", "...rtyt.........", "...rtt..........",
        "....rt..........", "...rt...........",
    ], top=13))),
    "buns": (None, over(B_DOME, B_CURL, C([
        (0, 5, "rtyt"), (1, 4, "rtyuy"), (2, 4, "rtyyt"), (3, 4, "rttyt"), (4, 5, "did"),
        (0, 23, "tytr"), (1, 23, "yuytr"), (2, 23, "tyytr"), (3, 23, "tyttr"), (4, 24, "did"),
    ]))),
}

B_OUTFIT = {
    "dress": M([
        "............YYYY",   # 22 collar
        ".........DDCCYYY",   # 23
        "........DEEDBCCC",   # 24
        "........CDDCBCDC",   # 25
        ".........YXYBCCC",   # 26 cuff
        ".........sSdiiaa",   # 27 big sash bow at the back
        ".........ssdiaid",   # 28
        ".........GJJdaJJ",   # 29 bow tails
        "........GJJKdJJJ",   # 30
        ".......GJJJKJJJJ",   # 31
        ".......GJ.GJJ.JJ",   # 32 petal hem
        E16,
        "...........YX...", "...........XW...", "..........gpzp..", "..........gggg..",
    ], top=22),
    "overalls": M([
        "............DDDD",   # 22
        ".........DDCJDDE",   # 23 straps cross on the back
        "........DEEDCJDE",
        "........CDDCBDJE",
        ".........BCBCDDJ",   # 26
        ".........sSJJJJJ",
        ".........ssGGGGG",   # 28 waist
        ".........GJJKKJJ",
        "........GJJKKJJJ",
        ".......GJJJKJJJJ",
        ".......GGGGGGGGG",   # 32
        E16,
        "...........dd...", "...........di...", "..........adii..", "..........aaaa..",
    ], top=22),
}

# =============================================================== extras ============
# head accessory: front clip sits on her left (viewer's right); back view mirrors it; side view
# shows it peeking over the crown
_FLOWER = [".ii.", "ihhi", "ihhi", ".ii."]
_BOW = ["dd.dd", "didid", "dd.dd"]
_SPROUT = ["..oc", ".no.", "n...", "n..."]


def _at(shape, y, x):
    return C([(y + i, x, r) for i, r in enumerate(shape)])


def _flip(rows):
    return [r[::-1] for r in rows]


ACCESSORY = {
    "flower": {"down": over(_at(_FLOWER, 4, 21), C([(8, 21, "oc")])), "up": _at(_FLOWER, 4, 7),
               "right": _at(_FLOWER, 1, 9)},
    "bow": {"down": _at(_BOW, 4, 20), "up": _at(_BOW, 4, 7), "right": _at(_BOW, 1, 8)},
    "sprout": {"down": _at(_SPROUT, 0, 18), "up": _at(_flip(_SPROUT), 0, 10), "right": _at(_SPROUT, 0, 13)},
}

FRECKLES = C([(17, 9, "s"), (19, 11, "s"), (17, 22, "s"), (19, 20, "s")])
GLASSES = {   # big round lenses around the eyes, frames in the accent colour
    "down": M([
        "..........dddd..",   # 12
        ".........d....dd",   # 13 bridge
        ".........d....d.",
        ".........d....d.",
        ".........d....d.",
        ".........d....d.",   # 17
        "..........dddd..",   # 18
    ], top=12),
    "right": C([(12, 19, "ddd"), (18, 19, "dd"), (14, 13, "ddddd")]
               + [(y, x, "d") for y in range(13, 18) for x in (18, 22)]),
}

# =============================================================== registry ==========
VIEWS = {
    "down": dict(body=F_BODY, outfits=F_OUTFIT, hair=F_HAIR),
    "up": dict(body=B_BODY, outfits=B_OUTFIT, hair=B_HAIR),
    "right": dict(body=S_BODY, outfits=S_OUTFIT, hair=S_HAIR),
}
STYLES = list(F_HAIR)
OUTFITS = list(F_OUTFIT)
ACCESSORIES = ["none"] + list(ACCESSORY)


def layers(look, view):
    v = VIEWS[view]
    back, front = v["hair"][look.get("style", "twintails")]
    out = []
    if back:
        out.append(back)
    out += [v["body"], v["outfits"][look.get("outfit", "dress")]]
    if look.get("freckles") and view == "down":
        out.append(FRECKLES)
    out.append(front)
    acc = look.get("accessory", "none")
    if acc in ACCESSORY:
        out.append(ACCESSORY[acc][view])
    if look.get("glasses") and view in GLASSES:
        out.append(GLASSES[view])
    return out


# =============================================================== animation =========
LEG = 34          # first leg row (frame coordinates)
STRIDE = {        # side-view contact pose: legs apart (grid rows, before the 1 px shift)
    "dress": C([(33, 12, "XW"), (33, 18, "YX"), (34, 11, "XW"), (34, 19, "YX"),
                (35, 9, "ggp"), (35, 19, "pzpp"), (36, 9, "ggg"), (36, 19, "gggg")]),
    "overalls": C([(33, 12, "aa"), (33, 18, "di"), (34, 11, "aa"), (34, 19, "di"),
                   (35, 9, "aaa"), (35, 19, "adii"), (36, 9, "aaa"), (36, 19, "aaaa")]),
}
EYE_ROWS = {"down": (13, 14, 15, 16, 17), "right": (13, 14, 15, 16, 17)}   # eye rows of the body grid
EYE_CLOSE = 16                                                             # the closed-lid line


def _blank():
    return "." * W


def _shift(rows, dy):
    return [_blank()] * dy + rows


def _frame(rows):
    """Grid (38 rows) -> frame (40 rows): 1 px down so the outline fits."""
    rows = _shift(list(rows), OFF)
    return (rows + [_blank()] * HH)[:HH]


def bob(rows):
    """Contact frame: everything above the shins drops 1 px (one leg row disappears)."""
    return [_blank()] + rows[0:LEG + 1] + rows[LEG + 2:]


def lift(rows, left):
    """Pass frame: one foot rises 1 px."""
    x0, x1 = (0, 16) if left else (16, W)
    out = list(rows)
    for y in range(LEG, HH):
        src = rows[y + 1] if y + 1 < HH else _blank()
        out[y] = out[y][:x0] + src[x0:x1] + out[y][x1:]
    return out


def blink(rows, view):
    """Body layer only: the eye becomes skin with one lash line across it."""
    if view not in EYE_ROWS:
        return rows
    out = list(rows)
    for r in EYE_ROWS[view]:
        y = r + OFF
        ch = "e" if r == EYE_CLOSE else "S"
        out[y] = "".join(ch if c in "evwx" else c for c in out[y])
    return out


def frame_layers(look, view, frame="idle"):
    """Layer grids (32x40) for one frame. frame: idle, blink, walk0..walk3."""
    ls = [_frame(r) for r in layers(look, view)]
    body_i = 1 if VIEWS[view]["hair"][look.get("style", "twintails")][0] is not None else 0
    if frame == "blink":
        ls[body_i] = blink(ls[body_i], view)
    if frame.startswith("walk"):
        i = int(frame[-1])
        if view in ("down", "up"):
            ls = [bob(r) for r in ls] if i in (0, 2) else [lift(r, i == 1) for r in ls]
        elif i in (0, 2):   # side contact: legs apart, body 1 px lower
            legs = _frame(STRIDE[look.get("outfit", "dress")])
            ls = [legs] + [[_blank()] + r[:LEG] + [_blank()] * (HH - LEG - 1) for r in ls]
    return ls


def sprite(look, view="down", frame="idle"):
    """One frame, 32x40 RGBA. view: down, up, right, left."""
    if view == "left":
        return ImageOps.mirror(sprite(look, "right", frame))
    return compose(frame_layers(look, view, frame), look, (W, HH))


def walk(look, view="down"):
    return [sprite(look, view, f"walk{i}") for i in range(4)]


def idle(look, view="down"):
    return [sprite(look, view, f) for f in ("idle",) * 5 + ("blink",)]
