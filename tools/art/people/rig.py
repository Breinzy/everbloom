"""Composes villagers on the witch's rig.

A villager (a `Folk`) brings its own head drawings (hair, hats and beards
painted round the witch's own face, at the same place), its own torso per
view, and colour maps for its legs and arms (trousers, stockings, shoes,
sleeves). Legs and arms are the witch's, recoloured; feet stand on the same
ground row in the same 40 x 56 cell, so villagers and the witch line up.

Views: "down" (front), "side" (facing left; mirrored for right), "up" (back).
Animations: a calm 4-frame walk (no skipping: that's hers) and a breathing,
blinking idle.
"""
from pixel import Canvas, check, limb
import rig as W
import witch_back as B
import witch_front as F
import witch_side as S

CELL_W, CELL_H, FEET_Y = W.CELL_W, W.CELL_H, W.FEET_Y
OX, OY, SY = W.OX, W.OY, W.SY

# where the witch's head, torso, hips and shoulders sit in the cell, per view
HEAD_AT = {"down": (OX + F.HEAD_X, OY + F.HEAD_Y), "side": (S.HEAD_X, S.HEAD_Y + SY), "up": (OX + B.HAIR_X, OY + B.HAIR_Y)}
TORSO_AT = {"down": (OX + F.TORSO_X, OY + F.TORSO_Y), "side": (S.TORSO_X, S.TORSO_Y + SY), "up": (OX + B.TORSO_X, OY + B.TORSO_Y)}

# far limbs (side view) are a flat darker shade, as in the artist's drawings
FAR = {"a": "f", "e": "f", "d": "D", "q": "D", "p": "P", "t": "T", "W": "V", "h": "H", "E": "h", "A": "B", "m": "M", "u": "U"}


class Folk:
    """head / behind / torso: {view: (rows, dx, dy)} with offsets from the
    witch's head (or torso) position in that view. `top` rows of a head
    drawing sit above the witch's head row 0 (buns, hats).
    leg/band/foot: key maps for the leg above the ankle, the ankle band and
    the foot. sleeve: rows of each arm (from the shoulder) that are sleeve,
    coloured by `sleeve_keys`; side-view arms take `sleeve_side` (upper arm
    only, or "long" for the whole arm). drop: a child's head and body sit
    this much lower; legs: and its legs are this much shorter (so its torso
    is drop - legs rows shorter too). skirt: raised knees go under it.
    face: {view: {"open"|"blink"|"joy": {row: pixels}}}, the villager's own
    eyes and mouth, resting, blinking and smiling (see `face_on`). tall: a
    grown-up taller than the witch stands this many rows taller (see `taller`).
    lap: what shows below the hips when they sit (see `seated`), from the
    torso's left edge down to the feet; seat: how many torso rows stay above
    it (all but the last, unless a long skirt gives way to the lap). extra:
    their own animations beyond walk and idle, {name: (view, cycle, ms)}."""

    def __init__(self, key, name, pal, head, torso, behind=None, leg=None, band=None, foot=None,
                 sleeve=0, sleeve_keys=None, sleeve_side=None, drop=0, legs=0, skirt=False, far=None, top=None,
                 face=None, tall=0, lap=None, extra=None, seat=None):
        self.key, self.name, self.pal = key, name, pal
        self.head, self.torso, self.behind = head, torso, behind or {}
        self.leg = leg or {}
        self.band = band or {}
        self.foot = foot or {}
        self.sleeve, self.sleeve_keys = sleeve, sleeve_keys or {}
        self.sleeve_side = sleeve_side
        self.drop, self.legs, self.skirt = drop, legs, skirt
        self.far = dict(FAR, **(far or {}))
        self.top = top or {}
        self.face = face or {}
        self.tall = tall
        self.lap, self.extra = lap, extra or {}
        self.seat = seat
        for view, (rows, _, _) in head.items():
            check(rows, f"{key} head {view}")
        for view, (rows, _, _) in torso.items():
            check(rows, f"{key} torso {view}")
        for view, (rows, _, _) in self.behind.items():
            check(rows, f"{key} behind {view}")


