"""Composes the witch's layered parts into animation frames.

Every frame is a grid of colour keys in a CELL_W x CELL_H cell, feet on the
bottom row FEET_Y. A frame is described by a dict of pose parameters (see
the cycles at the end); a `look` picks the hairstyle and accessories.

Front/back drawings use a 32-wide template (ground row y44) shifted by
(OX, OY); side drawings use cell coordinates shifted down by SY.
"""
from pixel import Canvas, limb
import accessories as A
import hair as Hr
import witch_back as B
import witch_front as F
import witch_side as S

CELL_W, CELL_H = 40, 56
OX, OY = 4, 8          # front/back template -> cell
SY = 4                 # side drawings -> cell
FEET_Y = 52

DEFAULT_LOOK = {"hair": "long", "hat": False, "glasses": True, "flower": False, "freckles": False}


def mirror(rows):
    return [r[::-1] for r in rows]


def lag_rows(rows, split, shift):
    """Stretch (shift > 0) or squash (shift < 0) the rows below `split`."""
    top, tips = list(rows[:split]), list(rows[split:])
    if not tips:
        return top
    if shift > 0:
        tips = [tips[0]] * shift + tips
    elif shift < 0:
        tips = tips[-shift:]
    return top + tips


def _look(look):
    return dict(DEFAULT_LOOK, **(look or {}))


class Layers(dict):
    """Ordered named canvases; first use of a name fixes its draw order.
    Names like "hairback:bob" belong to one hairstyle; "hat", "glasses",
    "flower" and "freckles" are optional extras."""

    def __missing__(self, name):
        self[name] = Canvas(CELL_W, CELL_H)
        return self[name]


def enabled(name, look):
    base, _, style = name.partition(":")
    if style:
        return style == look["hair"]
    if base == "flower":
        return look["flower"] and not look["hat"]
    if base in ("freckles", "glasses", "hat"):
        return look[base]
    return True


def flatten(layers, look=None):
    look = _look(look)
    out = Canvas(CELL_W, CELL_H)
    for name, canvas in layers.items():
        if enabled(name, look):
            out.stamp(canvas.rows(), 0, 0)
    return out.rows()


def _hat_dy(p):
    # the hat lifts off her head a little at the top of the hop
    return -1 if p.get("bob", 0) <= -3 else 0


def _head_extras(L, view, hx, hy, p):
    if view in A.GLASSES:
        rows, dx, dy = A.GLASSES[view]
        L["glasses"].stamp(rows, hx + dx, hy + dy)
    rows, dx, dy = A.HAT[view]
    L["hat"].stamp(rows, hx + dx, hy + dy + _hat_dy(p))
    rows, dx, dy = A.FLOWER[view]
    L["flower"].stamp(rows, hx + dx, hy + dy)


# ------------------------------------------------------------------ front/back legs
def _front_legs(c, p, overrides):
    """Planted legs reach the ground; raised legs hang from the hip.
    Returns the raised legs, which are drawn after the torso."""
    bob = p.get("bob", 0)
    raised = []
    for side in "LR":
        name = p["leg" + side]
        rows = overrides.get(name) or F.LEGS[name]
        if side == "R":
            rows = mirror(rows)
        x = OX + F.LEG_X[side]
        if name in F.LEG_RISE:
            rise = 0 if name in overrides else F.LEG_RISE[name]
            raised.append((rows, x, OY + F.HIP_Y + bob - rise))
            continue
        foot_bottom = OY + 44 - p.get("lift", {}).get(side, 0)
        c.stamp(rows, x, foot_bottom - len(rows) + 1)
    return raised


def _front_arms(c, p):
    bob = p.get("bob", 0)
    for side in "LR":
        rows = F.ARMS[p["arm" + side]]
        c.stamp(mirror(rows) if side == "R" else rows, OX + F.ARM_X[side], OY + F.ARM_Y + bob)


def front_layers(p):
    L = Layers()
    bob = p.get("bob", 0)
    hb = bob + p.get("head", 0)
    hx, hy = OX + F.HEAD_X, OY + F.HEAD_Y + hb
    lag = p.get("hair", 0)

    for style in Hr.STYLES:
        rows, split, dx, dy = Hr.FRONT_BACK[style]
        L["hairback:" + style].stamp(lag_rows(rows, split, lag), hx + dx, hy + dy)

    c = L["body"]
    raised = _front_legs(c, p, {})
    c.stamp(F.TORSO, OX + F.TORSO_X, OY + F.TORSO_Y + bob)
    c.stamp(F.TAILS[p.get("tails", "rest")], OX + 19, OY + 27 + bob)
    for rows, x, y in raised:
        c.stamp(rows, x, y)
    _front_arms(c, p)

    L["face"].stamp(Hr.front_face(p.get("eyes", "open")), hx, hy)
    L["freckles"].put([(hx + x, hy + y) for x, y in A.FRECKLES["front"]], "r")
    for style in Hr.STYLES:
        L["hairfront:" + style].stamp(lag_rows(Hr.FRONT_HAIR[style], F.LOCKS_ROW + 1, lag), hx, hy)
    L["ears"].stamp(Hr.FRONT_EARS, hx, hy)
    _head_extras(L, "front", hx, hy, p)
    return L


