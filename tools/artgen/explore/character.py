"""EverBloom starter character, style exploration at Star Realms-like density.

Frame 32x40 (layers drawn 1 px down so the outline fits), pivot (16, 39).
Views: down, up, right (left = mirror). Layers: hair back, body, outfit, hair front.
"""
from PIL import Image, ImageOps
from deep import mirror_rows, canvas, compose

F_E = "................"
F_H = 38


def F_pad(rows, top=0):
    rows = [F_E] * top + rows
    return mirror_rows(rows + [F_E] * (F_H - len(rows)))


F_BODY = F_pad([
    "............SSSS",   # 5
    "..........SSSSSS",   # 6
    ".........SSSSSSS",   # 7
    ".........SSSSSSS",   # 8
    ".........SSSSSSS",   # 9
    ".........SSSSSSS",   # 10
    ".........SSSSSSS",   # 11
    ".........SSeeeSS",   # 12 flat upper lid (a sloped lid reads sad or cross)
    ".........SSvwvSS",   # 13 sparkle in the middle of the iris
    ".........SSvvvSS",   # 14
    ".........sSvvvSS",   # 15
    ".........sSxxxSS",   # 16 light glow at the bottom of the iris
    ".........sbbSSmm",   # 17 blush; open smile (4 px, mirrored)
    "..........ssSSSb",   # 18 tongue
    "............kkkk",   # 19 chin line
    "..............ks",   # 20 neck
    F_E, F_E, F_E, F_E, F_E, F_E,     # 21-26
    "........lS......",   # 27 hands
    "........Ss......",   # 28
    F_E, F_E, F_E, F_E,           # 29-32
    ".............Ss.",   # 33 legs
    ".............Ss.",
    ".............Ss.",
], top=5)

F_OUTFIT_SWEATER_SKIRT = F_pad([
    "..........EYYYYY",   # 20 shoulders + collar
    ".........EDXYYYX",   # 21
    "........EDCBXWXB",   # 22
    "........DCBCDCCB",   # 23 cardigan
    "........DCBCDCCY",   # 24 button
    "........CBBCCCCB",   # 25
    "........YXBBCCCY",   # 26 cuffs, button
    "..........BBBBBB",   # 27 hem shadow
    "..........GJJKJJ",   # 28 skirt
    ".........GJJKKJJ",   # 29
    ".........GJKKJJJ",   # 30
    "........GJJKJJJG",   # 31
    "........GGGGGGGG",   # 32 hem
    ".............YX.",   # 33 socks
    ".............YX.",
    ".............XW.",
    "............pzp.",   # 36 shoes
    "............ggg.",   # 37
], top=20)

F_HAIR_LONG_FRONT = F_pad([
    "...........ttttt",   # 2
    ".........ttttyyy",   # 3
    "........ttyyyuuu",   # 4
    ".......rttyuuyyy",   # 5
    ".......rtyuyyttt",   # 6
    "......rttyytttrt",   # 7
    "......rttyrytrty",   # 8
    "......rtttrytrtt",   # 9
    "......rtttrttrtr",   # 10
    "......rttrssrsss",   # 11 bang tips + shadow on forehead
    "......rttr.s....",   # 12
    ".......rtt......",   # 13 side locks over the face edge
    ".......rty......",
    ".......rty......",
    ".......rty......",
    ".......rtt......",
    "......rrt.......",
    "......rt........",   # 19
    ".......r........",
], top=2)

F_HAIR_LONG_BACK = F_pad([
    ".....rrt........",   # 8
    ".....rtt........",
    ".....rty........",
    ".....rty........",
    ".....rty........",
    ".....rty........",
    ".....rtt........",
    ".....rtt........",
    ".....rrt........",
    ".....rrtt.......",
    ".....rtt........",   # 18
    ".....rtt........",
    "....rrtt........",
    "....rtt.........",
    "....rtt.........",
    "....rty.........",
    "....rty.........",
    "....rtt.........",
    "....rrt.........",
    ".....rr.........",   # 27
    ".....r..........",
], top=8)


