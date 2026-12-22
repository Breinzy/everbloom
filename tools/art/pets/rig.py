"""Animation rig shared by the pets.

Every pet is a dict of parts (see PETS below). Frames are composed into a
common 30x26 cell with the feet on FEET_Y and the body centred on CX, so the
game can swap pets and views without re-aligning anything.

Views: "down" (front), "side" (facing left; the game flips it for right),
"up" (back). Animations: idle, walk, sleep, happy.
"""
from pixel import Canvas, check
from . import cat, dog

CELL_W, CELL_H = 30, 26
FEET_Y = 24          # bottom row of the paws
CX = 14              # body centre column


def _pet(**kw):
    return kw


PETS = {
    "cat": _pet(
        name="Queso", palette=cat.PALETTE,
        front=cat.BODY, front_cx=9, front_tail=cat.TAIL, front_tail_at=(13, 5),
        eyes=[(6, 7), (12, 7)], lid="c", neck=10,
        paws=[(5, 9), (9, 13)], paw_rows=(14, 17),
        side_head=cat.SIDE_HEAD, side_body=cat.SIDE_BODY, side_body_y=cat.SIDE_BODY_Y,
        side_tail=cat.SIDE_TAIL, side_tail_at=(17, 0),
        leg=cat.LEG, leg_lifted=cat.LEG_LIFTED, legs_x=(2, 5, 14, 17), leg_colours=("C", "c", "C", "c"),
        leg_y=15, side_cx=11,
        back=cat.BACK, back_tail=cat.BACK_TAIL, back_tail_at=cat.BACK_TAIL_AT,
        back_paws=[(3, 8), (10, 15)], back_paw_rows=(15, 17),
        front_puff=cat.PUFF_TAIL, front_puff_at=cat.PUFF_TAIL_AT,
        side_puff=cat.SIDE_PUFF_TAIL, side_puff_at=cat.SIDE_PUFF_TAIL_AT, groom=cat.GROOM,
    ),
}
for key, name, shape, pal in (
    ("grey", "Yuuki", dog.YUUKI, dog.GREY),
    ("blonde", "Pika", dog.PIKA, dog.BLONDE),
):
    PETS[key] = _pet(
        name=name, palette=pal, front_tail=dog.TAIL, lid="q", neck=13, paw_rows=(16, 18),
        side_tail=dog.TAIL, leg=dog.LEG, leg_lifted=dog.LEG_LIFTED, leg_colours=dog.LEG_COLOURS,
        side_cx=11, back_tail=dog.TAIL, back_paw_rows=(16, 18), **shape,
    )


def _grid(rows):
    return [list(r) for r in rows]


def _eyes(pet, rows, eyes, at=None):
    if eyes == "open":
        return rows
    g = _grid(rows)
    for i, (x, y) in enumerate(at or pet["eyes"]):
        out = -1 if i == 0 else 1                # away from the nose
        if eyes in ("blink", "closed"):
            g[y][x] = pet["lid"]
        elif eyes == "joy":
            g[y + 1][x] = pet["lid"]
            g[y + 1][x - 1] = "e"
            g[y + 1][x + 1] = "e"
        elif eyes == "wide":                     # pupils blown wide, with a shine
            for yy in (y, y + 1):
                g[yy][x + out] = "e"
            g[y][min(x, x + out)] = "W"
        elif eyes == "cross":                    # both eyes on the nose
            for yy in (y, y + 1):
                g[yy][x], g[yy][x - out] = g[yy][x - out], g[yy][x]
    return ["".join(r) for r in g]


def _chin(pet, rows, chin):
    """Chin up: the head rises on a longer neck (the row under the chin repeats)."""
    n = pet["neck"]
    return rows[:n] + [rows[n - 1]] * chin + rows[n:]


def _find(rows, ch):
    for y, r in enumerate(rows):
        if ch in r:
            return r.index(ch), y
    return None


def _sink(pet, rows, sink):
    """Lower the head onto the body (sleeping loaf)."""
    if not sink:
        return rows
    n = pet["neck"]
    head, body = rows[:n + 1], rows[n + 1:]
    c = Canvas(len(rows[0]), len(rows))
    c.stamp(body, 0, n + 1)
    c.stamp(head, 0, sink)
    return c.rows()


def _bottom(rows):
    for y in range(len(rows) - 1, -1, -1):
        if rows[y].strip("."):
            return y
    return 0


