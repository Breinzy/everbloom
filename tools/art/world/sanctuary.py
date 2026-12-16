"""Her sanctuary: the cottage, the cauldron, the garden and the pets' beds.
Same 195 x H portrait screen as Whisperwood."""
import random

from PIL import Image

import palette
from pixel import check, render
from pets.dog import mirror_half
from world import forest as F, cottage as Cot
from world.paint import rgba, mix, shade

W, H = F.W, F.H

ROOF = [(186, 132, 190), (150, 98, 160), (118, 72, 132), (86, 50, 102)]
ROOF_OUT = (56, 32, 68)
PLASTER = [(250, 238, 212), (236, 220, 188), (214, 194, 162)]
BEAM = [(150, 104, 72), (118, 80, 56), (70, 46, 40)]
STONE = F.STONE
GLASS = [(206, 232, 240), (150, 196, 216), (110, 150, 180)]
GLOW = [(255, 236, 160), (250, 200, 110)]
DOOR = [(128, 172, 120), (96, 140, 98), (70, 108, 80), (44, 72, 58)]

CAULDRON = check(mirror_half([
    ".......g..",
    "...g......",
    "..kkkkkkkk",
    ".kIIIIIIII",
    "kIbbBbbbbB",
    "kIbBgBbbbb",
    ".kIIIIIIII",
    "kiIIiiiiii",
    "kiIiiiiiii",
    "kiIiiiiiii",
    "kiiiiiiiii",
    "kdiiiiiiii",
    ".kddiiiiii",
    "..kkdddddd",
    "...kdkkkkk",
    "..fkFkfFff",
    ".fFfFfFFFf",
    "..kkkkkkkk",
]), "cauldron")
CAULDRON_PAL = {
    "k": (30, 26, 40), "i": (74, 68, 92), "I": (118, 110, 138), "d": (50, 46, 64),
    "b": (196, 120, 220), "B": (238, 186, 248), "g": (255, 236, 255),
    "f": (240, 128, 50), "F": (255, 220, 120),
}

BED = check([
    ".....kkkkkkkkkkkkkkk.....",
    "...kkRRRRRRRRRRRRRRRkk...",
    "..kRRrrrrrrrrrrrrrrrRRk..",
    ".kRrrrrrrrrrrrrrrrrrrrRk.",
    "kRRrrrrrrrrrrrrrrrrrrrRRk",
    "kRRrrrrrrrrrrrrrrrrrrrRRk",
    "kRRRrrrrrrrrrrrrrrrrrRRRk",
    ".kRRRRrrrrrrrrrrrrrRRRRk.",
    "..kkRRRRRRRRRRRRRRRRRkk..",
    "....kkkkkkkkkkkkkkkkk....",
], "bed")
BED_PAL = {"k": (60, 40, 60), "R": (200, 150, 210), "r": (244, 214, 240)}

BASKET = check([
    "...kkkkkkkkkkkkkkkk...",
    "..kbBbBbBbBbBbBbBbBk..",
    ".kBbBbBbBbBbBbBbBbBbk.",
    "kbBpppppppppppppppBbBk",
    "kBbpPpPpPpPpPpPpPpbBbk",
    "kbBbBbBbBbBbBbBbBbBbBk",
    "kBbBbBbBbBbBbBbBbBbBbk",
    ".kbBbBbBbBbBbBbBbBbBk.",
    "..kkkkkkkkkkkkkkkkkk..",
], "basket")
BASKET_PAL = {"k": (78, 52, 40), "b": (196, 150, 92), "B": (226, 186, 120),
              "p": (250, 220, 228), "P": (242, 156, 178)}


