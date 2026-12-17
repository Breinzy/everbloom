"""Shih tzus, drawn to match the cat sheet's style: coloured outline, big head,
small round body, 1x2 eyes, two front paws. One template, two coats.

Keys:
  k outline   e eyes   n nose/mouth   t tongue   B b bow, bow shade
  R collar    Y y tag, tag shine
  c C          light fur (face, chest), shade
  p q r s      coat colour, light -> darkest
"""
from pixel import check


def mirror_half(rows, width=20):
    """Left halves include the centre column; mirror without repeating it."""
    out = []
    for r in rows:
        full = r + r[:-1][::-1]
        out.append(full + "." * (width - len(full)))
    return out


def _cols(rows, col, n, only=None):
    """Repeat column `col` n more times (n < 0 removes it -n times), in the rows picked by `only`."""
    out = []
    for i, r in enumerate(rows):
        if only is not None and i not in only:
            out.append(r)
        elif n >= 0:
            out.append(r[:col + 1] + r[col] * n + r[col + 1:])
        else:
            out.append(r[:col] + r[col - n:])
    return out


def build(half, n, bulk=False):
    """One coat at its own width: n extra columns per side across the muzzle
    (wider-set eyes, broader chest), the bow kept centred. `bulk` pushes the
    body out under the ears for a chunkier, rounder pup."""
    rows = _cols(half[:3], 0, n) + _cols(half[3:], 7, n)
    if bulk:
        rows = [(".kkkq" + r[5:]) if i == 14 else ("..kq" + r[4:]) if 15 <= i <= 17 else
                ("..." + r[3:].replace(".", "k", 1)) if i == 18 else r for i, r in enumerate(rows)]
    return rows


# Grey-and-white: grey head and ears, white blaze, muzzle, beard and chest.
GREY_HALF = check([
    ".......kk.",
    "......kBbk",
    "....kkkbBB",
    "..kkqqqkkk",
    ".kqqqqqqqc",
    "kqqrqqqqqc",
    "kqrqqqqqcc",
    "kqrqqqeqcc",
    "kqrqkqeccc",
    "kqrqkqccnn",
    "kqrqkcccCn",
    "kqrqkcccnt",
    "kqrqkccccc",
    "kqrkkRRRRY",
    ".kk.kccccy",
    "...kqccccc",
    "...kqcCCCc",
    "...kqcccck",
    "....kkkkkk",
], "grey shih tzu")

# Blonde: golden face all over with a cream muzzle (no blaze), teddy-bear style.
BLONDE_HALF = check([
    ".......kk.",
    "......kBbk",
    "....kkkbBB",
    "..kkqqqkkk",
    ".kqqqqqqqq",
    "kqqrqqqqqq",
    "kqrqqqqqqq",
    "kqrqqqeqqq",
    "kqrqkqeqcc",
    "kqrqkqccnn",
    "kqrqkcccCn",
    "kqrqkcccnt",
    "kqrqkccccc",
    "kqrkkRRRRY",
    ".kk.kccccy",
    "...kqccccc",
    "...kqcCCCc",
    "...kqcccck",
    "....kkkkkk",
], "blonde shih tzu")

# Plume tail, tucked behind one hip like the cat's tail piece.
TAIL = check([
    "..kk..",
    ".kpqk.",
    "kpqqrk",
    "kqqrqk",
    "kqrqqk",
    ".kqqk.",
    "..kk..",
], "dog tail")

GREY = {
    "k": (67, 45, 70), "e": (39, 26, 44), "n": (56, 36, 51), "t": (240, 128, 140),
    "c": (255, 248, 232), "C": (224, 215, 228),
    "p": (202, 196, 214), "q": (161, 153, 179), "r": (125, 112, 144), "s": (93, 77, 113),
    "B": (236, 110, 150), "b": (196, 72, 112), "R": (222, 92, 134), "Y": (247, 179, 62), "y": (255, 232, 143),
}
BLONDE = {
    "k": (93, 54, 51), "e": (46, 29, 48), "n": (65, 37, 42), "t": (240, 128, 140),
    "c": (255, 244, 222), "C": (244, 224, 188),
    "p": (248, 218, 156), "q": (232, 188, 112), "r": (204, 150, 78), "s": (164, 110, 52),
    "B": (120, 170, 230), "b": (80, 124, 190), "R": (86, 140, 214), "Y": (247, 179, 62), "y": (255, 232, 143),
}


def slim(half):
    """The same face with thinner ears and a narrower chest: a slimmer pup."""
    out = []
    for i, r in enumerate(half):
        if i <= 4 or i == 14:
            out.append(r[1:])                 # the head outline steps in a pixel
        elif i <= 13:
            out.append(r[:3] + r[4:])         # one column less ear fur
        else:
            out.append(r[:6] + r[7:])         # one column less chest
    return out


# ------------------------------------------------------------------ side (facing left)
SIDE_TOP = [
    ".....kk.kk..........",
    "....kBbkbBk.........",
    "....kbBBBbkkkkk.....",
    "..kkqkkkkkqqqqqkk...",
]
SIDE_LOW = [
    "kqkRRRRYRRRRkqqqrqk.",
    ".k...kccyc..kqrqk...",
    "............kkkk....",
]


