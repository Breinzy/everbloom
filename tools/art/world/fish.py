"""Fish: every species as a little pixel sprite, head to the right, in two
one sprite each (the game swings the tail as they swim).

Most bodies are built from a few numbers (length, depth above and below the
spine, where the head is deepest, how blunt the snout is, the tail and the
fins), then outlined and shaded by the same rules, so the whole roster reads
as one set. Markings (bars, spots, stripes) are painted on top by position
along the body (u: 0 at the tail joint, 1 at the snout) and down it (v: 0 at
the back, 1 at the belly). The few that aren't fish-shaped (the crab, the
seahorse, the ray) are drawn by hand.

    python3 -m world.fish OUT.png [ZOOM]     a contact sheet of every fish
"""
import math
import sys

from pixel import check, render, zoom

K = (40, 28, 36)
EYE_W = (255, 255, 255)


def _profile(u, peak, q):
    p = math.log(.5) / math.log(peak)
    return math.sin(math.pi * u ** p) ** q


def body(spec):
    """The keyed grid for a built fish."""
    L, TL = spec["L"], spec["TL"]
    top, bot, ph = spec["top"], spec["bot"], spec.get("ph", 1)
    snout_t, snout_b = spec.get("snout", (1, 1))
    peak, q = spec.get("peak", .55), spec.get("q", .8)
    dorsal, anal = spec.get("dorsal"), spec.get("anal")
    fh = max([0] + [f[2] for f in (dorsal,) if f])
    ah = max([0] + [f[2] for f in (anal,) if f])
    ts = spec["TS"]
    w = TL + L + 2
    cy = 1 + fh + max(top, ts) + 1
    h = cy + max(bot, ts) + ah + 3
    g = [["."] * w for _ in range(h)]
    x0 = 1 + TL                                   # first body column
    cols = {}
    for i in range(L):
        u = (i + .5) / L
        f = _profile(u, peak, q)
        bt = snout_t * u + ph * (1 - u)
        bb = snout_b * u + ph * (1 - u)
        ht = bt + (top - bt) * f
        hb = bb + (bot - bb) * f
        y0, y1 = cy - round(ht), cy + round(hb)
        cols[x0 + i] = [y0, y1, u]
    # round the nose: past the deepest point the outline only closes in, and
    # the very tip loses its corners
    xs = sorted(cols)
    deep = max(xs, key=lambda x: cols[x][1] - cols[x][0])
    for a, b in zip(xs, xs[1:]):
        if a >= deep:
            cols[b][0] = max(cols[b][0], cols[a][0])
            cols[b][1] = min(cols[b][1], cols[a][1])
    tip = cols[xs[-1]]
    if tip[1] - tip[0] >= 2 and spec.get("round_nose", True):
        tip[0] += 1
        if tip[1] - tip[0] >= 2:
            tip[1] -= 1
    for x, (y0, y1, u) in cols.items():
        for y in range(y0, y1 + 1):
            g[y][x] = "2"
    # the tail: from the joint out to its tip, with its own shape
    kind = spec.get("tail", "fork")
    for j in range(TL):
        x = x0 - 1 - j
        v = (j + 1) / TL
        if kind == "point":
            half = ph * (1 - v) + .2
        elif kind == "round":
            half = ph + (ts - ph) * math.sin(min(1, v * 1.3) * math.pi / 2)
            if v > .7:
                half -= (v - .7) / .3 * (ts - ph) * .9
        else:
            half = ph + (ts - ph) * v ** 1.1
        c = cy
        ya, yb = c - round(half), c + round(half)
        for y in range(ya, yb + 1):
            if kind == "fork":
                notch = (v - (1 - spec.get("fork", .45))) / spec.get("fork", .45)
                if notch > 0 and abs(y - c) < notch * half * .8:
                    continue
            g[y][x] = "T"
    # fins
    for fin, side in ((dorsal, -1), (anal, 1)):
        if not fin:
            continue
        for a, b, hgt, *rest in [fin]:
            rake = rest[0] if rest else .3
            for x, (y0, y1, u) in cols.items():
                if not (a <= u <= b):
                    continue
                k = (u - a) / (b - a)
                k = k / rake if k < rake else (1 - k) / (1 - rake)
                n = round(hgt * min(1, k))
                for d in range(1, n + 1):
                    y = y0 - d if side < 0 else y1 + d
                    if g[y][x] == ".":
                        g[y][x] = "f"
    for extra in spec.get("fins", []):          # odd fins: (u, side, length) a little spike
        u, side, n = extra
        x = x0 + int(u * L)
        y0, y1, _ = cols[x]
        for d in range(1, n + 1):
            y = y0 - d if side < 0 else y1 + d
            xx = x - (d - 1) // 2
            if g[y][xx] == ".":
                g[y][xx] = "f"
    # shade the body: dark back, middle, light belly
    for x, (y0, y1, u) in cols.items():
        span = max(1, y1 - y0)
        for y in range(y0, y1 + 1):
            v = (y - y0) / span
            g[y][x] = "1" if v < spec.get("back", .3) else "3" if v > spec.get("belly", .64) else "2"
        if spec.get("shine", True) and .35 <= u <= .78 and y1 - y0 >= 4:
            g[y0 + 1][x] = "4"
    # fins and tail get a darker root where they meet the body
    for x in range(w):
        for y in range(h):
            if g[y][x] in "fT":
                nb = [g[yy][xx] for xx, yy in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if 0 <= xx < w and 0 <= yy < h]
                if any(c in "1234" for c in nb):
                    g[y][x] = "F" if g[y][x] == "f" else "t"
    # markings
    for mk in spec.get("marks", []):
        kind, *args = mk
        for x, (y0, y1, u) in cols.items():
            span = max(1, y1 - y0)
            for y in range(y0, y1 + 1):
                v = (y - y0) / span
                if g[y][x] not in "1234":
                    continue
                if kind == "bar":
                    ua, ub, va, vb, key = args
                    if ua <= u <= ub and va <= v <= vb:
                        g[y][x] = key
                elif kind == "blob":
                    su, sv, ru, rv, key = args
                    if ((u - su) * L / ru) ** 2 + ((v - sv) * span / rv) ** 2 <= 1:
                        g[y][x] = key
                elif kind == "spot":
                    for (su, sv), key in zip(args[0], args[1]):
                        if abs(u - su) * L < .6 and abs(v - sv) * span < .6:
                            g[y][x] = key
    # the eye, the gill line, the mouth
    ex = x0 + min(L - 2, int(spec.get("eye", .82) * L))
    y0, y1, _ = cols[ex]
    ey = y0 + max(1, round((y1 - y0) * spec.get("eye_v", .32)))
    gx = x0 + int(spec.get("gill", .66) * L)
    if spec.get("gill_line", True):
        gy0, gy1, _ = cols[gx]
        for y in range(gy0 + 1, gy1):
            if g[y][gx] in "234" and (y - gy0) / max(1, gy1 - gy0) > .3:
                g[y][gx] = "1" if g[y][gx] != "3" else "2"
    g[ey][ex] = "k"
    if spec.get("eye_glint", True) and g[ey - 1][ex] in "1234":
        g[ey - 1][ex] = "e"
    for (dx, dy, key) in spec.get("paint", []):     # hand touches, relative to the eye
        xx, yy = ex + dx, ey + dy
        if 0 <= xx < w and 0 <= yy < h:
            g[yy][xx] = key
    # outline: every empty pixel that touches the fish
    out = [r[:] for r in g]
    for y in range(h):
        for x in range(w):
            if g[y][x] != ".":
                continue
            for xx, yy in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= xx < w and 0 <= yy < h and g[yy][xx] not in ".k":
                    out[y][x] = "k"
                    break
    for (dx, dy, key) in spec.get("after", []):     # touches on top of the outline (whiskers, spikes)
        xx, yy = ex + dx, ey + dy
        if 0 <= xx < w and 0 <= yy < h:
            out[yy][xx] = key
    return trim(["".join(r) for r in out])