def pad(rows, w):
    """Lets a drawing leave off trailing blanks: pads every row to w."""
    assert all(len(r) <= w for r in rows), [r for r in rows if len(r) > w]
    return [r.ljust(w, ".") for r in rows]


def remap(rows, m):
    return ["".join(m.get(ch, ch) for ch in r) for r in rows]


# ------------------------------------------------------------------ faces
# Everyone shares the witch's face grammar: eyes on the same rows, no outline,
# the same blink and the same smile timing. Within that, each villager has
# their own eyes, mouth and cheeks, so a little of who they are shows.
#
# A villager's face is patches over its head drawing, by state: "open" (the
# resting face) is always laid first, then "blink" or "joy" on top. Rows are
# numbered as the witch's head rows (the drawing's `top` is added) and pixels
# from column 0; "." keeps what is there, and the glasses frame ("G") is never
# painted over. Without its own face, a villager borrows the witch's blink and
# smile.
FRONT_JOY = {
    7: "..ccaaaaaaaaabbccc..",
    8: "..ccaiiaeiiiabbff...",
    9: "..cciaafeaaaiefff...",
    10: "...cafaeeafaaeffc...",
}


def at(x, pixels):
    """One row of an eye patch: `pixels` from column x on."""
    return "." * x + pixels


# the shared shut eyes: a blink is a line across each eye, a smile two arcs
BLINK = {
    "down": {7: at(4, "aaaaaaaaa"), 8: at(4, "aaaeeaaaa"), 9: at(4, "iiifeiiii"), 10: at(4, "aaaeeaaaa")},
    "side": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaaa"), 9: at(4, "iiieeiiie"), 10: at(4, "eaaf")},
}
SMILE = {
    "down": {7: at(4, "aaaaaaaaa"), 8: at(4, "aiieeiiia"), 9: at(4, "iaafeaaai"), 10: at(4, "aaaeeaaaa")},
    "side": {6: at(9, "aaa"), 7: at(4, "aaaaaaaaa"), 8: at(4, "aaaaaaii"), 9: at(4, "aiieeiaai"), 10: at(4, "iaai")},
}


def _variant(view, eyes):
    if view == "down":
        base = F.HEAD
        rows = list(base)
        if eyes == "blink":
            rows = F.head("blink")
        elif eyes == "joy":
            for y, r in FRONT_JOY.items():
                rows[y] = r
        return base, rows
    return S.HEAD, S.head(eyes)


FACE_COLS = range(3, 14)


def face_on(folk, view, rows, eyes):
    """Paints the villager's face, resting, blinking or smiling, on its head
    drawing (its face sits where the witch's does)."""
    if view == "up":
        return rows
    own = folk.face.get(view)
    if own:
        return paint_face(rows, folk.top.get(view, 0), [own["open"]] + ([own[eyes]] if eyes != "open" else []))
    if eyes == "open":
        return rows
    base, var = _variant(view, eyes)
    top = folk.top.get(view, 0)
    out = [list(r) for r in rows]
    for y, (a, b) in enumerate(zip(base, var)):
        for x in FACE_COLS:
            if a[x] != b[x] and b[x] not in "lbcx" and 0 <= y + top < len(out) and out[y + top][x] != "G":
                out[y + top][x] = b[x]
    return ["".join(r) for r in out]


def paint_face(rows, top, patches):
    out = [list(r) for r in rows]
    for patch in patches:
        for y, r in patch.items():
            while y + top >= len(out):          # a longer chin than the drawing
                out.append(["."] * len(out[0]))
            for x, ch in enumerate(r):
                if ch != "." and out[y + top][x] != "G":
                    out[y + top][x] = ch
    return ["".join(r) for r in out]


def glasses(rows, view, top):
    """The witch's glasses, on a villager's head drawing."""
    import accessories as Acc
    g, dx, dy = Acc.GLASSES["front" if view == "down" else view]
    out = [list(r) for r in rows]
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if ch != "." and 0 <= y + dy + top < len(out) and 0 <= x + dx < len(out[0]):
                out[y + dy + top][x + dx] = ch
    return ["".join(r) for r in out]


