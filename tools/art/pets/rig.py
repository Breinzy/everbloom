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
        name="Cat", palette=cat.PALETTE,
        front=cat.BODY, front_cx=9, front_tail=cat.TAIL, front_tail_at=(14, 6),
        eyes=[(6, 7), (12, 7)], lid="q", neck=10,
        paws=[(5, 9), (9, 13)], paw_rows=(14, 17),
        side_head=cat.SIDE_HEAD, side_body=cat.SIDE_BODY, side_body_y=cat.SIDE_BODY_Y,
        side_tail=cat.SIDE_TAIL, side_tail_at=(18, 3),
        leg=cat.LEG, leg_lifted=cat.LEG_LIFTED, legs_x=(2, 5, 14, 17), leg_colours=("r", "q", "r", "q"),
        leg_y=15, side_cx=11,
        back=cat.BACK, back_tail=cat.TAIL, back_tail_at=cat.BACK_TAIL_AT,
        back_paws=[(3, 8), (10, 15)], back_paw_rows=(15, 17),
    ),
}
for key, name, body, side_head, back, pal in (
    ("grey", "Grey shih tzu", dog.GREY_BODY, dog.GREY_SIDE_HEAD, dog.GREY_BACK, dog.GREY),
    ("blonde", "Blonde shih tzu", dog.BLONDE_BODY, dog.BLONDE_SIDE_HEAD, dog.BLONDE_BACK, dog.BLONDE),
):
    PETS[key] = _pet(
        name=name, palette=pal,
        front=body, front_cx=9, front_tail=dog.TAIL, front_tail_at=(17, 12),
        eyes=[(6, 7), (12, 7)], lid="q", neck=13,
        paws=[(4, 9), (9, 14)], paw_rows=(16, 18),
        side_head=side_head, side_body=dog.SIDE_BODY, side_body_y=dog.SIDE_BODY_Y,
        side_tail=dog.TAIL, side_tail_at=dog.SIDE_TAIL_AT,
        leg=dog.LEG, leg_lifted=dog.LEG_LIFTED, legs_x=dog.LEGS_X, leg_colours=dog.LEG_COLOURS,
        leg_y=dog.SIDE_BODY_Y + 5, side_cx=11,
        back=back, back_tail=dog.TAIL, back_tail_at=dog.BACK_TAIL_AT,
        back_paws=[(4, 9), (9, 14)], back_paw_rows=(16, 18),
    )


def _grid(rows):
    return [list(r) for r in rows]


def _eyes(pet, rows, eyes):
    if eyes == "open":
        return rows
    g = _grid(rows)
    for x, y in pet["eyes"]:
        if eyes in ("blink", "closed"):
            g[y][x] = pet["lid"]
        elif eyes == "joy":
            g[y + 1][x] = pet["lid"]
            g[y + 1][x - 1] = "e"
            g[y + 1][x + 1] = "e"
    return ["".join(r) for r in g]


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


def front(pet, eyes="open", hop=0, plant=None, sink=0, tail=0):
    p = PETS[pet]
    rows = _sink(p, _eyes(p, p["front"], eyes), sink)
    ox = CX - p["front_cx"]
    oy = FEET_Y - _bottom(p["front"])
    c = Canvas(CELL_W, CELL_H)
    tx, ty = p["front_tail_at"]
    c.stamp(p["front_tail"], ox + tx + tail, oy + ty - hop + sink)
    c.stamp(rows, ox, oy - hop)
    if hop and plant is not None:
        _plant(c, p["front"], p["paws"][plant], p["paw_rows"], ox, oy)
    return c.rows()


def back(pet, hop=0, plant=None, tail=0):
    p = PETS[pet]
    ox = CX - p["front_cx"]
    oy = FEET_Y - _bottom(p["back"])
    c = Canvas(CELL_W, CELL_H)
    c.stamp(p["back"], ox, oy - hop)
    if hop and plant is not None:
        _plant(c, p["back"], p["back_paws"][plant], p["back_paw_rows"], ox, oy)
    tx, ty = p["back_tail_at"]
    c.stamp(p["back_tail"], ox + tx + tail, oy + ty - hop)
    return c.rows()


def side(pet, lifts=(0, 0, 0, 0), bob=0, tail=0):
    p = PETS[pet]
    leg_h = len(p["leg"])
    bottom = p["leg_y"] + leg_h - 1
    ox = CX - p["side_cx"]
    oy = FEET_Y - bottom + bob
    c = Canvas(CELL_W, CELL_H)
    tx, ty = p["side_tail_at"]
    c.stamp(p["side_tail"], ox + tx + tail, oy + ty)

    def legs(which):
        for i in which:
            rows = p["leg_lifted"] if lifts[i] else p["leg"]
            c.stamp([r.replace("@", p["leg_colours"][i]) for r in rows], ox + p["legs_x"][i], oy + p["leg_y"])

    legs((0, 2))
    c.stamp(p["side_body"], ox, oy + p["side_body_y"])
    legs((1, 3))
    c.stamp(p["side_head"], ox, oy)
    return c.rows()


VIEWS = {"down": front, "side": side, "up": back}

# (view, anim) -> list of frame params, and per-frame timings in ms.
CYCLES = {
    ("down", "idle"): [dict(), dict(tail=1), dict(eyes="blink"), dict(tail=1)],
    ("down", "walk"): [dict(), dict(hop=1, plant=0, tail=1), dict(), dict(hop=1, plant=1, tail=-1)],
    ("down", "sleep"): [dict(eyes="closed", sink=2), dict(eyes="closed", sink=1)],
    ("down", "happy"): [dict(eyes="joy"), dict(eyes="joy", hop=2, tail=1), dict(eyes="joy", tail=-1), dict(eyes="joy", hop=1, tail=1)],
    ("side", "walk"): [dict(lifts=(1, 0, 0, 1)), dict(bob=-1, tail=1), dict(lifts=(0, 1, 1, 0)), dict(bob=-1, tail=1)],
    ("up", "walk"): [dict(), dict(hop=1, plant=0, tail=1), dict(), dict(hop=1, plant=1, tail=-1)],
}
TIMING = {
    "idle": [700, 300, 150, 300],
    "walk": [130, 130, 130, 130],
    "sleep": [900, 900],
    "happy": [140, 140, 140, 140],
}


def frame(pet, view, params):
    return check(VIEWS[view](pet, **params), f"{pet}:{view}")