def trim(rows):
    rows = [r for r in rows]
    while rows and set(rows[0]) == {"."}:
        rows.pop(0)
    while rows and set(rows[-1]) == {"."}:
        rows.pop()
    cols = [i for i in range(len(rows[0])) if any(r[i] != "." for r in rows)]
    a, b = cols[0], cols[-1]
    return [r[a:b + 1] for r in rows]


def pal(back, main, belly, shine, fin, fin_root=None, tail=None, tail_root=None, **extra):
    p = {"k": K, "e": EYE_W, "1": back, "2": main, "3": belly, "4": shine, "f": fin,
         "F": fin_root or fin, "T": tail or fin, "t": tail_root or fin_root or fin}
    p.update(extra)
    return p


# ------------------------------------------------------------------ the roster
# Each: shape numbers, markings, palette. Keys free for markings: a b c d s x y z
SPECS = {
    # --- river
    "minnow": dict(L=8, TL=3, top=2, bot=2, TS=2, ph=1, snout=(1, 1), dorsal=(.3, .55, 1), shine=False,
                   marks=[("bar", .05, .95, .45, .6, "s")],
                   pal=pal((112, 132, 96), (178, 196, 160), (226, 232, 214), (236, 244, 226), (150, 170, 128), s=(84, 96, 78))),
    "brooktrout": dict(L=12, TL=4, top=3, bot=3, TS=3, ph=1, snout=(1, 2), dorsal=(.35, .6, 2), anal=(.2, .4, 1),
                       marks=[("spot", [(.25, .2), (.5, .15), (.7, .25), (.38, .35)], "aaaa"),
                              ("spot", [(.3, .55), (.55, .5), (.78, .5)], "sss"),
                              ("bar", .1, .9, .78, 1, "b")],
                       pal=pal((70, 104, 74), (120, 150, 98), (236, 156, 92), (168, 196, 138), (234, 120, 74),
                               fin_root=(196, 92, 60), tail=(98, 128, 84), a=(206, 220, 150), s=(232, 70, 84), b=(240, 104, 70))),
    "chub": dict(L=11, TL=4, top=3, bot=3, TS=3, ph=1, snout=(2, 2), dorsal=(.35, .58, 2), anal=(.25, .45, 1), peak=.5,
                 marks=[("spot", [(.2, .3), (.4, .3), (.6, .3), (.3, .6), (.5, .6), (.7, .6)], "aaaaaa")],
                 pal=pal((104, 96, 82), (196, 180, 140), (236, 228, 204), (232, 222, 190), (220, 108, 70),
                         tail=(96, 88, 84), a=(170, 154, 116))),
    "rainbowtrout": dict(L=12, TL=4, top=3, bot=3, TS=3, ph=1, snout=(1, 2), dorsal=(.35, .6, 2), anal=(.2, .4, 1),
                         marks=[("bar", 0, 1, .42, .62, "a"), ("spot", [(.15, .15), (.35, .1), (.55, .2), (.75, .15), (.1, .5)], "sssss")],
                         pal=pal((92, 120, 110), (196, 214, 206), (244, 244, 240), (226, 236, 232), (196, 190, 170),
                                 tail=(140, 150, 140), a=(238, 122, 150), s=(52, 64, 66))),
    # --- pond
    "goldfish": dict(L=9, TL=6, top=3, bot=3, TS=4, ph=1, snout=(2, 2), peak=.45, dorsal=(.25, .65, 2), anal=(.3, .5, 1),
                     tail="fork", fork=.55, eye_glint=True,
                     pal=pal((226, 92, 36), (250, 140, 50), (255, 206, 120), (255, 214, 150), (255, 170, 80),
                             fin_root=(240, 120, 50), tail=(255, 180, 96), tail_root=(246, 140, 62))),
    "bluegill": dict(L=10, TL=4, top=4, bot=4, TS=3, ph=1, snout=(2, 2), peak=.5, q=.6, dorsal=(.15, .65, 2, .2), anal=(.15, .4, 2),
                     marks=[("bar", .2, .28, 0, .7, "a"), ("bar", .42, .5, 0, .7, "a"), ("bar", .62, .7, 0, .7, "a"),
                            ("bar", .3, .9, .78, 1, "b")],
                     paint=[(-2, 1, "s"), (-2, 2, "s")],
                     pal=pal((60, 96, 120), (108, 146, 150), (200, 210, 170), (150, 186, 184), (90, 128, 140),
                             a=(76, 110, 126), b=(244, 164, 84), s=(30, 40, 70))),
    "carp": dict(L=13, TL=4, top=4, bot=3, TS=3, ph=1, snout=(2, 1), peak=.5, dorsal=(.25, .7, 2, .2), anal=(.2, .35, 1),
                 marks=[("spot", [(.2, .35), (.38, .3), (.56, .35), (.3, .6), (.48, .6), (.66, .6)], "aaaaaa")],
                 after=[(3, 2, "z"), (4, 3, "z")],
                 pal=pal((126, 96, 50), (196, 158, 84), (236, 212, 150), (226, 196, 120), (150, 112, 62),
                         a=(170, 130, 66), z=(110, 80, 50))),
    "shiner": dict(L=8, TL=3, top=2, bot=2, TS=2, ph=1, snout=(1, 1), dorsal=(.35, .55, 1),
                   marks=[("spot", [(.3, .4), (.6, .5)], "aa")],
                   pal=pal((164, 150, 196), (226, 214, 240), (250, 240, 246), (255, 255, 255), (214, 160, 220),
                           a=(255, 255, 255))),
    "tench": dict(L=12, TL=4, top=3, bot=3, TS=3, ph=2, snout=(2, 1), peak=.5, dorsal=(.4, .6, 2), anal=(.25, .4, 1), tail="round",
                  paint=[(0, 0, "r")],
                  pal=pal((60, 92, 52), (104, 140, 72), (200, 196, 112), (140, 176, 96), (76, 108, 60), r=(220, 60, 60))),
    # --- lake
    "perch": dict(L=12, TL=4, top=3, bot=3, TS=3, ph=1, snout=(1, 2), peak=.45, dorsal=(.2, .55, 3, .25), anal=(.2, .38, 2),
                  marks=[("bar", .2, .28, 0, .75, "a"), ("bar", .4, .48, 0, .75, "a"), ("bar", .6, .67, 0, .75, "a")],
                  pal=pal((112, 132, 56), (208, 206, 92), (246, 236, 176), (230, 228, 140), (236, 108, 64),
                          fin_root=(214, 90, 56), tail=(200, 160, 80), a=(76, 96, 48))),
    "smelt": dict(L=10, TL=3, top=2, bot=1, TS=2, ph=1, snout=(1, 1), dorsal=(.45, .58, 1), peak=.5,
                  marks=[("bar", 0, 1, .45, .6, "a")],
                  pal=pal((120, 168, 150), (200, 228, 214), (236, 246, 240), (236, 250, 244), (170, 210, 196), a=(170, 220, 230))),
    "bass": dict(L=13, TL=4, top=3, bot=3, TS=3, ph=1, snout=(2, 2), peak=.5, dorsal=(.2, .65, 2, .25), anal=(.2, .38, 1),
                 marks=[("spot", [(.15, .5), (.3, .45), (.45, .5), (.6, .45), (.75, .5)], "aaaaa")],
                 paint=[(1, 2, "k")],
                 pal=pal((70, 100, 52), (132, 166, 86), (226, 230, 176), (172, 200, 116), (110, 140, 72), a=(64, 88, 50))),
    "pike": dict(L=16, TL=4, top=2, bot=2, TS=3, ph=1, snout=(1, 1), peak=.4, q=.5, dorsal=(.12, .25, 2), anal=(.1, .22, 1),
                 eye=.84, eye_v=.2,
                 marks=[("spot", [(.15, .3), (.3, .2), (.45, .35), (.6, .2), (.25, .6), (.5, .6), (.7, .45)], "aaaaaaa")],
                 pal=pal((64, 96, 60), (112, 150, 88), (220, 226, 180), (150, 186, 118), (140, 120, 70), a=(208, 222, 150))),
    "glasschar": dict(L=11, TL=4, top=3, bot=2, TS=3, ph=1, snout=(1, 1), dorsal=(.35, .55, 2), anal=(.2, .35, 1),
                      marks=[("bar", .05, .7, .4, .5, "a"), ("spot", [(.6, .7)], "h")],
                      pal=pal((150, 214, 222), (206, 240, 244), (232, 250, 250), (255, 255, 255), (180, 226, 236),
                              a=(170, 220, 228), h=(246, 110, 150))),
    "sturgeon": dict(L=17, TL=4, top=2, bot=2, TS=4, ph=1, snout=(1, 1), peak=.35, q=.5, dorsal=(.1, .22, 2), anal=(.1, .2, 1),
                     tail="fork", fork=.3, eye=.8, eye_v=.3,
                     marks=[("spot", [(.1, .05), (.25, .05), (.4, .05), (.55, .05), (.7, .05)], "aaaaa"),
                            ("spot", [(.15, .55), (.35, .55), (.55, .55)], "aaa")],
                     after=[(2, 2, "z"), (3, 2, "z")],
                     pal=pal((96, 100, 110), (150, 156, 164), (220, 218, 214), (184, 188, 194), (120, 124, 134),
                             a=(226, 226, 220), z=(80, 80, 90))),
    # --- sea
    "sardine": dict(L=10, TL=3, top=2, bot=2, TS=2, ph=1, snout=(1, 1), dorsal=(.4, .55, 1),
                    marks=[("spot", [(.3, .45), (.45, .45), (.6, .45)], "aaa")],
                    pal=pal((60, 100, 160), (176, 200, 220), (240, 244, 248), (230, 240, 250), (120, 150, 190), a=(50, 70, 110))),
    "mackerel": dict(L=13, TL=4, top=2, bot=2, TS=3, ph=1, snout=(1, 1), dorsal=(.4, .55, 2), anal=(.3, .42, 1), back=.45,
                     marks=[("bar", .1, .16, 0, .42, "a"), ("bar", .28, .34, 0, .42, "a"), ("bar", .46, .52, 0, .42, "a"), ("bar", .64, .7, 0, .42, "a")],
                     pal=pal((60, 140, 140), (196, 214, 220), (244, 246, 248), (226, 236, 240), (90, 130, 140), a=(28, 60, 80))),
}

