"""Clothes for her: every outfit is a cut (its shape, drawn on her in every frame of every
walk) and its colours, and most have something for her head.

    python3 outfits.py                      ../../game/zone/wild/fits.json
    python3 outfits.py --look OUT [ID ...]  all of them (or some), from every side
    python3 outfits.py --walk OUT ID        one of them, the whole way round

The rig (rig.py) still says where everything is. What's here takes the place of her body
layer, her arms and her hat, and adds two more: "under" (behind all of her: wings, a cape)
and "over" (in front of her hair, from behind). Keys of its own, so a cut can come in any
colours: A B C the main cloth (light, base, shade), P Q R the second, T U trimming, K L boots,
W X white linen, V F I odds and ends.
"""
import json
import math
import os
import sys

import rig
import witch_back as BK
import witch_front as F
import witch_side as S
from pixel import Canvas, check, limb, render
from rig import CELL_H, CELL_W, GROUND, OX, OY, SY, mirror

HERE = os.path.dirname(os.path.abspath(__file__))


def swap(rows, m):
    return ["".join(m.get(ch, ch) for ch in r) for r in rows]


# ------------------------------------------------------------------ legs and arms
def dress_leg(rows, legs, boot, sock=0):
    """A leg (front or back) with something on it: boot rows from the bottom, then a sock, then
    whatever covers the rest: None (bare), "tights" or "trousers"."""
    out, n = [], len(rows)
    for i, r in enumerate(rows):
        j = n - 1 - i
        if j < boot:
            r = "".join({"a": "K", "h": "K", "e": "L", "H": "L", "E": "K", "f": "L"}.get(c, c) for c in r)
            if j >= boot - 1 and boot > 3 and r[0] == ".":
                r = "K" + r[1:]                                            # the top of a wellington stands off a bit
        elif j < boot + sock:
            r = "".join({"a": "W", "h": "W", "e": "X", "H": "X", "E": "W"}.get(c, c) for c in r)
        elif legs == "tights":
            r = "".join({"a": "P", "h": "P", "e": "Q", "H": "Q", "E": "P"}.get(c, c) for c in r)
        elif legs:
            m = {"trousers": "ABC", "second": "PQR"}[legs]
            r = "".join({"a": m[1], "h": m[1], "e": m[2], "H": m[2], "E": m[1]}.get(c, c) for c in r)
            if r[0] == ".":
                r = m[0] + r[1:]
            if j == boot + sock and boot:
                r = r.replace(m[1], m[2])                                  # the turn-up
        else:
            r = "".join({"h": "a", "H": "e", "E": "a"}.get(c, c) for c in r)
        out.append(r)
    return out


def dress_arm(rows, sleeve, n, cuff=False, loose=False, keys="ABC"):
    """An arm in its sleeve: n rows of it (all but the hand, if it's long)."""
    out = []
    n = len(rows) - 2 if n == "long" else min(n, len(rows) - 1)
    for i, r in enumerate(rows):
        if i < n:
            m = {"a": keys[1], "e": keys[2]}
            if cuff and i == n - 1:
                m = {"a": "T", "e": "U"}
            r2 = "".join(m.get(c, c) for c in r)
            if loose:
                k = next(x for x, c in enumerate(r2) if c != ".")
                if k:
                    r2 = r2[:k - 1] + (keys[0] if not (cuff and i == n - 1) else "T") + r2[k:]
            r = r2
        out.append(r)
    return out


# ------------------------------------------------------------------ skirts
def skirt(c, cx, y0, n, top, flare, keys="ABC", sway="rest", folds=5, trim=0, pattern=None, back=0.0, straight=0, scallop=False, gradient=None):
    """Cloth hanging from the waist: n rows, `top` wide at the waist, `flare` wider with every
    row, lit from the left. `back` swings the hem out behind her (side on)."""
    n = n + {"lift": -1, "droop": 1}.get(sway, 0)
    flare = flare * {"lift": 1.25, "droop": .85}.get(sway, 1)
    back = back * {"lift": 1.7, "droop": .7}.get(sway, 1)
    for r in range(n):
        k = r / max(1, n - 1)
        spread = flare * max(0, r - straight)
        x0, x1 = cx - top / 2 - spread, cx + top / 2 + spread + back * k * k * n * .5
        a, b = math.ceil(x0 - .5), math.floor(x1 - .5)
        for x in range(a, b + 1):
            u = (x + .5 - x0) / (x1 - x0)
            f = (u * folds) % 1
            t = 1
            if u < .13 or (f < .24 and k > .3 and u < .62):
                t = 0
            if f > .74 and k > .16:
                t = 2
            if u > .87:
                t = 2
            ch = keys[t]
            if gradient:
                ch = gradient(k, u, t)
            if pattern:
                ch = pattern(x - a, r, u, k, t) or ch
            if trim and r >= n - trim:
                ch = "T" if t < 2 else "U"
            if scallop and r == n - 1 and f > .62:
                continue
            if 0 <= y0 + r < CELL_H and 0 <= x < CELL_W:
                c.g[y0 + r][x] = ch
    return n


# ------------------------------------------------------------------ the cuts: what each is made of
def T(*rows):
    return check([r for r in rows], "top")