def cottage(img, glow=False):
    x0, x1, wall_top, ground = 30, 164, 92, 160
    # walls
    for y in range(wall_top, ground):
        for x in range(x0, x1 + 1):
            c = PLASTER[0] if (y - wall_top) > 3 else PLASTER[2]
            img.putpixel((x, y), rgba(c))
    for y in range(ground - 9, ground):            # stone footing
        for x in range(x0, x1 + 1):
            row = (y - (ground - 9)) // 3
            off = (row % 2) * 4
            edge = (x + off) % 8 == 0 or (y - (ground - 9)) % 3 == 2
            img.putpixel((x, y), rgba(STONE[3] if edge else STONE[1 + (((x + off) // 8 + row) % 2)]))
    for x in range(x0, x1 + 1):
        img.putpixel((x, ground - 10), rgba(BEAM[2]))
    # timber frame
    for bx in (x0, x0 + 1, x1 - 1, x1, 62, 63, 131, 132):
        for y in range(wall_top, ground - 9):
            img.putpixel((bx, y), rgba(BEAM[1] if bx % 2 else BEAM[0]))
    for y in (wall_top + 4, wall_top + 5):
        for x in range(x0, x1 + 1):
            img.putpixel((x, y), rgba(BEAM[0] if y % 2 else BEAM[1]))
    # windows with flower boxes
    for wx in (38, 140):
        for y in range(110, 130):
            for x in range(wx, wx + 18):
                edge = x in (wx, wx + 17) or y in (110, 129)
                mull = x in (wx + 8, wx + 9) or y in (119, 120)
                if edge:
                    c = BEAM[2]
                elif mull:
                    c = BEAM[0]
                elif glow:
                    c = GLOW[0] if (y < 119) else GLOW[1]
                else:
                    c = GLASS[0] if (x - wx) + (y - 110) < 9 else GLASS[1] if (x - wx) < 13 else GLASS[2]
                img.putpixel((x, y), rgba(c))
        for y in range(130, 135):                  # flower box
            for x in range(wx - 2, wx + 20):
                img.putpixel((x, y), rgba(BEAM[2] if y in (130, 134) or x in (wx - 2, wx + 19) else BEAM[0]))
        rnd = random.Random(wx)
        for x in range(wx, wx + 18, 2):
            c = rnd.choice(F.PETALS[:3])
            img.putpixel((x, 128 + (x % 4 == 0)), rgba(c))
            img.putpixel((x + 1, 129), rgba(F.LEAF[1]))
    # round-topped door
    dx0, dx1, dtop = 86, 108, 104
    cx = (dx0 + dx1) / 2
    for y in range(dtop, ground):
        for x in range(dx0, dx1 + 1):
            if y < dtop + 11 and ((x + .5 - cx) / 11.5) ** 2 + ((y + .5 - (dtop + 11)) / 11.5) ** 2 > 1:
                continue
            ex = ((x + .5 - cx) / 11.5) ** 2 + ((y + .5 - (dtop + 11)) / 11.5) ** 2
            edge = x in (dx0, dx1) or (y < dtop + 11 and ex > .8)
            plank = (x - dx0) % 5 == 0
            c = DOOR[3] if edge else DOOR[2] if plank else DOOR[0] if x < cx - 4 else DOOR[1]
            img.putpixel((x, y), rgba(c))
    for x, y, c in ((dx1 - 5, 133, (250, 210, 110)), (dx1 - 5, 134, (200, 150, 60))):
        img.putpixel((x, y), rgba(c))
    for y in range(112, 120):                      # little round window in the door
        for x in range(92, 103):
            if ((x + .5 - 97.5) / 5.5) ** 2 + ((y + .5 - 116) / 4.5) ** 2 <= 1:
                img.putpixel((x, y), rgba(GLOW[0] if glow else GLASS[1]))
    for y in range(ground, ground + 3):             # door step
        for x in range(dx0 - 3, dx1 + 4):
            img.putpixel((x, y), rgba(STONE[0] if y == ground else STONE[2]))
    # roof: shingle rows, a trapezoid that overhangs the walls
    top, bot = 26, wall_top + 2
    for y in range(top, bot):
        k = (y - top) / (bot - top)
        lx = round((x0 + 16) - k * 24)
        rx = round((x1 - 16) + k * 24)
        row = (y - top) // 6
        for x in range(lx, rx + 1):
            yy = (y - top) % 6
            sx = (x - lx + (row % 2) * 5) % 10
            if x in (lx, rx) or y == top:
                c = ROOF_OUT
            elif yy == 5 or (yy >= 3 and sx in (0, 9)):
                c = ROOF[3]
            elif yy == 4 and sx in (1, 8):
                c = ROOF[3]
            elif yy == 0:
                c = ROOF[0]
            else:
                c = ROOF[1] if sx < 6 else ROOF[2]
            img.putpixel((x, y), rgba(c))
    for x in range(x0 - 8, x1 + 9):                 # eave shadow on the wall
        for y in (bot, bot + 1):
            if x0 <= x <= x1:
                r, g, b, a = img.getpixel((x, y))
                img.putpixel((x, y), (int(r * .72), int(g * .72), int(b * .8), a))
    # chimney with a puff of smoke
    for y in range(10, 34):
        for x in range(134, 146):
            edge = x in (134, 145) or y == 10
            img.putpixel((x, y), rgba(ROOF_OUT if edge else STONE[3] if (y + (x // 4)) % 4 == 0 else STONE[1]))
    for cx2, cy2, r in ((142, 4, 3), (148, 0, 2.5)):
        for y in range(int(cy2 - r), int(cy2 + r) + 1):
            for x in range(int(cx2 - r), int(cx2 + r) + 1):
                if 0 <= y and (x - cx2) ** 2 + (y - cy2) ** 2 <= r * r:
                    img.putpixel((x, y), rgba((236, 236, 244)))


CROPS = {
    "pumpkin": (["..g..", ".oOo.", "oOOoO", "oOoOo", ".ooo."],
                {"g": (86, 154, 92), "O": (255, 170, 80), "o": (222, 120, 52)}),
    "cabbage": ([".lLl.", "lLLLl", "lLdLl", ".lll."],
                {"L": (206, 240, 170), "l": (150, 206, 120), "d": (110, 170, 100)}),
    "carrot": (["g.g.g", ".ggg.", "..O.."],
               {"g": (110, 186, 96), "O": (255, 150, 70)}),
    "berry": ([".gg.", "grRg", "gRrg", ".gg."],
              {"g": (86, 154, 92), "R": (240, 80, 110), "r": (255, 170, 190)}),
}


def garden(img, x0, y0, cols=4, rows=3):
    """Raised beds with rounded ends, each row a different crop."""
    soil = [(170, 122, 88), (142, 100, 74), (112, 78, 62)]
    edge = (88, 60, 52)
    kinds = ["pumpkin", "cabbage", "carrot", "berry"]
    w = cols * 12
    for r in range(rows):
        top = y0 + r * 12
        for y in range(top, top + 9):
            for x in range(x0, x0 + w):
                yy, xx = y - top, x - x0
                if (xx in (0, w - 1)) and yy in (0, 8):
                    continue
                c = edge if xx in (0, w - 1) or yy in (0, 8) else soil[0] if yy == 1 else soil[2] if yy == 7 else soil[1]
                if c == soil[1] and (x * 3 + y) % 7 == 0:
                    c = soil[2]
                img.putpixel((x, y), rgba(c))
        kind = kinds[r % len(kinds)]
        rows_, pal = CROPS[kind]
        sprite = render(rows_, pal)
        for c in range(cols):
            sx = x0 + c * 12 + 6 - sprite.width // 2
            img.alpha_composite(sprite, (sx, top + 6 - sprite.height + 1))


def fence(img, x0, x1, y):
    for x in range(x0, x1):
        for yy in (y + 3, y + 7):
            img.putpixel((x, yy), rgba(BEAM[0]))
            img.putpixel((x, yy + 1), rgba(BEAM[1]))
    for x in range(x0, x1, 8):
        for yy in range(y, y + 11):
            for dx in (0, 1, 2):
                c = BEAM[2] if dx == 2 or yy == y + 10 else BEAM[0]
                img.putpixel((x + dx, yy), rgba(c))
        img.putpixel((x + 1, y - 1), rgba(BEAM[2]))


COTTAGE_AT = (15, 2)          # the cottage sprite's top left; its door step is at about (108, 166)
CAULDRON_AT = (16, 232)
BED_AT = (41, 179)
BASKET_AT = (146, 304)
GARDEN_AT = (126, 188)


import math as _m


def path_stones():
    """Stepping stones winding from the door down through the yard."""
    pts, y = [], 172
    while y < 420:
        k = (y - 172) / 250
        x = 104 - 16 * _m.sin(k * 3.4) + (5 if len(pts) % 2 else -4)
        pts.append((round(x), y))
        y += 15 + (len(pts) % 2) * 2
    return pts


def ground(seed=21):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(img, rnd)
    for y in range(0, 60):                             # woods behind the cottage
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 40 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(300 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -22 + (i % 2) * 7))
    for i, (x, ramp, out) in enumerate(((-6, F.PINK, F.PINK_OUT), (196, F.LILAC, F.LILAC_OUT))):
        t = F.blossom_tree(320 + i, ramp, out)
        img.alpha_composite(t, (x - t.width // 2, 2))
    F.flowers(img, rnd, (6, 170, 190, 400), 40)
    for x, y in ((40, 380), (150, 400), (20, 300), (176, 250)):      # fallen petals under the blossom trees
        for _ in range(10):
            F.px(img, x + rnd.randint(-14, 14), y + rnd.randint(-5, 5), rnd.choice((F.PINK[0], F.PINK[1], F.LILAC[1])))
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in path_stones():
        shade(img, (x - 1, y + 3, x + 9, y + 7), (.82, .86, .9))
        img.alpha_composite(stone, (x, y))
    return img


def scene(**opts):
    from world import whisperwood as Z
    img = ground()
    shade(img, (12, 156, 186, 172), (.84, .86, .9))
    img.alpha_composite(Cot.cottage(glow=opts.get("tod") in ("dusk", "night")), COTTAGE_AT)
    for x, seed in ((0, 1), (148, 2), (172, 3)):                 # flowers along the foot of the house
        img.alpha_composite(F.flower_patch(seed, w=17, n=7), (x, 158))
    garden(img, *GARDEN_AT)
    fence = F.picket_fence(10)
    img.alpha_composite(fence, (122, 228))
    D = []
    def at(sprite, x, y, sh=None):
        def draw(im):
            if sh:
                shade(im, sh)
            im.alpha_composite(sprite, (x, y))
        D.append((y + sprite.height, draw))
    cx, cy = CAULDRON_AT
    at(render(CAULDRON, CAULDRON_PAL), cx, cy, (cx - 1, cy + 15, cx + 20, cy + 20))
    D.append((0, lambda im: im.alpha_composite(render(BED, BED_PAL), BED_AT)))   # always under whoever sleeps on it
    bx, by = BASKET_AT
    if opts.get("basket", True):
        basket = render(BASKET, BASKET_PAL)
        rim = basket.crop((0, 5, basket.width, basket.height))
        D.append((0, lambda im: (shade(im, (bx - 2, by + 6, bx + 24, by + 12)), im.alpha_composite(basket, (bx, by)))))
        D.append((by + 7, lambda im: im.alpha_composite(rim, (bx, by + 5))))   # front rim, over whoever sits in it
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in ((12, 240), (176, 260), (60, 330), (150, 360)):
        at(fern, x, y)
    for i, (x, y) in enumerate(((30, 270), (170, 300), (70, 380), (130, 250))):
        at(F.tall_grass(40 + i), x, y)
    at(F.bush(61, berries=4), 152, 256, (152, 270, 186, 278))
    at(F.lantern_post(1), 124, 160, (124, 184, 134, 189))
    at(F.mushroom_cluster(1, "pink"), 4, 338)
    at(F.mushroom_cluster(2, "red"), 176, 386)
    at(F.toadstool(4, 15, F.TOAD_PINK, F.TOAD_PINK_OUT, door=True), 2, 196, (2, 210, 18, 215))
    for x, y, seed in ((36, 214, 4), (150, 218, 5), (60, 352, 6)):
        at(F.flower_patch(seed), x, y)
    def tree_at(t, x, base):
        def draw(im):
            shade(im, (x - 16, base - 3, x + 16, base + 3))
            im.alpha_composite(t, (x - t.width // 2, base - t.height + 1))
        D.append((base, draw))
    tree_at(F.blossom_tree(51), -6, 300)
    tree_at(F.round_tree(52, F.LILAC, F.LILAC_OUT, r=14), 202, 340)
    tree_at(F.tree(53), 4, 438)
    tree_at(F.blossom_tree(54), 188, 440)
    Z.actors(img, opts, D)
    img = Z.tint(img, opts.get("tod", "day"))
    for (x, y) in opts.get("sparkles", []):
        F.sparkle(img, x, y)
    return img
