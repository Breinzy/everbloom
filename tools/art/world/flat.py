"""Where the story starts: her little flat in the city, one room seen from the
front like the cabin, on one phone screen (195 x 422) with dark round it.

A big window on the back wall with the city in it (lit windows and rain at
night, a pale washed sky the morning after), her desk and laptop, a tiny
kitchen and a fridge, a sofa on a rug, the pups' basket, a door at the front
with a mat (the letter comes under it). Cooler and greyer than the cabin,
on purpose: still cosy, but small, and a long way from anything green.

    build() -> ground, sprites, props, blockers, extra    (like the zones)
"""
import math
import random

from PIL import Image

from world import town as T, ranch as R, cabin as CB
from world.paint import rgba, mix, shade

W, H = 195, 422
SIDE = 6
TOP = 70                      # the back wall's face starts here
WALL = 50
FLOOR0 = TOP + WALL           # the floor starts here
FRONT = 252                   # the front wall's top edge: a small room
DOOR = (134, 158)             # the front door

VOID = CB.VOID
EDGE = [(132, 128, 146), (108, 104, 124), (84, 80, 100)]       # wall tops, cool grey
EDGE_OUT = (52, 48, 66)
PAINT = [(226, 230, 240), (214, 218, 232), (198, 202, 220)]     # painted walls, a cool pale blue
SKIRT = [(250, 250, 252), (226, 228, 236), (180, 182, 198)]
LAM = [(206, 196, 190), (194, 182, 178), (176, 166, 164), (150, 140, 142)]   # laminate floor
SOFA = [(170, 186, 214), (140, 158, 196), (112, 128, 172), (86, 100, 146)]
SOFA_OUT = (52, 60, 100)
MUST = [(246, 214, 130), (226, 186, 96), (196, 152, 76)]        # a mustard rug, a cushion
WHITE = [(252, 252, 252), (232, 234, 240), (204, 208, 220), (170, 174, 192)]
WHITE_OUT = (110, 114, 136)
STEEL = [(220, 224, 232), (190, 196, 208), (156, 162, 180), (120, 126, 146)]
WICKER = [(232, 198, 140), (210, 172, 112), (180, 140, 90), (140, 104, 70)]
WICKER_OUT = (96, 66, 50)
PLAID = [(214, 110, 120), (240, 160, 160), (250, 236, 226)]
WOOD, WOOD_OUT = CB.WOOD, CB.WOOD_OUT
LEAF = CB.LEAF
NIGHT = [(26, 30, 62), (34, 40, 80), (44, 52, 98), (60, 70, 120)]   # the night sky in the window
CITY_N = [(52, 56, 92), (40, 42, 74), (30, 32, 58)]                 # buildings at night, far to near
LIT = [(255, 226, 150), (255, 206, 120), (250, 240, 200), (200, 220, 255)]
DAWN = [(214, 226, 244), (230, 222, 236), (246, 218, 220), (252, 230, 214)]  # the morning after the rain
CITY_D = [(178, 186, 210), (150, 158, 188), (124, 132, 166)]

Sprite = T.Sprite
_rect = CB._rect


# ------------------------------------------------------------------ the ground
def floor(px, x0, y0, x1, y1, seed=5):
    """Pale laminate, boards 7 pixels deep, long, with faint seams."""
    rnd = random.Random(seed)
    for row, y in enumerate(range(y0, y1 + 1, 7)):
        ends, x = [], x0 - rnd.randint(0, 50)
        while x < x1:
            x += rnd.randint(46, 70)
            ends.append(x)
        tone = [rnd.choice((0, 1, 1, 2)) for _ in range(len(ends) + 1)]
        for yy in range(y, min(y + 7, y1 + 1)):
            for xx in range(x0, x1 + 1):
                i = sum(1 for e in ends if xx >= e)
                c = LAM[1] if tone[i] == 1 else LAM[0] if tone[i] == 0 else mix(LAM[1], LAM[2], .4)
                if yy - y == 6 or xx in ends:
                    c = LAM[2]
                elif (xx * 7 + row * 11) % 37 < 2 and yy - y in (2, 3):
                    c = mix(c, LAM[2], .5)                     # a faint grain
                px[xx, yy] = c