# tops, front: 12 wide, from the neck down (rows 0-7 are down to the waist, 8-12 the hips)
HIPS_Q = [".PQQQQQQQR.".ljust(12, "."), ".PQQQQQQQQR.", ".PQQQQQQQQR.", ".PQQQRRQQRR.", ".PQR....PQR."]
HIPS_Q[0] = ".PQQQQQQQQR."
HIPS_B = swap(HIPS_Q, {"P": "A", "Q": "B", "R": "C"})
TOPS = {
    # a striped tee, with a bib and braces over it
    "dungarees": T("....eeee....", ".WWBeeeeBWX.", "..WBWWWWBX..", "..WBWWWWBX..", "..ABBBBBBC..", "..ABAVVBBC..", "..ABBBBBBC..", "..ABBBBBBC..", *HIPS_B),
    "coat": T("....TTTU....", ".ABTTTTTUBC.", "..ABBTUBBC..", "..ABBVCBBC..", "..ABBBCBBC..", "..ABBVCBBC..", "..ABBBCBBC..", "..ABBBCBBC.."),
    "slicker": T("....BBBC....", ".ABBBeeBBBC.", "..ABBBBBBC..", "..ABBBVBBC..", "..ABBBCBBC..", "..ABBBVBBC..", "..ABBBCBBC..", "..ABBBVBBC.."),
    "sundress": T("....eeee....", ".aaBaaaaBae.", "..AABBBBBC..", "..ABBBBBBC..", "..ABBBBBCC..", "..ABBBBBCC..", "..TTTTTTTU..", "..ABBBBBBC.."),
    "jumper": T("....AAAB....", ".ABBABABBBC.", "..ABABABBC..", "..TTTTTTTU..", "..ABABABBC..", "..WXWXWXWX..", "..ABABABBC..", "..CCCCCCCC.."),
    "pinafore": T("....WWWX....", ".WWWXWWXWWX.", "..WBWVWWBX..", "..WBBBBBBX..", "..ABBBBBBC..", "..ABBBBBBC..", "..CCCCCCCC..", "..ABBBBBBC.."),
    "pyjamas": T("....eeee....", ".ABTTeeTTBC.", "..ABBTTBBC..", "..ABTBCBBC..", "..ABBBCBTC..", "..ABBBVBBC..", "..TBBBCBBC..", "..ABBBCBBC..", *HIPS_B),
    "sailor": T("....eeee....", ".WQQeeeeQQX.", "..QQQeeQQR..", "..WQQTTQQX..", "..WWTTUUWX..", "..WWWTUWWX..", "..WWWWWWXX..", "..QQQQQQQR.."),
    "party": T("....eeee....", ".aaaeeeeaae.", "..ABAABABC..", "..ABBBBBBC..", "..ABBBBBCC..", "..ABBBBBCC..", "..TTTVVTTU..", "..ABBBBBBC.."),
    "butterfly": T("....eeee....", ".aaaaaaaaae.", "..IaaaaaaI..", "..IIIVVIII..", "..AIIVVIIC..", "..ABIVVIBC..", "..ABBVVBBC..", "..ABBBBBBC.."),
    "captain": T("....WWWX....", ".TTBWWWXBTU.", "..ABBWXBBC..", "..ABVBBVBC..", "..ABBBBBBC..", "..ABVBBVBC..", "..TTTTTTTU..", "..ABBBBBBC.."),
    "crystal": T("....eeee....", ".aaaaaaaaae.", "..AFaaaaFC..", "..ABFAABBC..", "..ABBFBBCC..", "..ABBBBBCC..", "..FBFBFBFB..", "..ABBBBBBC.."),
    "moon": T("....BBBC....", ".ABBTTTTBBC.", "..ABBVVBBC..", "..ABVVBBBC..", "..ABBVVBBC..", "..ABBBBBBC..", "..TTTTTTTU..", "..ABBBBBBC.."),
    "foxsuit": T("....BBBC....", ".ABBWWWWBBC.", "..ABWWWWBC..", "..ABWWWWXC..", "..ABWWWWXC..", "..ABWWWWXC..", "..ABWWWWXC..", "..ABWWWWXC..", ".ABBWWWWXBC.", ".ABBBWWXBBC.", ".ABBBBBBBBC.", ".ABBBCCBBCC.", ".ABC....ABC."),
    "harvest": T("....eeee....", ".WWWeeeeWWX.", "..WBWWWWBX..", "..ABBVVBBC..", "..ABVBBVBC..", "..ABBVVBBC..", "..CCCCCCCC..", "..ABBBBBBC.."),
    "blossom": T("....eeee....", ".aaaaaaaaae.", "..TaaaaaaT..", "..ATVAATBC..", "..ABBTBBBC..", "..ABBBBVBC..", "..FFVFFTFF..", "..ABBBBBBC.."),
    "hibiscus": T("....eeee....", ".aaTTaaaaae.", "..aaTTaaae..", "..AABTTUae..", "..ABBBBTTC..", "..ABBBBBCC..", "..TTFTTFTU..", "..ABBBBBBC.."),
    "rider": T("....WWWX....", ".ABTWVXTBBC.", "..ABTWTBBC..", "..ABBTBBBC..", "..ABBVCBBC..", "..ABBBCBBC..", "..ABBVCBBC..", "..ABBBCBBC.."),
    # white china, painted blue
    "china": T("....TTTU....", ".ABBTVTBBBC.", "..ABBTBBBC..", "..ABTBBTBC..", "..ABBBTBBC..", "..ABTBBBBC..", "..TTTTTTTU..", "..ABBBBBBC.."),
}
# from behind, most are the same without whatever's down the front
BACKS = {
    "dungarees": T("....eeee....", ".WWWWWWWWWX.", "..WBWWWWBX..", "..WWBWWBWX..", "..WWWBBWWX..", "..WWWBBWWX..", "..ABBBBBBC..", "..ABBBBBBC..", *HIPS_B),
    "sailor": T("....QQQR....", ".WQQQQQQQRX.", "..QQQQQQQR..", "..QWWWWWWR..", "..QQQQQQQR..", "..WWWWWWWX..", "..WWWWWWXX..", "..QQQQQQQR.."),
    "foxsuit": T("....BBBC....", ".ABBBBBBBBC.", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBBC..", ".ABBBBBBBBC.", ".ABBBBBBBBC.", ".ABBBBBBBBC.", ".ABBBCCBBCC.", ".ABC....ABC."),
    "party": T("....eeee....", ".aaaaaaaaae.", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBCC..", "..TTBBBBTT..", "..TTTVVTTT..", "..TTBVVBTT.."),
    "china": T("....TTTU....", ".ABBBBBBBBC.", "..ABBBBBBC..", "..ABBBBBBC..", "..ABBBBBBC..", "..TTBBBBTT..", "..TTTUTTTU..", "..TTBTUBTT.."),
}


def plain_back(rows):
    out = []
    for i, r in enumerate(rows):
        lit = "ABC" if any(ch in r for ch in "ABC") else None
        out.append("".join(("B" if ch in "VTUWXFI" and 2 < x < 9 and i > 0 and lit and i != 6 else ch) for x, ch in enumerate(r)) if lit else r)
    return out


def gingham(x, r, u, k, t):
    return "W" if (x // 2 + r // 2) % 2 == 0 and t < 2 else None


def stars(seed):
    return lambda x, r, u, k, t: "T" if (x * 7 + r * 11 + seed) % 23 == 0 and r > 0 else None


def ombre(k, u, t):
    """light at the waist to deep at the hem"""
    return ("AAB", "ABC", "BCC")[min(2, int(k * 2.4))][t] if k < .82 else ("F" if t < 2 else "C")


def petals(k, u, t):
    return ("IIB" if k < .14 else "ABC" if k < .72 else "BCC" if k < .86 else "III")[t]


def layers3(k, u, t):
    j = (k * 3) % 1
    return "T" if j < .22 and k > .1 else "ABC"[t]


CUTS = {
    "dungarees": dict(legs="trousers", boot=5, sleeve=3, keys="WWX"),
    "slicker": dict(legs=None, boot=6, sleeve="long", loose=True, skirt=dict(n=9, flare=.28, folds=3, straight=1, trim=0)),
    "sundress": dict(legs=None, boot=2, sleeve=0, skirt=dict(n=10, flare=.52, folds=5, trim=1)),
    "jumper": dict(legs="tights", boot=5, sleeve="long", loose=True, skirt=dict(n=8, flare=.36, folds=6, keys="FIV")),
    "coat": dict(legs="second", boot=6, sleeve="long", loose=True, cuff=True, skirt=dict(n=10, flare=.3, folds=3, trim=2, straight=1)),
    "pinafore": dict(legs=None, boot=3, sock=4, sleeve=3, loose=True, keys="WWX", skirt=dict(n=10, flare=.46, folds=5), apron=True),
    "pyjamas": dict(legs="trousers", boot=2, sleeve="long", loose=True, cuff=True),
    "sailor": dict(legs=None, boot=3, sock=4, sleeve=3, loose=True, keys="WWX", skirt=dict(n=8, flare=.44, folds=7, keys="PQR", trim=0, stripe="W")),
    "party": dict(legs=None, boot=2, sleeve=2, loose=True, skirt=dict(n=11, flare=.6, folds=6, gradient=layers3, scallop=True)),
    "butterfly": dict(legs=None, boot=2, sleeve=0, skirt=dict(n=11, flare=.5, folds=5, gradient=petals, scallop=True), wings=True),
    "captain": dict(legs="tights", boot=7, sleeve="long", loose=True, cuff=True, skirt=dict(n=11, flare=.3, folds=3, straight=1, trim=1), open=True),
    "crystal": dict(legs=None, boot=2, sleeve=0, skirt=dict(n=16, flare=.36, folds=6, gradient=ombre), glint="F"),
    "moon": dict(legs=None, boot=2, sleeve="long", loose=True, cuff=True, skirt=dict(n=16, flare=.3, folds=5, trim=1), stars=True, cape="PQR"),
    "foxsuit": dict(legs="trousers", boot=3, sleeve="long", loose=True, tail=True),
    "harvest": dict(legs=None, boot=5, sleeve=3, loose=True, keys="WWX", skirt=dict(n=12, flare=.48, folds=5, trim=1), leaves=True),
    "blossom": dict(legs=None, boot=2, sleeve=0, skirt=dict(n=17, flare=.42, folds=6, trim=1), flowers=True, cape="TFI"),
    "hibiscus": dict(legs=None, boot=2, sleeve=0, skirt=dict(n=13, flare=.5, folds=5, trim=1), flowers=True),
    "china": dict(legs=None, boot=3, sock=4, sleeve=3, loose=True, skirt=dict(n=12, flare=.54, folds=6, trim=1), china=True),
    "rider": dict(legs="second", boot=9, sleeve="long", loose=True, cuff=True, skirt=dict(n=6, flare=.32, folds=2, straight=1, trim=0)),
}


def patterned(cut, spec, pat):
    kw = {k: v for k, v in spec["skirt"].items() if k != "stripe"}
    ps = []
    if pat == "gingham":
        ps.append(gingham)
    if spec["skirt"].get("stripe"):
        ps.append(lambda x, r, u, k, t, s=spec["skirt"]["stripe"]: s if .74 < k < .9 else None)
    if spec.get("stars"):
        ps.append(stars(5))
    if spec.get("glint"):
        ps.append(lambda x, r, u, k, t: spec["glint"] if (x * 5 + r * 3) % 17 == 0 and k > .2 else None)
    if spec.get("flowers"):
        ps.append(lambda x, r, u, k, t: "V" if k > .35 and (x * 5 + r * 7) % 19 == 0 else "T" if k > .3 and (x * 5 + r * 7) % 19 in (5, 14) and t < 2 else "F" if k > .5 and (x * 3 + r * 11) % 29 == 0 else None)
    if spec.get("china"):                                                  # little blue flowers, and a border round the hem
        ps.append(lambda x, r, u, k, t: ("T" if x % 3 else "U") if .78 < k < .88 else None if k > .74 else {(0, 0): "V", (1, 0): "T", (6, 0): "T", (0, 1): "T", (0, 4): "T"}.get(((x + r // 5 * 3) % 7, (r - 2) % 5)))
    if spec.get("leaves"):
        ps.append(lambda x, r, u, k, t: ("V" if (x + r) % 3 else "F") if .55 < k < .75 and (x * 3 + r * 2) % 7 < 3 else None)
    if ps:
        kw["pattern"] = lambda *a: next((c for c in (p(*a) for p in ps) if c), None)
    return kw


# ------------------------------------------------------------------ wings, capes, tails
WING_F = check([          # her left, from the front (the other's its mirror), 14 wide: the inner edge is at the right
    "..IIII........",
    ".IABBBII......",
    "IABBVBBBI.....",
    "IABVTVBBBI....",
    "IBBBVBBBBCI...",
    ".IBBBBBBBCCI..",
    ".ICBBBBBCCCCI.",
    "..ICCBBCCCCCCI",
    "...IICCCCCCCII",
    "....IBBCCCCI..",
    "...IABBBCCI...",
    "...IBVBBCI....",
    "...IBBBCI.....",
    "....ICCI......",
    ".....II.......",
], "wing")
WING_F2 = check([         # folded in a bit, on the way down
    "..............",
    "....III.......",
    "...IABBII.....",
    "..IABVBBBI....",
    "..IBVTVBBCI...",
    "..IBBVBBBCCI..",
    "..ICBBBBCCCCI.",
    "...ICCBBCCCCCI",
    "....IICCCCCCII",
    ".....IBBCCCI..",
    "....IABBCCI...",
    "....IBVBCI....",
    "....IBBCI.....",
    ".....ICI......",
    "......I.......",
], "wing2")
WING_S = check([          # from the side: trailing out behind her (she faces left)
    "......IIII...",
    "....IIBBBAI..",
    "...IBBBVBBAI.",
    "..ICBBVTVBBI.",
    ".ICCBBBVBBI..",
    "ICCCCBBBBI...",
    "ICCCCCBBI....",
    ".IICCCCI.....",
    "..ICCBBBI....",
    "...ICBVBI....",
    "...ICBBI.....",
    "....III......",
], "side wing")
TAIL_S = check(["......BBB..", "....BBBBBB.", "...BBBBBBBB", "..CBBBBBBBB", ".CCBBBBBBWW", "CCCBBBBWWWW", "CCCCCBBWWWX", ".CCCCCWWWX.", "...CC.XXX.."], "tail")
TAIL_B = check(["....BB..", "...BBBB.", "..CBBBBB", ".CCBBBBB", ".CCBBBBB", ".CCCBBWW", "..CCWWWW", "...XWWW.", "....XX.."], "tail back")


def cape(c, cx, y0, n, w0, w1, keys, sway, back=0):
    n += {"lift": -1, "droop": 1}.get(sway, 0)
    out = {"lift": 1.8, "droop": .8}.get(sway, 1)
    for r in range(n):
        k = r / (n - 1)
        a, b = cx - w0 / 2 - (w1 - w0) / 2 * k * (1 if not back else .1), cx + w0 / 2 + (w1 - w0) / 2 * k + back * k * k * out
        for x in range(math.ceil(a - .5), math.floor(b - .5) + 1):
            u = (x + .5 - a) / (b - a)
            ch = keys[0] if u < .16 else keys[2] if u > .8 or (u * 4) % 1 > .74 else keys[1]
            if r == n - 1:
                ch = "T"
            if 0 <= y0 + r < CELL_H and 0 <= x < CELL_W:
                c.g[y0 + r][x] = ch


# ------------------------------------------------------------------ her, in one of them
def front(cut, p, pat=None, view="front"):
    spec, L = CUTS[cut], {}
    bob, sway = p.get("bob", 0), p.get("tails", "rest")
    c = L["body"] = Canvas(CELL_W, CELL_H)
    keys = spec.get("keys", "ABC")
    under, over = Canvas(CELL_W, CELL_H), Canvas(CELL_W, CELL_H)
    if spec.get("wings"):
        w, y = (WING_F2, OY + 18 + bob) if sway == "droop" else (WING_F, OY + 17 + bob)
        for rows, x in ((w, OX + 1), (mirror(w), OX + 17)):
            (under if view == "front" else over).stamp(rows, x, y)
    if spec.get("cape") and view == "front":
        cape(under, OX + 16, OY + 21 + bob, 21, 10, 21, spec["cape"], sway)
    L["under"], L["over"] = under, over
    raised = []
    over_legs = BK.LEGS if view == "back" else {}
    for side in "LR":
        name = p["leg" + side]
        rows = dress_leg(over_legs.get(name) or F.LEGS[name], spec["legs"], spec["boot"], spec.get("sock", 0))
        if side == "R":
            rows = mirror(rows)
        x = OX + F.LEG_X[side]
        if name in F.LEG_RISE:
            raised.append((rows, x, OY + F.HIP_Y + bob - (0 if name in over_legs else F.LEG_RISE[name])))
            continue
        c.stamp(rows, x, OY + 44 - p.get("lift", {}).get(side, 0) - len(rows) + 1)
    top = TOPS[cut] if view == "front" else BACKS.get(cut) or plain_back(TOPS[cut])
    c.stamp(top, OX + F.TORSO_X, OY + F.TORSO_Y + bob)
    for rows, x, y in raised:
        c.stamp(rows, x, y)
    if spec.get("skirt"):
        kw = patterned(cut, spec, pat)
        y0, cx = OY + 27 + bob, OX + 16
        n = skirt(c, cx, y0, kw.pop("n"), 8, sway=sway, **kw)
        if spec.get("open") and view == "front":                           # a coat that hangs open down the front
            for r in range(2, n):
                gap = 1 + (r > 5) + (r > 8)
                for x in range(cx - gap, cx + gap):
                    c.g[y0 + r][x] = "C" if r == 2 else "R" if x == cx and r > 4 else "Q" if x == cx + gap - 1 else "P"
        if cut in ("slicker", "coat") and view == "front":
            for r in range(n):
                c.g[y0 + r][cx] = "C"
            for r in (1, 4, 7):
                if r < n:
                    c.g[y0 + r][cx - 1] = "V"
        if spec.get("apron") and view == "front":
            for r in range(1, n - 2):
                for x in range(cx - 3 - (r > 3), cx + 3 + (r > 3)):
                    c.g[y0 + r][x] = "X" if x == cx + 2 + (r > 3) or r == n - 3 else "W"
            c.put([(cx - 2, y0 + 4), (cx + 1, y0 + 4)], "X")
        if spec.get("apron") and view == "back":
            c.put([(cx - 2, y0), (cx - 1, y0), (cx, y0), (cx + 1, y0), (cx - 3, y0 + 1), (cx + 2, y0 + 1), (cx - 1, y0 + 1), (cx, y0 + 1), (cx - 2, y0 + 2), (cx + 1, y0 + 2)], "W")
    arms = c if view == "front" else L.setdefault("arms", Canvas(CELL_W, CELL_H))
    for side in "LR":
        rows = dress_arm(F.ARMS[p["arm" + side]], True, spec["sleeve"], spec.get("cuff"), spec.get("loose"), keys)
        arms.stamp(mirror(rows) if side == "R" else rows, OX + F.ARM_X[side], OY + F.ARM_Y + bob)
    if view == "back":
        if spec.get("cape"):
            cape(L["over"], OX + 16, OY + 22 + bob, 20, 12, 22, spec["cape"], sway)
        if spec.get("tail"):
            L["over"].stamp(TAIL_B, OX + 15 + {"lift": 2, "droop": 0}.get(sway, 1), OY + 28 + bob - (2 if sway == "lift" else 0))
    elif spec.get("tail"):
        L["under"].stamp(TAIL_S, OX + 19, OY + 27 + bob - (2 if sway == "lift" else 0) + (1 if sway == "droop" else 0))
    return L


def _leg(c, hip, pose, far, spec):
    (kdx, kdy), (adx, ady), foot = S.LEG_POSES[pose]
    shape = S.FEET[foot]
    hx, hy = hip
    if pose in rig.PLANTED:
        ay = GROUND - (len(shape) - 1)
        ky = hy + round((ay - hy) * kdy / ady)
    else:
        ay, ky = hy + ady, hy + kdy
    knee, ankle = (hx + kdx, ky), (hx + adx, ay)
    sub = Canvas(c.w, c.h)
    m = {None: "ae", "tights": "PQ", "trousers": "BC", "second": "QR"}[spec["legs"]]
    thick = 1 if spec["legs"] in ("trousers", "second") else 0
    limb(sub, [(hx, hy), knee], [4 + thick], m[0], m[1])
    px = limb(sub, [knee, ankle], [3 + thick], m[0], m[1])
    boot = max(0, spec["boot"] - len(shape))
    for x, y in px:
        if 0 <= y < c.h and 0 <= x < c.w:
            if y > ankle[1] - 1 - boot:
                sub.g[y][x] = "L" if sub.g[y][x] == m[1] else "K"
            elif y > ankle[1] - 1 - boot - spec.get("sock", 0):
                sub.g[y][x] = "X" if sub.g[y][x] == m[1] else "W"
    sub.stamp(swap(shape, {"a": "K", "e": "L"}), ankle[0] - len(shape[0]) + 2, ankle[1])
    dark = {"a": "f", "e": "f", "A": "B", "B": "C", "P": "Q", "Q": "R" if spec["legs"] == "second" else "Q", "K": "L", "W": "X"}
    for y, row in enumerate(sub.g):
        for x, ch in enumerate(row):
            if ch != ".":
                c.g[y][x] = dark.get(ch, ch) if far else ch


def _arm(c, shoulder, pose, far, spec):
    (edx, edy), (hdx, hdy) = S.ARM_POSES[pose]
    sx, sy = shoulder
    keys = spec.get("keys", "ABC")
    sub = Canvas(c.w, c.h)
    n = spec["sleeve"]
    wide = 1 if spec.get("loose") else 0
    limb(sub, [(sx, sy), (sx + edx, sy + edy), (sx + hdx, sy + hdy)], [2, 2], "a", "e")
    if n:
        sleeve = Canvas(c.w, c.h)
        limb(sleeve, [(sx, sy), (sx + edx, sy + edy), (sx + hdx, sy + hdy)], [2 + wide, 2 + wide], keys[1], keys[2])
        for y, row in enumerate(sleeve.g):
            for x, ch in enumerate(row):
                if ch != ".":
                    d = math.hypot(x - sx, y - sy)
                    if d <= math.hypot(hdx, hdy) - .6 if n == "long" else d < n + .5:
                        last = n == "long" and spec.get("cuff") and d > math.hypot(hdx, hdy) - 1.8
                        sub.g[y][x] = ("T" if ch == keys[1] else "U") if last else ch
    hx, hy = sx + hdx, sy + hdy
    sub.put([(hx - 1, hy), (hx, hy), (hx - 1, hy + 1), (hx, hy + 1)], "a")
    sub.put([(hx + 1, hy), (hx + 1, hy + 1)], "e")
    dark = {"a": "f", "e": "f", "A": "B", "B": "C", "W": "X", "T": "U"}
    for y, row in enumerate(sub.g):
        for x, ch in enumerate(row):
            if ch != ".":
                c.g[y][x] = dark.get(ch, ch) if far else ch


def side_top(cut):
    """the front, turned: squeezed onto the side torso's shape, so every top doesn't need drawing twice"""
    rows, out = TOPS[cut], []
    for y, base in enumerate(S.TORSO[1:9]):
        src = rows[min(y + 1, 7)]
        xs = [i for i, ch in enumerate(base) if ch != "."]
        fs = [i for i, ch in enumerate(src) if ch != "."]
        line = ["."] * len(base)
        for i in xs:
            u = (i - xs[0]) / max(1, xs[-1] - xs[0])
            v = u * .78 if u < .72 else .56 + (u - .72) * 1.55                 # she's turned to the left: less of her right side
            line[i] = src[fs[min(len(fs) - 1, round(v * (len(fs) - 1)))]]
        out.append("".join(line))
    return out


def side(cut, p, pat=None):
    spec, L = CUTS[cut], {}
    bob, lean, sway = p.get("bob", 0), p.get("lean", 0), p.get("tails", "rest")
    c = L["body"] = Canvas(CELL_W, CELL_H)
    L["under"], L["over"] = Canvas(CELL_W, CELL_H), Canvas(CELL_W, CELL_H)
    if spec.get("cape"):
        cape(L["under"], 21 + lean, 25 + SY + bob, 20, 9, 12, spec["cape"], sway, back=5)
    if spec.get("wings"):
        L["mid"] = Canvas(CELL_W, CELL_H).stamp(WING_S if sway != "droop" else ["." * 13] + WING_S[:-1], 23 + lean, 19 + SY + bob)
    if spec.get("tail"):
        L["under"].stamp(TAIL_S, 24, 29 + SY + bob - (2 if sway == "lift" else 0) + (1 if sway == "droop" else 0))
    _arm(c, (21 + lean, 24 + SY + bob), p["armF"], True, spec)
    _leg(c, (20, 35 + SY + bob), p["legF"], True, spec)
    if not spec.get("skirt"):
        c.stamp(swap(S.TORSO, {"d": "B", "q": "A", "D": "C", "h": "B", "H": "B", "E": "C"}), S.TORSO_X, S.TORSO_Y + SY + bob)
    c.stamp(["...ff......"], S.TORSO_X, S.TORSO_Y + SY + bob)
    c.stamp(side_top(cut), S.TORSO_X, S.TORSO_Y + SY + bob + 1)
    if not spec.get("skirt"):
        hips = [r[:11] for r in S.TORSO[8:]]
        c.stamp(swap(hips, {"d": "B", "D": "C"}), S.TORSO_X, S.TORSO_Y + SY + bob + 8)
        if cut == "foxsuit":
            c.stamp(["WWWW", "WWWW", ".WWX"], S.TORSO_X + 1, S.TORSO_Y + SY + bob + 7)
    if spec.get("skirt"):
        _leg(c, (17, 35 + SY + bob), p["legN"], False, spec)
        kw = patterned(cut, spec, pat)
        y0, cx = 30 + SY + bob, 19.5
        n = kw.pop("n") - 1
        kw["flare"] *= .8
        n = skirt(c, cx, y0, n, 9, sway=sway, back=.5 if n < 12 else .42, **kw)
        if spec.get("apron"):
            for r in range(1, n - 2):
                for x in range(14 - r // 4, 19 - (r > 5)):
                    if c.g[y0 + r][x] != ".":
                        c.g[y0 + r][x] = "X" if x == 18 - (r > 5) or r == n - 3 else "W"
        if cut in ("slicker", "coat"):
            for r in (1, 4, 7):
                if r < n:
                    c.put([(15 - r // 5, y0 + r)], "V")
    else:
        _leg(c, (17, 35 + SY + bob), p["legN"], False, spec)
    _arm(c, (16 + lean, 24 + SY + bob), p["armN"], False, spec)
    return L


# ------------------------------------------------------------------ for her head: the rows, and where from the head's corner
HEADS = {
    "souwester": {"front": (["......AAAABBB.......", "....AABBBBBBBBC.....", "...ABBBBCBBBBBBC....", "...ABBBBCBBBBBBC....", "..CCCCCCCCCCCCCCC...", ".AABBBBBBBBBBBBBCC..", "AABBBBBBBBBBBBBBBCC.", ".CCCCCCCCCCCCCCCCC.."], 0, -3),
                  "side": ([".......AAABBBB.......", ".....AABBBBBBBC......", "....ABBBBCBBBBBC.....", "....ABBBBCBBBBBC.....", "...CCCCCCCCCCCCCC....", "..AABBBBBBBBBBBBBCC..", ".AABBBBBBBBBBBBBBBBCC", "..CCCCCCCCCCCCCCCCCCC"], 0, -3)},
    "straw": {"front": (["......AAABBB........", ".....AABABABC.......", "....ABABABABBC......", "....TTTTTTTTTU......", ".AABABABABABABABCC..", "AABABABABABABABABBCC", ".CCCCCCCCCCCCCCCCCC."], 0, -3),
              "side": ([".......AAABBB........", "......AABABABC.......", ".....ABABABABBC......", ".....TTTTTTTTTU......", ".AABABABABABABABBCC..", "AABABABABABABABABBBCC", ".CCCCCCCCCCCCCCCCCC.."], 0, -3)},
    "beret": {"front": ([".........C..........", ".....AABBBBBBB......", "...AABBBBBBBBBBBC...", "..ABBBBBBBBBBBBBBC..", "..BBBBBBBBBBBBBBCC..", "...CCCCCCCCCCCCC...."], 0, -3),
              "side": (["..........C..........", "......AABBBBBBB......", "....AABBBBBBBBBBBC...", "...ABBBBBBBBBBBBBBC..", "...BBBBBBBBBBBBBBCC..", "....CCCCCCCCCCCCC...."], 0, -3)},
    "bobble": {"front": (["........WWW.........", ".......WWWWX........", "........WXX.........", "......AABBBB........", "....AABBCBBCBB......", "...AABBCBBBCBBBC....", "...ABBBCBBBCBBBC....", "..WWXWWXWWXWWXWWX...", "..WXWWXWWXWWXWWXX..."], 0, -5),
               "side": ([".........WWW.........", "........WWWWX........", ".........WXX.........", ".......AABBBB........", ".....AABBCBBCBB......", "....AABBCBBBCBBBC....", "....ABBBCBBBCBBBC....", "...WWXWWXWWXWWXWWX...", "...WXWWXWWXWWXWWXX..."], 0, -5)},
    "kerchief": {"front": (["......AABBBBB.......", "....AAWBBWBBBBC.....", "...AWBBBBBBWBBBC....", "..ABBBBWBBBBBBBBC...", "..CCCCCCCCCCCCCCC..."], 0, 0),
                 "side": ([".......AABBBBB.......", ".....AAWBBWBBBBC.....", "....AWBBBBBBWBBBC....", "...ABBBBWBBBBBBBBCC..", "...CCCCCCCCCCCCCCBBC.", "................CBBC.", "..................C.."], 0, 0)},
    "nightcap": {"front": ([".........AABBB......", ".......AABBTBBBB....", "......ABTBBBBBBBC...", ".....ABBBBBTBBBCBC..", "....ABBTBBBBBBC.CBC.", "...WWWWWWWWWWWWX.CWW", "...WXWWXWWXWWXWX.WWX", "..................X."], 0, -4),
                 "side": (["..........AABBB......", "........AABBTBBBB....", ".......ABTBBBBBBBC...", "......ABBBBBTBBBCBC..", ".....ABBTBBBBBBC.CBC.", "....WWWWWWWWWWWWX.CWW", "....WXWWXWWXWWXWX.WWX", "...................X."], 0, -4)},
    "sailor": {"front": (["......WWWWWWW.......", ".....WWWWWWWWX......", "...WWWWWWWWWWWWX....", "...QQQQQQQQQQQQR....", "...WWWWWWWWWWWXX...."], 0, -2),
               "side": ([".......WWWWWWW.......", "......WWWWWWWWX......", "....WWWWWWWWWWWWX....", "....QQQQQQQQQQQQRQ...", "....WWWWWWWWWWWXX.RQ."], 0, -2)},
    "bow": {"front": (["..........TT...TT...", ".........TTUU.UTTU..", ".........TTTTVTTTU..", ".........TTUU.UTTU..", "..........TU...TU..."], 0, -1),
            "side": (["...........TT...TT...", "..........TTUU.UTTU..", "..........TTTTVTTTU..", "..........TTUU.UTTU..", "...........TU...TU..."], 0, -1)},
    "feelers": {"front": (["...VV........VV.....", "...VV........VV.....", "....I........I......", ".....I......I.......", ".....I......I.......", "......I....I........", "....TVTFTVTFTV......"], 0, -5),
                "side": (["....VV.......VV......", "....VV.......VV......", ".....I.......I.......", "......I.....I........", "......I.....I........", ".......I...I.........", ".....TVTFTVTFTV......"], 0, -5)},
    "captain": {"front": (["......WWWWWWWWW.....", "....WWWWWWWWWWWWX...", "...WWWWWWVVWWWWWWX..", "....BBBBVVVVBBBBC...", "....TTTTTVVTTTTTU...", "...CCCCCCCCCCCCCCC..", "....LLLLLLLLLLLLL..."], 0, -4),
                "side": ([".......WWWWWWWWWW....", ".....WWWWWWWWWWWWX...", "....WWWWVVWWWWWWWWX..", ".....BBVVVVBBBBBBC...", "....TTTTVVTTTTTTTU...", "..CCCCCCCCCCCCCC.....", ".LLLLLLLL............"], 0, -4)},
    "icicles": {"front": ([".........F..........", ".........A..........", "......F.FAB.F.......", "......A.ABB.A.......", "....F.AB.B.AB.F.....", "....ABABFBFABAB.....", "....TTTTTTTTTTU....."], 0, -4),
                "side": (["..........F..........", "..........A..........", ".......F.FAB.F.......", ".......A.ABB.A.......", ".....F.AB.B.AB.F.....", ".....ABABFBFABAB.....", ".....TTTTTTTTTTU....."], 0, -4)},
    "moon": {"front": (["........VVV.........", ".......VVV..........", "......VVV...........", "......VVV...V.......", "...V..VVVV.VV.V.....", ".......VVVVV........", "....TTTTTTTTTTU....."], 0, -4),
             "side": ([".........VVV.........", "........VVV..........", ".......VVV...........", ".......VVV...V.......", "....V..VVVV.VV.V.....", "........VVVVV........", ".....TTTTTTTTTTU....."], 0, -4)},
    "foxhood": {"front": (["..II..........II....", ".IBBI........IBBI...", ".IBWBI......IBWBI...", ".ABWWBBBBBBBBWWBC...", ".ABBBBBBBBBBBBBBC...", "ABBBBBBBBBBBBBBBBC..", "ABBBBWWWWWWWWBBBBC..", "ABB...........BBBC..", "ABB............BBC..", "ABB............BBC..", "ABB............BBC..", "ABB............BBC..", ".ABB..........BBC...", ".ABBB........BBBC...", "..ABBBB....BBBBC...."], 0, -3),
                "side": (["......II.....II......", ".....IBBI...IBBI.....", ".....IBWBI..IBWBI....", "....ABWWBBBBBWWBBC...", "...ABBBBBBBBBBBBBBC..", "..ABBBBBBBBBBBBBBBC..", "..ABBWWWWWWBBBBBBBBC.", "..ABW......WBBBBBBBC.", "..AB........BBBBBBBC.", "..............BBBBBC.", "..............BBBBBC.", "..............BBBBBC.", "..............BBBBC..", "..............BBBC...", "............BBBBC...."], 0, -3)},
    "wheat": {"front": (["..V...V...V..V......", "...V.VV.V.VV.V..V...", "...VVVFVVVFVVV.V....", "..VTVVVTVVVTVVVV....", "..FVVTFVVTFVVTVF...."], 0, -1),
              "side": (["...V...V...V..V......", "....V.VV.V.VV.V..V...", "....VVVFVVVFVVV.V....", "...VTVVVTVVVTVVVV....", "...FVVTFVVTFVVTVF...."], 0, -1)},
    "blossom": {"front": ([".......TT...........", "...TT.TVVT.TT..TT...", "..TVVTTVVTTVVTTVVT..", "..TVVTFTTFTVVTTVVT..", "...TTF.FFF.TTF.TT..."], 0, -1),
                "side": (["........TT...........", "....TT.TVVT.TT..TT...", "...TVVTTVVTTVVTTVVT..", "...TVVTFTTFTVVTTVVT..", "....TTF.FFF.TTF.TT..."], 0, -1)},
    "hibiscus": {"front": (["............TT.TT...", "........II.TTTUTTT..", "......IIIIITTUVUTT..", ".........IITTVVUTT..", "..........TTTUTTU...", "...........TT.TU...."], 0, -1),
                 "side": ([".............TT.TT...", ".........II.TTTUTTT..", ".......IIIIITTUVUTT..", "..........IITTVVUTT..", "...........TTTUTTU...", "............TT.TU...."], 0, -1)},
    "teacup": {"front": (["....TTTTTTTTT.......", "...TWVVVVVVVWU......", "...WTTTTTTTTTXWWX...", "...WWWWWWWWWXX..X...", "....WTWWTWWTXWWX....", ".....WWTTTWXX.......", "......WWWWXX........", "..TWWWWWWWWWWWWXU...", "....XXXXXXXXXXX....."], 0, -6),
               "side": ([".....TTTTTTTTT.......", "....TWVVVVVVVWU......", "....WTTTTTTTTTXWWX...", "....WWWWWWWWWXX..X...", ".....WTWWTWWTXWWX....", "......WWTTTWXX.......", ".......WWWWXX........", "...TWWWWWWWWWWWWXU...", ".....XXXXXXXXXXX....."], 0, -6)},
    "ridercap": {"front": (["........TT..........", "......FFIIII........", "....FFIIIIIIII......", "...FIIIIIIIIIIL.....", "...FIIIIIIIIIIL.....", "...IIIIIIIIIIIL.....", "...LLLLLLLLLLLLL....", "....KKKKKKKKKKK....."], 0, -4),
                 "side": ([".........TT..........", ".......FFIIII........", ".....FFIIIIIIII......", "....FIIIIIIIIIIL.....", "....FIIIIIIIIIIL.....", "....IIIIIIIIIIIL.....", "..LLLLLLLLLLLLLL.....", "KKKKKKKK............."], 0, -4)},
}
for _k, _v in HEADS.items():
    for _s in ("front", "side"):
        w = max(map(len, _v[_s][0]))
        _v[_s] = ([r.ljust(w, ".") for r in _v[_s][0]],) + tuple(_v[_s][1:])
FOXBACK = check(["....II........II......", "...IBBI......IBBI.....", "...IBBBI....IBBBI.....", "...ABBBBBBBBBBBBC.....", "..ABBBBBBBBBBBBBBC....", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", ".ABBBBBBBBBBBBBBBBC...", "..ABBBBBBBBBBBBBBC....", "..ABBBBBBBBBBBBBBC....", "...ABBBBBBBBBBBBC.....", "....CBBBBBBBBBBC......", ".....CCBBBBBBCC.......", ".......CCCCCC........."], "fox hood, back")


def head(hat, view, p):
    """the hat's own layer, in the cell"""
    c = Canvas(CELL_W, CELL_H)
    bob = p.get("bob", 0)
    hb = bob + p.get("head", 0)
    lift = -1 if bob <= -3 and hat != "foxhood" else 0
    if view == "back":
        hx, hy = OX + BK.HAIR_X, OY + BK.HAIR_Y + hb
        if hat == "foxhood":
            c.stamp(FOXBACK, hx + 1, hy - 3)
            return c
        rows, dx, dy = HEADS[hat]["front"]
        plain = {"captain": {"V": "B"}, "moon": {}, "icicles": {}}.get(hat, {})
        w = len(rows[0])
        c.stamp([r[::-1] for r in swap(rows, plain)], hx + 2 - dx + (22 - w) // 2 - 1, hy + dy - 1 + lift)
        return c
    rows, dx, dy = HEADS[hat]["front" if view == "front" else "side"]
    hx, hy = (OX + F.HEAD_X, OY + F.HEAD_Y + hb) if view == "front" else (S.HEAD_X + p.get("lean", 0), S.HEAD_Y + SY + hb)
    c.stamp(rows, hx + dx, hy + dy + lift)
    return c


# ------------------------------------------------------------------ the outfits: a cut, a hat, and what colours
def pal(main, second=None, trim=None, boots=None, linen=((255, 250, 240), (222, 212, 220)), V=None, F=None, I=None):
    out = dict(zip("ABC", main))
    for keys, cs in (("PQR", second), ("TU", trim), ("KL", boots), ("WX", linen)):
        if cs:
            out.update(zip(keys, cs))
    for k, c in (("V", V), ("F", F), ("I", I)):
        if c:
            out[k] = c
    return out


DENIM = ((146, 178, 222), (104, 140, 196), (74, 104, 160))
MUSTARD = ((250, 210, 112), (228, 172, 66), (184, 128, 48))
YELLOW = ((255, 236, 130), (250, 206, 70), (214, 156, 46))
RED = ((250, 138, 124), (222, 80, 82), (172, 52, 70))
ROSE = ((255, 196, 212), (240, 146, 176), (202, 102, 144))
LILAC = ((226, 206, 255), (186, 156, 236), (142, 112, 200))
SKY = ((200, 232, 255), (142, 196, 244), (98, 150, 214))
MINT = ((206, 244, 220), (148, 214, 180), (100, 168, 142))
SAGE = ((176, 204, 146), (128, 166, 110), (90, 126, 88))
CREAM = ((255, 250, 236), (244, 230, 206), (214, 192, 170))
NAVY = ((98, 116, 180), (62, 76, 138), (42, 52, 104))
NIGHT = ((98, 94, 176), (62, 58, 132), (42, 38, 98))
BROWN = ((188, 134, 96), (148, 98, 72), (110, 70, 58))
INKY = ((110, 104, 134), (74, 68, 98), (50, 44, 70))
GOLD = ((255, 218, 104), (214, 156, 56))
TAN = ((186, 124, 84), (134, 84, 62))
DARK = ((92, 74, 92), (62, 48, 68))
GREENW = ((104, 170, 112), (68, 124, 88))
FITS = {
    # Pearl's: bought
    "dungarees": ("Dungarees", "dungarees", None, pal(DENIM, V=(250, 214, 90), boots=((226, 84, 84), (172, 54, 68)))),
    "dungarees_mustard": ("Mustard dungarees", "dungarees", None, pal(MUSTARD, V=(255, 250, 236), boots=GREENW)),
    "slicker": ("Yellow raincoat", "slicker", "souwester", pal(YELLOW, V=(140, 92, 56), boots=((246, 110, 96), (196, 70, 76)))),
    "sundress": ("Sundress", "sundress", "straw", dict(pal(((255, 246, 190), (252, 222, 120), (222, 176, 80)), trim=((255, 255, 250), (226, 214, 214)), boots=TAN))),
    "sundress_sky": ("Blue sundress", "sundress", "straw", pal(SKY, trim=((255, 255, 250), (214, 218, 232)), boots=TAN)),
    "jumper": ("Cosy jumper", "jumper", "beret", pal(MUSTARD, second=((104, 82, 96), (78, 60, 78), (58, 44, 62)), trim=((255, 246, 226), (222, 204, 186)), boots=TAN, F=SAGE[0], I=SAGE[1], V=SAGE[2])),
    "jumper_rose": ("Pink jumper", "jumper", "beret", pal(ROSE, second=((250, 240, 236), (222, 206, 214), (190, 174, 190)), trim=((255, 250, 244), (228, 210, 214)), boots=DARK, F=INKY[0], I=INKY[1], V=INKY[2])),
    "coat": ("Winter coat", "coat", "bobble", pal(RED, second=INKY, trim=((255, 252, 246), (222, 214, 226)), boots=TAN, V=(250, 206, 96))),
    "coat_forest": ("Green winter coat", "coat", "bobble", pal(SAGE, second=BROWN, trim=((255, 250, 236), (222, 208, 196)), boots=TAN, V=(250, 206, 96))),
    "pinafore": ("Gingham pinafore", "pinafore", "kerchief", pal(RED, boots=TAN, V=(222, 80, 82)), "gingham"),
    "pyjamas": ("Star pyjamas", "pyjamas", "nightcap", pal(LILAC, trim=((255, 240, 170), (232, 200, 120)), boots=((255, 196, 212), (222, 146, 176)), V=(255, 250, 240))),
    "sailor": ("Sailor dress", "sailor", "sailor", pal(NAVY, second=NAVY, trim=((238, 92, 96), (184, 58, 76)), boots=DARK)),
    "party": ("Party dress", "party", "bow", pal(ROSE, trim=((255, 240, 246), (236, 204, 224)), boots=((240, 146, 176), (196, 100, 140)), V=(255, 214, 110))),
    "party_lilac": ("Lilac party dress", "party", "bow", pal(LILAC, trim=((250, 244, 255), (218, 206, 240)), boots=((186, 156, 236), (142, 112, 200)), V=(255, 214, 110))),
    # never sold: earned
    "butterfly": ("Butterfly dress", "butterfly", "feelers", pal(((255, 214, 120), (250, 160, 70), (224, 104, 62)), trim=((255, 250, 220), (240, 220, 180)), boots=((92, 62, 84), (64, 42, 64)), V=(255, 240, 180), F=(140, 200, 110), I=(84, 50, 78))),
    "captain": ("Captain’s coat", "captain", "captain", pal(NAVY, second=((255, 252, 244), (220, 214, 226), (190, 184, 204)), trim=GOLD, boots=DARK, V=(255, 218, 104))),
    "crystal": ("Crystal gown", "crystal", "icicles", pal(((206, 240, 255), (140, 204, 246), (104, 148, 222)), trim=((236, 240, 255), (184, 196, 236)), boots=((206, 240, 255), (140, 180, 236)), F=(248, 254, 255))),
    "moon": ("Moonlight robe", "moon", "moon", pal(NIGHT, second=((126, 112, 206), (90, 78, 168), (62, 54, 130)), trim=((255, 238, 160), (222, 190, 110)), boots=((98, 94, 176), (62, 58, 132)), V=(255, 246, 200))),
    "foxsuit": ("Fox suit", "foxsuit", "foxhood", pal(((255, 184, 108), (246, 138, 62), (208, 96, 48)), boots=((112, 66, 66), (80, 44, 54)), I=(92, 50, 58))),
    "harvest": ("Harvest dress", "harvest", "wheat", pal(((236, 150, 88), (206, 106, 62), (160, 74, 56)), trim=((250, 206, 110), (212, 156, 66)), boots=TAN, V=(252, 214, 110), F=(136, 172, 88))),
    "blossom": ("Everbloom gown", "blossom", "blossom", pal(((226, 248, 226), (180, 224, 188), (130, 184, 156)), trim=((255, 206, 226), (240, 160, 194)), boots=((240, 160, 194), (200, 116, 160)), V=(255, 236, 150), F=(250, 170, 206), I=(222, 128, 178))),
    "hibiscus": ("Hibiscus dress", "hibiscus", "hibiscus", pal(((150, 236, 224), (88, 206, 204), (54, 158, 176)), trim=((255, 150, 178), (232, 92, 140)), boots=TAN, V=(255, 232, 120), F=(255, 206, 220), I=(92, 178, 98))),
    "china": ("Tea dress", "china", "teacup", pal(((255, 255, 255), (238, 243, 253), (202, 214, 240)), trim=((92, 134, 220), (62, 92, 178)), boots=((92, 134, 220), (62, 92, 178)), linen=((255, 255, 255), (206, 214, 238)), V=(240, 176, 84))),
    "rider": ("Show jacket", "rider", "ridercap", pal(RED, second=((255, 252, 240), (238, 226, 210), (206, 190, 184)), trim=((255, 218, 104), (214, 156, 56)), boots=((84, 66, 88), (54, 42, 62)), V=(255, 218, 104), F=(112, 126, 190), I=(66, 78, 140))),
}


def layers(fit, view, p):
    """(under, body, arms, hat, over) for a frame"""
    name, cut, hat, colours, *pat = FITS[fit]
    L = side(cut, p, *pat) if view == "side" else front(cut, p, *pat, view="front" if view == "down" else "back")
    if hat:
        L["hat"] = head(hat, {"down": "front", "side": "side", "up": "back"}[view], p)
    return L


# ------------------------------------------------------------------ for the game
def export(path):
    """wild/fits.json. Every different picture once, cropped, as "<width>|<runs of keys>"; then for
    each cut and each hat, frame by frame, which picture goes where:
      cuts: {cut: {anim: [[[layer, picture, x, y], ...] a frame]}}   hats: {hat: {anim: [[picture, x, y] a frame]}}
      fits: {id: {n: name, cut, hat, c: {key: colour}}}   hoods: the hats that go right over her hair"""
    from export import rle
    grids, at = [], {}

    def put(c):
        rows = c.rows() if c else []
        ys = [y for y, r in enumerate(rows) if r.strip(".")]
        if not ys:
            return None
        x0 = min(len(r) - len(r.lstrip(".")) for r in rows if r.strip("."))
        x1 = max(len(r.rstrip(".")) for r in rows)
        g = f"{x1 - x0}|" + rle([r[x0:x1] for r in rows[ys[0]:ys[-1] + 1]])
        if g not in at:
            at[g] = len(grids)
            grids.append(g)
        return [at[g], x0, ys[0]]

    of = {}
    for name, cut, hat, colours, *pat in FITS.values():
        assert of.setdefault(cut, pat) == pat, f"{cut}: one pattern to a cut"
    cuts, hats = {}, {}
    for (view, kind), cycle in rig.CYCLES.items():
        anim = f"{view}_{kind}"
        for cut, pat in of.items():
            out = cuts.setdefault(cut, {})[anim] = []
            for p in cycle:
                L = side(cut, p, *pat) if view == "side" else front(cut, p, *pat, view="front" if view == "down" else "back")
                out.append([[k] + g for k, g in ((k, put(c)) for k, c in L.items()) if g])
        for hat in HEADS | {"foxhood": 0}:
            hats.setdefault(hat, {})[anim] = [put(head(hat, {"down": "front", "side": "side", "up": "back"}[view], p)) for p in cycle]
    fits = {k: {"n": f[0], "cut": f[1], "hat": f[2], "c": {ch: list(c) for ch, c in f[3].items()}} for k, f in FITS.items()}
    with open(path, "w") as f:
        json.dump({"hoods": sorted(HAIRY), "grids": grids, "cuts": cuts, "hats": hats, "fits": fits}, f, separators=(",", ":"), ensure_ascii=False)
    print(len(fits), "outfits,", len(cuts), "cuts,", len(hats), "hats,", len(grids), "pictures,", os.path.getsize(path), "bytes")


HAIRY = {"foxhood"}                                  # what goes right over her hair (the rest of it's tucked in)


def her(fit, view, p, hat=True):
    """a whole frame of her in it, as a picture"""
    import palette
    base = rig.VIEWS[view](p)
    L = layers(fit, view, p)
    colours = dict(palette.build(), **FITS[fit][3])
    look = dict(rig.DEFAULT_LOOK, hat=False)
    out = Canvas(CELL_W, CELL_H)
    st = lambda c: c and out.stamp(c.rows(), 0, 0)
    st(L.get("under"))
    hood = hat and FITS[fit][2] in HAIRY
    for name, c in base.items():
        if not rig.enabled(name, look) or (hood and name.startswith("hairback")):
            continue
        if name == "body":
            st(L.get("mid"))
        st(L.get(name) if name in ("body", "arms") else c)
    if view == "up" and FITS[fit][2] in HAIRY and hat:
        st(L.get("hat")); st(L.get("over"))
    else:
        st(L.get("over"))
        if hat:
            st(L.get("hat"))
    return render(out.rows(), colours)


def look(path, only=None):
    from PIL import Image, ImageDraw
    Z = 4
    ids = [k for k in FITS if not only or k in only]
    frames = [("down", 0, "idle"), ("side", 0, "idle"), ("up", 0, "idle"), ("down", 3, "walk"), ("side", 3, "walk"), ("side", 0, "walk")]
    per = 2
    w, h = CELL_W * Z * len(frames) + 20, CELL_H * Z + 4
    T_ = Image.new("RGB", (w * per, h * math.ceil(len(ids) / per)), (150, 196, 122))
    d = ImageDraw.Draw(T_)
    for i, k in enumerate(ids):
        x, y = i % per * w, i // per * h
        for j, (v, f, a) in enumerate(frames):
            im = her(k, v, rig.CYCLES[(v, a)][f]).resize((CELL_W * Z, CELL_H * Z), 0)
            T_.paste(im, (x + j * CELL_W * Z, y), im)
        d.text((x + 4, y + 2), k, fill=(0, 0, 0))
    T_.save(path)
    print(path, T_.size)


def walk(path, fit, Z=9):
    from PIL import Image
    T_ = Image.new("RGB", (CELL_W * Z * 8, CELL_H * Z * 3), (150, 196, 122))
    for y, v in enumerate(("down", "side", "up")):
        for i, p in enumerate(rig.CYCLES[(v, "walk")]):
            im = her(fit, v, p).resize((CELL_W * Z, CELL_H * Z), 0)
            T_.paste(im, (i * CELL_W * Z, y * CELL_H * Z), im)
    T_.save(path)


if __name__ == "__main__":
    if "--look" in sys.argv:
        i = sys.argv.index("--look")
        look(sys.argv[i + 1], sys.argv[i + 2:])
    elif "--walk" in sys.argv:
        i = sys.argv.index("--walk")
        walk(*sys.argv[i + 1:i + 3])
    else:
        export(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "game", "zone", "wild", "fits.json"))
