"""Starter pets: two Shih Tzus. Side-on body facing right with the head turned 3/4 to the
viewer (the face is what makes a Shih Tzu). Left = mirror. Frame 34x30, paws on row 28.

Construction: a round, fluffy body whose coat hangs like a skirt in strands; a plumed tail
curled over the back; a big round head with long hanging ears, a white blaze, button nose,
white moustache and beard, and a topknot tied with a bow. Coat = recolourable ramp
(digits 2-5), white fur = 7-0.
"""
from PIL import Image
from deep import canvas, compose_pet

W, H = 34, 30


def _shift(parts, dy, dx=0):
    return [(y + dy, x + dx, s) for y, x, s in parts]


def _rows(x0, y0, rows):
    return [(y0 + i, x0, r) for i, r in enumerate(rows)]


HEAD = _rows(0, 0, [
    ".......45.......",   # 0 topknot
    "......3554......",
    "......3443......",
    "...3344994433...",   # 3
    "..334459904433..",
    ".233445999443332",
    "2334459999944332",   # 6
    "2334ew9999ew4332",   # 7 eyes
    "2334ee9999ee4322",
    "2333499nn9943322",   # 9 nose
    "2233899889983322",
    "2223999pp9993222",   # 11 tongue
    "2223899999983222",
    ".22378899887322.",
    ".22.77888877.22.",
    "..2..7.77.7..2..",   # 15 beard + ear tips
])
BOW = _rows(0, 0, [
    "................",
    "................",
    "....didaadid....",
    "....dddaaddd....",
])
TAIL = _rows(0, 0, [
    "..445..",
    ".45543.",
    "3455443",
    "3444332",
    ".233322",
    "...2233",
])

# ---------------------------------------------------------------- dog 1: broad, grey and white
BROAD = _rows(0, 0, [
    ".....334444333...",   # 0
    "...33445544443...",
    "..3344555444433..",
    ".334455544443332.",
    ".344444444433322.",
    "3234444333332222.",   # 5
    "8293339333222228.",
    "8899939993998888.",
    "8999990999999888.",
    "8999899999998877.",
    "7899999989998877.",   # 10
    "7889998999888877.",
    ".78889988888877..",
    ".7788878888777...",
])
BROAD_FRINGE = {
    0: [".7.787.787.77.", "..898....898.."],    # hem strands, then paws peeking out
    1: [".77.787.78.7..", "...898..898..."],
    2: [".7.78.7877.7..", ".898......898."],
}

# ---------------------------------------------------------------- dog 2: lanky, blonde and white
LANKY = _rows(0, 0, [
    "....334444333...",   # 0
    "..33445544433...",
    ".3344555444332..",
    "33444444443322..",
    "23444433333222..",
    "8233339933322...",   # 5
    "89999999999887..",
    "78999909998877..",
    "7889999988877...",
    "7.788.7887.7....",   # 9 short fringe
])


def _leg(x, y, near):
    if near:
        return _rows(x, y, ["989", "989", "989", "898", "887"])
    return _rows(x, y, ["78", "78", "78", "78", "77"])


LANKY_LEGS = {   # (back far, back near, front far, front near) x positions
    0: (1, 3, 9, 11),
    1: (2, 2, 10, 10),
    2: (0, 4, 8, 12),
}

DOGS = {
    "biscuit": dict(build="broad", coat="slate grey", bow="sky",
                    note="grey and white, broad and sturdy"),
    "honey": dict(build="lanky", coat="blonde", bow="rose",
                  note="blonde and white, long-legged and lanky"),
}


def _parts(build, phase, wag, blink=False):
    head = HEAD
    if blink:   # row 7 becomes lid (coat / blaze), row 8 stays as the closed lash line
        head = [(y, x, (r[:4] + "49" + r[6:10] + "94" + r[12:]) if y == 7 else r) for y, x, r in HEAD]
    if build == "broad":
        bob = 1 if phase == 1 else 0
        tail = _shift(TAIL, 4 + bob, 1 + wag)
        hem, paws = BROAD_FRINGE[phase]
        # the coat bounces (bob) but the paws stay planted, so the bob survives bottom-alignment
        body = _shift(BROAD, 9 + bob, 1) + [(22 + bob, 1, hem), (23, 1, paws)]
        return [canvas(tail, W, H), canvas(body, W, H),
                canvas(_shift(head, 4 + bob, 13), W, H), canvas(_shift(BOW, 4 + bob, 13), W, H)]
    bob = 1 if phase == 1 else 0
    bf, bn, ff, fn = LANKY_LEGS[phase]
    legs = (_leg(bf + 1, 17, False) + _leg(ff + 1, 17, False))
    near = (_leg(bn + 1, 17, True) + _leg(fn + 1, 17, True))
    tail = _shift(TAIL, 3 + bob, 1 + wag)
    body = _shift(LANKY, 8 + bob, 2)
    return [canvas(tail, W, H), canvas(legs, W, H), canvas(body, W, H), canvas(near, W, H),
            canvas(_shift(head, 2 + bob, 14), W, H), canvas(_shift(BOW, 2 + bob, 14), W, H)]


def pet(name, frame="idle", coat=None, bow=None):
    """frame: idle, wag, blink, walk0..walk3."""
    d = DOGS[name]
    coat, bow = coat or d["coat"], bow or d["bow"]
    phase, wag, blink = 0, 0, False
    if frame == "wag":
        wag = -1
    if frame == "blink":
        blink = True
    if frame.startswith("walk"):
        phase = [2, 1, 0, 1][int(frame[-1])]
    im = compose_pet(_parts(d["build"], phase, wag, blink), coat, bow, (W, H))
    # paws rest on row 28
    bb = im.getbbox()
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.alpha_composite(im, (0, 28 - (bb[3] - 1)))
    return out


def idle(name, **kw):
    return [pet(name, f, **kw) for f in ("idle", "wag", "idle", "wag", "idle", "blink")]


def walk(name, **kw):
    return [pet(name, f"walk{i}", **kw) for i in range(4)]