# Specials: weather- and time-locked, a bit bigger and a lot fancier.
SPECS.update({
    "stormeel": dict(L=20, TL=3, top=2, bot=2, TS=1, ph=1, snout=(1, 1), peak=.5, q=.3, dorsal=(.05, .7, 1, .5), anal=(.0, .5, 1, .5),
                     tail="point", eye=.86, eye_v=.3, gill_line=False,
                     marks=[("spot", [(.1, .3), (.17, .6), (.24, .3), (.31, .6), (.38, .3), (.45, .6), (.52, .3), (.59, .6), (.66, .3), (.73, .6)],
                             "aaaaaaaaaa")],
                     pal=pal((48, 58, 96), (82, 96, 150), (150, 170, 210), (120, 140, 200), (90, 110, 170), a=(255, 226, 90))),
    "rainbowkoi": dict(L=12, TL=6, top=3, bot=3, TS=4, ph=1, snout=(2, 2), peak=.45, dorsal=(.25, .65, 2), anal=(.25, .45, 1), fork=.5,
                       back=.2, belly=.75,
                       marks=[("bar", 0, .2, 0, .45, "x"), ("bar", .2, .38, 0, .5, "d"), ("bar", .38, .56, 0, .55, "c"),
                              ("bar", .56, .74, 0, .5, "b"), ("bar", .74, 1, 0, .42, "a")],
                       pal=pal((236, 232, 244), (255, 252, 252), (255, 255, 255), (255, 255, 255), (206, 196, 255),
                               tail=(255, 206, 232), tail_root=(196, 186, 250), fin_root=(160, 200, 255),
                               a=(255, 120, 130), b=(255, 196, 90), c=(150, 220, 130), d=(110, 190, 240), x=(170, 140, 240))),
    "frostfin": dict(L=12, TL=5, top=3, bot=3, TS=4, ph=1, snout=(1, 2), peak=.5, dorsal=(.2, .7, 3, .3), anal=(.2, .45, 2), fork=.5,
                     marks=[("spot", [(.2, .3), (.4, .5), (.6, .3), (.3, .7)], "aaaa")],
                     pal=pal((110, 170, 220), (196, 230, 250), (240, 250, 255), (255, 255, 255), (220, 244, 255),
                             fin_root=(150, 210, 246), tail=(230, 248, 255), tail_root=(160, 214, 246), a=(255, 255, 255))),
})