def wall(px, x0, x1, top):
    """Painted plaster, a little uneven, over a tall white skirting board."""
    skirt = top + WALL - 5
    for y in range(top, top + WALL):
        for x in range(x0, x1 + 1):
            if y < skirt:
                c = PAINT[0] if y - top < 2 else PAINT[1]
                if (x * 7 + y * 13) % 41 == 0:
                    c = PAINT[2]
            else:
                c = SKIRT[0] if y == skirt else SKIRT[1] if y < top + WALL - 1 else SKIRT[2]
            px[x, y] = c


def paint_forest(im):
    """A print of a cabin in a pine wood: the one she bought on a bad day."""
    p = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            p[x, y] = (250, 226, 200) if y < 4 else (242, 214, 196) if y < 7 else (150, 196, 140)
    for cx, top in ((3, 2), (7, 4), (w - 4, 1), (w - 8, 5)):           # pines
        for y in range(top, h - 2):
            half = (y - top) * .45
            for x in range(int(cx - half), int(cx + half) + 1):
                if 0 <= x < w:
                    p[x, y] = (70, 130, 100) if x <= cx else (52, 104, 84)
    cx = w // 2                                                         # the cabin, with a lit window
    for y in range(h - 6, h - 2):
        for x in range(cx - 3, cx + 3):
            p[x, y] = (180, 120, 90)
    for i in range(4):
        for x in range(cx - 4 + i, cx + 4 - i):
            p[x, h - 7 - i] = (214, 110, 120)
    p[cx, h - 4] = (255, 220, 130)


def ground():
    img = Image.new("RGBA", (W, H), rgba(VOID))
    px = img.load()
    _rect(px, 0, TOP - 6, W - 1, TOP - 1, EDGE[1])
    _rect(px, 0, TOP - 6, W - 1, TOP - 6, EDGE_OUT)
    _rect(px, 0, TOP - 5, W - 1, TOP - 5, EDGE[0])
    for x0 in (0, W - SIDE):
        _rect(px, x0, TOP - 6, x0 + SIDE - 1, FRONT + 5, EDGE[1])
        _rect(px, x0 + (0 if x0 == 0 else SIDE - 1), TOP - 6, x0 + (0 if x0 == 0 else SIDE - 1), FRONT + 5, EDGE_OUT)
        _rect(px, x0 + (1 if x0 == 0 else 0), TOP - 5, x0 + (1 if x0 == 0 else 0), FRONT + 5, EDGE[0])
    wall(px, SIDE, W - SIDE - 1, TOP)
    floor(px, SIDE, FLOOR0, W - SIDE - 1, FRONT - 1)
    # the front wall, and the doorway out
    _rect(px, SIDE, FRONT, W - SIDE - 1, FRONT + 5, EDGE[1])
    _rect(px, SIDE, FRONT, W - SIDE - 1, FRONT, EDGE[0])
    _rect(px, SIDE, FRONT + 5, W - SIDE - 1, FRONT + 5, EDGE_OUT)
    _rect(px, DOOR[0], FRONT, DOOR[1] - 1, FRONT + 5, VOID)
    _rect(px, DOOR[0], FRONT, DOOR[1] - 1, FRONT + 1, LAM[3])
    for y in range(FRONT, FRONT + 6):
        px[DOOR[0] - 1, y] = WHITE[1]
        px[DOOR[1], y] = WHITE[2]
    # a little shade along the back wall and down the sides
    for x in range(SIDE, W - SIDE):
        for y, k in ((FLOOR0, .8), (FLOOR0 + 1, .9)):
            r, g, b, a = px[x, y]
            px[x, y] = (int(r * k), int(g * k), int(b * k * 1.03), a)
    for y in range(FLOOR0, FRONT):
        for x, k in ((SIDE, .84), (SIDE + 1, .93), (W - SIDE - 1, .86), (W - SIDE - 2, .94)):
            r, g, b, a = px[x, y]
            px[x, y] = (int(r * k), int(g * k), int(b * k * 1.03), a)
    # the rug under the sofa, a doormat by the door
    CB.rug_rect(img, 12, FLOOR0 + 46, 88, FLOOR0 + 100, MUST[0], (250, 236, 200), MUST[2])
    mat = Sprite(22, 10)
    mat.box(0, 0, 21, 9, lambda x, y: (176, 140, 110) if (x + y) % 2 else (160, 124, 96), (100, 76, 60))
    for x, y in ((8, 4), (9, 4), (12, 4), (13, 4), (8, 5), (9, 5), (10, 5), (11, 5), (12, 5), (13, 5), (9, 6), (10, 6), (11, 6), (12, 6), (10, 7), (11, 7)):
        mat.put(x + 0, y - 1, (110, 84, 70))
    img.alpha_composite(mat.img, (DOOR[0] + 1, FRONT - 12))
    # on the walls: the forest print over the desk, a calendar, a clock and a shelf of mugs over the kitchen
    CB.frame_pic(img, 18, TOP + 7, 22, 16, paint_forest, frame=[(40, 40, 52), (30, 30, 40)], out=(20, 20, 28))
    cal = Sprite(10, 13)
    cal.box(0, 0, 9, 12, lambda x, y: (250, 250, 250) if y > 3 else (230, 110, 130), (120, 110, 130))
    for x in range(2, 8, 2):
        for y in range(5, 12, 2):
            cal.put(x, y, (190, 190, 205))
    cal.put(6, 9, (230, 110, 130))
    img.alpha_composite(cal.img, (44, TOP + 10))
    CB.clock(img, 128, TOP + 12)
    CB.wall_shelf(img, 138, TOP + 10, 32, [CB.jar((236, 120, 126), 3, 5), CB.plate_up(9, (170, 200, 240)), CB.jar((150, 200, 160), 17, 6),
                                          CB.pot_plant(24)])
    return img