S_BODY = canvas([
    (5, 13, "SSSSSSS"),
    (6, 11, "SSSSSSSSSSS"),
    (7, 10, "SSSSSSSSSSSSS"),
    (8, 9, "SSSSSSSSSSSSSSS"),
    (9, 9, "SSSSSSSSSSSSSSS"),
    (10, 9, "SSSSSSSSSSSSSSS"),
    (11, 9, "SSSSSSSSSSSSSSS"),
    (12, 9, "SSSSSSSSSSSSSSS"),
    (13, 9, "SSSSSSSSSSeeeSS"),   # flat lid
    (14, 9, "SSSSSSSSSSvwvSS"),   # sparkle
    (15, 9, "SSSSSSSSSSvvvSS"),
    (16, 9, "SSSSSSSSSsxxxSS"),   # glow
    (17, 10, "SSSSSSSsbbSmm"),    # blush, open smile
    (18, 11, "ssssssssSSb"),      # tongue
    (19, 15, "kkkkkk"),
    (20, 15, "ks"),
    (27, 15, "lS"), (28, 15, "Ss"),
    (33, 13, "ss.Ss"), (34, 13, "ss.Ss"), (35, 13, "ss.Ss"),
])

S_OUTFIT_SWEATER_SKIRT = canvas([
    (20, 12, "CCCCCYYY"),
    (21, 11, "CCCCCCYYX"),
    (22, 11, "BCCDDCCXW"),
    (23, 11, "BCCDCCCBC"),
    (24, 11, "BCBDCCCBC"),
    (25, 11, "BCBCCCCBC"),
    (26, 11, "BBBYXXBCC"),
    (27, 11, "BBBB..BBB"),
    (28, 10, "GJJJKKJJJG"),
    (29, 10, "GJJKKJJJJJG"),
    (30, 9, "GJJJKJJJJJJG"),
    (31, 9, "GJJKJJJJJJJG"),
    (32, 9, "GGGGGGGGGGGG"),
    (33, 13, "WX.YX"), (34, 13, "WX.YX"), (35, 13, "VW.XW"),
    (36, 12, "ggg.pzpp"), (37, 12, "ggg.gggg"),
])

S_HAIR_LONG_FRONT = canvas([
    (2, 12, "tttttttt"),
    (3, 10, "ttttyyyyyttt"),
    (4, 9, "ttyyyuuuyyyttt"),
    (5, 8, "rtyyuuuyyyyttttt"),
    (6, 8, "rtyuyyyttttyyttt"),
    (7, 8, "rtyyttrtyyrttyyt"),
    (8, 8, "rttttrttyrttyrtt"),
    (9, 8, "rttrrttttrtyrtyt"),
    (10, 8, "rtrttrtttrtyrtyr"),
    (11, 8, "rtrtrttrrsrtsrts"),
    (12, 8, "rtrttrtrs"),
    (13, 8, "rtyttrtrs"),
    (14, 8, "rtyyttrts"),
    (15, 8, "rtyytrrs"),
    (16, 8, "rttytrs"),
    (17, 8, "rrttrs"),
    (18, 9, "rrr"),
])

S_HAIR_LONG_BACK = canvas([
    (12, 7, "rtt"),
    (13, 6, "rttt"),
    (14, 6, "rtyt"),
    (15, 6, "rtyt"),
    (16, 6, "rtyt"),
    (17, 6, "rtyt"),
    (18, 6, "rtytt"),
    (19, 6, "rttyt"),
    (20, 6, "rrtyt"),
    (21, 6, "rrtyt"),
    (22, 6, "rrtt"),
    (23, 6, "rrtt"),
    (24, 6, "rttt"),
    (25, 6, "rrtt"),
    (26, 7, "rtt"),
    (27, 7, "rrt"),
    (28, 8, "r"),
])


B_E = "................"
B_H = 38


def B_pad(rows, top=0):
    rows = [B_E] * top + rows
    return mirror_rows(rows + [B_E] * (B_H - len(rows)))


B_BODY = B_pad([
    "............SSSS",   # 5
    "..........SSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........SSSSSSS",
    ".........sSSSSSS",
    ".........sSSSSSS",
    ".........ssSSSSS",
    "..........sSSSSS",
    "...........sssss",   # 18
    "............ssss",   # 19
    "..............ss",   # 20
    B_E, B_E, B_E, B_E, B_E, B_E,
    "........sS......",   # 27 hands
    "........ss......",
    B_E, B_E, B_E, B_E,
    ".............sS.",   # 33
    ".............sS.",
    ".............sS.",
], top=5)

B_OUTFIT_SWEATER_SKIRT = B_pad([
    "..........DCCCCC",   # 20
    ".........DCCCCCC",
    "........DCCCCCCC",
    "........DCBCCCCC",
    "........DCBCCCCB",
    "........CCBCCCCB",
    "........YXBBCCCB",
    "..........BBBBBB",   # 27
    "..........GJJKJJ",
    ".........GJJKKJJ",
    ".........GJKKJJJ",
    "........GJJKJJJG",
    "........GGGGGGGG",   # 32
    ".............YX.",
    ".............YX.",
    ".............XW.",
    "............gpg.",
    "............ggg.",
], top=20)