# ------------------------------------------------------------------ legs and arms, recoloured
def _legs(folk, rows):
    """Splits a leg drawing at its ankle band: leg above, band, foot below."""
    band = [i for i, r in enumerate(rows) if "h" in r or "H" in r]
    b0, b1 = band[0], band[-1]
    out = []
    for i, r in enumerate(rows):
        m = folk.leg if i < b0 else folk.band if i <= b1 else dict(folk.foot, f=folk.foot.get("e", "f"))
        out.append("".join(m.get(ch, ch) for ch in r))
    if folk.legs:                        # a child's legs: shorter in the shin
        k = min(folk.legs, b0 - 2)
        out = out[:2] + out[2 + k:]
    return out


def _arm(folk, rows):
    rows = list(rows)
    if folk.drop and len(rows) > 6:
        rows = rows[:2] + rows[3:]
    n = len(rows) - 2 if folk.sleeve == "long" else folk.sleeve
    return [remap([r], folk.sleeve_keys)[0] if i < n else r for i, r in enumerate(rows)]


def mirror(rows):
    return [r[::-1] for r in rows]


def front_legs(c, folk, p, back=False):
    bob = p.get("bob", 0) + folk.legs
    raised = []
    for side in "LR":
        name = p["leg" + side]
        src = (B.LEGS.get(name) if back else None) or F.LEGS[name]
        rows = _legs(folk, src)
        if side == "R":
            rows = mirror(rows)
        x = OX + F.LEG_X[side]
        if name in F.LEG_RISE:
            rise = 0 if back and name in B.LEGS else F.LEG_RISE[name]
            raised.append((rows, x, OY + F.HIP_Y + bob - rise))
            continue
        c.stamp(rows, x, OY + 44 - p.get("lift", {}).get(side, 0) - len(rows) + 1)
    return raised


def front_arms(c, folk, p):
    bob = p.get("bob", 0) + folk.drop
    for side in "LR":
        rows = _arm(folk, F.ARMS[p["arm" + side]])
        c.stamp(mirror(rows) if side == "R" else rows, OX + F.ARM_X[side], OY + F.ARM_Y + bob)


def stamp(c, piece, at, bob=0):
    if not piece:
        return
    rows, dx, dy = piece
    c.stamp(rows, at[0] + dx, at[1] + dy + bob)


def _head(folk, view, p):
    rows, dx, dy = folk.head[view]
    rows = face_on(folk, view, rows, p.get("eyes", "open"))
    return rows, dx, dy - folk.top.get(view, 0)


def front(folk, p, back=False):
    view = "up" if back else "down"
    c = Canvas(CELL_W, CELL_H)
    bob = p.get("bob", 0) + folk.drop
    hb = bob + p.get("head", 0)
    stamp(c, folk.behind.get(view), HEAD_AT[view], hb)
    raised = front_legs(c, folk, p, back)
    if folk.skirt:
        for rows, x, y in raised:
            c.stamp(rows, x, y)
    stamp(c, folk.torso[view], TORSO_AT[view], bob)
    if not folk.skirt:
        for rows, x, y in raised:
            c.stamp(rows, x, y)
    front_arms(c, folk, p)
    stamp(c, _head(folk, view, p), HEAD_AT[view], hb)
    return c.rows()


# ------------------------------------------------------------------ side view
GROUND = 48 + SY
PLANTED = {"under", "fwd", "back"}


def _merge(c, sub, far, folk):
    for y, row in enumerate(sub.g):
        for x, ch in enumerate(row):
            if ch != ".":
                c.g[y][x] = folk.far.get(ch, ch) if far else ch


