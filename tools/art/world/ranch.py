"""The ranch at home, in the town's storybook style: the farmhouse with its
deep front porch, the big red barn, post-and-rail fences for the paddock,
the ranch arch over the road, and little homes for the animals she rescues.

    farmhouse(glow) barn() -> town.Sprite (.img, .info)
    rail_fence(n) rail_side(n) trough() hay_bale() hay_stack() arch()
    fox_den() hutch() hedgehog_house() owl_box() -> RGBA images
"""
import math
import random

from PIL import Image

from pixel import check, render
from world import forest as F, town as T
from world.paint import rgba, mix

Sprite, Roof = T.Sprite, T.Roof
CREAM = [(255, 250, 236), (250, 238, 214), (232, 214, 186), (206, 182, 156)]
CREAM_OUT = (150, 112, 100)
SKY_ROOF = [(186, 214, 246), (132, 172, 226), (96, 132, 196), (70, 98, 160)]
SKY_ROOF_OUT = (42, 56, 112)
TRIM = [(255, 255, 255), (238, 240, 246), (210, 214, 228), (176, 182, 202)]
TRIM_OUT = (112, 118, 146)
RED = [(244, 132, 120), (222, 94, 92), (184, 66, 76), (138, 48, 64)]
RED_OUT = (84, 30, 46)
SHINGLE = [(150, 150, 170), (120, 120, 142), (96, 96, 118), (74, 74, 96)]
SHINGLE_OUT = (46, 44, 64)
HAY = [(255, 236, 150), (240, 204, 104), (210, 164, 70), (170, 124, 52)]
HAY_OUT = (110, 74, 40)
POST = [(214, 168, 118), (184, 136, 92), (150, 104, 72), (112, 76, 56)]
POST_OUT = (76, 50, 42)


def siding(x0, x1, y0, ramp):
    """Clapboard: rows of boards 4 pixels tall, a lit lip at the top of each,
    a shadow line under it; the right-hand end in shade."""
    def col(x, y):
        yy = (y - y0) % 4
        k = 1 if x > x1 - 12 else 0
        if y < y0 + 3:
            return ramp[3]
        if yy == 0:
            return ramp[min(3, 2 + k)]
        if yy == 1:
            return ramp[k]
        return ramp[min(3, 1 + k)] if yy == 3 else ramp[k]
    return col


