"""Queso, a flame point Siamese: mostly white, soft orange mask with the colour strongest around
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
HEAD = [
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
    ".8999455549998.",   # 12 muzzle
    "..88999999988..",   # 13 chin
    "....8888888....",   # 14
]
COLLAR = [(13, 3, "ddddddddd"), (14, 6, "ghg")]   # symmetric, so it survives the mirror

BODY = [
    "..8899999988..",   # 0 back
    ".890000099998.",   # 1 highlight along the spine
    "89999999999998",   # 2
    "89999999999998",   # 3
    "78999999999987",   # 4
    ".788999999887.",   # 5 belly shade
    "..778888887...",   # 6
]

TAIL = {   # ringed, rising from the rump and curling forward at the tip
    0: ["...443", "..43..", ".99...", ".99...", "34....", "43....", "99....", "99....", ".34...", ".43...",
        "..99..", "...99."],
    1: ["..443.", ".43...", ".99...", "99....", "34....", "43....", "99....", "99....", ".34...", ".43...",
        "..99..", "...99."],
}


def _leg(x, y, near):
    return _rows(x, y, ["99", "99", "89", "00"] if near else ["78", "78", "78", "88"])


LEGS = {   # (back far, back near, front far, front near) x positions
    0: (5, 7, 13, 15),
    1: (6, 6, 14, 14),
    2: (4, 8, 12, 16),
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
    tail = _rows(1, 5 + bob, TAIL[swish])
    body = _rows(4, 17 + bob, BODY)
    face = _rows(15, 8 + bob, head)
    collar = _shift(COLLAR, 8 + bob, 15)
    return [canvas(tail, W, H), canvas(far, W, H), canvas(body, W, H), canvas(near, W, H),
            canvas(face, W, H), canvas(collar, W, H)]


QUESO = dict(points="flame", collar="sky", note="flame point Siamese: white, soft orange mask and ringed tail")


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