def side_leg(c, folk, hip, pose, far):
    (kdx, kdy), (adx, ady), foot = S.LEG_POSES[pose]
    shape = S.FEET[foot]
    hx, hy = hip
    k = (GROUND - hy) / 13                       # a child's shorter leg
    if pose in PLANTED:
        ay = GROUND - (len(shape) - 1)
        ky = hy + round((ay - hy) * kdy / ady)
    else:
        ay, ky = hy + round(ady * k), hy + round(kdy * k)
    knee, ankle = (hx + kdx, ky), (hx + adx, ay)
    leg = Canvas(c.w, c.h)
    px = limb(leg, [(hx, hy), knee], [4], "a", "e")
    px |= limb(leg, [knee, ankle], [3], "a", "e")
    for x, y in px:
        if 0 <= y < c.h and 0 <= x < c.w and leg.g[y][x] != ".":
            band = ankle[1] - 3 <= y <= ankle[1] - 2
            m = folk.band if band else folk.leg
            ch = ("H" if (x + y) % 3 == 0 else "h") if band else leg.g[y][x]
            leg.g[y][x] = m.get(ch, ch)
    leg.stamp(remap(shape, folk.foot), ankle[0] - len(shape[0]) + 2, ankle[1])
    _merge(c, leg, far, folk)


def side_arm(c, folk, shoulder, pose, far):
    (edx, edy), (hdx, hdy) = S.ARM_POSES[pose]
    sx, sy = shoulder
    if folk.drop:
        edy, hdy = edy - (1 if edy > 2 else 0), hdy - (1 if hdy > 3 else 0)
    elbow, hand = (sx + edx, sy + edy), (sx + hdx, sy + hdy)
    up, fore = Canvas(c.w, c.h), Canvas(c.w, c.h)
    limb(up, [(sx, sy), elbow], [2], "a", "e")
    limb(fore, [elbow, hand], [2], "a", "e")
    sleeve = folk.sleeve_keys
    arm = Canvas(c.w, c.h)
    arm.stamp(remap(fore.rows(), sleeve if folk.sleeve_side == "long" else {}), 0, 0)
    arm.stamp(remap(up.rows(), sleeve if folk.sleeve_side else {}), 0, 0)
    hx, hy = hand
    arm.put([(hx - 1, hy), (hx, hy), (hx - 1, hy + 1), (hx, hy + 1)], "a")
    arm.put([(hx + 1, hy), (hx + 1, hy + 1)], "e")
    _merge(c, arm, far, folk)
    return hand


def side(folk, p):
    c = Canvas(CELL_W, CELL_H)
    bob = p.get("bob", 0) + folk.drop
    hb = bob + p.get("head", 0)
    stamp(c, folk.behind.get("side"), HEAD_AT["side"], hb)
    lb = p.get("bob", 0) + folk.legs
    side_arm(c, folk, (21, 24 + SY + bob), p["armF"], far=True)
    side_leg(c, folk, (20, 35 + SY + lb), p["legF"], far=True)
    if not folk.skirt:
        stamp(c, folk.torso["side"], TORSO_AT["side"], bob)
    side_leg(c, folk, (17, 35 + SY + lb), p["legN"], far=False)
    if folk.skirt:
        stamp(c, folk.torso["side"], TORSO_AT["side"], bob)
    if p.get("tool"):                                # a hammer, a brush: (rows, dx, dy) from the near hand, held in it
        under = Canvas(CELL_W, CELL_H)
        hx, hy = side_arm(under, folk, (16, 24 + SY + bob), p["armN"], far=False)
        rows_, dx, dy = p["tool"]
        c.stamp(rows_, hx + dx, hy + dy)
    side_arm(c, folk, (16, 24 + SY + bob), p["armN"], far=False)
    stamp(c, _head(folk, "side", p), HEAD_AT["side"], hb)
    return c.rows()


S.ARM_POSES.setdefault("hug", ((-3, 3), (-8, 4)))      # an arm round someone in front