# ------------------------------------------------------------------ the window, by night and the morning after
def window(day=False):
    """A big sash window onto the city: towers far and near with their
    windows lit, a red light on a crane, and the rain (drawn in the game).
    The morning after, a washed pale sky and the lights off."""
    w, h = 54, 40
    s = Sprite(w, h)
    x0, y0, x1, y1 = 3, 3, w - 4, h - 9
    rnd = random.Random(21)
    far = [rnd.randint(8, 20) for _ in range(12)]
    near = [rnd.randint(14, 26) for _ in range(8)]
    lights = {(rnd.randint(x0, x1), rnd.randint(y0 + 8, y1)) for _ in range(70)}

    def view(x, y):
        if x == (x0 + x1) // 2 or y == (y0 + y1) // 2 - 2:
            return WHITE[1]                                             # the glazing bars
        gx, gy = x - x0, y1 - y
        fh = far[min(11, gx // 4)]
        nh = near[min(7, gx // 6)]
        sky = (DAWN[min(3, max(0, (y - y0) // 7))] if day else NIGHT[min(3, (y - y0) // 8)])
        if gy < nh - 4 or (gy < nh and gx % 6 not in (0, 5)):
            c = CITY_D[2] if day else CITY_N[2]
            if not day and (x, y) in lights and gx % 6 not in (0, 5):
                return LIT[(x + y) % 4]
            if day and (x, y) in lights and gx % 6 not in (0, 5):
                return mix(c, (255, 255, 255), .25)
            return c
        if gy < fh:
            c = CITY_D[0] if day else CITY_N[0]
            if not day and (x * 3 + y * 5) % 11 == 0 and gx % 4 != 0:
                return LIT[1] if (x + y) % 3 else LIT[3]
            return c
        if not day and (x, y) in ((x0 + 6, y0 + 3), (x0 + 30, y0 + 2), (x0 + 41, y0 + 5)):
            return (230, 232, 255)                                      # a few brave stars
        if day and ((x - x0 - 12) ** 2 / 30 + (y - y0 - 5) ** 2 / 3 <= 1 or (x - x0 - 34) ** 2 / 50 + (y - y0 - 8) ** 2 / 4 <= 1):
            return (255, 255, 255)                                      # soft clouds
        return sky
    s.box(0, 0, w - 1, h - 6, lambda x, y: WHITE[0] if x == 1 or y == 1 else WHITE[1], WHITE_OUT)
    s.box(x0, y0, x1, y1, view, WHITE_OUT)
    # the crane on the skyline, with its red light at night
    for i in range(12):
        s.put(x0 + 38 - i, y0 + 9, CITY_N[1] if not day else CITY_D[1])
    for y in range(y0 + 9, y1 - 10):
        s.put(x0 + 36, y, CITY_N[1] if not day else CITY_D[1])
    if not day:
        s.put(x0 + 27, y0 + 9, (255, 90, 90))
    # the sill: deep and white, for a cat
    s.box(0, h - 7, w - 1, h - 3, lambda x, y: WHITE[0] if y == h - 6 else WHITE[1] if y < h - 4 else WHITE[2], WHITE_OUT)
    for x in range(2, w - 2):
        s.put(x, h - 2, (0, 0, 0, 0))
    return s.img


def radiator():
    w, h = 40, 10
    s = Sprite(w, h)
    s.box(0, 0, w - 1, h - 1, lambda x, y: WHITE[2] if (x % 4) == 3 else WHITE[0] if y < 2 else WHITE[1], WHITE_OUT)
    s.put(w - 2, h - 3, STEEL[2])
    return s.img


def desk(lit=False):
    """Her desk against the wall: a laptop (its screen bright at night), a
    little lamp, a mug, a pile of papers."""
    w, h = 40, 28
    s = Sprite(w, h)
    s.box(0, 11, w - 1, 14, lambda x, y: WOOD[0] if y == 12 else WOOD[1], WOOD_OUT)                       # the top
    for lx in (1, w - 4):                                                                                  # legs
        s.box(lx, 14, lx + 2, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    s.box(w - 15, 14, w - 4, 20, lambda x, y: WOOD[1] if y > 15 else WOOD[2], WOOD_OUT)                    # a drawer
    s.put(w - 10, 17, T.GOLD[1])
    # the laptop, open, seen from behind and a little above: lid and its glow on the desk
    scr = (200, 226, 255) if lit else (90, 96, 120)
    s.box(9, 1, 25, 11, lambda x, y: STEEL[1] if not lit else STEEL[0], STEEL[3])
    s.box(11, 3, 23, 9, lambda x, y: mix(STEEL[1], scr, .25) if lit else STEEL[2], STEEL[3])
    s.put(17, 6, (255, 255, 255) if lit else STEEL[1])                                                     # a logo
    s.box(7, 10, 27, 12, lambda x, y: STEEL[0], STEEL[3])
    if lit:
        for x in range(8, 27):
            s.put(x, 13, mix(WOOD[0], scr, .45))
    # a lamp and a mug and papers
    s.box(1, 5, 3, 11, lambda x, y: (60, 60, 74), (30, 30, 40))
    s.part(lambda x, y: 0 <= x <= 6 and 1 <= y <= 5 and x >= y - 1, lambda x, y: (240, 110, 130), (150, 60, 80))
    s.box(30, 7, 33, 11, lambda x, y: (250, 250, 250) if x < 32 else (220, 220, 230), (120, 120, 140))
    s.put(34, 8, (220, 220, 230)); s.put(34, 9, (120, 120, 140))
    s.box(28, 10, 37, 11, lambda x, y: (250, 250, 246), (180, 180, 190))
    return s.img


def chair():
    """A desk chair, turned in under the desk."""
    w, h = 14, 18
    s = Sprite(w, h)
    s.box(1, 0, w - 2, 7, lambda x, y: SOFA[1] if y < 2 else SOFA[2], SOFA_OUT)
    s.box(0, 7, w - 1, 11, lambda x, y: SOFA[0] if y < 9 else SOFA[1], SOFA_OUT)
    s.box(w // 2 - 1, 11, w // 2, h - 3, lambda x, y: STEEL[2], STEEL[3])
    s.box(1, h - 3, w - 2, h - 2, lambda x, y: STEEL[2], STEEL[3])
    return s.img


def kitchen():
    """A tiny kitchen: a counter with a sink and two rings, a kettle, a
    chopping board, cupboard doors below."""
    w, h = 44, 30
    s = Sprite(w, h)
    s.box(0, 8, w - 1, 12, lambda x, y: (240, 240, 246) if y == 9 else (220, 222, 232), (120, 122, 140))   # worktop
    s.box(0, 12, w - 1, h - 1, lambda x, y: (176, 200, 214) if y < h - 2 else (140, 164, 184), (78, 96, 124))  # cupboards
    for x0 in (1, 15, 29):
        s.box(x0 + 1, 14, x0 + 12, h - 4, lambda x, y: (196, 218, 230) if y == 14 else (176, 200, 214), (110, 132, 160))
        s.box(x0 + 10, 18, x0 + 10, 20, lambda x, y: STEEL[3], STEEL[3])
    s.box(3, 9, 14, 11, lambda x, y: STEEL[1] if y == 9 else STEEL[2], STEEL[3])                            # the sink
    s.box(8, 4, 9, 9, lambda x, y: STEEL[1], STEEL[3])
    s.box(8, 4, 12, 5, lambda x, y: STEEL[1], STEEL[3])
    for cx in (25, 33):                                                                                     # two rings
        s.part(lambda x, y, cx=cx: (x - cx) ** 2 + ((y - 10) * 2) ** 2 <= 9, lambda x, y: (60, 62, 76), (40, 40, 52))
    # the kettle on a ring
    s.part(lambda x, y: (x - 33) ** 2 + ((y - 6) * 1.2) ** 2 <= 14, lambda x, y: (250, 170, 186) if x < 33 else (226, 130, 156), (140, 70, 100))
    s.box(31, 1, 35, 2, lambda x, y: (60, 60, 74), (40, 40, 52))
    s.put(37, 5, (226, 130, 156)); s.put(38, 4, (226, 130, 156))
    s.box(17, 7, 22, 9, lambda x, y: WOOD[0], WOOD_OUT)                                                     # a board
    return s.img


def fridge():
    w, h = 20, WALL + 14
    s = Sprite(w, h)
    s.box(0, 0, w - 1, h - 1, lambda x, y: WHITE[0] if x < 3 else WHITE[1] if x < w - 4 else WHITE[2], WHITE_OUT)
    for y in range(22, 23):
        for x in range(1, w - 1):
            s.put(x, y, WHITE_OUT)
    s.box(w - 5, 8, w - 4, 16, lambda x, y: STEEL[2], STEEL[3])
    s.box(w - 5, 28, w - 4, 40, lambda x, y: STEEL[2], STEEL[3])
    # magnets and a drawing, and a photo of the pups
    s.box(4, 6, 9, 11, lambda x, y: (250, 250, 250), (180, 180, 190))
    s.put(6, 8, (240, 150, 170)); s.put(7, 9, (150, 200, 140))
    s.box(5, 28, 11, 33, lambda x, y: (214, 232, 244), (120, 130, 150))
    s.put(7, 31, (246, 222, 170)); s.put(9, 31, (206, 206, 214))
    s.put(12, 13, (236, 120, 126)); s.put(4, 38, (120, 170, 230))
    return s.img


def sofa():
    """A small two-seat sofa, cornflower blue, with a mustard cushion and a
    knitted throw."""
    w, h = 50, 30
    s = Sprite(w, h)
    s.part(lambda x, y: 4 <= x <= w - 5 and 0 <= y <= 14 and not (x in (4, w - 5) and y == 0),
           lambda x, y: SOFA[0] if y < 3 else SOFA[1] if x < w - 12 else SOFA[2], SOFA_OUT)                # the back
    for ax in (0, w - 7):                                                                                   # the arms
        s.part(lambda x, y, ax=ax: ax <= x <= ax + 6 and 8 <= y <= h - 4 and not ((x - ax - 3) ** 2 + (y - 9.5) ** 2 > 9 and y < 10),
               lambda x, y, ax=ax: SOFA[0] if y < 11 else SOFA[1] if ax == 0 else SOFA[2], SOFA_OUT)
    for cx0 in (6, w // 2):                                                                                 # two seat cushions
        s.part(lambda x, y, cx0=cx0: cx0 <= x <= cx0 + w // 2 - 7 and 13 <= y <= h - 6, lambda x, y: SOFA[0] if y < 16 else SOFA[1], SOFA_OUT)
    s.box(2, h - 5, w - 3, h - 3, lambda x, y: SOFA[2], SOFA_OUT)
    for lx in (3, w - 5):
        s.box(lx, h - 3, lx + 1, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    # a mustard cushion leaning in the corner, a throw over the back
    s.part(lambda x, y: 8 <= x <= 17 and 5 <= y <= 14 and not (x in (8, 17) and y in (5, 14)), lambda x, y: MUST[0] if x + y < 20 else MUST[1], MUST[2])
    s.part(lambda x, y: w - 22 <= x <= w - 10 and 1 <= y <= 10 and y < 4 + (x - (w - 22)) * .8, lambda x, y: PLAID[2] if (x + y) % 3 else PLAID[1], (190, 120, 130))
    return s.img


def coffee_table():
    """A low table: takeaway noodles, a mug, the remote."""
    w, h = 30, 16
    s = Sprite(w, h)
    s.box(0, 4, w - 1, 8, lambda x, y: WOOD[0] if y == 5 else WOOD[1], WOOD_OUT)
    for lx in (1, w - 4):
        s.box(lx, 8, lx + 2, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    s.part(lambda x, y: 4 <= x <= 10 and 0 <= y <= 5 and x >= 4 + (5 - y) * .2 and x <= 10 - (5 - y) * .2, lambda x, y: (252, 252, 252) if y > 1 else (240, 240, 240), (150, 150, 160))
    s.put(7, 2, (230, 90, 90))
    s.put(8, 0, (176, 120, 80)); s.put(9, 0, (176, 120, 80))                                               # chopsticks
    s.box(18, 2, 21, 5, lambda x, y: MUST[0], MUST[2])
    s.box(24, 4, 27, 5, lambda x, y: (60, 60, 74), (40, 40, 52))
    return s.img


def floor_lamp(lit=False):
    w, h = 12, 46
    s = Sprite(w, h)
    s.box(w // 2 - 1, 10, w // 2, h - 3, lambda x, y: (70, 70, 84), (40, 40, 52))
    s.box(2, h - 3, w - 3, h - 1, lambda x, y: (80, 80, 96), (40, 40, 52))
    s.part(lambda x, y: 0 <= y <= 10 and abs(x - 5.5) <= 3 + y * .3, lambda x, y: (255, 244, 190) if lit else (246, 236, 220) if y < 8 else (220, 206, 190),
           (160, 140, 120))
    return s.img


def basket():
    """The pups' basket: wicker, with a red plaid cushion. They sleep in it
    in a heap."""
    w, h = 34, 18
    s = Sprite(w, h)
    s.part(lambda x, y: ((x + .5 - 17) / 17) ** 2 + ((y + .5 - 9.5) / 8.5) ** 2 <= 1,
           lambda x, y: WICKER[(x + (y // 2)) % 2] if y < 12 else WICKER[2 + (x + y) % 2], WICKER_OUT)
    s.part(lambda x, y: ((x + .5 - 17) / 13) ** 2 + ((y + .5 - 8.5) / 5) ** 2 <= 1,
           lambda x, y: PLAID[1] if (x // 2 + y // 2) % 2 else PLAID[0] if (x // 2) % 2 else PLAID[2], (150, 70, 80))
    return s.img


def plant():
    """A tall leafy plant in the corner, doing its best."""
    return CB.plant(True)


def shoes():
    """A shoe rack by the door: her trainers, her boots, the leads on a hook."""
    w, h = 24, 22
    s = Sprite(w, h)
    s.box(0, 9, w - 1, 10, lambda x, y: WOOD[1], WOOD_OUT)
    s.box(0, h - 3, w - 1, h - 2, lambda x, y: WOOD[1], WOOD_OUT)
    for lx in (0, w - 2):
        s.box(lx, 9, lx + 1, h - 1, lambda x, y: WOOD[2], WOOD_OUT)
    s.box(3, 4, 9, 8, lambda x, y: (240, 240, 246) if y < 7 else (240, 150, 170), (130, 130, 150))
    s.box(12, 1, 16, 8, lambda x, y: (150, 104, 84) if x < 15 else (120, 80, 64), (70, 46, 40))
    s.box(17, 1, 21, 8, lambda x, y: (150, 104, 84) if x < 20 else (120, 80, 64), (70, 46, 40))
    s.box(4, 14, 10, 18, lambda x, y: (130, 180, 230) if y > 15 else (240, 240, 246), (60, 90, 140))
    for i in range(6):                                                                                      # two leads, dangling
        s.put(14 + (i % 2), 11 + i, (230, 110, 130)); s.put(19 + (i % 2), 11 + i, (110, 160, 220))
    return s.img


def envelope():
    """The letter: a cream envelope with a pink wax seal (in a heart)."""
    s = Sprite(10, 7)
    s.box(0, 0, 9, 6, lambda x, y: (255, 250, 236) if y > 0 else (246, 236, 216), (160, 130, 110))
    for i in range(4):
        s.put(1 + i, 1 + i // 1 if i < 3 else 3, (220, 200, 180))
        s.put(8 - i, 1 + i // 1 if i < 3 else 3, (220, 200, 180))
    s.put(4, 3, (230, 110, 130)); s.put(5, 3, (230, 110, 130)); s.put(4, 4, (200, 80, 110)); s.put(5, 4, (230, 110, 130))
    return s.img


# ------------------------------------------------------------------ build
def build():
    g = ground()
    sprites = {
        "f_win": window(), "f_win_d": window(True), "f_rad": radiator(), "f_desk": desk(), "f_desk_n": desk(True), "f_chair": chair(),
        "f_kitchen": kitchen(), "f_fridge": fridge(), "f_sofa": sofa(), "f_table": coffee_table(), "f_lamp": floor_lamp(),
        "f_lamp_n": floor_lamp(True), "f_basket": basket(), "f_plant": plant(), "f_shoes": shoes(), "f_env": envelope(),
    }
    props, blockers = [], []

    def put(name, x, y, block=None, base=None, **kw):
        im = sprites[name]
        props.append({"sprite": name, "x": x, "y": y, "base": base if base is not None else y + im.height, **kw})
        if block:
            blockers.append(("rect",) + tuple(block))
        return im

    put("f_desk", 8, FLOOR0 - 18, block=(8, FLOOR0, 47, FLOOR0 + 9), night="f_desk_n", glow=[[25, FLOOR0 - 12, 26, .4, "190,215,255"]])
    put("f_chair", 20, FLOOR0 + 1, block=(21, FLOOR0 + 12, 32, FLOOR0 + 18))
    put("f_win_d", 58, TOP + 1, base=FLOOR0 - 1, night="f_win")
    put("f_rad", 65, FLOOR0 - 10, base=FLOOR0 + 1, block=(65, FLOOR0, 104, FLOOR0 + 2))
    put("f_kitchen", 122, FLOOR0 - 20, block=(122, FLOOR0, 165, FLOOR0 + 9))
    put("f_fridge", 167, FLOOR0 - WALL + 6, block=(167, FLOOR0, 186, FLOOR0 + 9))
    put("f_lamp", 76, FLOOR0 + 22, block=(78, FLOOR0 + 62, 86, FLOOR0 + 67), night="f_lamp_n", glow=[[82, FLOOR0 + 28, 34, .45]])
    put("f_sofa", 22, FLOOR0 + 38, block=(22, FLOOR0 + 50, 71, FLOOR0 + 67))
    put("f_table", 32, FLOOR0 + 78, block=(32, FLOOR0 + 86, 61, FLOOR0 + 93))
    put("f_basket", 116, FLOOR0 + 70, block=(118, FLOOR0 + 75, 148, FLOOR0 + 87))
    put("f_plant", 8, FRONT - 32, block=(12, FRONT - 6, 22, FRONT - 1))
    put("f_shoes", W - SIDE - 25, FRONT - 24, block=(W - SIDE - 25, FRONT - 6, W - SIDE - 1, FRONT - 1))
    for p in props:
        im = sprites[p["sprite"]]
        if p["sprite"] in ("f_win_d",):
            continue
        shade(g, (p["x"] + 1, p["base"] - 3, p["x"] + im.width - 1, p["base"] + 2), (.84, .84, .88))
    # the window's glass (where the rain runs): x0, y0, x1, y1 and its bars
    wx, wy = 58, TOP + 1
    extra = {"sill": [70, wy + 36], "basket": [133, FLOOR0 + 79], "door": [(DOOR[0] + DOOR[1]) // 2, FRONT - 6],
             "pane": [wx + 3, wy + 3, wx + 50, wy + 31, wx + 26, wy + 15]}
    return g, sprites, props, blockers, extra


if __name__ == "__main__":
    import sys
    from pixel import zoom
    day = len(sys.argv) > 2 and sys.argv[2] == "day"
    g, sprites, props, blockers, extra = build()
    out = g.copy()
    for p in sorted(props, key=lambda p: p["base"]):
        name = p["sprite"] if day else p.get("night", p["sprite"])
        out.alpha_composite(sprites[name], (int(p["x"]), int(p["y"])))
    zoom(out, 3).save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/flat.png")