def _plant(c, rows, cols, row_range, ox, oy):
    """Draw one paw where it was before the hop: the leg reaches the ground."""
    x0, x1 = cols
    y0, y1 = row_range
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            ch = rows[y][x]
            if ch != ".":
                c.put([(ox + x, oy + y)], ch)


OFFERED = [".kk.", "kcck", "kcck", "kCCk", ".kk."]


def _tongue(rows, n):
    """A blep: the tongue pokes out under the mouth (2: further, and lolling)."""
    x, y = _find(rows, "t")
    g = _grid(rows)
    for k in range(1, n + 1):
        g[y + k][x] = "t"
    if n > 1:
        g[y + n][x + 1] = "t"
    return ["".join(r) for r in g]


def _bark(rows):
    """Mouth wide open, mid-woof."""
    x, y = _find(rows, "t")
    g = _grid(rows)
    g[y][x] = "n"
    g[y + 1][x - 1], g[y + 1][x], g[y + 1][x + 1] = "n", "t", "n"
    g[y + 2][x] = "n"
    return ["".join(r) for r in g]


def _kick(rows, xs, y0, y1):
    """Lift a paw (columns xs, rows y0..y1) a pixel higher; the leg stretches under it."""
    g = _grid(["." * len(rows[0])] + rows)      # a spare row on top
    x0, x1 = xs
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            g[y][x] = g[y + 1][x]
    for x in range(x0, x1 + 1):
        if g[y1 + 2][x] != "c":
            g[y1 + 1][x] = g[y1 + 2][x]
    return ["".join(r) for r in g]


def _belly(pet, roll=0, shift=0, tail=0, eyes="joy", tongue=1):
    """On her back, paws in the air, wiggling: roll = 1 / -1 kicks one front
    paw and the opposite back paw up (the wiggle), shift slides her a pixel."""
    p = PETS[pet]
    f, c0 = _eyes(p, p["front"], eyes), p["front_cx"]
    face = []
    for r in range(12, 4, -1):                  # the face upside down, chin first
        s = f[r][c0 - 5:c0 + 1]
        face.append("....." + s if s[0] == "k" else "....kq" + s[1:])
    half = dog.BELLY_TOP + face + dog.BELLY_EARS
    rows = [r + r[:-1][::-1] for r in half]
    if tongue:                                  # hanging out of her mouth, upside down
        g = _grid(rows)
        g[len(dog.BELLY_TOP)][10] = "t"
        rows = ["".join(r) for r in g]
    oy = FEET_Y - (len(rows) - 1)
    ox = CX - 10 + shift
    if roll:
        rows = _kick(rows, (5, 9) if roll > 0 else (11, 15), 0, 2)
        rows = _kick(rows, (16, 20) if roll > 0 else (0, 4), 2, 4)
    c = Canvas(CELL_W, CELL_H)
    c.stamp(p["front_tail"], ox + 8 + tail, oy - 2)     # wagging between her hind paws
    c.stamp(rows, ox, oy - (len(rows) - len(half)))
    return c.rows()