# hand-drawn: the ones that aren't fish-shaped, or not quite. Only the
# insides are drawn; outline() puts the dark edge round them, the same as the
# built ones, and `after` adds the bits that sit outside it (whiskers, spikes).
def outline(rows, after=(), m=6):
    w = max(len(r) for r in rows) + 2 * m
    h = len(rows) + 2 * m
    g = [["."] * w for _ in range(h)]
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != ".":
                g[y + m][x + m] = ch
    out = [r[:] for r in g]
    for y in range(h):
        for x in range(w):
            if g[y][x] != ".":
                continue
            for xx, yy in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= xx < w and 0 <= yy < h and g[yy][xx] not in ".k":
                    out[y][x] = "k"
                    break
    for x, y, ch in after:
        out[y + m][x + m] = ch
    return trim(["".join(r) for r in out])


def _ray():
    L, xw, H, cy = 15, 5, 6, 6
    g = [["."] * (L + 9) for _ in range(13)]
    for x in range(L):
        hh = H * math.sqrt(max(0, 1 - ((x - xw) / (L - xw)) ** 2)) if x >= xw else max(1, H * ((x + 1) / (xw + 1)) ** 1.5)
        for y in range(round(cy - hh), round(cy + hh) + 1):
            g[y][x + 8] = "2" if abs(y - cy) <= 1 and x > 2 else "1"
    for i in range(8):
        g[cy][i] = "t"
    for x, y in [(12, 2), (16, 4), (10, 8), (15, 9), (19, 7), (13, 5), (11, 11), (17, 3)]:
        if g[y][x] in "12":
            g[y][x] = "a"
    for x, y in [(13, 4), (13, 3), (13, 5), (12, 4), (14, 4)]:   # one bright star
        g[y][x] = "b"
    g[5][20] = g[7][20] = "k"
    g[4][20] = g[6][20] = "e"
    return ["".join(r) for r in g]


