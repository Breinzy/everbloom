"""Shih tzus, drawn to match the cat sheet's style: black outline, big head,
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


# Grey-and-white: grey head and ears, white blaze, muzzle, beard and chest.
GREY_BODY = check(mirror_half([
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
]), "grey shih tzu")

# Blonde: golden face all over with a cream muzzle (no blaze), teddy-bear style.
BLONDE_BODY = check(mirror_half([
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
]), "blonde shih tzu")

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
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0), "t": (240, 128, 140),
    "c": (250, 248, 246), "C": (222, 222, 230),
    "p": (196, 196, 206), "q": (156, 156, 170), "r": (118, 118, 134), "s": (84, 84, 100),
    "B": (236, 110, 150), "b": (196, 72, 112), "R": (222, 92, 134), "Y": (249, 196, 11), "y": (255, 236, 18),
}
BLONDE = {
    "k": (0, 0, 0), "e": (0, 0, 0), "n": (0, 0, 0), "t": (240, 128, 140),
    "c": (255, 244, 222), "C": (244, 224, 188),
    "p": (248, 218, 156), "q": (232, 188, 112), "r": (204, 150, 78), "s": (164, 110, 52),
    "B": (120, 170, 230), "b": (80, 124, 190), "R": (86, 140, 214), "Y": (249, 196, 11), "y": (255, 236, 18),
}


# ------------------------------------------------------------------ side (facing left)
def _turn(front, extra="qq"):
    """Face shifted two pixels left inside the head: far ear narrows, near ear widens."""
    top = [
        ".....kk.kk..........",
        "....kBbkbBk.........",
        "....kbBBBbkkkkk.....",
        "..kkqkkkkkqqqqqkk...",
    ]
    mid = [r[0:2] + r[4:15] + extra + r[15:20] for r in front[4:13]]
    low = [
        "kqkRRRRYRRRRkqqqrqk.",
        ".k...kccyc..kqrqk...",
        "............kkkk....",
    ]
    return check(top + mid + low, "dog side head")


GREY_SIDE_HEAD = _turn(GREY_BODY)
BLONDE_SIDE_HEAD = _turn(BLONDE_BODY)

# Body behind the head, 26 wide, top row lines up with head row 12.
SIDE_BODY = check([
    ".................kkkk...",
    "..kccccccccccqqqqqqqqk..",
    ".kcccccccccccqqqqqqqqqk.",
    ".kccccccccccccccqqqqqqk.",
    ".kCcccccccccccccccccqk..",
    "..kkkkkkkkkkkkkkkkkkk...",
], "dog side body")
SIDE_BODY_Y = 12
SIDE_TAIL_AT = (17, 6)
LEG = ["k@@k", "k@@k", ".kk."]
LEG_LIFTED = ["k@@k", ".kk."]
LEGS_X = (2, 5, 14, 17)      # far front, near front, far back, near back
LEG_COLOURS = ("C", "c", "C", "c")


# ------------------------------------------------------------------ back (walking away)
def _back(front):
    rows = list(front[:3]) + [
        "..kkqqqkkkkkqqqkk...",
        ".kqqqqqqqpqqqqqqqk..",
        "kqqrqqqqqpqqqqqrqqk.",
        "kqrqqqqqqpqqqqqqrqk.",
        "kqrqqqqqqqqqqqqqrqk.",
        "kqrqkqqqqqqqqqkqrqk.",
        "kqrqkqqqqqqqqqkqrqk.",
        "kqrqkqqqqqqqqqkqrqk.",
        "kqrqkrqqqqqqqrkqrqk.",
        "kqrqkrrqqqqqrrkqrqk.",
        "kqrkkRRRRRRRRRkkrqk.",
        ".kk.kqqqqqqqqqk.kk..",
        "...kqqqqqqqqqqqk....",
        "...kqqqqqqqqqqqk....",
        "...kqcccckccccqk....",
        "....kkkkkkkkkkk.....",
    ]
    return check(rows, "dog back")


GREY_BACK = _back(GREY_BODY)
BLONDE_BACK = _back(BLONDE_BODY)
BACK_TAIL_AT = (7, 9)