def _turn(front, n, extra="qq", ear=4):
    """Face shifted two pixels left inside the head: far ear narrows, near ear widens."""
    w = len(front[0])
    top, low = _cols(SIDE_TOP, 11, 2 * n), _cols(SIDE_LOW, 10, 2 * n)
    if ear < 4:
        top, low = _cols(top, 13, ear - 4), _cols(low, 15, ear - 4)
    mid = [r[0:2] + r[ear:w - 1 - ear] + extra + r[w - 1 - ear:w] for r in front[4:13]]
    return check(top + mid + low, "dog side head")


# Body behind the head, top row lines up with head row 12.
SIDE_BODY = check([
    ".................kkkk...",
    "..kccccccccccqqqqqqqqk..",
    ".kcccccccccccqqqqqqqqqk.",
    ".kccccccccccccccqqqqqqk.",
    ".kCcccccccccccccccccqk..",
    "..kkkkkkkkkkkkkkkkkkk...",
], "dog side body")
SIDE_BODY_Y = 12
LEG = ["k@@k", "k@@k", ".kk."]
LEG_LIFTED = ["k@@k", ".kk."]
LEG_COLOURS = ("C", "c", "C", "c")


# ------------------------------------------------------------------ belly up (Pika's happy rub)
# On her back, seen from above: four paws in the air with pink toe beans, the
# belly, then her head upside down with the ears flopped out on the floor.
# Left halves, centre column last; the face comes from the front view.
BELLY_TOP = [
    "......kkk..",
    ".....kctck.",
    ".kk..kccck.",
    "kcck.kqqkkk",
    "kctckkqqccc",
    ".kqqqqqcccc",
    "..kqqqccccc",
    "...kqqccccc",
    "...kkRRRRRY",
]
BELLY_EARS = [
    "..kkqqqqqqq",
    ".kqqrqqqqqq",
    "kqqrqqkkqkk",
    "kqrqqkk.kbB",
    ".kkkk...kBb",
    "........kk.",
]


# ------------------------------------------------------------------ back (walking away)
BACK_HALF = [
    "..kkqqqkkk",
    ".kqqqqqqqp",
    "kqqrqqqqqp",
    "kqrqqqqqqp",
    "kqrqqqqqqq",
    "kqrqkqqqqq",
    "kqrqkqqqqq",
    "kqrqkqqqqq",
    "kqrqkrqqqq",
    "kqrqkrrqqq",
    "kqrkkRRRRR",
    ".kk.kqqqqq",
    "...kqqqqqq",
    "...kqqqqqq",
    "...kqcccck",
    "....kkkkkk",
]


def _back(front, n, bulk=False, thin=False):
    half = ["." * 10] * 3 + BACK_HALF
    half = build(slim(half) if thin else half, n, bulk)
    return check(list(front[:3]) + mirror_half(half[3:], len(front[0])), "dog back")


# Per dog: Yuuki (grey) is the sturdy one, a column broader each side with a
# rounder chest and a deeper, longer body; Pika (blonde) is the slim one, with
# thinner ears, a narrower chest and a shallower, shorter body.
def _dog(half, n=0, bulk=False, thin=False):
    if thin:
        half = slim(half)
    hw = len(half[0])                           # half width, centre included
    w = 2 * (hw + n)
    front = check(mirror_half(build(half, n, bulk), w), "dog front")
    c = hw - 1 + n                              # centre column
    chest = 6 + n + (1 if bulk else 0) - (1 if thin else 0)
    edge = c + chest                            # right edge of the chest
    deep = 1 if bulk else -1 if (n < 0 or thin) else 0
    body = SIDE_BODY[:3] + SIDE_BODY[2:] if deep > 0 else SIDE_BODY[:2] + SIDE_BODY[3:] if deep < 0 else SIDE_BODY
    body = _cols(body, 19, deep)
    eye = 6 - (1 if thin else 0)
    lo, hi = c - chest + 1, edge - 1             # paws span the chest
    return dict(
        front=front, front_cx=c, front_tail_at=(edge + 2, 12),
        eyes=[(eye, 7), (2 * c - eye, 7)],
        paws=[(lo, c), (c, hi)],
        side_head=_turn(front, n, ear=3 if thin else 4), side_body=body, side_body_y=SIDE_BODY_Y,
        side_tail_at=(17 + deep, 6), legs_x=(2, 5, 14 + deep, 17 + deep),
        leg_y=SIDE_BODY_Y + len(body) - 1,
        back=_back(front, n, bulk, thin), back_tail_at=(c - 2, 9), back_paws=[(lo, c), (c, hi)],
    )


YUUKI = _dog(GREY_HALF, 1, bulk=True)
PIKA = _dog(BLONDE_HALF, thin=True)
GREY_BODY, BLONDE_BODY = YUUKI["front"], PIKA["front"]