B_HAIR_LONG_FRONT = B_pad([
    "...........ttttt",   # 2
    ".........ttttyyy",
    "........ttyyyuuu",
    ".......rtyyuuyyy",
    ".......rtyuyyytt",
    "......rttyytttrt",
    "......rttyrttrtt",
    "......rtttrttrtt",   # 9
    "......rtytrttrtr",
    "......rtytrttrtt",
    "......rtytrtyrtt",
    "......rttyrtyrtt",
    "......rttyrttrty",
    ".....rrtttrttrty",
    ".....rttttrttrtt",
    ".....rtttrrttrtt",
    ".....rttyrtttrtt",   # 18
    ".....rttyrtytrtt",
    "....rrtyyrtytrrt",
    "....rttyyrttyrtt",
    "....rttyrrtttrtt",
    "....rttyrtttrrtt",
    "....rrttrtttrttr",
    ".....rrtrrttrrtr",   # 25
    "......rr.rrr.rr.",
], top=2)
B_HAIR_LONG_BACK = [B_E * 2] * B_H


# ---------------------------------------------------------------- arms (for short sleeves)
def _add(rows, parts):
    g = [list(r) for r in rows]
    for y, x, s in parts:
        for i, ch in enumerate(s):
            if ch != ".":
                g[y][x + i] = ch
    return ["".join(r) for r in g]


def _mirror_parts(parts):
    """(y, x, s) on the left half -> also the mirrored copy on the right half."""
    out = []
    for y, x, s in parts:
        out.append((y, x, s))
        out.append((y, 32 - x - len(s), s[::-1]))
    return out


F_BODY = _add(F_BODY, _mirror_parts([(21, 9, "S"), (22, 8, "lS"), (23, 8, "lS"), (24, 8, "lS"),
                                     (25, 8, "Ss"), (26, 8, "Ss")]))
B_BODY = _add(B_BODY, _mirror_parts([(21, 9, "s"), (22, 8, "Ss"), (23, 8, "Ss"), (24, 8, "Ss"),
                                     (25, 8, "ss"), (26, 8, "ss")]))
S_BODY = _add(S_BODY, [(21, 15, "SS"), (22, 14, "lSS"), (23, 14, "lSS"), (24, 14, "lSs"),
                       (25, 15, "Ss"), (26, 15, "Ss")])

# ---------------------------------------------------------------- outfit 2: blouse + pinafore
F_OUTFIT_PINAFORE = F_pad([
    "..........XYYYYY",   # 20 blouse collar (trim)
    ".........DCXYYYX",   # 21 puff sleeve (top colour)
    "........DCCJXWXJ",   # 22 straps (bottom colour)
    "........BCBJJYYJ",   # 23 bib
    "..........XJKKJJ",   # 24
    "..........XJKJJZ",   # 25 button
    "..........XJJJJJ",   # 26
    "..........GGGGGG",   # 27 waist
    "..........GJJKJJ",   # 28
    ".........GJJKKJJ",
    ".........GJKKJJJ",
    "........GJJKJJJG",
    "........GGGGGGGG",   # 32
    ".............YX.",
    ".............YX.",
    ".............XW.",
    "............pzp.",
    "............ggg.",
], top=20)
B_OUTFIT_PINAFORE = B_pad([
    "..........XYYYYY",   # 20
    ".........DCXXYYY",
    "........DCCJXXYJ",   # 22 straps cross
    "........BCBXJXJX",
    "..........XXXJJX",
    "..........XXXXJJ",
    "..........XXXXXJ",
    "..........GGGGGG",   # 27
    "..........GJJKJJ",
    ".........GJJKKJJ",
    ".........GJKKJJJ",
    "........GJJKJJJG",
    "........GGGGGGGG",
    ".............YX.",
    ".............YX.",
    ".............XW.",
    "............gpg.",
    "............ggg.",
], top=20)
S_OUTFIT_PINAFORE = canvas([
    (20, 12, "XXXXXYYY"),
    (21, 11, "XXCDDCYYX"),
    (22, 11, "XCDEDCJJJ"),
    (23, 11, "XBCCCBJKJ"),
    (24, 11, "XXX...JKJ"),
    (25, 11, "XXX...JJZ"),
    (26, 11, "XXX...JJJ"),
    (27, 11, "GGGG..GGG"),
    (28, 10, "GJJJKKJJJG"),
    (29, 10, "GJJKKJJJJJG"),
    (30, 9, "GJJJKJJJJJJG"),
    (31, 9, "GJJKJJJJJJJG"),
    (32, 9, "GGGGGGGGGGGG"),
    (33, 13, "WX.YX"), (34, 13, "WX.YX"), (35, 13, "VW.XW"),
    (36, 12, "ggg.pzpp"), (37, 12, "ggg.gggg"),
])