def front(pet, eyes="open", hop=0, plant=None, sink=0, tail=0, shake=0, chin=0, lift=None, tongue=0, puff=False, groom=0,
          offer=None, offer_h=3, bark=False, roll=None, shift=0):
    if roll is not None:
        return _belly(pet, roll, shift, tail, eyes, tongue)
    p = PETS[pet]
    rows = _sink(p, _eyes(p, p["front"], eyes), sink)
    if tongue:
        rows = _tongue(rows, tongue)
    if bark:
        rows = _bark(rows)
    if groom:                                   # a paw up to the mouth for a wash (2: the paw dips, a lick)
        rows = Canvas(len(rows[0]), len(rows)).stamp(rows, 0, 0).stamp(p["groom"][groom - 1], 0, 0).rows()
    if offer is not None:                       # a front paw lifted and held out, very properly
        (x0, x1), (y0, _) = p["paws"][offer], p["paw_rows"]
        x = (x0 + x1) // 2 - 2 + offer
        g = _grid(rows)
        for xx in range(x0 + 1, x1):
            if g[y0][xx] == "C":
                g[y0][xx] = "c"                  # the toes have gone up
        rows = Canvas(len(rows[0]), len(rows)).stamp(["".join(r) for r in g], 0, 0).stamp(OFFERED, x, y0 - offer_h).rows()
    ox = CX - p["front_cx"]
    oy = FEET_Y - _bottom(p["front"])
    c = Canvas(CELL_W, CELL_H)
    tail_rows, (tx, ty) = (p["front_puff"], p["front_puff_at"]) if puff else (p["front_tail"], p["front_tail_at"])
    c.stamp(tail_rows, ox + tx + tail, oy + ty - hop + sink - chin)
    if chin:
        rows = _chin(p, rows, chin)
    if shake:                                   # a head whip: the head swings, the body stays put
        n = p["neck"] + 2                        # the ear tips swing with it
        c.stamp(rows[n + chin:], ox, oy - hop + n)
        c.stamp(rows[:n + chin], ox + shake, oy - hop - chin)
    else:
        c.stamp(rows, ox, oy - hop - chin)
    if hop and plant is not None:
        _plant(c, p["front"], p["paws"][plant], p["paw_rows"], ox, oy)
    if lift:                                    # one front paw up off the floor (kneading, or offered)
        i, n = lift
        (x0, x1), (y0, y1) = p["paws"][i], p["paw_rows"]
        g = c.g
        for x in range(ox + x0 + (1 if i else 0), ox + x1 + (0 if i else 1)):
            col = [g[oy + y][x] for y in range(y0, y1 + 1)]
            for k, ch in enumerate(col):
                g[oy + y0 + k - n][x] = ch
            for k in range(n):
                g[oy + y1 - k][x] = "."
    return c.rows()


def back(pet, hop=0, plant=None, tail=0, duck=0, rear=0):
    """duck: the head down in a hole that many pixels; rear: the bum up on
    straightened hind legs (digging, seen from behind)."""
    p = PETS[pet]
    ox = CX - p["front_cx"]
    oy = FEET_Y - _bottom(p["back"])
    c = Canvas(CELL_W, CELL_H)
    if duck or rear:
        n = p["neck"] + 1                       # the first row of the bum
        head, body = p["back"][:n], p["back"][n:]
        body = body[:3] + [body[2]] * rear + body[3:]
        c.stamp(head, ox, oy + duck)
        c.stamp(body, ox, oy + n - rear)
    else:
        c.stamp(p["back"], ox, oy - hop)
    if hop and plant is not None:
        _plant(c, p["back"], p["back_paws"][plant], p["back_paw_rows"], ox, oy)
    tx, ty = p["back_tail_at"]
    c.stamp(p["back_tail"], ox + tx + tail, oy + ty - hop - (rear + 2 if duck or rear else 0))
    return c.rows()


def side(pet, lifts=(0, 0, 0, 0), bob=0, tail=0, puff=False, stiff=0, eyes="open", flat=False,
         chin=0, bark=False, tongue=0, rub=0, rear=0, nose=0, dig=0, scrape=0):
    """rub: face down in the cushions by that many pixels, bum `rear` pixels up (the happy rub).
    nose: the head lowered that many pixels, nose to the ground (a sniff).
    dig: tipped forward like rub, but the front legs stay down, digging; scrape
    pulls the lifted front paw back under her chest (the dirt goes flying)."""
    p = PETS[pet]
    leg_h = len(p["leg"])
    bottom = p["leg_y"] + leg_h - 1
    ox = CX - p["side_cx"]
    oy = FEET_Y - bottom + bob - stiff
    tilt = rub or dig
    up = rear if tilt else 0
    c = Canvas(CELL_W, CELL_H)
    tail_rows, (tx, ty) = (p["side_puff"], p["side_puff_at"]) if puff else (p["side_tail"], p["side_tail_at"])
    c.stamp(tail_rows, ox + tx + tail, oy + ty - chin - (up + 1 if tilt else 0))

    def legs(which):
        if flat:                                # sprawled flat out: no legs under her
            return
        for i in which:
            if rub and i in (0, 1):             # the front legs fold away under her chest
                continue
            rows = p["leg_lifted"] if lifts[i] else p["leg"]
            if dig and i in (0, 1):             # digging: short front legs from the lowered chest
                drop = dig - 1
                rows = rows[drop:] if len(rows) > drop + 1 else rows[-2:]
                dx = scrape if lifts[i] else 0
                c.stamp([r.replace("@", p["leg_colours"][i]) for r in rows], ox + p["legs_x"][i] + dx,
                        oy + p["leg_y"] + drop + (len(p["leg"]) - drop - len(rows)) if not lifts[i] else oy + p["leg_y"] + drop)
                continue
            rows = rows[:1] * (stiff + up) + rows   # up on tiptoe, legs straight
            c.stamp([r.replace("@", p["leg_colours"][i]) for r in rows], ox + p["legs_x"][i], oy + p["leg_y"] - up)

    legs((0, 2))
    if tilt:                                    # tipped forward: chest down, bum up
        for y, r in enumerate(p["side_body"]):
            for x, ch in enumerate(r):
                if ch != ".":
                    dy = -up if x >= 13 else 0 if x >= 8 else tilt - 1
                    c.put([(ox + x, oy + p["side_body_y"] + y + dy)], ch)
    else:
        c.stamp(p["side_body"], ox, oy + p["side_body_y"])
    legs((1, 3))
    head = p["side_head"]
    if eyes != "open":
        ex = [(x, y) for y, r in enumerate(head) for x, ch in enumerate(r) if ch == "e"]
        top = min(y for _, y in ex)
        head = _eyes(p, head, eyes, at=sorted((x, y) for x, y in ex if y == top))
    if tongue:
        head = _tongue(head, tongue)
    if bark:
        head = _bark(head)
    if chin:
        head = _chin(p, head, chin)
    c.stamp(head, ox, oy - chin + rub + dig + nose)
    return c.rows()