def back_layers(p):
    """Same frame dicts as the front view; hair covers her back."""
    L = Layers()
    bob = p.get("bob", 0)
    hb = bob + p.get("head", 0)

    c = L["body"]
    raised = _front_legs(c, p, B.LEGS)
    c.stamp(B.TORSO, OX + B.TORSO_X, OY + B.TORSO_Y + bob)
    c.stamp(mirror(F.TAILS[p.get("tails", "rest")]), OX + 10, OY + 27 + bob)
    for rows, x, y in raised:
        c.stamp(rows, x, y)
    hx, hy = OX + B.HAIR_X, OY + B.HAIR_Y + hb
    for style in Hr.STYLES:
        rows, split = Hr.BACK_HAIR[style]
        L["hairback:" + style].stamp(lag_rows(rows, split, p.get("hair", 0)), hx, hy)
    _front_arms(L["arms"], p)
    _head_extras(L, "back", hx, hy, p)
    return L


# ------------------------------------------------------------------ side view
FAR = {"a": "f", "e": "f", "h": "H", "E": "h"}
GROUND = 48 + SY
PLANTED = {"under", "fwd", "back"}


def _merge(c, sub, far):
    for y, row in enumerate(sub.g):
        for x, ch in enumerate(row):
            if ch != ".":
                c.g[y][x] = FAR.get(ch, ch) if far else ch


def _leg(c, hip, pose, far):
    (kdx, kdy), (adx, ady), foot = S.LEG_POSES[pose]
    shape = S.FEET[foot]
    hx, hy = hip
    if pose in PLANTED:
        ay = GROUND - (len(shape) - 1)
        ky = hy + round((ay - hy) * kdy / ady)
    else:
        ay, ky = hy + ady, hy + kdy
    knee, ankle = (hx + kdx, ky), (hx + adx, ay)
    sub = Canvas(c.w, c.h)
    px = limb(sub, [(hx, hy), knee], [4], "a", "e")
    px |= limb(sub, [knee, ankle], [3], "a", "e")
    for x, y in px:  # ankle wraps
        if ankle[1] - 3 <= y <= ankle[1] - 2 and 0 <= y < c.h and 0 <= x < c.w:
            sub.g[y][x] = "H" if (x + y) % 3 == 0 else "h"
    sub.stamp(shape, ankle[0] - len(shape[0]) + 2, ankle[1])
    _merge(c, sub, far)


def _arm(c, shoulder, pose, far):
    (edx, edy), (hdx, hdy) = S.ARM_POSES[pose]
    sx, sy = shoulder
    sub = Canvas(c.w, c.h)
    limb(sub, [(sx, sy), (sx + edx, sy + edy), (sx + hdx, sy + hdy)], [2, 2], "a", "e")
    hx, hy = sx + hdx, sy + hdy
    sub.put([(hx - 1, hy), (hx, hy), (hx - 1, hy + 1), (hx, hy + 1)], "a")
    sub.put([(hx + 1, hy), (hx + 1, hy + 1)], "e")
    _merge(c, sub, far)


def side_layers(p):
    """Facing left. p keys: bob, head, hair, flow, lean, legN/legF, armN/armF,
    tails, eyes (N = near limb, F = far limb)."""
    L = Layers()
    bob = p.get("bob", 0)
    hb = bob + p.get("head", 0)
    lean = p.get("lean", 0)

    for style in Hr.STYLES:
        states, bx, by, split = Hr.SIDE_BACK[style]
        rows = lag_rows(states[p.get("flow", "rest")], split, p.get("hair", 0))
        L["hairback:" + style].stamp(rows, bx + lean, by + SY + hb)

    c = L["body"]
    _arm(c, (21 + lean, 24 + SY + bob), p["armF"], far=True)
    _leg(c, (20, 35 + SY + bob), p["legF"], far=True)
    c.stamp(S.TORSO, S.TORSO_X, S.TORSO_Y + SY + bob)
    c.stamp(S.TAILS[p.get("tails", "rest")], 24, 28 + SY + bob)
    _leg(c, (17, 35 + SY + bob), p["legN"], far=False)
    _arm(c, (16 + lean, 24 + SY + bob), p["armN"], far=False)

    hx, hy = S.HEAD_X + lean, S.HEAD_Y + SY + hb
    L["face"].stamp(Hr.side_face(p.get("eyes", "open")), hx, hy)
    L["freckles"].put([(hx + x, hy + y) for x, y in A.FRECKLES["side"]], "r")
    for style in Hr.STYLES:
        L["hairfront:" + style].stamp(Hr.SIDE_HAIR[style], hx, hy)
    rows, tx, ty = Hr.SIDE_TIE
    L["hairfront:ponytail"].stamp(rows, hx + tx, hy + ty)
    L["ears"].stamp(Hr.SIDE_EAR, hx, hy)
    _head_extras(L, "side", hx, hy, p)
    return L