# ---------------------------------------------------------------- hair 2: bob
F_HAIR_BOB_FRONT = F_pad(F_HAIR_LONG_FRONT[2:13] and [r[:16] for r in F_HAIR_LONG_FRONT[2:13]] + [
    "......rtt.......",   # 13
    "......rty.......",
    "......rty.......",
    ".....rrty.......",
    ".....rttt.......",
    ".....rrrt.......",   # 18
    "......rr........",
], top=2)
F_HAIR_BOB_BACK = F_pad([
    "......rt........",   # 12
    "......rt........",
    ".....rtt........",
    ".....rtt........",
    ".....rtt........",
    ".....rrt........",
    ".....rr.........",
], top=12)
B_HAIR_BOB_FRONT = B_pad([r[:16] for r in B_HAIR_LONG_FRONT[2:17]] + [
    ".....rttyrtyttrt",   # 17
    ".....rrtyrttytrt",
    ".....rrttrrttrrt",   # 19
    "......rrrr.rrr.r",
], top=2)
S_HAIR_BOB_FRONT = _add(S_HAIR_LONG_FRONT, [(17, 8, "rrttrs"), (18, 8, "rrrtrs"), (19, 9, "rrr")])
S_HAIR_BOB_BACK = canvas([(12, 7, "rtt"), (13, 7, "rtt"), (14, 7, "rty"), (15, 7, "rty"), (16, 7, "rtt"),
                          (17, 7, "rrt"), (18, 7, "rrt"), (19, 8, "rr")])

# ---------------------------------------------------------------- hair 3: top bun with scrunchie
_BUN = [
    (0, 12, "rtyyyttr"[:4]),
]
F_HAIR_BUN_FRONT = F_pad([
    "............ttyy",   # 0 bun
    "...........rtyuu",
    "...........rtyyy",
    "...........iddda",   # 3 scrunchie (accessory colour)
    "........ttyyyuuu",   # 4 crown
    ".......rttyuuyyy",
    ".......rtyuyyttt",
    "......rttyytttrt",   # 7
    "......rttyrytrty",
    "......rtttrytrtt",
    "......rtttrttrtr",
    "......rttrssrsss",   # 11
    "......rttr.s....",
    ".......rt.......",   # 13 wisps
    ".......rt.......",
    "........r.......",
], top=0)
F_HAIR_BUN_FRONT = [r.replace("iddda", "idddd") for r in F_HAIR_BUN_FRONT]
B_HAIR_BUN_FRONT = B_pad([
    "............ttyy",   # 0
    "...........rtyuu",
    "...........rtyyy",
    "...........iddda",   # 3
    "........ttryyrtt",   # 4 hair gathered up: strands converge
    ".......rtrtyyrtt",
    ".......rtrtytrtt",
    "......rttrtytrtt",
    "......rtyrttyrtt",
    "......rtyrttyrtt",
    "......rttrttyrtt",
    "......rttyrttrty",
    "......rttyrttrtt",
    ".......rtyrttrtt",
    ".......rttrrtrtt",   # 14
    "........rttrrtrr",
    ".........rrtt.ss",   # 16 nape
], top=0)
S_HAIR_BUN_FRONT = canvas([
    (0, 9, "ttyyt"),
    (1, 8, "rtyuyt"),
    (2, 8, "rtyyyt"),
    (3, 9, "iddd"),
    (3, 13, "yyyttt"),
    (4, 9, "ttyyyuuuyyyttt"),
    (5, 8, "rtyyuuuyyyyttttt"),
    (6, 8, "rtyuyyyttttyyttt"),
    (7, 8, "rtyyttrtyyrttyyt"),
    (8, 8, "rttttrttyrttyrtt"),
    (9, 8, "rttrrttttrtyrtyt"),
    (10, 8, "rtrttrtttrtyrtyr"),
    (11, 8, "rtrtrttrrsrtsrts"),
    (12, 8, "rtrttrrs"),
    (13, 8, "rttrrSs"),
    (14, 9, "rrSS"),
    (15, 15, "r"), (16, 15, "r"),
])