HAND = {
    "puffer": (outline([
        "......111111....",
        "....111a111111..",
        "...1a1111111a11.",
        "T..11111111ekk1.",
        "TT2222222222kk22",
        "TT22222222222222",
        "T..222222222pp2m",
        "...3333333333333",
        "....3333333333..",
        "......333333....",
    ], after=[(7, -2, "k"), (11, -2, "k"), (3, -1, "k"), (15, 1, "k"), (1, 8, "k"), (5, 11, "k"), (10, 11, "k"), (14, 9, "k")]),
        {"k": K, "e": EYE_W, "m": K, "1": (214, 176, 84), "2": (244, 214, 122), "3": (255, 244, 210), "a": (150, 110, 58),
         "T": (236, 190, 96), "p": (250, 150, 150)}),
    "flounder": (outline([
        ".....ffffffffff....",
        "...ff2222a22222ff..",
        "..f22a222222e2k22f.",
        "Tff222222a222222222",
        "TT22222a2222e2k2222",
        "Tff22222222a222222m",
        "..f2a2222222222a2f.",
        "...ff222a22222aff..",
        ".....ffffffffff....",
    ]), {"k": K, "e": EYE_W, "m": K, "2": (190, 156, 108), "a": (140, 106, 72), "f": (226, 200, 150), "T": (206, 176, 128)}),
    "sunmola": (outline([
        "..ff............",
        "..fff...........",
        "..ffff..........",
        "..fff111111.....",
        "..ff11a11111111.",
        ".T1111111111111.",
        "TT1111111111ek11",
        "T22222a22222kk22",
        "TT2222222222222m",
        ".T22222222a22222",
        "..33333333333333",
        "..ff33333333333.",
        "..fff3333a333...",
        "..ffff..........",
        "..fff...........",
        "..ff............",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (236, 186, 84), "2": (250, 214, 118), "3": (255, 240, 190), "a": (255, 248, 214),
         "f": (240, 170, 80), "T": (230, 160, 76)}),
    "starray": (outline(_ray()), {"k": K, "e": EYE_W, "1": (44, 56, 116), "2": (70, 90, 160), "a": (255, 236, 150),
                                  "b": (255, 250, 220), "t": (60, 74, 140)}),
    "crayfish": (outline([
        ".............aaa..",
        "...........aaaaaa.",
        "..........a...ab..",
        "T.2s2s2s2s1111e...",
        "TT22222222111112zz",
        "T.2s2s2s2s1111e...",
        "..........a...ab..",
        "...........aaaaaa.",
        ".............aaa..",
    ]), {"k": K, "e": K, "1": (176, 64, 52), "2": (206, 90, 64), "s": (150, 52, 44), "a": (220, 96, 70), "b": (255, 170, 140),
         "T": (230, 120, 90), "z": (240, 140, 110)}),
    "loach": (outline([
        "........ff.........",
        "T..1a1111a111a11...",
        "TT2a22222a222a22e2.",
        "TT3a33333a333a3333m",
        "T..333333333333....",
    ], after=[(19, 4, "z"), (20, 4, "z"), (19, 5, "z")]),
        {"k": K, "e": K, "m": K, "1": (176, 150, 108), "2": (214, 190, 146), "3": (240, 226, 196), "a": (104, 82, 62),
         "f": (190, 164, 120), "T": (196, 170, 126), "z": (110, 86, 64)}),
    "catfish": (outline([
        ".........f........",
        "........fff.......",
        "T.....1111111111..",
        "TT..11111111111111",
        "TTT222222222222e12",
        "TT..22222222222222",
        "T.....3333333mmmm.",
        ".........f..f333..",
    ], after=[(14, 8, "z"), (13, 9, "z"), (12, 10, "z"), (18, 7, "z"), (19, 8, "z"), (20, 9, "z"), (18, 2, "z"), (19, 1, "z")]),
        {"k": K, "e": K, "m": K, "1": (78, 72, 80), "2": (120, 110, 114), "3": (204, 194, 184), "f": (98, 92, 100),
         "T": (98, 92, 100), "z": (60, 52, 60)}),
    "mistwhisker": (outline([
        "...........f.........",
        "..........fff........",
        "TT.......1111a11111..",
        "TTT...11a11111111111.",
        "TTTT2222222a2222222e1",
        "TTT...222222222222222",
        "TT.......333a3333mmm.",
        "............f..f333..",
    ], after=[(17, 8, "z"), (16, 9, "z"), (15, 10, "y"), (14, 11, "y"), (21, 7, "z"), (22, 8, "z"), (23, 9, "y"), (24, 10, "y"),
              (21, 2, "z"), (22, 1, "y"), (23, 0, "y")]),
        {"k": K, "e": (90, 80, 160), "m": K, "1": (156, 156, 206), "2": (210, 210, 240), "3": (246, 244, 252), "a": (255, 255, 255),
         "f": (226, 226, 252), "T": (220, 218, 250), "z": (220, 224, 255), "y": (180, 186, 236)}),
    "crab": (outline([
        "a.a.......a.a",
        "aaa.......aaa",
        ".a..k...k..a.",
        ".a..1...1..a.",
        "..111111111..",
        ".12223222321.",
        ".12222222221.",
        "..111111111..",
        ".1.1.....1.1.",
    ]), {"k": K, "e": EYE_W, "1": (196, 70, 60), "2": (236, 104, 76), "3": (255, 170, 130), "a": (236, 104, 76)}),
    "seahorse": (outline([
        "...22......",
        "..2222.....",
        "..22e22222.",
        "..2222.....",
        "...2223....",
        "..f22233...",
        "..f22233...",
        "...22233...",
        "....2233...",
        ".....223...",
        "......22...",
        "......2....",
        "..222.2....",
        ".2...22....",
        ".2.........",
        "..22.......",
    ]), {"k": K, "e": K, "2": (246, 170, 72), "3": (255, 220, 140), "f": (255, 236, 180)}),
}

# twelve more, for whoever's caught the easy ones
SPECS.update({
    "grayling": dict(L=13, TL=4, top=3, bot=2, TS=3, ph=1, snout=(1, 1), peak=.5, dorsal=(.2, .72, 5, .7), anal=(.15, .3, 1),
                     marks=[("spot", [(.55, .2), (.68, .3), (.6, .5), (.75, .5)], "aaaa"), ("bar", .05, .5, .5, .62, "b")],
                     pal=pal((96, 108, 142), (176, 184, 214), (240, 238, 244), (214, 222, 242), (178, 122, 206), fin_root=(136, 88, 170), tail=(150, 130, 180), a=(60, 60, 92), b=(224, 176, 214))),
    "salmon": dict(L=16, TL=4, top=3, bot=3, TS=3, ph=1, snout=(1, 1), peak=.5, q=.7, dorsal=(.42, .6, 2), anal=(.16, .28, 1), fins=[(.12, -1, 1)], paint=[(1, 2, "k"), (2, 2, "k")],
                   marks=[("spot", [(.2, .15), (.32, .3), (.45, .12), (.58, .28), (.7, .12)], "aaaaa"), ("bar", .05, .7, .5, .66, "b")],
                   pal=pal((86, 104, 132), (204, 204, 216), (250, 240, 238), (228, 236, 244), (140, 140, 164), a=(58, 62, 88), b=(246, 160, 148))),
    "stickleback": dict(L=9, TL=3, top=2, bot=2, TS=2, ph=1, snout=(1, 1), peak=.6, anal=(.2, .4, 1), fins=[(.3, -1, 2), (.48, -1, 2), (.66, -1, 2)],
                        marks=[("bar", .5, 1, .55, 1, "b")],
                        pal=pal((60, 128, 130), (120, 186, 170), (226, 236, 210), (176, 224, 206), (76, 120, 116), a=(44, 90, 100), b=(240, 92, 80))),
    "moonkoi": dict(L=12, TL=8, top=3, bot=3, TS=5, ph=1, snout=(2, 2), peak=.5, dorsal=(.2, .66, 4, .35), anal=(.2, .5, 3, .3), fork=.6,
                    marks=[("blob", .74, .1, 2.2, 2, "a"), ("blob", .3, .3, 1.4, 1.2, "b")],
                    pal=pal((206, 206, 236), (250, 250, 255), (255, 255, 255), (255, 255, 255), (222, 224, 252), fin_root=(190, 192, 232), tail=(232, 232, 255), tail_root=(196, 198, 236), a=(255, 226, 140), b=(214, 214, 246))),
    "kokanee": dict(L=13, TL=4, top=4, bot=3, TS=3, ph=1, snout=(1, 2), peak=.52, dorsal=(.35, .55, 2), anal=(.18, .32, 1), belly=.8,
                    marks=[("bar", .74, 1, 0, 1, "g"), ("bar", .74, 1, .66, 1, "h")], paint=[(1, 2, "k")],
                    pal=pal((186, 44, 58), (232, 72, 70), (250, 150, 120), (250, 122, 104), (206, 66, 66), tail=(120, 120, 84), tail_root=(168, 68, 66), g=(104, 142, 84), h=(206, 220, 160))),
    "paddlefish": dict(L=14, TL=5, top=3, bot=2, TS=4, ph=1, snout=(2, 1), peak=.5, q=.55, dorsal=(.08, .24, 2), anal=(.08, .2, 1), fork=.4, eye=.88, eye_v=.4,
                       after=[], pal=pal((84, 108, 128), (140, 168, 182), (222, 232, 232), (180, 206, 214), (104, 128, 148), a=(110, 138, 156))),
    "clownfish": dict(L=14, TL=4, top=4, bot=4, TS=3, ph=2, snout=(2, 2), peak=.55, q=.6, dorsal=(.15, .72, 2, .3), anal=(.15, .4, 2), tail="round", gill_line=False, eye=.86, eye_v=.36,
                      marks=[("bar", 0, .1, 0, 1, "w"), ("bar", .3, .36, 0, 1, "d"), ("bar", .36, .46, 0, 1, "w"), ("bar", .46, .52, 0, 1, "d"), ("bar", .62, .66, 0, 1, "d"), ("bar", .66, .76, 0, 1, "w")],
                      pal=pal((236, 96, 40), (255, 138, 56), (255, 170, 88), (255, 176, 104), (255, 152, 70), fin_root=(214, 84, 44), w=(255, 252, 246), d=(92, 50, 58))),
})


def _paddle():                                                             # the same fish with a spoon on the front
    s = SPECS["paddlefish"]
    rows = [list(r) for r in body(s)]
    w = max(len(r) for r in rows)
    y = next(i for i, r in enumerate(rows) if "e" in r) + 1                # level with its eye
    x0 = max(i for i, ch in enumerate(rows[y]) if ch != ".")
    g = [r + ["."] * 10 for r in rows]
    for x, up, dn in ((0, 0, 1), (1, 0, 1), (2, 0, 0), (3, 0, 0), (4, 0, 1), (5, 1, 1), (6, 1, 1), (7, 1, 1), (8, 0, 1)):
        for yy in range(y - up, y + dn + 1):
            g[yy][x0 + x] = "1" if yy == y - up else "2"
    for yy in range(len(g)):
        for x in range(len(g[0])):
            if g[yy][x] == "." and x >= x0 - 1 and any(0 <= a < len(g[0]) and 0 <= b < len(g) and g[b][a] in "12" for a, b in ((x + 1, yy), (x - 1, yy), (x, yy + 1), (x, yy - 1))):
                g[yy][x] = "k"
    return trim(["".join(r) for r in g])


HAND.update({
    "bullhead": (outline([
        "........ff..11111...",
        "TT..ffffff11a1111e..",
        "TTT1a11a111111a11k1.",
        "TTT11a1111a111111111",
        "TTT22222222222222mmm",
        "TT....222222FF22222.",
        "...........FFFF.....",
        "............FF......",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (150, 118, 88), "2": (232, 212, 174), "a": (92, 68, 62), "f": (196, 162, 116), "F": (206, 172, 124), "T": (182, 146, 104)}),
    "newt": (outline([
        "........f.f.f.f.f......",
        ".......fFfFfFfFfFf.....",
        "TTT...11a111a111a1111..",
        "tTTTT1111a111a11111e11.",
        "..TTT22b22b22b22b2kk22m",
        "....t.222222222222.222.",
        "........1.......1......",
        ".......1.1.....1.1.....",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (72, 74, 88), "2": (250, 156, 62), "a": (44, 44, 60), "b": (92, 56, 56), "f": (126, 132, 152), "F": (94, 98, 118), "T": (104, 108, 128), "t": (84, 86, 104)}),
    "squid": (outline([
        "........ff...........",
        ".......fff...........",
        "z.....111111111......",
        ".zz.111111a1111111...",
        "z.zzee1111111a111111.",
        ".zzzkk22222222222222f",
        "zz.zz2222b22222b2222.",
        ".zz.222222222222222..",
        "z.....2222222222.....",
        ".......fff...........",
        "........ff...........",
    ]), {"k": K, "e": EYE_W, "1": (238, 132, 150), "2": (255, 190, 190), "a": (206, 90, 122), "b": (240, 150, 160), "f": (246, 158, 172), "z": (250, 170, 180)}),
    "octopus": (outline([
        "......11111......",
        "....111111111....",
        "...11a1111a111...",
        "...11111111111...",
        "...1ek111ek111...",
        "...1kk111kk111...",
        "...21p11111p12...",
        "....222mm2222....",
        "..22222222222222.",
        ".22.22.222.22.22.",
        "22..22..22..22.22",
        "2..22...22...22.2",
        ".2.2...22...2..22",
        "..22....2.2.22...",
        ".........22......",
    ]), {"k": K, "e": EYE_W, "m": K, "1": (196, 110, 190), "2": (160, 78, 160), "a": (240, 176, 226), "p": (250, 150, 170)}),
    "jelly": (outline([
        "....44444....",
        "..444444433..",
        ".44433333333.",
        ".43333333333.",
        "4333e333e3333",
        "3333k333k3333",
        "3322p222p2233",
        ".2.2.2.2.2.2.",
        ".z.y.z.y.z.y.",
        "z..y..z.y..z.",
        "z.y..z..y..z.",
        ".z.y.z.y..z..",
        "...y..z.y....",
        "..y...z......",
    ]), {"k": K, "e": EYE_W, "4": (246, 238, 255), "3": (206, 196, 250), "2": (166, 150, 230), "p": (250, 170, 200), "z": (190, 176, 244), "y": (232, 214, 255)}),
})
ORDER = ["minnow", "brooktrout", "chub", "bullhead", "loach", "rainbowtrout", "salmon", "crayfish", "grayling", "stormeel",
         "goldfish", "bluegill", "carp", "stickleback", "shiner", "catfish", "tench", "newt", "moonkoi", "rainbowkoi",
         "perch", "smelt", "bass", "pike", "kokanee", "glasschar", "sturgeon", "paddlefish", "mistwhisker", "frostfin",
         "sardine", "mackerel", "flounder", "puffer", "clownfish", "squid", "jelly", "seahorse", "crab", "octopus", "starray", "sunmola",
         "damsel", "angelfish", "flyingfish", "parrotfish", "bluetang", "lionfish", "nautilus", "marlin"]        # these eight live round Coconut Island (islebits.py)


def sprite(name):
    from world import islebits
    if name in islebits.ORDER:
        return islebits.fish(name)
    if name in HAND:
        rows, p = HAND[name]
        return render(rows, p)
    s = SPECS[name]
    return render(_paddle() if name == "paddlefish" else body(s), s["pal"])


def sheet(names, k=6):
    from PIL import Image, ImageDraw
    cells = [(n, zoom(sprite(n), k)) for n in names]
    cw = max(im.width for _, im in cells) + 20
    ch = max(im.height for _, im in cells) + 30
    cols = 5
    out = Image.new("RGBA", (cw * cols, ch * ((len(cells) + cols - 1) // cols)), (250, 244, 236, 255))
    d = ImageDraw.Draw(out)
    for i, (n, im) in enumerate(cells):
        x, y = (i % cols) * cw, (i // cols) * ch
        out.alpha_composite(im, (x + 10, y + 22 + (ch - 30 - im.height) // 2))
        d.text((x + 10, y + 4), n, fill=(60, 40, 60, 255))
    return out


if __name__ == "__main__":
    sheet(ORDER, int(sys.argv[2]) if len(sys.argv) > 2 else 6).save(sys.argv[1])