def planks_h(ramp):
    def col(x, y):
        return ramp[2] if y % 3 == 2 else ramp[0] if (x // 9 + y // 3) % 5 == 0 else ramp[1]
    return col


def dormer(s, cx, top, glow):
    """A little window poking out of the roof, with its own pointed cap."""
    s.box(cx - 8, top + 6, cx + 7, top + 20, siding(cx - 8, cx + 7, top + 6, CREAM), CREAM_OUT)
    T.arched_window(s, cx - 5, top + 8, 10, 11, glow, frame=TRIM, frame_out=TRIM_OUT)
    cap = Roof(cx, top, top + 9, 1, 11, power=1.0, curl=1, round_top=1)
    cap.paint(s, SKY_ROOF, SKY_ROOF_OUT, T.tiles, moss=False)


def porch_bench(s, x, y, w=20):
    """A wooden bench against the wall with a pink cushion on it."""
    o = POST_OUT
    s.box(x, y, x + w - 1, y + 3, lambda xx, yy: POST[0] if yy == y + 1 else POST[1], o)          # backrest
    s.box(x + 1, y + 4, x + w - 2, y + 6, lambda xx, yy: (250, 170, 196) if yy < y + 6 else (226, 120, 160), (150, 70, 110))
    for xx in range(x + 3, x + w - 3, 5):
        s.put(xx, y + 5, (255, 214, 228))
    s.box(x, y + 7, x + w - 1, y + 8, lambda xx, yy: POST[1], o)                                   # seat edge
    for lx in (x + 1, x + w - 3):
        s.box(lx, y + 9, lx + 1, y + 11, lambda xx, yy: POST[2], o)


def pot(s, x, y, bloom):
    """A clay pot of flowers on the porch step."""
    s.box(x, y + 4, x + 6, y + 9, lambda xx, yy: (236, 150, 110) if yy == y + 5 else (210, 120, 90), (120, 60, 50))
    a, b = bloom
    for dx, dy, cc in ((1, 2, T.LEAVES[1]), (5, 2, T.LEAVES[1]), (2, 1, a), (3, 0, a), (4, 1, b), (3, 2, T.LEAVES[0]),
                       (1, 1, a), (5, 1, b), (3, 1, b)):
        s.put(x + dx, y + dy, cc)


def farmhouse(glow=False):
    """The farmhouse: cream clapboard under a soft blue tiled roof, a front
    gable with a round window, two dormers, a stone chimney, and a deep porch
    with white posts and railings, a rocking chair and pots of flowers."""
    rnd = random.Random(7)
    W, Hh = 180, 160
    s = Sprite(W, Hh)
    cx = W // 2
    wall_top, wall_bot = 62, 134                         # the house front; the porch floor runs on to the front edge
    edge = 145                                           # the porch's front edge
    x0, x1 = 14, W - 15
    T.chimney(s, 136, 6, 44, lean=.06)
    T.smoke_puffs(s, 139, 2)
    s.box(x0, wall_top, x1, wall_bot, siding(x0, x1, wall_top, CREAM), CREAM_OUT)
    for x in (x0, x1 - 3):                               # white corner boards
        s.box(x, wall_top, x + 3, wall_bot, lambda xx, yy, x=x: TRIM[0] if xx == x + 1 else TRIM[1] if xx == x + 2 else TRIM[2], TRIM_OUT)
    roof = Roof(cx, 16, 70, 56, 88, power=1.3, curl=6, round_top=3)
    roof.paint(s, SKY_ROOF, SKY_ROOF_OUT, T.tiles, seed=5, wall=(x0, wall_top, x1, wall_bot))
    # the front gable over the door: roof edges round a clapboard face
    g_top, g_bot, g_hw = 22, 74, 30
    gable = Roof(cx, g_top, g_bot, 2, g_hw, power=1.0, curl=2, round_top=2)
    gable.paint(s, SKY_ROOF, SKY_ROOF_OUT, T.tiles, moss=False)
    face = lambda x, y: g_top + 9 <= y <= g_bot - 2 and abs(x + .5 - cx) <= (y - g_top - 9) * (g_hw - 5) / (g_bot - g_top - 11)
    s.part(face, siding(cx - g_hw, cx + g_hw, g_top + 9, CREAM), CREAM_OUT)
    T.round_window(s, cx, 58, 6, glow, TRIM_OUT)
    for x in range(cx - 7, cx + 8):                      # a little sill
        s.put(x, 65, TRIM[1]); s.put(x, 66, TRIM_OUT)
    for dx in (-46, 46):
        dormer(s, cx + dx, 26, glow)
    # upstairs and downstairs windows, with shutters and flower boxes
    for wx in (28, 138):
        T.window(s, wx, 76, 14, 16, glow, rnd, shutter=(T.SAGE, T.SAGE_OUT), box=False)
    for wx in (24, 136):
        T.window(s, wx, 108, 20, 18, glow, rnd, shutter=(T.SAGE, T.SAGE_OUT), arch=False)
    T.door(s, cx - 9, 106, 18, wall_bot, T.SAGE, T.SAGE_OUT, glow)
    # the porch: its floor, its roof on white posts, a railing, the steps
    s.box(x0 - 4, wall_bot + 1, x1 + 4, edge, planks_h(T.PLANK), T.PLANK_OUT)
    for x in range(x0 - 4, x1 + 5):                      # the shadow under the eaves of the porch roof
        for y in range(wall_bot + 1, wall_bot + 3):
            s.darken(x, y, (.82, .8, .86))
    s.box(x0 - 4, edge + 1, x1 + 4, edge + 4, lambda x, y: TRIM[2] if y == edge + 1 else TRIM[3], TRIM_OUT)   # its skirt
    posts = (x0 - 2, x0 + 38, x1 - 41, x1 - 1)
    for px in posts:
        s.box(px, 96, px + 3, edge, lambda x, y, px=px: TRIM[0] if x == px + 1 else TRIM[1] if x == px + 2 else TRIM[2], TRIM_OUT)
    pr_top, pr_bot = 88, 100
    s.part(lambda x, y: pr_top <= y <= pr_bot and x0 - 6 <= x <= x1 + 6 - (0 if y > pr_top + 1 else 0),
           lambda x, y: T.tiles(x, y, pr_top, cx, SKY_ROOF, 90, SKY_ROOF_OUT) if y < pr_bot - 1 else SKY_ROOF[3], SKY_ROOF_OUT)
    for x in range(x0 - 4, x1 + 5):                      # the porch roof's shadow on the wall
        for y in range(pr_bot + 1, pr_bot + 4):
            s.darken(x, y, (.84, .82, .88))
    step0, step1 = cx - 12, cx + 11
    rail_y = edge - 10
    for a, b in ((posts[0] + 4, posts[1] - 1), (posts[1] + 4, step0 - 1), (step1 + 1, posts[2] - 1), (posts[2] + 4, posts[3] - 1)):
        s.box(a, rail_y, b, rail_y + 2, lambda x, y: TRIM[0] if y == rail_y + 1 else TRIM[1], TRIM_OUT)
        for x in range(a + 2, b - 1, 4):                 # balusters
            s.box(x, rail_y + 3, x + 1, edge - 1, lambda xx, yy, x=x: TRIM[1] if xx == x else TRIM[2], TRIM_OUT)
    for x in (step0 - 3, step1):                         # newel posts by the steps
        s.box(x, rail_y - 3, x + 3, edge, lambda xx, yy, x=x: TRIM[0] if xx == x + 1 else TRIM[2], TRIM_OUT)
        s.box(x - 1, rail_y - 5, x + 4, rail_y - 3, lambda xx, yy: TRIM[0], TRIM_OUT)
    for i, (dy, grow) in enumerate(((edge + 2, 0), (edge + 6, 3), (edge + 10, 6))):   # wooden steps
        s.box(step0 - grow, dy, step1 + grow, dy + 4, lambda x, y, dy=dy: T.PLANK[0] if y == dy + 1 else T.PLANK[1], T.PLANK_OUT)
    porch_bench(s, cx - 38, edge - 21)
    pot(s, step0 - 10, edge + 2, ((255, 176, 200), (232, 108, 150)))
    pot(s, step1 + 4, edge + 2, ((255, 226, 120), (240, 176, 70)))
    # a lantern by the door, and the sanctuary's sign hung under the porch roof
    lx, ly = cx + 14, 110
    s.box(lx, ly, lx + 4, ly + 6, lambda x, y: (T.GLOW[0] if glow else (255, 236, 170)) if 1 <= x - lx <= 3 and 1 <= y - ly <= 5 else (70, 60, 74),
          (70, 60, 74))
    T.hanging_sign(s, cx - 32, pr_bot + 1, T.PAW_HEART, T.PAW_PAL, w=15, h=10)
    m = 8                                                # room above for the chimney's smoke
    img = Image.new("RGBA", (W, Hh + m), (0, 0, 0, 0))
    img.alpha_composite(s.img, (0, m))
    s.img, s.h = img, Hh + m
    s.info = {"door": (cx, edge + 16 + m), "ground": edge + 4 + m, "porch": (x0 - 4, wall_bot + 1 + m, x1 + 4, edge + m),
              "glow": [(x, y + m, r, a) for x, y, r, a in ((34, 117, 28, .42), (146, 117, 28, .42), (cx, 120, 20, .34),
                                                             (cx, 58, 13, .4), (35, 84, 18, .38), (145, 84, 18, .38),
                                                             (cx - 46, 39, 11, .34), (cx + 46, 39, 11, .34), (lx + 2, ly + 3, 18, .45))]}
    return s


def battens(x0, x1, y0, ramp):
    """Board-and-batten: wide boards, a raised batten every 7 pixels with its
    lit left edge, the right-hand end in shade, darker under the eaves."""
    def col(x, y):
        k = 1 if x > x1 - 14 else 0
        if y < y0 + 3:
            k += 1
        b = (x - x0) % 7
        if b == 0:
            return ramp[min(3, 2 + k)]
        if b == 1:
            return ramp[max(0, k - 1)] if k else ramp[0]
        return ramp[min(3, 1 + k)] if (x * 3 + y // 9) % 11 else ramp[min(3, 2 + k)]
    return col


def x_door(s, x0, y0, w, h, ramp, out, trim=TRIM, trim_out=TRIM_OUT):
    """A barn door leaf: red boards in a white frame crossed by a white X."""
    s.box(x0, y0, x0 + w - 1, y0 + h - 1, battens(x0, x0 + w - 1, y0 - 3, ramp), out)
    fr = 3
    inside = lambda x, y: x0 + fr <= x <= x0 + w - 1 - fr and y0 + fr <= y <= y0 + h - 1 - fr

    def frame(x, y):
        if inside(x, y):
            u = (x - x0 - fr) / max(1, w - 1 - 2 * fr)
            v = (y - y0 - fr) / max(1, h - 1 - 2 * fr)
            d1, d2 = abs(u - v) * (h - 2 * fr), abs(u + v - 1) * (h - 2 * fr)
            if d1 < 2.1 or d2 < 2.1:
                return trim[0] if d1 < 1 and u < .5 else trim[1] if min(d1, d2) < 1.2 else trim[2]
            return None
        return trim[0] if (x == x0 + 1 or y == y0 + 1) else trim[1] if x < x0 + w - 2 and y < y0 + h - 2 else trim[2]
    layer = Sprite(s.w, s.h)
    layer.box(x0, y0, x0 + w - 1, y0 + h - 1, frame, trim_out)
    p = layer.img.load()
    for y in range(y0 + fr + 1, y0 + h - fr - 1):        # the X's own outline, where it meets the boards
        for x in range(x0 + fr + 1, x0 + w - fr - 1):
            if p[x, y][3] and p[x, y][:3] in (trim[1], trim[2]):
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if not p[x + dx, y + dy][3]:
                        p[x + dx, y + dy] = rgba(trim_out)
    s.img.alpha_composite(layer.img)


def barn():
    """The big red barn, gable end on: a gambrel roof of grey shingles seen
    running back, white trim round the gable, a hayloft door left open on
    the hay, big X-braced doors on a rail, a cupola with a weathervane."""
    o = 34                                               # room above for the cupola and vane
    W, Hh = 132, 134 + o
    s = Sprite(W, Hh)
    cx = 66
    x0, x1 = 16, 115
    eave, knee_y, ridge = 64 + o, 40 + o, 26 + o
    knee_u, half = 34, (x1 - x0) / 2
    depth = 16
    gy = Hh - 4                                          # the ground line, under the doors

    def edge(x):                                         # the gambrel's top edge over the face
        u = abs(x + .5 - cx)
        if u <= knee_u:
            return ridge + (knee_y - ridge) * (u / knee_u) ** 1.15
        k = min(1, (u - knee_u) / (half + 4 - knee_u))
        return knee_y + (eave - knee_y) * k ** .9

    face = lambda x, y: x0 <= x <= x1 and edge(x) + 3 <= y <= gy
    # the cupola, back on the ridge, and its weathervane
    cu = cx
    s.box(cu - 7, ridge - depth - 8, cu + 6, ridge - depth + 6,
          lambda x, y: TRIM[0] if x == cu - 6 else TRIM[2] if x > cu + 3 else TRIM[1], TRIM_OUT)
    for y in range(ridge - depth - 5, ridge - depth + 4, 2):           # louvres
        for x in range(cu - 4, cu + 4):
            s.put(x, y, TRIM[3])
    cap = Roof(cu, ridge - depth - 16, ridge - depth - 7, 1, 11, power=1.0, curl=1, round_top=1)
    cap.paint(s, SHINGLE, SHINGLE_OUT, T.tiles, moss=False)
    vane = (70, 66, 84)
    for y in range(ridge - depth - 26, ridge - depth - 15):
        s.put(cu, y, vane)
    for x in range(cu - 4, cu + 5):
        s.put(x, ridge - depth - 22, vane)
    for dx, dy in ((-5, -22), (-4, -23), (-4, -21), (5, -22), (4, -23), (4, -21)):   # arrow ends
        s.put(cu + dx, ridge - depth + dy, vane)
    heart = [".xx.xx.", "xHhxhhx", "xhhhhhx", ".xhhhx.", "..xhx..", "...x..."]
    for j, row in enumerate(heart):
        for i, ch in enumerate(row):
            if ch != ".":
                s.put(cu - 3 + i, ridge - depth - 33 + j, {"x": RED_OUT, "H": (255, 190, 186), "h": RED[1]}[ch])
    # the roof running back from the gable
    roof_in = lambda x, y: (x0 - 4 <= x <= x1 + 4 and edge(x) - depth <= y <= edge(x) + 2 and
                            y <= (eave + 4 if abs(x + .5 - cx) > half - 2 else 999))

    def shingles(x, y):
        d = edge(x) + 2 - y                              # how far back along the roof
        row = int(d // 4)
        u = x + .5 - cx
        side = -1 if u < -1 else 1 if u > 1 else 0
        k = 0 if side < 0 else 1 if side == 0 else 2
        if abs(u) > knee_u:
            k = min(3, k + 1)
        if d % 4 < 1:
            return SHINGLE[min(3, k + 1)]
        seam = (x + row * 3) % 6 == 0
        return SHINGLE[min(3, k + 1)] if seam else SHINGLE[k]
    s.part(roof_in, shingles, SHINGLE_OUT)
    # the red face, its white trim, the hayloft and the doors
    s.part(face, battens(x0, x1, eave, RED), RED_OUT)
    trim_in = lambda x, y: x0 - 1 <= x <= x1 + 1 and edge(x) + 1 <= y <= edge(x) + 5
    s.part(trim_in, lambda x, y: TRIM[0] if y - edge(x) < 3 else TRIM[2], TRIM_OUT)
    for x in (x0, x1 - 3):
        s.box(x, eave + 2, x + 3, gy, lambda xx, yy, x=x: TRIM[0] if xx == x + 1 else TRIM[2] if xx == x + 3 else TRIM[1], TRIM_OUT)
    s.box(x0, eave + 2, x1, eave + 5, lambda x, y: TRIM[0] if y == eave + 3 else TRIM[1], TRIM_OUT)   # the band under the loft
    # the hayloft door, open on the hay; a beam and pulley over it
    hx0, hx1, hy0, hy1 = cx - 11, cx + 10, 40 + o, 61 + o
    s.box(hx0 - 2, hy0 - 2, hx1 + 2, hy1, lambda x, y: TRIM[1], TRIM_OUT)
    s.box(hx0, hy0, hx1, hy1 - 1, lambda x, y: (96, 60, 58) if y < hy0 + 3 else (74, 44, 48), RED_OUT)
    rnd = random.Random(4)
    for x in range(hx0 + 1, hx1):                         # the hay heaped inside, wisps over the sill
        top = hy0 + 9 + int(3 * math.sin((x - hx0) * .5)) - (2 if abs(x - cx) < 5 else 0)
        for y in range(top, hy1):
            s.put(x, y, HAY[0] if y == top else HAY[1] if (x + y) % 4 else HAY[2])
    for x in range(hx0, hx1 + 1, 3):
        if rnd.random() < .7:
            s.put(x, hy1 + 1, HAY[1]); s.put(x + 1, hy1 + 2 if rnd.random() < .5 else hy1 + 1, HAY[2])
    s.box(hx1 + 3, hy0 - 2, hx1 + 10, hy1, battens(hx1 + 3, hx1 + 10, hy0, RED), RED_OUT)   # the loft door swung open
    s.box(hx1 + 3, hy0 - 2, hx1 + 10, hy1, lambda x, y: TRIM[1] if x in (hx1 + 4, hx1 + 9) or y in (hy0 - 1, hy1 - 1) else None, TRIM_OUT)
    s.box(cx - 2, hy0 - 9, cx + 1, hy0 - 4, lambda x, y: POST[1], POST_OUT)     # the beam end
    for y in range(hy0 - 4, hy0 + 6):                     # its rope and hook
        s.put(cx + 4, y, (150, 120, 90))
    s.put(cx + 3, hy0 + 6, (70, 66, 84)); s.put(cx + 3, hy0 + 7, (70, 66, 84)); s.put(cx + 4, hy0 + 7, (70, 66, 84))
    # the big doors on their rail
    dw, dh = 22, 42
    dy0 = gy - dh + 1
    s.box(cx - dw - 6, dy0 - 5, cx + dw + 5, dy0 - 3, lambda x, y: (96, 92, 110) if y == dy0 - 4 else (70, 66, 84), (46, 44, 60))
    s.box(cx - dw - 1, dy0 - 1, cx + dw, gy, lambda x, y: (60, 40, 46), RED_OUT)     # the doorway's shadow
    x_door(s, cx - dw, dy0, dw, dh, RED, RED_OUT)
    x_door(s, cx, dy0, dw, dh, RED, RED_OUT)
    for hx in (cx - 4, cx + 3):                           # door handles
        s.box(hx, dy0 + 20, hx + 1, dy0 + 24, lambda x, y: (96, 92, 110), (46, 44, 60))
    # two small windows either side, and a lantern over the doors
    for wx in (x0 + 7, x1 - 18):
        s.box(wx, eave + 16, wx + 11, eave + 27, lambda x, y: TRIM[1], TRIM_OUT)
        s.box(wx + 2, eave + 18, wx + 9, eave + 25,
              lambda x, y, wx=wx: (220, 238, 250) if (x - wx) + (y - eave) < 22 else T.GLASS[1] if (x - wx - 2) != 3 and (y - eave - 18) != 3 else TRIM[2],
              TRIM_OUT)
        for k in range(8):
            s.put(wx + 5, eave + 18 + k, TRIM[1]); s.put(wx + 2 + k, eave + 21, TRIM[1])
    s.info = {"door": (cx, gy + 6), "ground": gy + 1, "glow": [(cx, dy0 - 8, 16), (x0 + 13, eave + 21, 10), (x1 - 12, eave + 21, 10)]}
    return s


def _post(s, x, y, h, ramp=POST, out=POST_OUT):
    """A squared fence post with a rounded cap, lit on its left."""
    s.part(lambda xx, yy: x <= xx <= x + 4 and y <= yy <= y + h - 1 and not (yy == y and xx in (x, x + 4)),
           lambda xx, yy: ramp[0] if yy <= y + 1 else ramp[1] if xx == x + 1 else ramp[3] if xx == x + 3 else ramp[2], out)


def rail_fence(w, gap=22, ramp=POST, out=POST_OUT):
    """A post-and-rail paddock fence running across the screen, w wide:
    two rails nailed on behind posts every gap pixels."""
    h = 17
    s = Sprite(w, h)
    for ry in (3, 9):
        s.box(0, ry, w - 1, ry + 3, lambda x, y, ry=ry: ramp[0] if y == ry + 1 else ramp[1] if y == ry + 2 else ramp[2], out)
        for x in range(5, w - 3, 9):                     # wood grain
            s.put(x, ry + 2, ramp[2]); s.put(x + 1, ry + 2, ramp[2])
    n = max(1, round((w - 5) / gap))
    xs = [round(i * (w - 5) / n) for i in range(n + 1)]
    for x in xs:
        _post(s, x, 0, h)
    return s.img


def rail_side(h, gap=18, ramp=POST, out=POST_OUT):
    """A post-and-rail fence running down the screen: short posts one behind
    the other, a thinner rail running back between them."""
    ph = 13
    s = Sprite(7, h)
    s.box(2, 3, 4, h - 4, lambda x, y: ramp[1] if x == 3 else ramp[2], out)      # the rail, end on
    n = max(1, round((h - ph) / gap))
    ys = [round(i * (h - ph) / n) for i in range(n + 1)]
    for y in ys:
        _post(s, 1, y, ph)
        for x in range(1, 6):                            # a shadow under each post
            if y + ph < h:
                s.put(x, y + ph, mix(ramp[3], out, .5) if 2 <= x <= 4 else (0, 0, 0, 0))
    return s.img


def trough():
    """A wooden water trough on two stubby legs, brimming."""
    s = Sprite(28, 14)
    s.box(0, 2, 27, 11, lambda x, y: T.PLANK[0] if y in (3, 7) else T.PLANK[2] if y == 6 else T.PLANK[1], T.PLANK_OUT)
    s.box(2, 0, 25, 4, lambda x, y: T.PLANK[0], T.PLANK_OUT)                    # the rim, seen from above
    s.box(3, 1, 24, 3, lambda x, y: (196, 232, 244) if y == 1 or (x + y * 3) % 9 == 0 else (126, 190, 222), (86, 140, 180))
    for x in (2, 23):
        s.box(x, 11, x + 2, 13, lambda xx, yy: T.PLANK[2], T.PLANK_OUT)
    for x in (5, 22):                                     # iron bands
        for y in range(5, 11):
            s.put(x, y, (110, 108, 126))
    return s.img


def hay_bale(w=18, h=13):
    """A square bale: its lit top, the cut ends of straw on its face, two twines."""
    s = Sprite(w, h)
    top = 4

    def col(x, y):
        if y < top:
            return HAY[0] if (x + y) % 5 else HAY[1]
        if x in (4, w - 5):
            return (196, 120, 96)                         # twine
        return HAY[1] if (x * 7 + y * 3) % 6 else HAY[2] if y < h - 3 else HAY[3]
    s.box(0, 0, w - 1, h - 1, col, HAY_OUT)
    for x in (4, w - 5):
        for y in range(1, top):
            s.put(x, y, (214, 140, 110))
    for x in range(1, w - 1, 3):                          # stray wisps
        s.put(x, h - 2, HAY[2])
    return s.img


def hay_stack():
    """Three bales stacked: two below, one on top, a pitchfork leaning on them."""
    b = hay_bale()
    img = Image.new("RGBA", (40, 26), (0, 0, 0, 0))
    img.alpha_composite(b, (2, 13)); img.alpha_composite(b, (19, 13)); img.alpha_composite(b, (10, 2))
    p = img.load()
    for i in range(18):                                   # the fork's handle
        x, y = 35 - i // 4, 7 + i
        p[x, y] = rgba(POST[1]); p[x + 1, y] = rgba(POST_OUT)
    for dx in (-2, 0, 2):
        for y in range(2, 7):
            p[36 + dx // 1, y] = rgba((150, 150, 170))
    for x in range(34, 39):
        p[x, 7] = rgba((110, 110, 130))
    return img


FONT = {
    "E": ["xxx", "x..", "xx.", "x..", "xxx"], "V": ["x.x", "x.x", "x.x", "x.x", ".x."],
    "R": ["xx.", "x.x", "xx.", "x.x", "x.x"], "B": ["xx.", "x.x", "xx.", "x.x", "xx."],
    "L": ["x..", "x..", "x..", "x..", "xxx"], "O": [".x.", "x.x", "x.x", "x.x", ".x."],
    "M": ["x...x", "xx.xx", "x.x.x", "x...x", "x...x"], "A": [".x.", "x.x", "xxx", "x.x", "x.x"],
    "N": ["x..x", "xx.x", "x.xx", "x..x", "x..x"], "C": [".xx", "x..", "x..", "x..", ".xx"],
    "H": ["x.x", "x.x", "xxx", "x.x", "x.x"], " ": ["..", "..", "..", "..", ".."],
    "♥": [".....", "xx.xx", "xxxxx", ".xxx.", "..x.."],
    "S": [".xx", "x..", ".x.", "..x", "xx."], "T": ["xxx", ".x.", ".x.", ".x.", ".x."],
    "U": ["x.x", "x.x", "x.x", "x.x", "xxx"], "Y": ["x.x", "x.x", ".x.", ".x.", ".x."],
}


def text_width(t):
    return sum(len(FONT[c][0]) + 1 for c in t) - 1


def letter(s, t, x, y, c, shadow=None):
    for ch in t:
        g = FONT[ch]
        for j, row in enumerate(g):
            for i, v in enumerate(row):
                if v == "x":
                    if shadow:
                        s.put(x + i, y + j + 1, shadow)
                    s.put(x + i, y + j, (236, 110, 140) if ch == "♥" else c)
        x += len(g[0]) + 1


def log_end(s, x, y, r=3):
    """The sawn end of a log: rings round a pale heart."""
    for yy in range(y - r, y + r + 1):
        for xx in range(x - r, x + r + 1):
            d = math.hypot(xx - x, yy - y)
            if d <= r + .3:
                s.put(xx, yy, POST_OUT if d > r - .7 else POST[0] if d < 1.2 else T.PLANK[0] if int(d) % 2 else POST[1])


def arch():
    """The ranch arch over the road: two log posts, a log beam with its sawn
    ends showing, and a sign on chains: EVERBLOOM / RANCH, with vines and
    little flowers climbing the posts."""
    W, Hh = 92, 72
    s = Sprite(W, Hh)
    lx, rx = 8, W - 15                                   # the posts' left edges, 7 wide
    for x in (lx, rx):
        s.box(x, 10, x + 6, Hh - 1, lambda xx, yy, x=x: POST[0] if xx == x + 1 else POST[1] if xx <= x + 3 else POST[2] if xx == x + 4 else POST[3], POST_OUT)
        for y in range(16, Hh - 2, 7):                   # bark marks
            s.put(x + 2 + (y // 7) % 3, y, POST[2]); s.put(x + 2 + (y // 7) % 3, y + 1, POST[3])
    s.box(1, 6, W - 2, 13, lambda x, y: POST[0] if y == 7 else POST[1] if y < 11 else POST[2] if y < 12 else POST[3], POST_OUT)   # the beam
    for x in range(8, W - 8, 11):
        s.put(x, 9, POST[2]); s.put(x + 1, 9, POST[2])
    log_end(s, 4, 9, 3); log_end(s, W - 5, 9, 3)
    # the sign on two little chains
    bx0, bx1, by0, by1 = 20, W - 21, 20, 40
    chain = (110, 108, 126)
    for x in (bx0 + 5, bx1 - 5):
        for y in range(14, by0):
            s.put(x, y, chain if y % 2 else (150, 148, 166))
    s.box(bx0, by0, bx1, by1, lambda x, y: T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if y in (by0 + 10, by1 - 1) else T.PLANK[1] if (x // 13 + y // 10) % 2 else mix(T.PLANK[0], T.PLANK[1], .5), T.PLANK_OUT)
    ink, sh = (110, 62, 52), (240, 206, 160)
    for t, y in (("EVERBLOOM", by0 + 4), ("♥ RANCH ♥", by0 + 12)):
        letter(s, t, (bx0 + bx1 + 1) // 2 - text_width(t) // 2, y, ink, sh)
    # vines climbing the posts, flowers on them, and a garland along the beam
    rnd = random.Random(12)
    leaf = T.LEAVES
    for x in (lx, rx):
        for y in range(18, Hh - 2):
            k = math.sin(y * .42 + x) * 3.2
            xx = int(x + 3 + k)
            s.put(xx, y, leaf[1] if (y // 2) % 2 else leaf[2])
            if y % 6 == 0:
                s.put(xx + (1 if k < 0 else -1), y, leaf[0])
            if y % 11 == 3:
                c = rnd.choice(T.BLOOMS)
                s.put(xx, y - 1, c[0]); s.put(xx + 1, y, c[0]); s.put(xx - 1, y, c[0]); s.put(xx, y + 1, c[0]); s.put(xx, y, (255, 240, 180))
    for x in range(6, W - 6):
        y = 14 + int(2.5 * abs(math.sin((x - 6) * math.pi / 21)))
        s.put(x, y, leaf[1] if x % 3 else leaf[2])
        if x % 7 == 0:
            c = rnd.choice(T.BLOOMS)
            s.put(x, y + 1, c[0]); s.put(x - 1, y, c[0]); s.put(x + 1, y, c[0]); s.put(x, y, (255, 240, 180))
    s.info = {"ground": Hh, "posts": (lx, rx, 7)}
    return s


# ---------------------------------------------------------------- the sanctuary: little homes for rescued friends
AUTUMN = [(255, 206, 128), (240, 156, 84), (204, 108, 66), (156, 74, 58)]
AUTUMN_OUT = (98, 46, 46)


def fox_den():
    """A grassy mound with a burrow in its front, a dirt apron worn before it,
    and flowers growing on top."""
    W, Hh = 44, 28
    s = Sprite(W, Hh)
    cx, by = W / 2, Hh - 3
    rnd = random.Random(3)
    dome = lambda x, y: ((x + .5 - cx) / 20.5) ** 2 + ((y + .5 - by) / 22) ** 2 <= 1 and y <= by

    def grass(x, y):
        dx, dy = (x + .5 - cx) / 20.5, (y + .5 - by) / 22
        lit = dx + dy * 1.2
        k = 0 if lit < -1.05 else 1 if lit < -.35 else 2 if lit < .3 else 3
        if (x * 5 + y * 3) % 7 == 0 and k < 3:
            k += 1
        return F.BUSH[k]
    s.part(dome, grass, F.LEAF_OUT)
    # the burrow: dark inside a rim of earth
    hole = lambda x, y: ((x + .5 - cx) / 7.5) ** 2 + ((y + .5 - (by - 1)) / 11) ** 2 <= 1 and y <= by
    s.part(hole, lambda x, y: F.DIRT[2] if ((x + .5 - cx) / 6) ** 2 + ((y + .5 - (by - 1)) / 9.5) ** 2 > 1 else
           (52, 38, 42) if y < by - 6 else (40, 28, 34), (96, 66, 56))
    for x in range(int(cx) - 10, int(cx) + 11):          # the dirt apron
        for y in range(by - 1, Hh):
            if ((x + .5 - cx) / 11) ** 2 + ((y + .5 - by) / 3) ** 2 <= 1:
                s.put(x, y, F.DIRT[1] if (x + y) % 4 else F.DIRT[2])
    for x, y in ((cx - 14, 10), (cx + 9, 8), (cx + 15, 14), (cx - 5, 5), (cx - 17, 17)):
        c = rnd.choice(T.BLOOMS)
        x = int(x)
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            s.put(x + dx, y + dy, c[0])
        s.put(x, y, (255, 236, 150))
    for x in range(4, W - 4, 3):                          # grass tufts along the top edge
        y = by - int(22 * math.sqrt(max(0, 1 - ((x + .5 - cx) / 20.5) ** 2)))
        if rnd.random() < .5:
            s.put(x, y - 1, F.BUSH[1])
    return s.img


def hutch():
    """A bunny hutch on legs: a red roof, a mesh run on one side, a door with
    a heart cut in it on the other, and a ramp down to the grass."""
    W, Hh = 40, 34
    s = Sprite(W, Hh)
    bx0, bx1, by0, by1 = 4, 31, 11, 25
    for x in (bx0 + 1, bx1 - 3):                         # legs
        s.box(x, by1, x + 2, Hh - 1, lambda xx, yy: T.PLANK[2], T.PLANK_OUT)
    s.box(bx0, by0, bx1, by1, lambda x, y: T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if (y - by0) % 4 == 0 else T.PLANK[1], T.PLANK_OUT)
    # the mesh run, straw inside
    mx0, mx1 = bx0 + 3, bx0 + 15
    s.box(mx0, by0 + 3, mx1, by1 - 2, lambda x, y: (HAY[1] if y > by1 - 6 else (70, 52, 56)) if (x - mx0) % 3 and (y - by0) % 3 else (226, 230, 236), (110, 108, 126))
    # the door with a heart
    dx0 = mx1 + 3
    s.box(dx0, by0 + 3, bx1 - 3, by1 - 2, lambda x, y: T.PLANK[0] if x == dx0 + 1 else T.PLANK[1], T.PLANK_OUT)
    hx, hy = (dx0 + bx1 - 3) // 2 - 2, by0 + 6
    for j, row in enumerate([".x.x.", "xxxxx", ".xxx.", "..x.."]):
        for i, ch in enumerate(row):
            if ch == "x":
                s.put(hx + i, hy + j, (70, 52, 56))
    s.put(dx0 + 1, by0 + 12, (96, 92, 110))
    # the ramp
    for i in range(12):
        x, y = bx1 - 1 + i // 2 + (i > 6), by1 - 2 + i
        if y < Hh:
            for k in range(3):
                s.put(x + k, y, T.PLANK[0] if k == 0 else T.PLANK[1] if k == 1 else T.PLANK_OUT)
            if i % 3 == 0:
                s.put(x + 1, y, T.PLANK[2])
    # the roof
    roof = Roof((bx0 + bx1 + 1) // 2, 1, by0 + 2, 2, 20, power=1.1, curl=2, round_top=2)
    roof.paint(s, RED, RED_OUT, T.tiles, moss=False)
    return s.img


def hedgehog_house():
    """A heap of autumn leaves over a little wooden doorway."""
    from world.paint import puffs
    pile, off = puffs([(8, 13, 7), (19, 12, 8), (13, 8, 7), (24, 15, 5.5)], AUTUMN, AUTUMN_OUT, seed=5, ticks=.12)
    W, Hh = 32, 24
    s = Sprite(W, Hh)
    s.img.alpha_composite(pile, (max(0, off[0]) + 1, Hh - pile.height - 1))
    cx, gy = 15, Hh - 2
    s.part(lambda x, y: ((x + .5 - cx) / 5.5) ** 2 + ((y + .5 - gy) / 8) ** 2 <= 1 and y <= gy,
           lambda x, y: POST[1] if ((x + .5 - cx) / 3.6) ** 2 + ((y + .5 - gy) / 6) ** 2 > 1 else (46, 32, 38), POST_OUT)
    rnd = random.Random(9)
    leafc = [(255, 240, 150), (226, 84, 72), (255, 240, 150), (226, 84, 72), (160, 96, 62)]
    for _ in range(26):                                   # single leaves of other colours over the heap
        x, y = rnd.randrange(2, W - 3), rnd.randrange(3, Hh - 4)
        if s.get(x, y)[3] and s.get(x + 1, y)[3] and s.get(x, y - 1)[3] and s.get(x, y)[:3] != AUTUMN_OUT and abs(x - cx) + abs(y - gy) > 9:
            c = rnd.choice(leafc)
            s.put(x, y, c); s.put(x + 1, y - 1, c); s.put(x + 1, y, mix(c, AUTUMN_OUT, .45))
    for _ in range(6):                                    # loose leaves on the grass
        x, y = rnd.randrange(2, W - 2), rnd.randrange(Hh - 3, Hh)
        if not s.get(x, y)[3]:
            s.put(x, y, rnd.choice(AUTUMN[:3]))
    return s.img


def owl_box():
    """A nest box high on a post, with a round door, a perch peg and a moon
    cut in its gable."""
    W, Hh = 20, 56
    s = Sprite(W, Hh)
    cx = W // 2
    s.box(cx - 2, 20, cx + 2, Hh - 1, lambda x, y: POST[0] if x == cx - 1 else POST[1] if x <= cx else POST[2], POST_OUT)
    s.box(cx - 7, 8, cx + 6, 25, lambda x, y: T.PLANK[0] if x == cx - 6 else T.PLANK[2] if x >= cx + 4 else T.PLANK[1], T.PLANK_OUT)
    s.part(lambda x, y: ((x + .5 - cx) / 3.5) ** 2 + ((y + .5 - 15) / 3.5) ** 2 <= 1, lambda x, y: (40, 30, 40), T.PLANK_OUT)
    s.box(cx - 1, 20, cx, 21, lambda x, y: POST[1], POST_OUT)                       # perch peg
    roof = Roof(cx, 0, 10, 1, 10, power=1.0, curl=1, round_top=1)
    roof.paint(s, T.SAGE, T.SAGE_OUT, T.tiles, moss=False)
    for x, y in ((cx - 1, 4), (cx, 5), (cx - 1, 6), (cx - 2, 5)):                 # a little moon
        s.put(x, y, (255, 240, 180))
    return s.img


def fawn_shelter():
    """An open-fronted lean-to in the paddock: a plank back, two posts, a
    sage tiled roof, a bed of straw and a hay rack on the wall."""
    W, Hh = 46, 36
    s = Sprite(W, Hh)
    x0, x1, top, gy = 4, 41, 10, Hh - 2
    s.box(x0, top, x1, gy, lambda x, y: T.PLANK[2] if (x - x0) % 6 == 0 else T.PLANK[1] if y > top + 3 else T.PLANK[2], T.PLANK_OUT)
    s.box(x0 + 3, top + 4, x1 - 3, gy - 1, lambda x, y: (120, 88, 74) if (x - x0) % 6 else (100, 72, 64), T.PLANK_OUT)   # the shaded inside
    s.box(x0 + 8, top + 6, x0 + 20, top + 12, lambda x, y: HAY[1] if (x - x0) % 3 else T.PLANK[2], T.PLANK_OUT)          # the hay rack
    for x in range(x0 + 3, x1 - 2):                      # straw bedding
        t = gy - 5 + int(1.5 * math.sin(x * .7))
        for y in range(t, gy):
            s.put(x, y, HAY[0] if y == t else HAY[1] if (x + y) % 3 else HAY[2])
    for x in (x0, x1 - 3):
        s.box(x, top + 2, x + 3, gy, lambda xx, yy, x=x: POST[0] if xx == x + 1 else POST[2], POST_OUT)
    roof = Roof((x0 + x1 + 1) // 2, 0, top + 4, 20, 24, power=1.0, curl=2, round_top=1)
    roof.paint(s, T.SAGE, T.SAGE_OUT, T.tiles, moss=True, seed=4)
    return s.img


def panda_perch():
    """A red panda's lookout: a platform on two posts with a little red
    canopy, a rope ladder, and a swinging hammock under it."""
    W, Hh = 40, 58
    s = Sprite(W, Hh)
    px0, px1, py = 6, 33, 26
    for x in (px0 + 1, px1 - 4):
        s.box(x, 14, x + 3, Hh - 1, lambda xx, yy, x=x: POST[0] if xx == x + 1 else POST[2], POST_OUT)
    # the hammock, slung between the posts under the platform
    for x in range(px0 + 5, px1 - 4):
        k = (x - px0 - 5) / (px1 - px0 - 10)
        y = py + 14 + int(6 * math.sin(k * math.pi))
        for dy in range(3):
            s.put(x, y - dy, (246, 150, 180) if dy == 0 else (255, 196, 214) if (x // 2) % 2 else (236, 236, 244))
        s.put(x, y + 1, (150, 70, 110))
    s.box(px0 - 2, py, px1 + 2, py + 4, lambda x, y: T.PLANK[0] if y == py + 1 else T.PLANK[1] if y < py + 4 else T.PLANK[2], T.PLANK_OUT)
    for x in range(px0, px1 + 1, 4):                     # the railing
        s.box(x, py - 6, x + 1, py - 1, lambda xx, yy: T.PLANK[1], T.PLANK_OUT)
    s.box(px0 - 1, py - 7, px1 + 1, py - 6, lambda x, y: T.PLANK[0], T.PLANK_OUT)
    roof = Roof((px0 + px1 + 1) // 2, 2, 15, 2, 19, power=1.2, curl=2, round_top=2)
    roof.paint(s, T.BERRY, T.BERRY_OUT, T.tiles, moss=False)
    rope = (150, 112, 80)
    for y in range(py + 3, Hh):                            # the rope ladder, hanging down the right
        x = px1 - 1 + (1 if y > py + 18 else 0)
        s.put(x, y, rope); s.put(x + 5, y, rope)
        if (y - py) % 4 == 0:
            for k in range(1, 5):
                s.put(x + k, y, T.PLANK[0] if k < 3 else T.PLANK[1])
            for k in range(0, 6):
                s.put(x + k, y + 1, T.PLANK_OUT if 0 < k < 5 else rope)
    return s.img


def sanctuary_sign():
    """A board on two posts at the sanctuary's gate: SANCTUARY, with a paw
    heart hung beneath it and flowers round its feet."""
    W, Hh = 50, 34
    s = Sprite(W, Hh)
    for x in (5, W - 10):
        s.box(x, 6, x + 4, Hh - 1, lambda xx, yy, x=x: POST[0] if xx == x + 1 else POST[1] if xx <= x + 2 else POST[2], POST_OUT)
    bx0, bx1, by0, by1 = 1, W - 2, 4, 15
    s.box(bx0, by0, bx1, by1, lambda x, y: T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if y == by1 - 1 else T.PLANK[1], T.PLANK_OUT)
    letter(s, "SANCTUARY", (bx0 + bx1 + 1) // 2 - text_width("SANCTUARY") // 2, by0 + 4, (110, 62, 52), (240, 206, 160))
    T.hanging_sign(s, W // 2 - 7, by1 + 1, T.PAW_HEART, T.PAW_PAL, w=15, h=10)
    rnd = random.Random(5)
    for x in range(2, W - 2, 3):
        if rnd.random() < .6:
            c = rnd.choice(T.BLOOMS)
            y = Hh - 2 - rnd.randrange(2)
            s.put(x, y + 1, T.LEAVES[1]); s.put(x, y, c[0])
    return s


def plank_door(s, x0, top, w, gy, ramp, out, glow):
    """A plain ranch door: boards in a white frame, a little four-pane window
    up top, a brass knob."""
    s.box(x0 - 2, top - 2, x0 + w + 1, gy, lambda x, y: TRIM[0] if x == x0 - 1 or y == top - 1 else TRIM[1], TRIM_OUT)
    s.box(x0, top, x0 + w - 1, gy, lambda x, y: ramp[3] if (x - x0) % 4 == 3 else ramp[0] if (x - x0) % 4 == 0 else ramp[1] if x < x0 + w - 3 else ramp[2], out)
    wx0, wy0 = x0 + 3, top + 3
    s.box(wx0, wy0, x0 + w - 4, wy0 + 7, lambda x, y: (T.GLOW[0] if glow else T.GLASS[0] if (x - wx0) + (y - wy0) < 4 else T.GLASS[1])
          if x != (wx0 + x0 + w - 4) // 2 and y != wy0 + 4 else TRIM[1], out)
    for dx, dy, c in ((0, 0, T.GOLD[0]), (1, 0, T.GOLD[1]), (0, 1, T.GOLD[2])):
        s.put(x0 + w - 3 + dx, top + (gy - top) // 2 + 2 + dy, c)


def ranch_house(glow=False):
    """The ranch house she starts with: one storey, long and low under a
    shallow hip roof, a porch tucked in under the eaves on wooden posts, a
    picture window, a stone foot to the walls and a stone chimney."""
    rnd = random.Random(3)
    W, Hh = 152, 96
    s = Sprite(W, Hh)
    cx = W // 2
    x0, x1 = 10, W - 11                                  # the walls
    wall_top, gy = 38, 84                                # gy: where the walls meet the porch and the ground
    px1 = 78                                             # the porch runs from the left end to here
    T.chimney(s, 116, 8, 34, lean=0)
    T.smoke_puffs(s, 119, 4)
    s.box(x0, wall_top, x1, gy, siding(x0, x1, wall_top, CREAM), CREAM_OUT)
    for x in (x0, x1 - 3):                               # white corner boards
        s.box(x, wall_top, x + 3, gy, lambda xx, yy, x=x: TRIM[0] if xx == x + 1 else TRIM[1] if xx == x + 2 else TRIM[2], TRIM_OUT)
    # a stone foot along the walls, where the porch doesn't hide them
    s.box(px1 + 1, gy - 9, x1, gy, lambda x, y: T.TSTONE[3] if (y - gy) % 4 == 0 or (x + ((y - gy) // 4 % 2) * 3) % 7 == 0
          else T.TSTONE[1] if x < x1 - 10 else T.TSTONE[2], T.TSTONE_OUT)
    # windows: a little one on the porch with shutters, a wide picture window with a flower box
    T.window(s, 20, 54, 16, 16, glow, rnd, shutter=(T.SAGE, T.SAGE_OUT), box=False, arch=False)
    pw0, pw1 = 92, 126
    T.arched_window(s, pw0, 52, pw1 - pw0, 19, glow, frame=TRIM, frame_out=TRIM_OUT, arch=False)
    for x in (pw0 + 11, pw0 + 22):                       # its three panes
        for y in range(53, 71):
            s.put(x, y, TRIM[1]); s.put(x + 1, y, TRIM[2])
    T.flower_box(s, pw0 - 2, 71, pw1 - pw0 + 4, rnd, box=POST, box_out=POST_OUT)
    plank_door(s, 52, 52, 14, gy, T.SAGE, T.SAGE_OUT, glow)
    # the roof: a low hip, wide eaves
    roof = Roof(cx, 19, 46, 42, 71, power=1.0, curl=2, round_top=1)
    roof.paint(s, SKY_ROOF, SKY_ROOF_OUT, T.tiles, seed=5, wall=(x0, wall_top, x1, gy))
    for x in range(x0 + 1, px1 + 1):                     # shade on the wall in under the porch
        for y in range(46, gy + 1):
            s.darken(x, y, (.9, .88, .92))
    # the porch: its floor, a step, the posts holding up the eaves
    edge = gy + 4
    s.box(x0 - 4, gy, px1 + 2, edge, planks_h(T.PLANK), T.PLANK_OUT)
    s.box(x0 - 4, edge + 1, px1 + 2, edge + 2, lambda x, y: T.PLANK[2], T.PLANK_OUT)
    s.box(48, edge + 1, 69, edge + 5, lambda x, y: T.PLANK[0] if y == edge + 2 else T.PLANK[1], T.PLANK_OUT)
    for px in (x0 - 2, 41, px1 - 3):
        s.box(px, 44, px + 3, edge, lambda x, y, px=px: POST[0] if x == px + 1 else POST[1] if x == px + 2 else POST[2], POST_OUT)
    for x in range(x0 - 4, px1 + 3):                     # the eaves' shadow on the porch floor
        s.darken(x, gy + 1, (.86, .84, .9))
    porch_bench(s, 20, gy - 12, w=16)
    pot(s, 40, edge - 8, ((255, 176, 200), (232, 108, 150)))
    pot(s, 71, edge - 1, ((255, 226, 120), (240, 176, 70)))
    lx, ly = 69, 60                                      # a lantern by the door
    s.box(lx, ly, lx + 4, ly + 6, lambda x, y: (T.GLOW[0] if glow else (255, 236, 170)) if 1 <= x - lx <= 3 and 1 <= y - ly <= 5 else (70, 60, 74),
          (70, 60, 74))
    s.stamp(T.PAW_HEART, T.PAW_PAL, pw0 - 11, 56)                  # the sanctuary's paw heart, painted by the door
    m = 8                                                # room above for the chimney's smoke
    img = Image.new("RGBA", (W, Hh + m), (0, 0, 0, 0))
    img.alpha_composite(s.img, (0, m))
    s.img, s.h = img, Hh + m
    s.info = {"door": (59, edge + 6 + m), "ground": edge + 2 + m, "porch": (x0 - 4, gy + m, px1 + 2, edge + m),
              "glow": [(x, y + m, r, a) for x, y, r, a in ((28, 62, 20, .4), (109, 62, 28, .42), (59, 62, 16, .34),
                                                             (lx + 2, ly + 3, 18, .45))]}
    return s


def woodpile():
    """Split logs stacked against the house, sawn ends out, an axe in the block."""
    W, Hh = 30, 20
    s = Sprite(W, Hh)
    s.box(1, 4, W - 2, Hh - 1, lambda x, y: POST[2] if y > 6 else POST[1], POST_OUT)        # the logs' sides, behind
    for row, (n, y) in enumerate(((5, Hh - 4), (4, Hh - 10), (3, Hh - 16))):
        x = 4 + row * 3
        for i in range(n):
            log_end(s, x + i * 6, y, 2)
    s.box(W - 6, Hh - 6, W - 1, Hh - 1, lambda x, y: T.PLANK[0] if y == Hh - 5 else T.PLANK[1], T.PLANK_OUT)   # the chopping block
    for i in range(6):                                    # the axe handle
        s.put(W - 4 + (i > 3), Hh - 7 - i, POST[0])
    s.box(W - 6, Hh - 13, W - 3, Hh - 11, lambda x, y: (190, 196, 214), (90, 94, 116))
    return s.img
