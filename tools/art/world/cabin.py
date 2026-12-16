"""Inside the farmhouse: two snug rooms seen from the front, one phone screen
(195 x 422) with nothing round them but dark.

The back room has her bed, a window seat under the window (Queso's spot), a
bookshelf, an armchair and a stone fireplace, with two pup beds on the rug by
the fire. A wall with a doorway on the right splits it from the kitchen at the
front: a counter and sink, a cream enamel stove with a kettle, a dresser of
plates, a round table for two, a coat rack by the front door.

    build() -> ground, sprites, props, blockers, extra    (like the zones)

Everything that stands on the floor is a prop, so she can walk behind it; the
walls, the floor, the rugs and what hangs on the walls are the ground.
"""
import math
import random

from PIL import Image

from world import town as T, ranch as R, homestead as HS
from world.paint import rgba, mix, shade

W, H = 195, 422
SIDE = 6                      # the side walls' tops, each side
TOP = 32                      # the back wall's face starts here (its top edge just above)
WALL = 52                     # how tall a wall's face is
FLOOR0 = TOP + WALL           # the back room's floor starts here
DIV = 192                     # the dividing wall's top edge: the back room's floor ends here
DIVF = DIV + 5                # its face starts here
FLOOR1 = DIVF + WALL          # the kitchen's floor starts here
FRONT = 374                   # the front wall's top edge: the kitchen's floor ends here
GAP = (150, 176)              # the doorway between the rooms
TANK = (154, 292)             # the aquarium's top left, in the kitchen by the right wall
DOOR = (84, 110)              # the front door

VOID = (30, 22, 32)
EDGE = [(150, 112, 92), (122, 88, 72), (96, 66, 56)]          # the tops of the walls
EDGE_OUT = (64, 42, 42)
PAPER = [(255, 244, 232), (250, 232, 220), (236, 214, 204)]   # the back room's wallpaper
SPRIG = [(240, 180, 190), (226, 140, 160), (176, 206, 160)]
BEAD = [(206, 228, 200), (176, 206, 172), (146, 180, 150), (112, 148, 124)]   # beadboard, sage
PLASTER = [(255, 248, 236), (246, 236, 218), (230, 216, 196)]
WOOD = [(226, 178, 126), (206, 156, 106), (180, 130, 88), (146, 102, 72)]      # furniture
WOOD_OUT = (88, 56, 44)
DARK = [(170, 116, 84), (140, 92, 68), (112, 72, 56), (86, 54, 46)]           # floorboards, trim
DARK_OUT = (60, 38, 36)
FLOOR = [(232, 190, 140), (218, 172, 124), (200, 154, 110), (176, 132, 96)]
TILE = [(255, 248, 236), (236, 226, 208), (190, 222, 206), (164, 200, 186)]    # the kitchen's checks
GROUT = (210, 196, 180)
STONE = [(232, 222, 214), (206, 194, 192), (174, 160, 168), (138, 124, 140)]
STONE_OUT = (86, 72, 92)
PINK = [(255, 214, 226), (246, 174, 198), (224, 130, 164), (180, 92, 130)]
PINK_OUT = (120, 56, 90)
BLUE = [(214, 230, 252), (170, 200, 240), (128, 162, 218), (94, 124, 186)]
BLUE_OUT = (52, 70, 124)
LILAC = [(232, 220, 250), (204, 186, 236), (168, 146, 212), (130, 108, 180)]
CREAMY = [(255, 252, 244), (246, 238, 222), (226, 214, 196), (196, 180, 164)]
CREAMY_OUT = (128, 104, 96)
IRON = [(120, 116, 132), (88, 84, 100), (62, 58, 74), (40, 36, 50)]
COPPER = [(250, 190, 140), (224, 146, 98), (186, 108, 74), (136, 74, 58)]
TEAL = T.TEAL
FIRE = [(255, 250, 210), (255, 226, 120), (250, 168, 70), (226, 104, 60), (176, 64, 58)]
LEAF = [(150, 210, 120), (104, 172, 100), (70, 134, 84), (48, 100, 70)]
CARD = [(236, 200, 150), (218, 178, 126), (194, 150, 104), (160, 118, 84)]   # moving boxes
CARD_OUT = (104, 72, 52)

Sprite = T.Sprite


# ------------------------------------------------------------------ the ground: walls, floors, rugs, what hangs on the walls
def _rect(px, x0, y0, x1, y1, c):
    for y in range(max(0, y0), min(H, y1 + 1)):
        for x in range(max(0, x0), min(W, x1 + 1)):
            px[x, y] = c