# ---------------------------------------------------------------- registry + composition
VIEWS = {
    "down": dict(body=F_BODY, outfits={"sweater": F_OUTFIT_SWEATER_SKIRT, "pinafore": F_OUTFIT_PINAFORE},
                 hair={"long": (F_HAIR_LONG_BACK, F_HAIR_LONG_FRONT), "bob": (F_HAIR_BOB_BACK, F_HAIR_BOB_FRONT),
                       "bun": (None, F_HAIR_BUN_FRONT)}),
    "up": dict(body=B_BODY, outfits={"sweater": B_OUTFIT_SWEATER_SKIRT, "pinafore": B_OUTFIT_PINAFORE},
               hair={"long": (None, B_HAIR_LONG_FRONT), "bob": (None, B_HAIR_BOB_FRONT),
                     "bun": (None, B_HAIR_BUN_FRONT)}),
    "right": dict(body=S_BODY, outfits={"sweater": S_OUTFIT_SWEATER_SKIRT, "pinafore": S_OUTFIT_PINAFORE},
                  hair={"long": (S_HAIR_LONG_BACK, S_HAIR_LONG_FRONT), "bob": (S_HAIR_BOB_BACK, S_HAIR_BOB_FRONT),
                        "bun": (None, S_HAIR_BUN_FRONT)}),
}
W, HH, OFF = 32, 40, 1


def layers(look, view):
    v = VIEWS[view]
    back, front = v["hair"][look.get("style", "long")]
    out = []
    if back:
        out.append(back)
    out += [v["body"], v["outfits"][look.get("outfit", "sweater")]]
    if look.get("freckles") and view == "down":
        out.append(FRECKLES)
    out.append(front)
    if look.get("glasses") and view in GLASSES:
        out.append(GLASSES[view])
    return out


FRECKLES = canvas([(16, 10, "s"), (17, 12, "s"), (16, 21, "s"), (17, 19, "s")], H=38)
GLASSES = {   # big round lenses around the eyes, frames in the accent colour
    "down": canvas([(11, 11, "ddd"), (17, 11, "ddd"), (11, 18, "ddd"), (17, 18, "ddd"), (13, 15, "dd")]
                   + [(y, x, "d") for y in range(12, 17) for x in (10, 14, 17, 21)], H=38),
    "right": canvas([(12, 19, "ddd"), (17, 20, "d"), (13, 14, "dddd")]
                    + [(y, x, "d") for y in range(13, 17) for x in (18, 22)], H=38),
}


def _shift(rows, dy):
    return [("." * W)] * dy + rows


LEG = 34          # first sock row (frame coordinates)
STRIDE_LEGS = canvas([
    (33, 12, "WX...YX"), (34, 11, "WX.....YX"), (35, 10, "VW.......XW"),
    (36, 9, "ggg.......pzpp"), (37, 9, "ggg.......gggg"),
], H=38)
EYE_ROWS = {"down": (12, 13, 14, 15, 16), "right": (13, 14, 15, 16)}   # eye rows of the body grid
EYE_CLOSE = 15                                                         # the closed-lid line


def _blank():
    return "." * W


def bob(rows):
    """Contact frame: everything above the shins drops 1 px (one sock row disappears)."""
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
    ls = [_shift(r, OFF) for r in layers(look, view)]
    if len(ls) and len(ls[0]) < HH:
        ls = [r + [_blank()] * (HH - len(r)) for r in ls]
    ls = [r[:HH] for r in ls]
    body_i = 1 if VIEWS[view]["hair"][look.get("style", "long")][0] is not None else 0
    if frame == "blink":
        ls[body_i] = blink(ls[body_i], view)
    if frame.startswith("walk"):
        i = int(frame[-1])
        if view in ("down", "up"):
            ls = [bob(r) for r in ls] if i in (0, 2) else [lift(r, i == 1) for r in ls]
        elif i in (0, 2):
            legs = _shift(STRIDE_LEGS, OFF)[:HH]
            legs += [_blank()] * (HH - len(legs))
            cleared = [r[:LEG - 1 + 0] + [_blank()] * (HH - LEG + 1) for r in ls]
            cleared = [[_blank()] + r[:HH - 1] for r in cleared]
            ls = [legs] + cleared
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