# ------------------------------------------------------------------ cycles
WALK_FRONT = [
    dict(bob=0, legL="knee_mid", legR="stand", armL="down", armR="down"),
    dict(bob=1, legL="bent", legR="bent", armL="down", armR="down"),
    dict(bob=0, legL="stand", legR="knee_mid", armL="down", armR="down"),
    dict(bob=1, legL="bent", legR="bent", armL="down", armR="down"),
]
IDLE_FRONT = [
    dict(bob=0, legL="stand", legR="stand", armL="down", armR="down"),
    dict(bob=0, legL="stand", legR="stand", armL="down", armR="down"),
    dict(bob=1, legL="bent", legR="bent", armL="down", armR="down"),
    dict(bob=1, legL="bent", legR="bent", armL="down", armR="down", eyes="blink"),
]
WALK_SIDE = [
    dict(bob=1, legN="fwd", legF="back", armN="back", armF="fwd"),
    dict(bob=0, legN="under", legF="pass", armN="down", armF="down"),
    dict(bob=1, legN="back", legF="fwd", armN="fwd", armF="back"),
    dict(bob=0, legN="pass", legF="under", armN="down", armF="down"),
]
IDLE_SIDE = [
    dict(bob=0, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=0, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=1, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=1, legN="under", legF="under", armN="down", armF="down", eyes="blink"),
]
CYCLES = {
    ("down", "walk"): WALK_FRONT, ("down", "idle"): IDLE_FRONT,
    ("side", "walk"): WALK_SIDE, ("side", "idle"): IDLE_SIDE,
    ("up", "walk"): WALK_FRONT, ("up", "idle"): IDLE_FRONT,
}
TIMING = {"walk": 150, "idle": [700, 300, 450, 150]}


def taller(rows, at):
    """Stretches a finished frame upwards: each row in `at` (top first) is
    drawn twice, and everything above it moves up a row. The feet stay put."""
    out = list(rows)
    for y in sorted(at):
        assert not out[0].strip(".") , "no room above the head to grow"
        out = out[1:y + 1] + [out[y]] + out[y + 1:]
    return out


def stretch_rows(folk, view, p):
    """Where a tall villager grows: a row mid-chest, then the thighs."""
    bob = p.get("bob", 0) + folk.drop
    chest = TORSO_AT[view][1] + bob + 4
    hip = (35 + SY if view == "side" else OY + F.HIP_Y) + p.get("bob", 0)
    rows = [chest, hip + 1, hip + 3, hip + 5][:folk.tall]
    return rows


# ------------------------------------------------------------------ sitting, from the front
BOOK = ["vooVoov", "vvvVvvv", "vvvVvvv"]
PAGE = ["voVooov", "vvvVvvv", "vvvVvvv"]


def seated(folk, p):
    """Sitting on a chair, a sofa or a bench, facing us: the body as it stands
    down to the hips, lowered onto the seat, then `folk.lap` (thighs coming
    towards us, knees, shins to the floor). The lap stays put while the body
    above it breathes. p["head"] dips the head (dozing); p["book"] puts an
    open book in their hands."""
    q = dict(p, legL="stand", legR="stand")
    rows = front(folk, q)
    if folk.tall:
        rows = taller(rows, stretch_rows(folk, "down", q)[:1])
    trows, tdx, tdy = folk.torso["down"]
    tx, ty = TORSO_AT["down"][0] + tdx, TORSO_AT["down"][1] + tdy
    seat = folk.seat or len(trows) - 1               # torso rows above the lap
    top = ty + folk.drop                             # where the torso starts in the frame
    cut = top + seat + p.get("bob", 0)
    lap_y = FEET_Y - len(folk.lap) + 1
    drop = lap_y - (top + seat)
    c = Canvas(CELL_W, CELL_H)
    c.stamp(rows[:cut], 0, drop)
    c.stamp(folk.lap, tx, lap_y)
    if p.get("book"):
        c.stamp(PAGE if p["book"] == "turn" else BOOK, tx - tdx + 2, lap_y - 4)   # where it sits on her lap, whatever the torso offset
    if p.get("hold"):                                # anything else in their hands: (rows, dx, dy) from the book's place
        rows_, hx, hy = p["hold"]
        c.stamp(rows_, tx - tdx + 2 + hx, lap_y - 4 + hy + p.get("bob", 0))
    return c.rows()


def frame(folk, view, p):
    if p.get("sit"):
        return seated(folk, p)
    rows = side(folk, p) if view == "side" else front(folk, p, back=view == "up")
    if folk.tall:
        rows = taller(rows, stretch_rows(folk, view, p))
    return rows