VIEWS = {"down": front, "side": side, "up": back}

# (view, anim) -> list of frame params, and per-frame timings in ms.
CYCLES = {
    ("down", "idle"): [dict(), dict(tail=1), dict(eyes="blink"), dict(tail=1)],
    ("down", "walk"): [dict(), dict(hop=1, plant=0, tail=1), dict(), dict(hop=1, plant=1, tail=-1)],
    ("down", "sleep"): [dict(eyes="closed", sink=2), dict(eyes="closed", sink=1)],
    ("down", "happy"): [dict(eyes="joy"), dict(eyes="joy", hop=2, tail=1), dict(eyes="joy", tail=-1), dict(eyes="joy", hop=1, tail=1)],
    ("down", "shake"): [dict(shake=-2, eyes="closed", tail=-1), dict(shake=-1), dict(shake=2, eyes="closed", tail=1), dict(shake=1)],
    ("side", "walk"): [dict(lifts=(1, 0, 0, 1)), dict(bob=-1, tail=1), dict(lifts=(0, 1, 1, 0)), dict(bob=-1, tail=1)],
    ("up", "walk"): [dict(), dict(hop=1, plant=0, tail=1), dict(), dict(hop=1, plant=1, tail=-1)],
    # personalities. Everyone: a slow blink (I love you, in pet).
    ("down", "love"): [dict(), dict(eyes="closed", tail=1)],
    # Queso, cuddly: kneading with his eyes shut, and a wash.
    ("down", "knead"): [dict(eyes="closed", lift=(0, 1)), dict(eyes="closed"), dict(eyes="closed", lift=(1, 1), tail=1), dict(eyes="closed")],
    ("down", "groom"): [dict(eyes="closed", groom=1), dict(eyes="closed", groom=2)],
    # Queso, a spaz: eyes like saucers, the tail a bottle brush, up on tiptoe, then off like a shot.
    ("down", "spaz"): [dict(eyes="wide", puff=True), dict(eyes="wide", puff=True, shake=1, hop=1), dict(eyes="wide", puff=True, shake=-1)],
    ("side", "spaz"): [dict(eyes="wide", puff=True, stiff=2), dict(eyes="wide", puff=True, stiff=2, tail=1)],
    ("side", "zoom"): [dict(lifts=(1, 0, 0, 1), eyes="wide", puff=True), dict(bob=-1, eyes="wide", puff=True),
                       dict(lifts=(0, 1, 1, 0), eyes="wide", puff=True), dict(bob=-1, eyes="wide", puff=True, tail=1)],
    # Yuuki, a goof: tongue out, a sneeze that surprises her, seeing stars, flat on her face.
    ("down", "blep"): [dict(tongue=1), dict(tongue=1, tail=1), dict(tongue=1, eyes="blink"), dict(tongue=1, tail=1)],
    ("down", "sneeze"): [dict(eyes="closed", chin=1), dict(eyes="closed", chin=2), dict(eyes="closed", sink=2), dict(eyes="blink")],
    ("down", "dizzy"): [dict(eyes="cross", tongue=2, shake=-1), dict(eyes="cross", tongue=2), dict(eyes="cross", tongue=2, shake=1), dict(eyes="cross", tongue=2)],
    ("side", "splat"): [dict(flat=True, bob=2, eyes="closed"), dict(flat=True, bob=2, eyes="cross")],
    # Pika, elegant: chin up, eyes closed, a paw offered as if to be kissed.
    ("down", "poise"): [dict(eyes="closed", chin=1), dict(eyes="closed", chin=1, tail=1)],
    ("down", "paw"): [dict(offer=0, eyes="closed", chin=1), dict(offer=0, eyes="closed", chin=1, tail=1)],
    # Pika, less elegant: barking at nothing, chin up; her happy rub, face down
    # along the couch with her bum in the air, then on her back, wiggling.
    ("side", "bark"): [dict(bark=True, chin=1, tail=1), dict()],
    ("down", "bark"): [dict(bark=True, chin=1, tail=1), dict()],
    ("side", "rub"): [dict(rub=2, rear=1, eyes="joy", tongue=1), dict(rub=3, rear=1, eyes="joy", tongue=1, tail=1)],
    ("down", "roll"): [dict(roll=0, eyes="joy", tongue=1), dict(roll=1, shift=-1, tail=1, eyes="joy", tongue=1),
                       dict(roll=0, eyes="joy", tongue=1), dict(roll=-1, shift=1, tail=-1, eyes="joy", tongue=1)],
    # Yuuki digs: face down at the hole, bum up, tail going, a front paw scraping
    # (the game throws the dirt out behind her). Pika sniffs: nose to the ground,
    # walking a scent trail, or snuffling on the spot.
    ("side", "dig"): [dict(dig=2, rear=1, lifts=(1, 0, 0, 0), scrape=-1), dict(dig=2, rear=2, lifts=(0, 1, 0, 0), scrape=-1, tail=1),
                      dict(dig=2, rear=1, tail=-1), dict(dig=2, rear=2, lifts=(1, 0, 0, 0), scrape=-1, tail=1)],
    ("side", "sniff"): [dict(nose=2, lifts=(1, 0, 0, 1)), dict(nose=2, bob=-1, tail=1), dict(nose=2, lifts=(0, 1, 1, 0)), dict(nose=2, bob=-1, tail=1)],
    ("side", "snuffle"): [dict(nose=2), dict(nose=3, tail=1), dict(nose=2), dict(nose=3, tail=-1)],
}
# animations only some of them have
ONLY = {"knead": ("cat",), "groom": ("cat",), "spaz": ("cat",), "zoom": ("cat",),
        "blep": ("grey", "blonde"), "sneeze": ("grey", "blonde"), "dizzy": ("grey", "blonde"), "splat": ("grey", "blonde"),
        "poise": ("grey", "blonde"), "paw": ("grey", "blonde"), "bark": ("grey", "blonde"),
        "rub": ("blonde",), "roll": ("blonde",),
        "dig": ("grey",), "sniff": ("grey", "blonde"), "snuffle": ("grey", "blonde")}
TIMING = {
    "idle": [700, 300, 150, 300],
    "walk": [130, 130, 130, 130],
    "sleep": [900, 900],
    "happy": [140, 140, 140, 140],
    "shake": [60, 40, 60, 40],
    "love": [1100, 700],
    "knead": [300, 140, 300, 140],
    "groom": [420, 320],
    "spaz": [90, 70, 90],
    "zoom": [60, 60, 60, 60],
    "blep": [700, 300, 150, 300],
    "sneeze": [380, 520, 220, 420],
    "dizzy": [170, 170, 170, 170],
    "splat": [900, 600],
    "poise": [1800, 900],
    "paw": [1500, 700],
    "bark": [170, 230],
    "rub": [150, 150],
    "roll": [130, 130, 130, 130],
    "dig": [110, 110, 110, 110],
    "sniff": [190, 190, 190, 190],
    "snuffle": [160, 120, 160, 120],
}


def frame(pet, view, params):
    return check(VIEWS[view](pet, **params), f"{pet}:{view}")
