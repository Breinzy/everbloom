"""Queso, a fluffy flame point Siamese: mostly white, soft orange mask with the colour strongest around
his right eye, soft orange ear tips, a ringed tail, blue eyes. Same construction as the dogs: body
side-on facing right, head turned 3/4 to the viewer, frame 34x30, paws on row 28.

His markings are not symmetric, so the left-facing sprite is not a plain mirror: the body is
mirrored and the face is redrawn so the orange stays around HIS right eye (see pet(..., left=True)).
Points ramp = digits 1-5 (recolourable: flame, seal, blue, chocolate); white fur = 6-0.
"""
from PIL import Image
from deep import canvas, compose_pet, POINTS

W, H = 34, 30


def _rows(x0, y0, rows):
    return [(y0 + i, x0, r) for i, r in enumerate(rows)]


def _shift(parts, dy, dx=0):
    return [(y + dy, x + dx, s) for y, x, s in parts]


# Frontal face, 15 wide. His right eye is on the viewer's left.
FACE = [
    ".4...........4.",   # 0 ear tips, soft orange
    ".45.........54.",   # 1
    ".9p9.......9p9.",   # 2 inner ear
    ".9pp9.....9pp9.",   # 3
    "999999900999999",   # 4 crown highlight
    "999999000099999",   # 5
    "945599999999999",   # 6 the orange gathers around his right eye
    "34eee59999eee99",   # 7 flat lids
    "34vwv55555vwv99",   # 8 sparkle; soft orange down the nose bridge
    "45vvv45554vvv99",   # 9
    "94xxx45p54xxx99",   # 10 glow, nose
    "894455e5e549998",   # 11 little :3 mouth
]
# Fluffy: cheek tufts widen the face to 19 px and a ruff hangs under the chin
SIDES = ["..", "..", "..", ".8", "..", "..", ".8", ".9", "89", "99", "89", "98"]
HEAD = [l + f + l[::-1] for l, f in zip(SIDES, FACE)] + [
    "8999999455549999998",   # 12 muzzle inside the ruff
    "9899999999999999989",   # 13
    ".899999900099999998",   # 14 ruff
    "..8999999999999998.",   # 15
    "...89990999909998..",   # 16
    "....8.898.898.8....",   # 17 tufted edge
]
HEAD = [r.ljust(19, ".")[:19] for r in HEAD]
COLLAR = [(13, 5, "ddddddddd"), (14, 8, "ghg")]   # symmetric about the face, so it survives the mirror

BODY = [
    "...8899999988...",   # 0 back
    ".88999000009998.",   # 1 highlight along the spine
    "8999999999999998",   # 2
    "8999999999999998",   # 3
    "7899999999999998",   # 4
    ".789999999999987",   # 5 belly
    "..78889999988878",   # 6
    "..7.787.8887.87.",   # 7 tufted fringe
]

TAIL = {   # big plume with soft orange rings, arching up and curling forward at the tip
    0: ["....3443", "...34443", "..3444..", ".89990..", ".99990..", "34444...", "34443...", "89990...",
        "99990...", ".34443..", "..34443.", "...89999", "....8999"],
    1: ["...3443.", "..34443.", "..3444..", ".89990..", ".99990..", "34444...", "34443...", "89990...",
        "99990...", ".34443..", "..34443.", "...89999", "....8999"],
}


def _leg(x, y, near):
    return _rows(x, y, ["999", "989", "000"] if near else ["88", "78", "77"])


LEGS = {   # (back far, back near, front far, front near) x positions
    0: (5, 7, 12, 14),
    1: (6, 6, 13, 13),
    2: (4, 8, 11, 15),
}


def _parts(phase=0, swish=0, blink=False, left=False):
    bob = 1 if phase == 1 else 0
    head = HEAD
    if left:   # mirrored body: pre-mirror the face so the patch stays on his right eye
        head = [r[::-1] for r in head]
    if blink:
        # eyes shut to a lash line on row 9; the rest of the eye becomes fur
        head = [r if not 7 <= i <= 10 else "".join(("e" if i == 9 else "9") if c in "evwx" else c for c in r)
                for i, r in enumerate(head)]
    bf, bn, ff, fn = LEGS[phase]
    far = _leg(bf, 23, False) + _leg(ff, 23, False)
    near = _leg(bn, 23, True) + _leg(fn, 23, True)
    tail = _rows(1, 3 + bob, TAIL[swish])
    body = _rows(4, 16 + bob, BODY)
    face = _rows(12, 6 + bob, head)
    collar = _shift(COLLAR, 6 + bob, 12)
    back = [canvas(tail, W, H), canvas(far, W, H)]
    mid = [canvas(body, W, H), canvas(near, W, H)]
    face, collar = canvas(face, W, H), canvas(collar, W, H)
    # white fur on white fur needs a soft line where one shape overlaps another
    return back + [_edge(face_or_body, back) for face_or_body in [mid[0]]] + mid + [_edge(face, back + mid), face, collar]


def _edge(top, below):
    """Fur-shade line on the pixels of `below` that touch `top`'s shape (an inner outline)."""
    g = [["."] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if top[y][x] != ".":
                continue
            if not any(b[y][x] != "." for b in below):
                continue
            if any(0 <= y + dy < H and 0 <= x + dx < W and top[y + dy][x + dx] != "."
                   for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1))):
                g[y][x] = "7"
    return ["".join(r) for r in g]


QUESO = dict(points="flame", collar="sky", note="fluffy flame point Siamese: white, soft orange mask and ringed tail")


def pet(frame="idle", points=None, collar=None, left=False):
    """frame: idle, swish, blink, walk0..walk3. left=True faces left (markings stay correct)."""
    points, collar = points or QUESO["points"], collar or QUESO["collar"]
    phase, swish, blink = 0, 0, frame == "blink"
    if frame == "swish":
        swish = 1
    if frame.startswith("walk"):
        phase = [2, 1, 0, 1][int(frame[-1])]
    parts = _parts(phase, swish, blink, left)
    if left:
        parts = [[r[::-1] for r in g] for g in parts]
    im = compose_pet(parts, points, collar, (W, H), coats=POINTS)
    bb = im.getbbox()
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.alpha_composite(im, (0, 28 - (bb[3] - 1)))
    return out