def wall_face(px, x0, x1, top, paper=True, rnd=None):
    """A wall's face: wallpaper with little rose sprigs (or plain plaster) up
    top, a wooden rail, sage beadboard below, a dark skirting board."""
    rail = top + 30
    skirt = top + WALL - 3
    for y in range(top, top + WALL):
        for x in range(x0, x1 + 1):
            if y < rail:
                if paper:
                    c = PAPER[0] if (y - top) < 2 else PAPER[1]
                    # a soft stripe every 10 pixels, sprigs between
                    if (x - x0) % 10 == 0:
                        c = PAPER[2]
                    sx, sy = (x - x0) % 10, (y - top) % 12
                    ox = 5 if ((y - top) // 12) % 2 else 0
                    sx = (x - x0 + ox) % 10
                    if (sx, sy) in ((5, 4), (4, 5), (6, 5), (5, 6)):
                        c = SPRIG[0] if (sx, sy) != (5, 5) else SPRIG[1]
                    if (sx, sy) == (5, 7):
                        c = SPRIG[2]
                else:
                    c = PLASTER[0] if (y - top) < 2 else PLASTER[1] if (x * 7 + y * 3) % 23 else PLASTER[2]
            elif y < rail + 3:
                c = DARK[0] if y == rail else DARK[1] if y == rail + 1 else DARK[3]
            elif y < skirt:
                k = (x - x0) % 6
                c = BEAD[3] if k == 5 else BEAD[0] if k == 0 else BEAD[1] if k < 3 else BEAD[2]
                if y == rail + 3:
                    c = BEAD[3]
            else:
                c = DARK[1] if y == skirt else DARK[2] if y == skirt + 1 else DARK[3]
            px[x, y] = c


def planks(px, x0, y0, x1, y1, seed=3):
    """Honey floorboards, 6 pixels wide, laid across, with staggered ends and
    a little grain."""
    rnd = random.Random(seed)
    for row, y in enumerate(range(y0, y1 + 1, 6)):
        ends = []
        x = x0 - rnd.randint(0, 30)
        while x < x1:
            x += rnd.randint(26, 46)
            ends.append(x)
        tone = [rnd.choice((0, 1, 1, 1, 2)) for _ in range(len(ends) + 1)]
        for yy in range(y, min(y + 6, y1 + 1)):
            for xx in range(x0, x1 + 1):
                i = sum(1 for e in ends if xx >= e)
                c = FLOOR[1 + tone[i] // 2] if tone[i] else FLOOR[1]
                if tone[i] == 0 and yy - y == 1:
                    c = FLOOR[0]
                if yy - y == 5:
                    c = FLOOR[3]
                elif xx in ends:
                    c = FLOOR[3]
                elif (xx * 13 + row * 7) % 29 == 0 and 1 < yy - y < 4:
                    c = FLOOR[2]                                   # a knot of grain
                px[xx, yy] = c


def tiles(px, x0, y0, x1, y1):
    """Kitchen tiles: cream and sage checks, 9 pixels, with grout lines."""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            tx, ty = (x - x0) // 9, (y - y0) // 9
            ix, iy = (x - x0) % 9, (y - y0) % 9
            if ix == 8 or iy == 8:
                c = GROUT
            elif (tx + ty) % 2:
                c = TILE[2] if not (ix == 0 or iy == 0) else TILE[3]
            else:
                c = TILE[0] if (ix + iy) < 3 else TILE[1]
            px[x, y] = c


def rug_oval(img, cx, cy, rx, ry, rings):
    """A braided rag rug: rings of colour, each one braided (a dashed lighter
    stitch along it)."""
    px = img.load()
    n = len(rings)
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            d = math.sqrt(((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2)
            if d > 1:
                continue
            i = min(n - 1, int((1 - d) * n * 1.0))
            base, hi = rings[i]
            ang = math.atan2((y + .5 - cy) / ry, (x + .5 - cx) / rx)
            braid = int((ang + math.pi) * rx * .5) % 3 == 0
            c = hi if braid else base
            if d > .94:
                c = mix(base, (60, 40, 50), .35)
            px[x, y] = c


def rug_rect(img, x0, y0, x1, y1, a, b, edge):
    """A woven runner: stripes of two colours, a darker border and fringe."""
    px = img.load()
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if x in (x0, x1):
                c = (250, 240, 224) if y % 2 else edge          # the fringe
            elif y in (y0, y1) or x in (x0 + 1, x1 - 1):
                c = edge
            else:
                c = a if ((y - y0) // 3) % 2 else b
                if (x + y) % 4 == 0 and c == a:
                    c = mix(a, (255, 255, 255), .25)
            px[x, y] = c


def clock(img, cx, cy):
    s = Sprite(13, 13)
    s.part(lambda x, y: (x - 6) ** 2 + (y - 6) ** 2 <= 36, lambda x, y: CREAMY[0] if (x - 6) ** 2 + (y - 6) ** 2 <= 16 else WOOD[1], WOOD_OUT)
    for x, y in ((6, 3), (6, 4), (6, 5), (6, 6), (7, 6), (8, 6)):
        s.put(x, y, (70, 56, 70))
    for x, y in ((6, 2), (10, 6), (6, 10), (2, 6)):
        s.put(x, y, WOOD[2])
    img.alpha_composite(s.img, (cx - 6, cy - 6))


def frame_pic(img, x0, y0, w, h, paint, frame=WOOD, out=WOOD_OUT):
    s = Sprite(w, h)
    s.box(0, 0, w - 1, h - 1, lambda x, y: frame[0] if x == 1 or y == 1 else frame[1], out)
    inner = Image.new("RGBA", (w - 4, h - 4), (0, 0, 0, 0))
    paint(inner)
    s.img.alpha_composite(inner, (2, 2))
    img.alpha_composite(s.img, (x0, y0))


def paint_pets(im):
    """A photo of the three of them: two fluffy pups and a cat."""
    p = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            p[x, y] = (214, 232, 244) if y < h - 4 else (184, 214, 160)
    for cx, col, dark in ((3, (206, 206, 214), (140, 140, 156)), (w - 4, (246, 222, 170), (200, 160, 110))):   # grey pup, blonde pup
        for x, y in ((cx - 2, h - 5), (cx - 1, h - 6), (cx, h - 6), (cx + 1, h - 6), (cx + 2, h - 5), (cx - 2, h - 4), (cx - 1, h - 5),
                     (cx, h - 5), (cx + 1, h - 5), (cx + 2, h - 4), (cx - 1, h - 4), (cx, h - 4), (cx + 1, h - 4), (cx - 1, h - 3), (cx, h - 3), (cx + 1, h - 3)):
            if 0 <= x < w and 0 <= y < h:
                p[x, y] = col
        for x, y in ((cx - 1, h - 5), (cx + 1, h - 5)):
            if 0 <= x < w:
                p[x, y] = (40, 30, 40)
        for x, y in ((cx - 2, h - 6), (cx + 2, h - 6)):
            if 0 <= x < w:
                p[x, y] = dark
    mx = w // 2                                                       # Queso, cream with dark points, in the middle
    for x, y in ((mx - 1, h - 8), (mx + 1, h - 8), (mx - 1, h - 7), (mx, h - 7), (mx + 1, h - 7), (mx - 1, h - 6), (mx, h - 6),
                 (mx + 1, h - 6), (mx - 1, h - 5), (mx, h - 5), (mx + 1, h - 5)):
        p[x, y] = (250, 236, 214)
    for x, y in ((mx - 1, h - 8), (mx + 1, h - 8), (mx, h - 6)):
        p[x, y] = (150, 104, 84)


def paint_tree(im):
    """A little painting of a great pink tree on a green hill."""
    p = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            p[x, y] = (226, 238, 250) if y < h - 3 else (150, 200, 120)
    cx = w // 2
    for y in range(h - 6, h - 2):
        p[cx, y] = (150, 104, 84)
    for x in range(w):
        for y in range(h):
            if ((x - cx) / 4.2) ** 2 + ((y - (h - 7)) / 2.8) ** 2 <= 1:
                p[x, y] = (246, 174, 198) if (x + y) % 3 else (255, 214, 226)


def wall_shelf(img, x0, y0, w, items):
    """A little wooden shelf on brackets, with things on it."""
    s = Sprite(w, 14)
    s.box(0, 9, w - 1, 11, lambda x, y: WOOD[0] if y == 10 else WOOD[2], WOOD_OUT)
    for bx in (2, w - 4):
        s.box(bx, 12, bx + 1, 13, lambda x, y: WOOD[2], WOOD_OUT)
    for draw in items:
        draw(s)
    img.alpha_composite(s.img, (x0, y0))


def jar(color, x, h=6):
    def d(s):
        s.box(x, 9 - h, x + 4, 8, lambda xx, yy: (240, 246, 250) if xx == x + 1 else color if yy > 9 - h + 1 else (250, 250, 250), (110, 120, 140))
        s.box(x, 9 - h - 1, x + 4, 9 - h, lambda xx, yy: COPPER[1], COPPER[3])
    return d


def plate_up(x, col):
    def d(s):
        s.part(lambda xx, yy: (xx - x - 3) ** 2 + (yy - 4) ** 2 <= 12, lambda xx, yy: CREAMY[0] if (xx - x - 3) ** 2 + (yy - 4) ** 2 > 4 else col,
               CREAMY_OUT)
    return d


def books(x, cols):
    def d(s):
        for i, c in enumerate(cols):
            hh = 6 + (i * 5) % 3
            s.box(x + i * 3, 9 - hh, x + i * 3 + 2, 8, lambda xx, yy, c=c: c[0] if xx == x + i * 3 else c[1], mix(c[1], (40, 30, 40), .5))
    return d


def pot_plant(x):
    def d(s):
        s.box(x, 5, x + 4, 8, lambda xx, yy: COPPER[1] if yy > 5 else COPPER[0], COPPER[3])
        for dx, dy in ((0, 3), (1, 2), (2, 1), (3, 2), (4, 3), (2, 3), (1, 4), (3, 4), (-1, 4), (5, 4)):
            s.put(x + dx, dy + (0 if dy > 2 else 0), LEAF[1 if (dx + dy) % 2 else 0])
    return d


def ground():
    img = Image.new("RGBA", (W, H), rgba(VOID))
    px = img.load()
    rnd = random.Random(11)
    # the tops of the walls: back, sides, the divider, the front
    _rect(px, 0, TOP - 6, W - 1, TOP - 1, EDGE[1])
    _rect(px, 0, TOP - 6, W - 1, TOP - 6, EDGE_OUT)
    _rect(px, 0, TOP - 5, W - 1, TOP - 5, EDGE[0])
    for x0 in (0, W - SIDE):
        _rect(px, x0, TOP - 6, x0 + SIDE - 1, FRONT + 5, EDGE[1])
        _rect(px, x0 + (0 if x0 == 0 else SIDE - 1), TOP - 6, x0 + (0 if x0 == 0 else SIDE - 1), FRONT + 5, EDGE_OUT)
        _rect(px, x0 + (1 if x0 == 0 else 0), TOP - 5, x0 + (1 if x0 == 0 else 0), FRONT + 5, EDGE[0])
    wall_face(px, SIDE, W - SIDE - 1, TOP)
    planks(px, SIDE, FLOOR0, W - SIDE - 1, DIV - 1)
    # the divider: its top, its face either side of the doorway, the floor through the doorway
    for x0, x1 in ((SIDE, GAP[0] - 1), (GAP[1], W - SIDE - 1)):
        _rect(px, x0, DIV, x1, DIVF - 1, EDGE[1])
        _rect(px, x0, DIV, x1, DIV, EDGE[0])
        _rect(px, x0, DIVF - 1, x1, DIVF - 1, EDGE[2])
        wall_face(px, x0, x1, DIVF, paper=False)
    planks(px, GAP[0], DIV, GAP[1] - 1, FLOOR1 - 1, seed=8)
    for y in range(DIV, FLOOR1):                                    # the doorway's frame, white, and its shadow
        px[GAP[0], y] = R.TRIM[2]
        px[GAP[0] + 1, y] = R.TRIM[0]
        px[GAP[1] - 1, y] = R.TRIM[3]
        px[GAP[1] - 2, y] = R.TRIM[1]
        if y < FLOOR1 - 1:
            px[GAP[1] - 3, y] = mix(px[GAP[1] - 3, y][:3], (60, 40, 50), .22) + (255,)
    tiles(px, SIDE, FLOOR1, W - SIDE - 1, FRONT - 1)
    # the front wall's top, the doorway out with its sill
    _rect(px, SIDE, FRONT, W - SIDE - 1, FRONT + 5, EDGE[1])
    _rect(px, SIDE, FRONT, W - SIDE - 1, FRONT, EDGE[0])
    _rect(px, SIDE, FRONT + 5, W - SIDE - 1, FRONT + 5, EDGE_OUT)
    _rect(px, DOOR[0], FRONT, DOOR[1] - 1, FRONT + 5, VOID)
    _rect(px, DOOR[0], FRONT, DOOR[1] - 1, FRONT + 1, DARK[1])
    _rect(px, DOOR[0], FRONT + 2, DOOR[1] - 1, FRONT + 2, DARK[3])
    for y in range(FRONT, FRONT + 6):
        px[DOOR[0] - 1, y] = R.TRIM[1]
        px[DOOR[1], y] = R.TRIM[2]
    # soft shade on the floor along the walls
    for x in range(SIDE, W - SIDE):
        for y, k in ((FLOOR0, .8), (FLOOR0 + 1, .9), (FLOOR1, .84), (FLOOR1 + 1, .93)):
            if FLOOR1 <= y and GAP[0] <= x < GAP[1]:
                continue
            r, g, b, a = px[x, y]
            px[x, y] = (int(r * k), int(g * k), int(b * k), a)
    for y in range(FLOOR0, FRONT):
        for x, k in ((SIDE, .84), (SIDE + 1, .93), (W - SIDE - 1, .88)):
            r, g, b, a = px[x, y]
            px[x, y] = (int(r * k), int(g * k), int(b * k), a)
    # rugs: a braided round one in the back room, a runner through the kitchen, a mat at the door
    rug_oval(img, 92, 148, 40, 20, [((206, 172, 214), (226, 204, 232)), ((246, 214, 222), (255, 236, 240)),
                                    ((176, 206, 172), (206, 228, 200)), ((240, 170, 190), (252, 204, 216)),
                                    ((250, 236, 214), (255, 248, 236))])
    rug_rect(img, 14, FLOOR1 + 15, 52, FLOOR1 + 30, (240, 180, 190), (255, 236, 232), (196, 120, 140))
    rug_rect(img, DOOR[0] + 1, FRONT - 12, DOOR[1] - 2, FRONT - 2, (196, 150, 100), (214, 172, 120), (140, 98, 70))
    for x, y in ((95, FRONT - 9), (97, FRONT - 9), (94, FRONT - 8), (95, FRONT - 8), (96, FRONT - 8), (97, FRONT - 8), (98, FRONT - 8),
                 (95, FRONT - 7), (96, FRONT - 7), (97, FRONT - 7), (96, FRONT - 6)):
        px[x, y] = (226, 120, 140)                                # a heart on the mat
    # on the back wall: a clock, a photo of the three of them, a little painting of the tree
    clock(img, 108, TOP + 12)
    frame_pic(img, 120, TOP + 8, 18, 14, paint_pets)
    frame_pic(img, 48, TOP + 6, 14, 16, paint_tree, frame=(R.TRIM[0], R.TRIM[1]), out=R.TRIM_OUT)
    # on the kitchen wall: a shelf of jars over the counter, hanging pots over the stove, plates on a rail
    wall_shelf(img, 12, DIVF + 6, 40, [jar((246, 196, 110), 2), jar((236, 120, 126), 8, 5), jar((170, 208, 156), 14, 7),
                                       plate_up(21, (170, 200, 240)), plate_up(29, (246, 174, 198)), pot_plant(35)])
    for x, r in ((60, 4), (70, 3)):                                  # two copper pans hung by their handles
        hx = x + r
        for y in range(DIVF + 3, DIVF + 9):
            px[hx, y] = DARK[2]
            px[hx + 1, y] = DARK[3]
        px[hx, DIVF + 2] = IRON[1]
        cy = DIVF + 9 + r
        for yy in range(cy - r, cy + r + 1):
            for xx in range(x, x + 2 * r + 2):
                d = ((xx + .5 - x - r - 1) / (r + .5)) ** 2 + ((yy + .5 - cy - .5) / (r + .5)) ** 2
                if d <= 1:
                    c = COPPER[3] if d > .72 else COPPER[0] if (xx - x) + (yy - cy + r) < r + 1 else COPPER[1] if d < .35 else COPPER[2]
                    px[xx, yy] = c
    # herbs drying on a string, near the doorway
    for x in range(112, 144):
        px[x, DIVF + 7 + abs(x - 128) // 8] = (200, 180, 160)
    for i, x in enumerate(range(116, 142, 6)):
        y = DIVF + 8 + abs(x - 128) // 8
        for dx, dy in ((0, 0), (0, 1), (-1, 2), (1, 2), (0, 3), (-1, 4), (1, 4), (0, 5)):
            px[x + dx, y + dy] = (LEAF[1], LEAF[2], (200, 170, 220))[i % 3] if dy > 0 else (150, 110, 80)
    return img


# ------------------------------------------------------------------ the props: what stands on the floor
def bed():
    """Her bed: a wooden headboard with round knobs, two plump pillows, a
    patchwork quilt in pinks and lilacs, a folded sheet, a low footboard."""
    w, h = 36, 50
    s = Sprite(w, h)
    # the headboard against the wall: two posts and a curved panel between
    s.part(lambda x, y: 3 <= x <= w - 4 and 4 <= y <= 15 and (y >= 8 or ((x - w / 2) / 15) ** 2 + ((y - 9) / 6) ** 2 <= 1),
           lambda x, y: WOOD[0] if y < 7 else WOOD[1] if (x - 3) % 6 else WOOD[2], WOOD_OUT)
    for x0 in (1, w - 5):
        s.box(x0, 3, x0 + 3, 17, lambda x, y, x0=x0: WOOD[0] if x == x0 + 1 else WOOD[1] if x == x0 + 2 else WOOD[2], WOOD_OUT)
        s.part(lambda x, y, x0=x0: (x - x0 - 1.5) ** 2 + (y - 2) ** 2 <= 4.5, lambda x, y: WOOD[0], WOOD_OUT)
    # the mattress under the quilt
    s.box(2, 13, w - 3, h - 6, lambda x, y: CREAMY[0], CREAMY_OUT)
    # pillows
    for x0 in (5, 18):
        s.part(lambda x, y, x0=x0: x0 <= x <= x0 + 12 and 14 <= y <= 21 and not ((x in (x0, x0 + 12)) and y in (14, 21)),
               lambda x, y, x0=x0: CREAMY[0] if y < 17 and x < x0 + 9 else CREAMY[1] if y < 20 else CREAMY[2], CREAMY_OUT)
    # the quilt: patches, a stitched line round each, a folded-back sheet at the top
    pal = [PINK[0], LILAC[0], (255, 244, 230), PINK[1], LILAC[1], (210, 232, 214)]
    rnd = random.Random(4)
    patch = {}
    for py in range(5):
        for pxx in range(5):
            patch[(pxx, py)] = rnd.choice(pal)

    def quilt(x, y):
        if y <= 25:
            return (255, 252, 246) if y == 24 else CREAMY[1]         # the sheet, folded over
        if y >= h - 9:
            return mix(patch[(min(4, (x - 2) // 7), 4)], (90, 60, 90), .22)   # the quilt hanging over the end
        i, j = min(4, (x - 2) // 7), min(4, (y - 26) // 4)
        c = patch[(i, j)]
        if (x - 2) % 7 == 0 or (y - 26) % 4 == 0:
            return mix(c, (120, 80, 110), .3)
        if x > w - 9:
            return mix(c, (120, 90, 130), .12)
        return c
    s.part(lambda x, y: 1 <= x <= w - 2 and 23 <= y <= h - 5, quilt, PINK_OUT)
    # the footboard
    s.box(1, h - 6, w - 2, h - 1, lambda x, y: WOOD[1] if y == h - 5 else WOOD[2], WOOD_OUT)
    for x0 in (1, w - 4):
        s.box(x0, h - 8, x0 + 2, h - 1, lambda x, y, x0=x0: WOOD[0] if x == x0 + 1 else WOOD[2], WOOD_OUT)
    return s.img


def nightstand(glow=False):
    """A little bedside table with a drawer, a lamp with a frilly shade, and
    a book."""
    w, h = 13, 27
    s = Sprite(w, h)
    s.box(0, 13, w - 1, 16, lambda x, y: WOOD[0] if y == 14 else WOOD[1], WOOD_OUT)                     # top
    s.box(0, 16, w - 1, h - 1, lambda x, y: WOOD[2] if y > h - 3 else WOOD[1], WOOD_OUT)                 # front
    s.box(2, 18, w - 3, 21, lambda x, y: WOOD[0], WOOD_OUT)                                              # drawer
    s.put(w // 2, 19, T.GOLD[1])
    s.box(4, 9, 7, 13, lambda x, y: (220, 210, 200), (120, 110, 110))                                   # the lamp's base
    shade = (255, 240, 170) if glow else (255, 232, 214)
    s.part(lambda x, y: 1 <= y <= 9 and abs(x - 5.5) <= 2 + y * .35, lambda x, y: shade if y < 8 else (240, 170, 190), (176, 100, 120))
    s.box(8, 11, 11, 13, lambda x, y: (140, 170, 220), (70, 80, 130))                                    # a book
    return s.img


def window(night=False):
    """The back room's window: white frame, four panes, gingham curtains tied
    back, a sill. By day the sky and the top of the woods; at night, stars
    and a slice of moon."""
    w, h = 34, 34
    s = Sprite(w, h)
    x0, y0, x1, y1 = 6, 3, w - 7, 26

    def glass(x, y):
        if x == (x0 + x1) // 2 or y == (y0 + y1) // 2:
            return R.TRIM[1]
        if night:
            if (x, y) in ((10, 7), (19, 9), (24, 6), (13, 13), (22, 20), (11, 21)):
                return (255, 250, 220)
            if (x - 23) ** 2 + (y - 8) ** 2 <= 5 and (x - 24) ** 2 + (y - 7) ** 2 > 4:
                return (255, 244, 200)
            return (44, 52, 104) if y < 16 else (52, 64, 120)
        if y > y1 - 6 and ((x * 5 + y * 3) % 7 < 4 or y > y1 - 3):
            return T.LEAVES[1] if (x + y) % 3 else T.LEAVES[2]      # treetops along the bottom
        d = (x - x0) - (y - y0) * .7
        return (236, 248, 255) if 2 <= d <= 4 else (190, 222, 244) if y < 15 else (214, 234, 248)
    s.box(x0 - 2, y0 - 2, x1 + 2, y1 + 2, lambda x, y: R.TRIM[0] if x == x0 - 1 or y == y0 - 1 else R.TRIM[1], R.TRIM_OUT)
    s.box(x0, y0, x1, y1, glass, R.TRIM_OUT)
    s.box(x0 - 4, y1 + 2, x1 + 4, y1 + 4, lambda x, y: R.TRIM[0] if y == y1 + 3 else R.TRIM[2], R.TRIM_OUT)   # sill
    # curtains: a rod, pink gingham panels, tied back in a curve
    s.box(1, 0, w - 2, 1, lambda x, y: WOOD[1], WOOD_OUT)
    for side in (0, 1):
        def inside(x, y, side=side):
            xx = x if side == 0 else w - 1 - x
            if y < 2 or y > y1 + 1:
                return False
            reach = 9 if y < 12 else 9 - (y - 12) * .55 if y < 17 else 5 + (y - 17) * .5
            return 1 <= xx <= reach

        def col(x, y, side=side):
            xx = x if side == 0 else w - 1 - x
            g = (x // 2 + y // 2) % 2
            c = PINK[0] if g else (255, 244, 246)
            if (x // 2) % 2 and (y // 2) % 2:
                c = PINK[1]
            if xx >= 7:
                c = mix(c, (200, 120, 150), .2)
            return c
        s.part(inside, col, PINK_OUT)
        tx = 6 if side == 0 else w - 7
        for dx in (-1, 0, 1):
            s.put(tx + dx, 16, T.SAGE[2])
    return s.img


def window_seat():
    """A bench under the window with a quilted cushion, Queso's spot."""
    w, h = 34, 16
    s = Sprite(w, h)
    s.box(0, 6, w - 1, h - 1, lambda x, y: WOOD[1] if y > 8 else WOOD[0], WOOD_OUT)
    for x in (8, 16, 24):
        for y in range(10, h - 1):
            s.put(x, y, WOOD[2])
    s.part(lambda x, y: 2 <= x <= w - 3 and 2 <= y <= 8 and not (x in (2, w - 3) and y in (2, 8)),
           lambda x, y: LILAC[0] if y < 5 else LILAC[1], (120, 96, 160))
    for x in range(6, w - 4, 7):
        s.put(x, 5, LILAC[2])
    return s.img


def bookshelf():
    """A tall bookshelf: three shelves of books, a fern on top, a jar of
    treats for the pups."""
    w, h = 22, 46
    s = Sprite(w, h)
    s.box(0, 8, w - 1, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    s.box(0, 6, w - 1, 9, lambda x, y: WOOD[0] if y == 7 else WOOD[1], WOOD_OUT)
    cols = [(PINK[1], PINK[2]), (BLUE[1], BLUE[2]), (T.SAGE[1], T.SAGE[2]), ((246, 210, 120), (214, 160, 80)), (LILAC[1], LILAC[2]),
            ((236, 120, 126), (198, 80, 100)), (CREAMY[1], CREAMY[2])]
    rnd = random.Random(2)
    for k, sy in enumerate((19, 30, 41)):
        s.box(1, sy, w - 2, sy + 1, lambda x, y: WOOD[0], WOOD_OUT)
        x = 2
        while x < w - 3:
            bw = rnd.choice((2, 2, 3))
            bh = rnd.choice((7, 8, 9))
            c = rnd.choice(cols)
            if k == 1 and x > 12:
                break
            s.box(x, sy - bh, x + bw - 1, sy - 1, lambda xx, yy, c=c, x=x: c[0] if xx == x else c[1], mix(c[1], (40, 30, 50), .5))
            x += bw
        if k == 1:                                      # the treat jar
            s.box(13, sy - 8, 18, sy - 1, lambda xx, yy: (236, 246, 252) if xx == 14 else (214, 230, 240), (110, 120, 140))
            s.box(13, sy - 9, 18, sy - 8, lambda xx, yy: PINK[1], PINK_OUT)
            for xx, yy in ((15, sy - 4), (16, sy - 3), (14, sy - 2), (17, sy - 2)):
                s.put(xx, yy, (200, 140, 90))
    for dx, dy, c in ((8, 5, LEAF[1]), (9, 4, LEAF[0]), (10, 3, LEAF[0]), (11, 4, LEAF[1]), (12, 5, LEAF[2]), (6, 4, LEAF[1]),
                      (7, 3, LEAF[0]), (13, 3, LEAF[1]), (14, 4, LEAF[2]), (9, 2, LEAF[1]), (11, 2, LEAF[1]), (10, 1, LEAF[0])):
        s.put(dx, dy, c)
    s.box(8, 4, 12, 6, lambda x, y: COPPER[1], COPPER[3])
    return s.img


def fireplace():
    """A stone fireplace built into the back wall: a chimney breast of round
    stones up to the ceiling, a wooden mantel with candles and a little
    clock, a dark arch for the fire, a hearth slab on the floor."""
    w, h = 46, WALL + 18
    s = Sprite(w, h)
    rnd = random.Random(5)
    stones = []
    for row in range(12):
        y = row * 6 - 2
        x = -rnd.randint(0, 5)
        while x < w:
            sw = rnd.randint(6, 10)
            stones.append((x, y, sw, 6, rnd.choice((0, 1, 1, 1, 2))))
            x += sw

    def stone_col(x, y):
        for sx, sy, sw, sh, t in stones:
            if sx <= x < sx + sw and sy <= y < sy + sh:
                if x == sx or y == sy:
                    return STONE[3]
                if x == sx + 1 or y == sy + 1:
                    return STONE[0] if t < 2 else STONE[1]
                return STONE[1 + t] if t < 2 else STONE[2]
        return STONE[2]
    s.box(2, 0, w - 3, h - 9, stone_col, STONE_OUT)
    # the firebox: a dark round-topped opening
    fx0, fx1, ft, fb = 10, w - 11, 30, h - 9
    cx = (fx0 + fx1) / 2
    s.part(lambda x, y: fx0 <= x <= fx1 and ft <= y <= fb and (y >= ft + 6 or ((x + .5 - cx) / ((fx1 - fx0) / 2 + .5)) ** 2 + ((y - ft - 6) / 6.5) ** 2 <= 1),
           lambda x, y: (52, 36, 44) if y < fb - 3 else (74, 52, 56), (36, 24, 32))
    # logs on the grate
    for lx, ly in ((15, fb - 3), (22, fb - 4)):
        s.box(lx, ly, lx + 9, ly + 2, lambda x, y: (150, 100, 70) if y == ly else (110, 72, 56), (60, 38, 36))
        s.put(lx, ly + 1, (220, 180, 130))
    # the mantel
    s.box(0, 22, w - 1, 26, lambda x, y: WOOD[0] if y == 23 else WOOD[1] if y < 26 else WOOD[2], WOOD_OUT)
    for cx_, ht in ((6, 6), (9, 4)):                                # candles
        s.box(cx_, 22 - ht, cx_ + 1, 21, lambda x, y: (255, 250, 236), (180, 160, 150))
        s.put(cx_, 21 - ht, (255, 214, 120))
    s.box(31, 15, 38, 21, lambda x, y: CREAMY[0] if 33 <= x <= 36 and 17 <= y <= 19 else WOOD[1], WOOD_OUT)   # a little mantel clock
    s.put(34, 18, (60, 50, 60))
    s.box(17, 16, 22, 21, lambda x, y: (200, 230, 210), (90, 120, 110))                                         # a jar of wildflowers
    for dx, dy, c in ((18, 14, PINK[1]), (20, 13, (255, 236, 150)), (21, 15, LILAC[1]), (19, 15, LEAF[1]), (20, 15, LEAF[1])):
        s.put(dx, dy, c)
    # the hearth: a stone slab on the floor
    s.box(0, h - 9, w - 1, h - 1, lambda x, y: STONE[0] if y == h - 8 else STONE[1] if y < h - 3 else STONE[2], STONE_OUT)
    for x in range(6, w - 4, 9):
        for y in range(h - 8, h - 2):
            s.put(x, y, STONE[2])
    return s.img


def fire(i):
    """The fire's flames, three frames, to lay over the firebox."""
    w, h = 20, 15
    s = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    p = s.load()
    rnd = random.Random(30 + i)
    tops = [h - 3 - int(max(0, 9 - abs(x - 9.5) * 1.1) * (.7 + .3 * math.sin(x * 1.7 + i * 2.1)) + rnd.random() * 2) for x in range(w)]
    for x in range(w):
        for y in range(max(0, tops[x]), h):
            d = (y - tops[x]) / max(1, h - tops[x])
            core = abs(x - 9.5) < 4 - d * 1 and y > h - 7
            c = FIRE[0] if core and y > h - 5 else FIRE[1] if d > .45 or core else FIRE[2] if d > .18 else FIRE[3]
            p[x, y] = rgba(c)
    for k in range(3):                                                # sparks
        x, y = rnd.randint(4, 15), rnd.randint(0, 4)
        p[x, y] = rgba(FIRE[1])
    return s


def armchair():
    """A plump armchair in dusty blue with a knitted pink throw over one arm."""
    w, h = 24, 26
    s = Sprite(w, h)
    s.part(lambda x, y: 3 <= x <= w - 4 and 0 <= y <= 14 and not (x in (3, w - 4) and y == 0), lambda x, y: BLUE[0] if y < 3 else BLUE[1] if x < 16 else BLUE[2], BLUE_OUT)
    for ax in (0, w - 6):                                              # the arms
        s.part(lambda x, y, ax=ax: ax <= x <= ax + 5 and 8 <= y <= h - 4 and not ((x - ax - 2.5) ** 2 + (y - 9) ** 2 > 7 and y < 10),
               lambda x, y, ax=ax: BLUE[0] if y < 11 else BLUE[1] if ax == 0 else BLUE[2], BLUE_OUT)
    s.part(lambda x, y: 5 <= x <= w - 6 and 13 <= y <= h - 6, lambda x, y: BLUE[0] if y < 16 else BLUE[1], BLUE_OUT)   # the seat cushion
    s.box(2, h - 5, w - 3, h - 3, lambda x, y: BLUE[2], BLUE_OUT)
    for lx in (2, w - 4):
        s.box(lx, h - 3, lx + 1, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    # the throw, over the right arm
    s.part(lambda x, y: w - 8 <= x <= w - 2 and 7 <= y <= 19, lambda x, y: PINK[0] if (x + y) % 3 else PINK[1], PINK_OUT)
    for y in range(9, 19, 2):
        s.put(w - 5, y, PINK[2])
    return s.img


def pup_bed(ramp, out):
    """A round pup bed, a fat donut cushion with a soft middle."""
    w, h = 22, 14
    s = Sprite(w, h)
    s.part(lambda x, y: ((x + .5 - 11) / 11) ** 2 + ((y + .5 - 7.5) / 6.5) ** 2 <= 1,
           lambda x, y: ramp[0] if y < 5 else ramp[1] if y < 10 else ramp[2], out)
    s.part(lambda x, y: ((x + .5 - 11) / 7) ** 2 + ((y + .5 - 7) / 3.4) ** 2 <= 1,
           lambda x, y: CREAMY[1] if y < 7 else CREAMY[0], mix(ramp[2], out, .5))
    return s.img


def toy_basket():
    """A wicker basket of toys: a tennis ball, a rope, a squeaky duck."""
    w, h = 14, 13
    s = Sprite(w, h)
    s.part(lambda x, y: 1 <= x <= w - 2 and 5 <= y <= h - 1, lambda x, y: (226, 190, 130) if (x + y) % 2 else (200, 160, 104), (120, 86, 56))
    s.part(lambda x, y: (x - 4) ** 2 + (y - 4) ** 2 <= 6, lambda x, y: (220, 240, 110) if x + y < 8 else (190, 214, 80), (110, 130, 40))
    s.part(lambda x, y: 8 <= x <= 11 and 1 <= y <= 5, lambda x, y: (255, 226, 110), (190, 140, 40))
    s.put(11, 3, (240, 150, 70))
    for i in range(5):
        s.put(6 + i, 6 - (i % 2), (90, 140, 210))
    return s.img


def plant(big=False):
    """A potted plant, big leafy one for a corner."""
    w, h = (18, 30) if big else (12, 18)
    s = Sprite(w, h)
    pw = 8 if big else 6
    px0 = (w - pw) // 2
    s.box(px0, h - (8 if big else 6), px0 + pw - 1, h - 1, lambda x, y: COPPER[0] if y == h - (7 if big else 5) else COPPER[1], COPPER[3])
    rnd = random.Random(9 if big else 4)
    leaves = 9 if big else 5
    for i in range(leaves):
        a = -math.pi / 2 + (i - (leaves - 1) / 2) * (0.42 if big else .6)
        ln = (h - 10) * (.75 + .25 * rnd.random()) if big else h - 9
        ex, ey = w / 2 + math.cos(a) * ln * .9, h - (8 if big else 6) + math.sin(a) * ln
        for t in range(int(ln) + 1):
            f = t / ln
            x, y = w / 2 + (ex - w / 2) * f, h - (8 if big else 6) + (ey - (h - (8 if big else 6))) * f
            wdt = (2.4 if big else 1.6) * math.sin(f * math.pi)
            for dx in range(-3, 4):
                if abs(dx) <= wdt:
                    xx, yy = int(x + dx), int(y)
                    if 0 <= xx < w and 0 <= yy < h - 6:
                        s.put(xx, yy, LEAF[0] if dx < 0 else LEAF[1] if dx == 0 else LEAF[2])
    # outline the leaves
    im = s.img
    p = im.load()
    out = []
    for y in range(h):
        for x in range(w):
            if p[x, y][3] == 0 and any(0 <= x + dx < w and 0 <= y + dy < h and p[x + dx, y + dy][3] and p[x + dx, y + dy][:3] in LEAF
                                       for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.append((x, y))
    for x, y in out:
        p[x, y] = rgba(LEAF[3])
    return im


def chest():
    """A wooden blanket chest at the foot of the bed, a folded throw on top."""
    w, h = 30, 16
    s = Sprite(w, h)
    s.box(0, 0, w - 1, 5, lambda x, y: WOOD[0] if y == 1 else WOOD[1], WOOD_OUT)                       # the lid
    s.box(0, 5, w - 1, h - 1, lambda x, y: WOOD[2] if x < w - 4 else WOOD[3], WOOD_OUT)
    for x0 in (3, w - 6):                                                                             # iron corners
        s.box(x0, 6, x0 + 2, h - 2, lambda x, y: IRON[1], IRON[3])
    s.box(w // 2 - 2, 4, w // 2 + 1, 8, lambda x, y: T.GOLD[1], T.GOLD[2])                            # the latch
    s.part(lambda x, y: 4 <= x <= 16 and 0 <= y <= 3, lambda x, y: (196, 222, 196) if y < 2 else (160, 196, 164), (80, 120, 90))
    return s.img


def counter():
    """The kitchen counter along the wall: a wooden top with a cutting board
    and a bowl of lemons, a white sink with a brass tap, sage cupboards."""
    w, h = 50, 26
    s = Sprite(w, h)
    s.box(0, 0, w - 1, 7, lambda x, y: WOOD[0] if y in (1, 2) else WOOD[1], WOOD_OUT)                 # the top
    s.box(0, 7, w - 1, h - 1, lambda x, y: T.SAGE[1] if y < h - 3 else T.SAGE[3], T.SAGE_OUT)          # the cupboards
    for x0 in (2, 14, 26, 38):
        s.box(x0, 10, x0 + 9, h - 5, lambda x, y, x0=x0: T.SAGE[0] if x == x0 + 1 or y == 11 else T.SAGE[1], T.SAGE_OUT)
        s.put(x0 + (8 if x0 % 24 == 2 else 1), 16, T.GOLD[1])
    s.box(2, h - 3, w - 3, h - 1, lambda x, y: WOOD[3], WOOD_OUT)
    # the sink
    s.box(17, 1, 33, 6, lambda x, y: (255, 255, 255) if y == 2 else (226, 236, 244), (120, 130, 150))
    s.box(19, 3, 31, 5, lambda x, y: (190, 210, 228), (150, 170, 190))
    s.box(24, 0, 26, 2, lambda x, y: T.GOLD[1], (140, 100, 50))
    # a cutting board with bread, a bowl of lemons
    s.box(3, 1, 12, 5, lambda x, y: WOOD[0], WOOD_OUT)
    s.part(lambda x, y: 5 <= x <= 10 and 1 <= y <= 4, lambda x, y: (236, 186, 110) if y < 3 else (210, 150, 84), (140, 90, 50))
    s.part(lambda x, y: ((x - 41.5) / 5) ** 2 + ((y - 4) / 2.6) ** 2 <= 1, lambda x, y: (190, 220, 240) if y > 3 else (255, 236, 110), (80, 110, 150))
    for x, y in ((39, 2), (41, 2), (43, 2), (40, 1), (42, 1)):
        s.put(x, y, (255, 236, 110))
    return s.img


def stove():
    """An old cream enamel stove: black hob, two rings, a teal kettle, an oven
    door with a window and a brass handle, the stovepipe going up the wall."""
    w, h = 30, WALL + 2
    s = Sprite(w, h)
    # the pipe, up the wall behind
    s.box(18, 0, 22, h - 26, lambda x, y: IRON[1] if x == 19 else IRON[2], IRON[3])
    s.box(17, 3, 23, 5, lambda x, y: IRON[1], IRON[3])
    # the body
    top = h - 26
    s.box(0, top + 4, w - 1, h - 1, lambda x, y: CREAMY[0] if x < 4 else CREAMY[1] if y < h - 3 else CREAMY[2], CREAMY_OUT)
    s.box(0, top, w - 1, top + 5, lambda x, y: IRON[2] if y < top + 4 else IRON[1], IRON[3])                         # the hob
    s.part(lambda x, y: ((x - 7.5) / 4.5) ** 2 + ((y - top - 2.5) / 2) ** 2 <= 1, lambda x, y: IRON[0], IRON[3])
    # the kettle on the right ring
    s.part(lambda x, y: ((x - 20.5) / 5) ** 2 + ((y - top + 1) / 4) ** 2 <= 1 and y < top + 2, lambda x, y: TEAL[0] if x < 19 else TEAL[1], T.TEAL_OUT)
    s.box(16, top - 1, 25, top + 2, lambda x, y: TEAL[1] if x > 17 else TEAL[0], T.TEAL_OUT)
    for x, y in ((26, top - 1), (27, top - 2), (28, top - 3)):
        s.put(x, y, T.TEAL_OUT)
    s.box(19, top - 6, 22, top - 5, lambda x, y: T.TEAL_OUT, T.TEAL_OUT)
    # the oven door with a little window, the knobs
    s.box(4, top + 10, w - 5, h - 5, lambda x, y: CREAMY[0] if y == top + 11 else CREAMY[1], CREAMY_OUT)
    s.box(9, top + 13, w - 10, top + 17, lambda x, y: (80, 64, 70) if y > top + 13 else (110, 90, 96), (60, 44, 52))
    s.box(7, top + 11, w - 8, top + 11, lambda x, y: T.GOLD[1], T.GOLD[2])
    for kx in (5, 11, 17, 23):
        s.put(kx, top + 7, IRON[2])
        s.put(kx + 1, top + 7, IRON[1])
    s.box(1, h - 2, 3, h - 1, lambda x, y: IRON[2], IRON[3])
    s.box(w - 4, h - 2, w - 2, h - 1, lambda x, y: IRON[2], IRON[3])
    return s.img


def dresser():
    """A kitchen dresser: plates standing on its rack, cups on hooks, two
    drawers and a cupboard below."""
    w, h = 26, WALL + 4
    s = Sprite(w, h)
    s.box(1, 0, w - 2, h - 24, lambda x, y: WOOD[2] if 2 < x < w - 3 else WOOD[1], WOOD_OUT)                  # the rack, against the wall
    s.box(0, 0, w - 1, 2, lambda x, y: WOOD[0], WOOD_OUT)
    for sy in (13, 24):
        s.box(1, sy, w - 2, sy + 1, lambda x, y: WOOD[0], WOOD_OUT)
        for i, x in enumerate(range(3, w - 5, 6)):
            col = (PINK[1], BLUE[1], T.SAGE[1], (246, 210, 120))[(i + sy) % 4]
            s.part(lambda xx, yy, x=x, sy=sy: (xx - x - 2.5) ** 2 + (yy - sy + 4.5) ** 2 <= 9,
                   lambda xx, yy, x=x, sy=sy, col=col: col if (xx - x - 2.5) ** 2 + (yy - sy + 4.5) ** 2 <= 2.5 else CREAMY[0], CREAMY_OUT)
    for x in range(4, w - 4, 6):                                       # cups on hooks under the top shelf
        s.box(x, 26, x + 3, 29, lambda xx, yy: CREAMY[0], CREAMY_OUT)
    top = h - 24
    s.box(0, top, w - 1, top + 4, lambda x, y: WOOD[0] if y == top + 1 else WOOD[1], WOOD_OUT)
    s.box(0, top + 4, w - 1, h - 1, lambda x, y: WOOD[1] if y < h - 3 else WOOD[3], WOOD_OUT)
    for x0 in (2, 13):
        s.box(x0, top + 6, x0 + 10, top + 9, lambda x, y, x0=x0: WOOD[0], WOOD_OUT)
        s.put(x0 + 5, top + 7, T.GOLD[1])
    s.box(2, top + 11, w - 3, h - 4, lambda x, y: WOOD[0] if x == 3 else WOOD[1], WOOD_OUT)
    s.put(w // 2, top + 15, T.GOLD[1])
    return s.img


def table():
    """A round kitchen table with a gingham cloth and a jug of flowers."""
    w, h = 34, 26
    s = Sprite(w, h)
    s.box(15, 12, 18, h - 2, lambda x, y: WOOD[1] if x == 16 else WOOD[2], WOOD_OUT)                      # the pedestal
    s.part(lambda x, y: ((x + .5 - 17) / 15) ** 2 + ((y + .5 - h + 2) / 2) ** 2 <= 1, lambda x, y: WOOD[2], WOOD_OUT)
    s.part(lambda x, y: ((x + .5 - 17) / 17) ** 2 + ((y + .5 - 8) / 8) ** 2 <= 1,
           lambda x, y: ((255, 255, 255) if (x // 2 + y // 2) % 2 else BLUE[0]) if (x // 2) % 2 == 0 or (y // 2) % 2 == 0 else BLUE[1], BLUE_OUT)
    s.part(lambda x, y: 2 <= x <= w - 3 and 9 <= y <= 13 and ((x + .5 - 17) / 17) ** 2 <= 1 - ((max(0, 8 - y) + .5) / 8) ** 2 + .9,
           lambda x, y: mix(((255, 255, 255) if (x // 2 + y // 2) % 2 else BLUE[0]), (90, 110, 160), .15) if y > 8 else None, BLUE_OUT)
    # a jug of flowers in the middle
    s.box(14, 2, 19, 8, lambda x, y: (255, 250, 240) if x == 15 else (236, 230, 220), (130, 120, 120))
    for dx, dy, c in ((13, 0, PINK[1]), (15, -1, (255, 236, 150)), (17, 0, LILAC[1]), (19, -1, PINK[0]), (20, 1, (255, 255, 255)),
                      (12, 2, LEAF[1]), (16, 1, LEAF[1]), (18, 1, LEAF[2]), (14, 1, LEAF[0])):
        if dy >= 0:
            s.put(dx, dy + 1, c)
    return s.img


def chair(flip=False):
    """A ladder-back kitchen chair, side on."""
    w, h = 11, 24
    s = Sprite(w, h)
    s.box(0, 0, 2, h - 1, lambda x, y: WOOD[1] if x == 1 else WOOD[2], WOOD_OUT)                           # the back leg and post
    for y in (3, 7):
        s.box(1, y, 3, y + 1, lambda x, yy: WOOD[0], WOOD_OUT)
    s.box(0, 12, w - 1, 15, lambda x, y: WOOD[0] if y == 13 else WOOD[1], WOOD_OUT)                       # the seat
    s.box(1, 11, w - 2, 13, lambda x, y: PINK[0] if y < 13 else PINK[1], PINK_OUT)                         # a cushion
    s.box(w - 3, 15, w - 1, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    img = s.img
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img


BOWL = [
    "..kkkkkkk..",
    ".kRffffffRk",
    "kRfgffgfffRk"[:11],
    "kRffgffffRk",
    "kpRRRRRRRpk",
    ".kpppPPppk.",
    "..kkkkkkk..",
]


def bowls():
    """Two pup bowls on a little mat, seen from a bit above: kibble in one,
    water in the other."""
    w, h = 25, 10
    s = Sprite(w, h)
    s.part(lambda x, y: 0 <= x <= w - 1 and 4 <= y <= h - 1 and not (x in (0, w - 1) and y in (4, h - 1)),
           lambda x, y: (250, 226, 232) if y < 6 else (236, 200, 210), (176, 120, 140))
    for x0, f, g in ((1, (196, 136, 88), (150, 98, 64)), (13, (170, 210, 240), (236, 248, 255))):
        s.stamp(BOWL, {"k": (150, 64, 90), "R": (255, 196, 210), "p": (226, 120, 146), "P": (200, 96, 126), "f": f, "g": g}, x0, 1)
    return s.img


def coat_rack():
    """A coat rack by the door: her cardigan, a scarf, a sun hat; boots under."""
    w, h = 16, 42
    s = Sprite(w, h)
    s.box(7, 2, 8, h - 4, lambda x, y: WOOD[1], WOOD_OUT)
    s.box(3, h - 3, 12, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    for x, y in ((5, 4), (10, 4), (4, 6), (11, 6)):
        s.put(x, y, WOOD[2])
    s.part(lambda x, y: 2 <= x <= 9 and 6 <= y <= 22 and abs(x - 6) <= 2 + (y - 6) * .2, lambda x, y: (196, 222, 196) if x < 7 else (160, 196, 164), (80, 120, 90))
    s.part(lambda x, y: 9 <= x <= 12 and 6 <= y <= 24, lambda x, y: PINK[1] if (y // 2) % 2 else (255, 236, 240), PINK_OUT)
    s.part(lambda x, y: ((x - 8) / 7) ** 2 + ((y - 4) / 2) ** 2 <= 1, lambda x, y: (250, 226, 160) if y < 4 else (230, 196, 120), (150, 110, 60))
    s.box(5, 2, 10, 4, lambda x, y: (250, 226, 160), (150, 110, 60))
    s.box(5, 3, 10, 3, lambda x, y: PINK[1], PINK_OUT)
    for bx in (1, 11):                                             # wellies
        s.box(bx, h - 10, bx + 3, h - 2, lambda x, y, bx=bx: (255, 226, 120) if x == bx + 1 else (240, 190, 80), (150, 110, 40))
    return s.img


def box(w, h, tape=PINK):
    """A moving box, taped shut."""
    s = Sprite(w, h)
    lid = 5
    s.box(0, 0, w - 1, lid, lambda x, y: CARD[0] if y < lid - 1 else CARD[1], CARD_OUT)
    s.box(0, lid, w - 1, h - 1, lambda x, y: CARD[1] if x < w - 4 else CARD[2], CARD_OUT)
    for y in range(1, h - 1):
        if y != lid:
            s.put(w // 2, y, tape[1] if y < lid else tape[2])
            s.put(w // 2 - 1, y, tape[0] if y < lid else tape[1])
    for x in range(1, w - 1):
        s.put(x, lid, CARD[3])
    return s.img


# ------------------------------------------------------------------ build
def build():
    g = ground()
    sprites = {
        "c_bed": bed(), "c_stand": nightstand(), "c_stand_n": nightstand(True), "c_win": window(), "c_win_n": window(True),
        "c_seat": window_seat(), "c_books": bookshelf(), "c_fireplace": fireplace(), "c_chair": armchair(),
        "c_bed_blue": pup_bed(BLUE, BLUE_OUT), "c_bed_pink": pup_bed(PINK, PINK_OUT), "c_toys": toy_basket(),
        "c_plant": plant(), "c_plant_big": plant(True), "c_counter": counter(), "c_stove": stove(), "c_dresser": dresser(),
        "c_table": table(), "c_seat_l": chair(), "c_seat_r": chair(True), "c_bowls": bowls(), "c_coats": coat_rack(),
        "c_chest": chest(), "c_box1": box(20, 16), "c_box2": box(16, 13, LILAC), "c_box3": box(14, 11, BLUE),
        "tank_home": HS.aquarium(),
    }
    for i in range(3):
        sprites[f"c_fire{i}"] = fire(i)
    props, blockers, boxes = [], [], {}

    def put(name, x, y, block=None, base=None, **kw):
        im = sprites[name]
        b = base if base is not None else y + im.height
        props.append({"sprite": name, "x": x, "y": y, "base": b, **kw})
        if block:
            blockers.append(("rect",) + tuple(block))
            if "box" in kw:
                boxes[kw["box"]] = blockers[-1]
        return im

    # the back room, along the wall: bed, nightstand, window seat, bookshelf, armchair, fireplace
    put("c_bed", 9, FLOOR0 - 16, block=(9, FLOOR0, 44, FLOOR0 + 32))
    put("c_stand", 46, FLOOR0 - 12, block=(46, FLOOR0, 58, FLOOR0 + 13), night="c_stand_n", glow=[[52, FLOOR0 - 6, 22, .5]])
    put("c_win", 64, TOP + 6, base=FLOOR0 - 1, night="c_win_n")
    put("c_seat", 64, FLOOR0 - 6, block=(64, FLOOR0, 97, FLOOR0 + 8))
    put("c_books", 100, FLOOR0 - 34, block=(100, FLOOR0, 121, FLOOR0 + 10))
    fp = put("c_fireplace", W - SIDE - 47, TOP - 2, base=FLOOR0 + 14, block=(W - SIDE - 47, FLOOR0, W - SIDE - 2, FLOOR0 + 12))
    fx, fy = W - SIDE - 47 + 13, TOP - 2 + fp.height - 9 - 14
    put("c_fire0", fx, fy, base=FLOOR0 + 14.5, anim=["c_fire0", "c_fire1", "c_fire2"], period=.14,
        glow=[[fx + 10, fy + 9, 46, .55], [fx + 10, fy + 10, 14, .8]])
    put("c_chair", 120, FLOOR0 + 4, block=(121, FLOOR0 + 14, 142, FLOOR0 + 29))
    put("c_bed_pink", 164, FLOOR0 + 30, block=(166, FLOOR0 + 33, 184, FLOOR0 + 43))
    put("c_bed_blue", 146, FLOOR0 + 34, block=(148, FLOOR0 + 37, 166, FLOOR0 + 47))
    put("c_toys", 126, FLOOR0 + 44, block=(126, FLOOR0 + 50, 139, FLOOR0 + 56))
    put("c_chest", 12, FLOOR0 + 37, block=(12, FLOOR0 + 42, 41, FLOOR0 + 52))
    put("c_plant", 9, DIV - 19, block=(11, DIV - 5, 19, DIV - 1))
    # the kitchen, along the dividing wall: counter, stove, dresser; the table, the bowls, the coat rack
    put("c_counter", SIDE + 1, FLOOR1 - 12, block=(SIDE + 1, FLOOR1, SIDE + 50, FLOOR1 + 13))
    put("c_stove", SIDE + 53, FLOOR1 - WALL + 12, block=(SIDE + 53, FLOOR1, SIDE + 82, FLOOR1 + 13), steam=[SIDE + 53 + 23, FLOOR1 - WALL + 12 + WALL + 2 - 26 - 7])
    put("c_dresser", SIDE + 86, FLOOR1 - WALL + 9, block=(SIDE + 86, FLOOR1, SIDE + 111, FLOOR1 + 12))
    put("c_bowls", SIDE + 114, FLOOR1 + 4, block=(SIDE + 116, FLOOR1 + 8, SIDE + 137, FLOOR1 + 13))
    tx, ty = 46, FLOOR1 + 44
    put("c_table", tx, ty, block=(tx + 2, ty + 14, tx + 32, ty + 25))
    put("c_seat_l", tx - 12, ty - 2, block=(tx - 12, ty + 12, tx - 2, ty + 21))
    put("c_seat_r", tx + 34, ty - 2, block=(tx + 34, ty + 12, tx + 44, ty + 21))
    put("c_coats", 64, FRONT - 40, block=(66, FRONT - 6, 78, FRONT - 1))
    put("c_plant_big", W - SIDE - 20, FRONT - 30, block=(W - SIDE - 16, FRONT - 6, W - SIDE - 6, FRONT - 1))
    ax, ay = TANK                                                   # the aquarium, on its table against the right wall
    put("tank_home", ax, ay, block=(ax + 2, ay + 25, ax + 31, ay + 28))
    # boxes she hasn't unpacked yet: gone once she has
    put("c_box1", 124, FRONT - 38, block=(124, FRONT - 26, 143, FRONT - 22), box=1)
    put("c_box2", 144, FRONT - 32, block=(144, FRONT - 22, 159, FRONT - 19), box=2)
    put("c_box3", 22, FRONT - 24, block=(22, FRONT - 16, 35, FRONT - 13), box=3)
    for p in props:
        im = sprites[p["sprite"]]
        if p["sprite"] in ("c_win", "c_fire0") or "box" in p:      # a box's shadow would stay once it's unpacked
            continue
        x0, x1 = p["x"] + 1, p["x"] + im.width - 1
        shade(g, (x0, p["base"] - 3, x1, p["base"] + 2), (.82, .8, .86))
    extra = {"steam": [p.pop("steam") for p in props if "steam" in p], "boxes": boxes}
    return g, sprites, props, blockers, extra


if __name__ == "__main__":
    import sys
    from pixel import zoom
    g, sprites, props, blockers, extra = build()
    out = g.copy()
    for p in sorted(props, key=lambda p: p["base"]):
        out.alpha_composite(sprites[p["sprite"]], (int(p["x"]), int(p["y"])))
    zoom(out, 3).save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/cabin.png")