def front(p, look=None):
    return flatten(front_layers(p), look)


def side(p, look=None):
    return flatten(side_layers(p), look)


def back(p, look=None):
    return flatten(back_layers(p), look)


# ------------------------------------------------------------------ cycles
# A skip is step-hop, step-hop: land on one foot, step onto the other, hop
# off it with the free knee pulled high, land on the same foot. Arms pump
# opposite to the legs; hair and sash tails drag behind the motion (up while
# falling, overshooting down after landing, trailing down while rising).
_HALF = [
    # landing from the hop on L, R knee still up; hair still trailing up
    dict(bob=0, head=1, hair=-2, legL="bent", legR="knee_mid", armL="fwd", armR="back", tails="lift"),
    # step down onto R, knees soft; hair overshoots down
    dict(bob=1, head=0, hair=2, legL="bent", legR="bent", armL="down", armR="down", tails="droop"),
    # push off R, L knee rising; hair drags below
    dict(bob=-1, hair=1, legL="knee_mid", legR="tiptoe", armL="back", armR="fwd", tails="droop"),
    # airborne: L knee high, toes pointed, arm flung out, happy face
    dict(bob=-3, hair=1, legL="knee_high", legR="tiptoe", lift={"R": 2}, armL="out", armR="fwd_high",
         tails="rest", eyes="joy"),
]


def _swap(p):
    q = dict(p)
    q["legL"], q["legR"] = p["legR"], p["legL"]
    q["armL"], q["armR"] = p["armR"], p["armL"]
    q["lift"] = {{"L": "R", "R": "L"}[k]: v for k, v in p.get("lift", {}).items()}
    return q


WALK_FRONT = _HALF + [_swap(p) for p in _HALF]

IDLE_FRONT = [
    dict(bob=0, hair=0, legL="stand", legR="stand", armL="down", armR="down"),
    dict(bob=0, hair=0, legL="stand", legR="stand", armL="down", armR="down"),
    dict(bob=1, hair=-1, legL="bent", legR="bent", armL="down", armR="down"),
    dict(bob=1, hair=0, legL="bent", legR="bent", armL="down", armR="down", eyes="blink"),
]

_SIDE_HALF = [
    dict(bob=0, head=1, hair=0, flow="up", legA="under", legB="knee_mid", armA="fwd", armB="back", tails="lift"),
    dict(bob=1, hair=2, flow="rest", legA="back", legB="fwd", armA="down", armB="down", tails="droop"),
    dict(bob=-1, hair=1, flow="rest", legA="pass", legB="under", armA="back", armB="fwd", tails="droop"),
    dict(bob=-3, hair=0, flow="flow", lean=-1, legA="knee_high", legB="trail", armA="back_high", armB="fwd_high",
         tails="rest", eyes="joy"),
]


def _side_frames():
    out = []
    for near, far in (("A", "B"), ("B", "A")):
        for f in _SIDE_HALF:
            q = {k: v for k, v in f.items() if k[:3] not in ("leg", "arm")}
            q.update(legN=f["leg" + near], legF=f["leg" + far], armN=f["arm" + near], armF=f["arm" + far])
            out.append(q)
    return out


WALK_SIDE = _side_frames()
IDLE_SIDE = [
    dict(bob=0, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=0, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=1, hair=-1, legN="under", legF="under", armN="down", armF="down"),
    dict(bob=1, legN="under", legF="under", armN="down", armF="down", eyes="blink"),
]

VIEWS = {"down": front_layers, "side": side_layers, "up": back_layers}
CYCLES = {
    ("down", "walk"): WALK_FRONT, ("down", "idle"): IDLE_FRONT,
    ("side", "walk"): WALK_SIDE, ("side", "idle"): IDLE_SIDE,
    ("up", "walk"): WALK_FRONT, ("up", "idle"): IDLE_FRONT,
}
