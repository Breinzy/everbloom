"""Home: Everbloom Ranch. The farmhouse with its porch, the garden she
farms, the big red barn and its paddock, a bee meadow, the sanctuary where
every friend she rescues gets a home of its own, and a lily pond. Three
phone screens wide and a screen and a half tall (585 x 640). The road north
goes to Whisperwood; the road south, under the ranch arch, to Bramblebrook,
overgrown until the fox kit comes home.

    build() -> ground, sprites, props, blockers, extra    (like bigwood)

The garden is sixteen beds in a white picket fence right below the porch
steps. Beds are not painted into the ground: the game draws them, dry or
wet, with whatever grows in them.
"""
import math
import random

from PIL import Image

from pixel import render
from world import forest as F, crops as K, sanctuary as S, ranch as R, shore as SH
from world.paint import rgba, shade, mix

SW, SH_ = F.W, F.H
W, H = 585, 640
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 60, H - 44, 12    # below the brambles only the road goes on
AREAS = [["The Ranch House", "Bee Meadow", "The Barn"], ["The Garden", "The Sanctuary", "Lily Pond"]]
AREA_BOXES = [  # x0, y0, x1, y1, name: the areas aren't a tidy grid here, so name them by box (first match wins)
    [0, 0, 280, 245, "The Ranch House"], [0, 245, 190, 640, "The Garden"], [280, 0, 394, 262, "Bee Meadow"],
    [394, 0, 585, 380, "The Barn"], [394, 380, 585, 640, "Lily Pond"], [190, 245, 394, 640, "The Sanctuary"],
]

HOUSE = (43, 99)                                     # the ranch house sprite's top left (its door over the garden gate)
_hi = R.ranch_house().info
GROUND_Y = HOUSE[1] + _hi["ground"]                  # the porch's front edge stands on this row
DOOR_X = HOUSE[0] + _hi["door"][0]
DOOR_STAND = (DOOR_X, HOUSE[1] + _hi["door"][1] + 4)
HOUSE_GLOW = [[HOUSE[0] + x, HOUSE[1] + y, r, a] for x, y, r, a in _hi["glow"]]

# the garden: a picket fence round 4 x 4 beds; the gate is right below the porch steps
FIELD = (30, 252, 172, 382)                          # fence box: x0, top of the top rails' pickets, x1, bottom fence base
GATE = (88, 116)                                     # the gap in the top fence
BEDS = [(48 + c * 28, 274 + r * 24) for r in range(4) for c in range(4)]
OPEN = 6                                             # beds dug at the start; the rest open as friends are rescued
ORDER = [5, 6, 9, 10, 4, 7, 8, 11, 1, 2, 13, 14, 0, 3, 12, 15]   # which bed opens next: from the middle out

TANK = (198, 168)                                    # the aquarium on its table, by the house, top left
TANK_WATER = (3, 6, 28, 10)                          # where the fish swim, inside the sprite
CAULDRON = (244, 172)                                # top left
PET_BED = (126, 204)
HIVE = (356, 150)                                    # centre x, base
BERRY = (330, 192)                                   # berry bush top left
SIGN_N = (324, 96)

BARN = (434, 42)                                     # the barn sprite's top left
_bi = R.barn().info
BARN_Y = BARN[1] + _bi["ground"]                     # 207
BARN_DOOR = (BARN[0] + _bi["door"][0], BARN_Y)
PAD = (396, 205, 566, 352)                           # the paddock's fence: x0, top, x1, bottom base
PAD_GATE = (258, 292)                                # the gap in its left side
HAY = (404, 216)
TROUGH = (414, 292)
SHELTER = (510, 290)

# the sanctuary, either side of the road south
SANCT_SIGN = (234, 276)
DEN = (204, 324)
BASKET = (217, 355)                                  # the fox kit's basket, in front of its den
HEDGEHOG = (212, 420)
HUTCH = (318, 314)
OWL = (364, 300)
PANDA = (334, 404)
ARCH = (248, 474)
BRAMBLE_Y = 576
SIGN_S = (336, 566)

POND = (490, 470, 50, 30)
BENCH_AT = (470, 508)

ROAD_X = 294
NORTH = [(300, -4), (298, 60), (294, 130), (292, 190), (ROAD_X, 250)]
SOUTH = [(ROAD_X, 250), (292, 330), (296, 410), (292, 480), (ROAD_X, 560), (ROAD_X, H + 6)]
WEST = [(ROAD_X, 248), (262, 230), (220, 220), (172, 216), (126, 214), (104, 212)]
EAST = [(ROAD_X, 256), (330, 268), (370, 274), (404, 275)]

TREES = [  # seed, x, base, kind
    (801, 236, 120, "pink"), (802, 392, 116, "lilac"), (803, 186, 470, "green"), (804, 566, 392, "pink"),
    (805, 20, 452, "lilac"), (815, 24, 150, "green"), (806, 112, 440, "pink"), (807, 62, 540, "green"), (808, 168, 560, "lilac"),
    (809, 410, 580, "green"), (810, 556, 566, "pink"), (811, 408, 420, "green"), (814, 100, 604, "lilac"),
]


def forest_edges(img):
    """Dark forest along the top, opening where the road goes north, and
    trees down the sides and along the bottom, opening for the road south."""
    for y in range(0, 48):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 30 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(900 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -30 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 36)):
        if 270 < x < 334:
            continue
        t = F.tree(930 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -14 + (i % 3) * 4))
    for y in range(H):
        for x in list(range(0, 6)) + list(range(W - 6, W)):
            img.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(70, H + 30, 34)):
        for k, x in enumerate((-14, W + 14)):
            t = F.tree(960 + i * 2 + k, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            img.alpha_composite(t, (x - t.width // 2, y - t.height))
    for i, x in enumerate(range(-10, W + 20, 30)):
        if ROAD_X - 30 < x < ROAD_X + 30:
            continue
        t = F.tree(990 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, H + 10 - t.height + (i % 2) * 4))


def worn(img, cx, cy, rx, ry, seed=1):
    """A patch of ground worn to dirt by hooves and paws, ragged at its edge."""
    rnd = random.Random(seed)
    for y in range(int(cy - ry) - 2, int(cy + ry) + 3):
        for x in range(int(cx - rx) - 2, int(cx + rx) + 3):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d <= 1 - rnd.random() * .25 and 0 <= x < W and 0 <= y < H:
                c = F.DIRT[1] if (x * 3 + y * 5) % 7 else F.DIRT[2]
                if d > .75 and (x + y) % 2:
                    c = F.GRASS[2]
                img.putpixel((x, y), rgba(c))


def flagstones(img, x0, y0, w, h, seed=4):
    """A little patch of paving stones, round-ish, with grass between them."""
    rnd = random.Random(seed)
    cx, cy = x0 + w / 2, y0 + h / 2
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if ((x + .5 - cx) / (w / 2)) ** 2 + ((y + .5 - cy) / (h / 2)) ** 2 > 1:
                continue
            row = (y - y0) // 5
            col = (x - x0 + (row % 2) * 4) // 8
            gx, gy = (x - x0 + (row % 2) * 4) % 8, (y - y0) % 5
            if gx == 7 or gy == 4:
                img.putpixel((x, y), rgba(F.GRASS[3] if (x + y) % 3 else F.STONE[3]))
            else:
                k = (col * 7 + row * 3) % 3
                c = F.STONE[0] if gy == 0 and gx < 6 else F.STONE[1 + (k == 2)]
                img.putpixel((x, y), rgba(c))


BENCH = [
    ".kkkkkkkkkkkkkk.",
    "kWWWWWWWWWWWWWWk",
    "kwwwwwwwwwwwwwwk",
    "kkkkkkkkkkkkkkkk",
    ".kWk........kWk.",
    ".kwk........kwk.",
    ".kkk........kkk.",
]


def side_fence(n, gap=6, h=12):
    """A fence running down the screen: pickets seen end-on, one behind the
    other, joined by a rail."""
    img = Image.new("RGBA", (5, n * gap + h), (0, 0, 0, 0))
    p = img.load()
    for y in range(4, n * gap + h - 3):              # the rail, behind
        p[2, y] = rgba(F.FENCE_OUT)
    for i in range(n + 1):
        y0 = i * gap
        for y in range(y0, min(img.height, y0 + h)):
            for x in range(5):
                if y == y0 and x in (0, 4):
                    continue
                edge = x in (0, 4) or y == y0 or y == y0 + h - 1 or (y == y0 + 1 and x in (0, 4))
                p[x, y] = rgba(F.FENCE_OUT if edge else F.FENCE_WHITE[0] if x == 1 else F.FENCE_WHITE[1] if x == 2 else F.FENCE_WHITE[2])
    return img


def gate_post(h=18):
    """A taller post at the garden gate, topped with a little flower ball."""
    img = Image.new("RGBA", (7, h), (0, 0, 0, 0))
    p = img.load()
    for y in range(4, h):
        for x in range(1, 6):
            edge = x in (1, 5) or y == h - 1
            p[x, y] = rgba(F.FENCE_OUT if edge else F.FENCE_WHITE[0] if x == 2 else F.FENCE_WHITE[1])
    for x, y, c in ((2, 0, F.FENCE_OUT), (3, 0, F.FENCE_OUT), (4, 0, F.FENCE_OUT), (1, 1, F.FENCE_OUT), (5, 1, F.FENCE_OUT),
                    (1, 2, F.FENCE_OUT), (5, 2, F.FENCE_OUT), (2, 3, F.FENCE_OUT), (3, 3, F.FENCE_OUT), (4, 3, F.FENCE_OUT),
                    (2, 1, (255, 196, 220)), (3, 1, (255, 255, 255)), (4, 1, (246, 150, 180)), (2, 2, (246, 150, 180)),
                    (3, 2, (230, 110, 160)), (4, 2, (230, 110, 160))):
        p[x, y] = rgba(c)
    return img


def aquarium():
    """A glass tank on a little wooden table: a lid with a lamp, water,
    sand, and glass glints. The fish are drawn in by the game."""
    w, h = 34, 30
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    frame, frame_hi = (58, 86, 100), (96, 130, 140)
    put = lambda x, y, c: img.putpixel((x, y), rgba(c))
    for y in range(4, 19):                               # the water, lighter at the top
        for x in range(3, 31):
            k = (y - 4) / 14
            c = mix((176, 230, 242), (104, 178, 212), k)
            if y >= 16:
                c = SAND_TANK[0] if (x + y) % 3 else SAND_TANK[1]
            put(x, y, c)
    for x in range(3, 31):                               # the waterline
        put(x, 5, (226, 246, 250))
    for y in range(6, 16):                               # the far side of the glass, in shade
        put(30, y, mix((150, 206, 226), (92, 160, 198), (y - 6) / 10))
    for x, y, c in ((24, 15, (150, 150, 168)), (25, 15, (176, 176, 190)), (9, 15, (214, 140, 150)), (18, 16, (160, 160, 176))):
        put(x, y, c)                                     # pebbles
    for y, x in ((15, 27), (14, 27), (13, 28), (12, 28), (11, 27), (14, 28), (12, 26)):
        put(x, y, (96, 176, 110) if y > 12 else (140, 206, 130))   # a sprig of weed
    for x in range(2, 32):                               # lid and frame
        put(x, 2, frame); put(x, 3, frame_hi if x < 26 else frame); put(x, 19, frame)
    for y in range(2, 20):
        put(2, y, frame); put(31, y, frame)
    for x in range(22, 28):                              # the lamp on the lid
        put(x, 1, (255, 226, 140) if x < 27 else (230, 180, 90))
    put(22, 1, frame); put(27, 1, frame)
    for i in range(4):                                   # glints on the glass
        put(5 + i, 8 + i, (240, 252, 255)); put(5 + i, 13 + i - 2, (214, 240, 248)) if i < 2 else None
    for x in range(1, 33):                               # the table top
        put(x, 20, F.WOOD[0]); put(x, 21, F.WOOD[1]); put(x, 22, F.BARK[2])
    for y in range(23, 30):                              # legs and a shelf
        for x in (3, 4, 29, 30):
            put(x, y, F.BARK[1] if x in (3, 29) else F.BARK[2])
    for x in range(3, 31):
        put(x, 26, F.BARK[1]); put(x, 27, F.BARK[2])
    pts = {(x, y) for y in range(h) for x in range(w) if img.getpixel((x, y))[3]}
    for (x, y) in pts:
        for a, b in ((1, 0), (-1, 0), (0, -1), (0, 1)):
            q = (x + a, y + b)
            if 0 <= q[0] < w and 0 <= q[1] < h and q not in pts:
                put(*q, F.BARK_OUT if y >= 20 else frame)
    return img


SAND_TANK = [(246, 226, 180), (226, 200, 150)]


def cloud():
    """The little rain cloud that waters a bed."""
    img, _ = __import__("world.paint", fromlist=["puffs"]).puffs(
        [(4, 5, 3.4), (9, 4, 4.2), (14, 5, 3.4)], [(255, 255, 255), (236, 240, 252), (204, 214, 240), (150, 162, 206)],
        (130, 140, 190), seed=2, ticks=0)
    return img


def build():
    rnd = random.Random(31)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    for c in range(3):
        for r in range(2):
            F.flowers(ground, rnd, (c * SW + 6, 60 + r * 300, (c + 1) * SW - 6, min(H - 20, (r + 1) * 300 + 60)), 44)
    F.flowers(ground, rnd, (312, 70, 404, 236), 80)                  # the bee meadow is thick with flowers
    F.flowers(ground, rnd, (200, 300, 390, 470), 30)                 # and the sanctuary
    worn(ground, BARN_DOOR[0], BARN_DOOR[1] + 12, 34, 12, seed=2)   # worn in front of the barn doors
    worn(ground, TROUGH[0] + 14, TROUGH[1] + 16, 22, 8, seed=3)      # and round the trough
    worn(ground, PAD[0] + 8, (PAD_GATE[0] + PAD_GATE[1]) / 2, 14, 15, seed=4)
    for pts, wd in ((NORTH, 14), (SOUTH, 14), (WEST, 12), (EAST, 11)):
        F.path(ground, rnd, pts, wd, box=F.path_box(pts, wd))
    for x, y in ((470, 250), (480, 262), (464, 276), (476, 290), (540, 250), (530, 266), (452, 312), (440, 326)):
        SH.hoofprint(ground, x, y, F.DIRT[3])
    x0, y0, x1, y1 = FIELD
    for x in range(GATE[0] + 4, GATE[1] - 3):                         # a worn patch through the garden gate
        for y in range(y0 - 14, y0 + 16):
            if ((x - (GATE[0] + GATE[1]) / 2) / 11) ** 2 + ((y - y0 - 2) / 16) ** 2 <= 1:
                ground.putpixel((x, y), rgba(F.DIRT[1] if (x + y) % 5 else F.DIRT[2]))
    flagstones(ground, CAULDRON[0] - 8, CAULDRON[1] + 8, 38, 18)
    pond = F.pond(ground, *POND)
    px, py = POND[:2]
    for i, (dx, dy, fl) in enumerate(((-28, -10, False), (0, 6, True), (22, -14, False), (-14, 14, False), (16, 16, True))):
        ground.alpha_composite(F.lily_pad(fl, flip=i % 2 == 1), (px + dx, py + dy))
    forest_edges(ground)

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        if name not in sprites:
            sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    # the ranch house (and a glowing one for after dark)
    hx, hy = HOUSE
    house = R.ranch_house(False)
    shade(ground, (hx + 6, GROUND_Y - 4, hx + 146, GROUND_Y + 3), (.84, .86, .9))
    p = prop("house", house.img, hx, hy, GROUND_Y)
    p["night"] = "house_glow"
    p["glow"] = HOUSE_GLOW
    sprites["house_glow"] = R.ranch_house(True).img
    blockers.append(("rect", hx + 6, hy + 28, hx + 146, GROUND_Y - 1))
    for x in (hx - 14, hx + 128):                                    # flowers at the house's corners
        prop(f"cflowers{x}", F.flower_patch(x, w=17, n=7), x, GROUND_Y - 8, wind=(7, .6, 2.2))
    wp = R.woodpile()
    shade(ground, (hx - 32, GROUND_Y - 6, hx - 2, GROUND_Y))
    prop("woodpile", wp, hx - 34, GROUND_Y - wp.height - 2)
    blockers.append(("rect", hx - 33, GROUND_Y - 9, hx - 6, GROUND_Y - 3))

    # the garden fence: top run with a gate, the sides, the bottom
    fx0, fy0, fx1, fy1 = FIELD
    left = F.picket_fence((GATE[0] - fx0) // 7)
    right = F.picket_fence((fx1 - GATE[1]) // 7 + 1)
    prop("fence_l", left, fx0, fy0)
    prop("fence_r", right, GATE[1], fy0)
    gp = gate_post()
    for gx in (GATE[0] - 3, GATE[1] - 4):
        prop("gatepost", gp, gx, fy0 - 6)
        blockers.append(("rect", gx + 1, fy0 + 8, gx + 5, fy0 + 11))
    blockers.append(("rect", fx0, fy0 + 8, GATE[0] - 1, fy0 + 11))
    blockers.append(("rect", GATE[1] + 1, fy0 + 8, fx1 + 4, fy0 + 11))
    n = (fy1 - fy0 - 12) // 6
    sf = side_fence(n)
    for sx in (fx0 - 2, fx1 + 1):
        prop("fence_side", sf, sx, fy0 + 6, fy0 + 6 + sf.height - 1)
        blockers.append(("rect", sx, fy0 + 8, sx + 4, fy0 + 6 + sf.height - 1))
    bottom = F.picket_fence((fx1 - fx0) // 7 + 1)
    prop("fence_b", bottom, fx0, fy1 - 11)
    blockers.append(("rect", fx0, fy1 - 3, fx1 + 4, fy1))
    for x, y in BEDS:
        blockers.append(("rect", x + 2, y + 3, x + K.PW - 3, y + K.PH - 2))
    for wet in (False, True):
        for i in range(3):
            sprites[f"bed_{'wet' if wet else 'dry'}{i}"] = K.bed(wet, seed=40 + i)
    sprites["bed_wild"] = K.wild_bed(3)
    for crop in K.CROPS:
        for n_ in range(5):
            sprites[f"{crop}{n_}"] = K.stage(crop, n_)
    sprites["cloud"] = cloud()

    # the cauldron and the aquarium, by the porch
    kx, ky = CAULDRON
    caul = render(S.CAULDRON, S.CAULDRON_PAL)
    shade(ground, (kx - 2, ky + 14, kx + caul.width + 2, ky + 20), (.8, .82, .88))
    prop("cauldron", caul, kx, ky)
    blockers.append(("ellipse", kx + caul.width // 2, ky + caul.height - 2, caul.width // 2, 3))
    prop("shrooms_c", F.mushroom_cluster(5, "pink"), kx + 24, ky + 10)
    tx, ty = TANK
    tank = aquarium()
    shade(ground, (tx - 1, ty + tank.height - 5, tx + tank.width + 1, ty + tank.height + 1), (.8, .82, .88))
    prop("tank_home", tank, tx, ty)
    blockers.append(("rect", tx + 2, ty + tank.height - 5, tx + tank.width - 3, ty + tank.height - 2))
    bx, by = PET_BED
    sprites["petbed"] = render(S.BED, S.BED_PAL)
    props.append({"sprite": "petbed", "x": bx, "y": by, "base": by - 40})   # flat: always under whoever naps on it

    # the bee meadow: a skep on its stand, a berry bush, flowers
    hv = F.hive_stand()
    hx_, hb = HIVE
    shade(ground, (hx_ - 12, hb - 3, hx_ + 12, hb + 2))
    prop("hive", hv, hx_ - hv.width // 2, hb - hv.height + 1, hb)
    blockers.append(("ellipse", hx_, hb - 2, 9, 3))
    bush = F.bush(66, berries=6)
    bx, by = BERRY
    shade(ground, (bx, by + bush.height - 5, bx + bush.width, by + bush.height + 2))
    prop("berrybush", bush, bx, by)
    sprites["berrybush_bare"] = F.bush(66, berries=0)
    blockers.append(("ellipse", bx + bush.width // 2, by + bush.height - 5, bush.width // 2, 4))

    # the barn and its paddock
    bx, by = BARN
    barn = R.barn()
    shade(ground, (bx + 12, BARN_Y - 3, bx + 120, BARN_Y + 3), (.84, .86, .9))
    prop("barn", barn.img, bx, by, BARN_Y)
    blockers.append(("rect", bx + 14, WALK_TOP, bx + 117, BARN_Y - 1))
    p0, ptop, p1, pbot = PAD
    corner_l, corner_r = bx + 16, bx + 115
    prop("rail_tl", R.rail_fence(corner_l - p0), p0, ptop - 10, ptop + 6)
    prop("rail_tr", R.rail_fence(p1 + 5 - corner_r), corner_r, ptop - 10, ptop + 6)
    blockers.append(("rect", p0, ptop + 1, corner_l, ptop + 6))
    blockers.append(("rect", corner_r, ptop + 1, p1 + 5, ptop + 6))
    for name, a, b in (("rail_l0", ptop - 4, PAD_GATE[0]), ("rail_l1", PAD_GATE[1], pbot)):
        side = R.rail_side(b - a)
        prop(name, side, p0 - 1, a, b)
        blockers.append(("rect", p0, a + 6, p0 + 4, b))
    side = R.rail_side(pbot - ptop + 4)
    prop("rail_r", side, p1, ptop - 4, pbot)
    blockers.append(("rect", p1 + 1, ptop + 2, p1 + 5, pbot))
    prop("rail_b", R.rail_fence(p1 + 6 - p0), p0, pbot - 16, pbot)
    blockers.append(("rect", p0, pbot - 5, p1 + 5, pbot))
    hs = R.hay_stack()
    shade(ground, (HAY[0] + 1, HAY[1] + hs.height - 3, HAY[0] + hs.width - 2, HAY[1] + hs.height + 1))
    prop("haystack", hs, *HAY)
    blockers.append(("rect", HAY[0] + 3, HAY[1] + hs.height - 8, HAY[0] + 38, HAY[1] + hs.height - 1))
    tr = R.trough()
    shade(ground, (TROUGH[0], TROUGH[1] + tr.height - 2, TROUGH[0] + tr.width, TROUGH[1] + tr.height + 1))
    prop("trough", tr, *TROUGH)
    blockers.append(("rect", TROUGH[0] + 1, TROUGH[1] + 4, TROUGH[0] + tr.width - 2, TROUGH[1] + tr.height - 1))
    sh_ = R.fawn_shelter()
    shade(ground, (SHELTER[0] + 2, SHELTER[1] + sh_.height - 2, SHELTER[0] + sh_.width - 2, SHELTER[1] + sh_.height + 2))
    prop("shelter", sh_, *SHELTER)
    blockers.append(("rect", SHELTER[0] + 4, SHELTER[1] + sh_.height - 14, SHELTER[0] + 41, SHELTER[1] + sh_.height - 1))
    hb_ = R.hay_bale()
    prop("bale", hb_, 534, 218)
    blockers.append(("rect", 535, 223, 550, 230))

    # the sanctuary: a home waiting for every friend
    def home(name, img, at, foot):
        x, y = at
        shade(ground, (x + 2, y + img.height - 3, x + img.width - 2, y + img.height + 2))
        prop(name, img, x, y)
        fx0_, fx1_, fh = foot
        blockers.append(("rect", x + fx0_, y + img.height - fh, x + fx1_, y + img.height - 1))
    ss = R.sanctuary_sign().img
    prop("sanct_sign", ss, *SANCT_SIGN)
    for dx in (5, ss.width - 10):
        blockers.append(("rect", SANCT_SIGN[0] + dx, SANCT_SIGN[1] + ss.height - 3, SANCT_SIGN[0] + dx + 4, SANCT_SIGN[1] + ss.height - 1))
    home("den", R.fox_den(), DEN, (4, 39, 9))
    basket = render(S.BASKET, S.BASKET_PAL)
    sprites["basket"] = basket
    sprites["basket_rim"] = basket.crop((0, 5, basket.width, basket.height))
    from world import fox
    for mood in ("open", "joy"):
        sprites[f"fox_{mood}"] = render(fox.sit(mood), fox.PALETTE)
    sprites["fox_curl"] = render(fox.CURL, fox.PALETTE)
    home("hedgehog_house", R.hedgehog_house(), HEDGEHOG, (4, 28, 7))
    home("hutch", R.hutch(), HUTCH, (4, 32, 8))
    home("owlbox", R.owl_box(), OWL, (7, 12, 3))
    home("perch", R.panda_perch(), PANDA, (6, 36, 4))
    ar = R.arch()
    ax, ay = ARCH
    lx, rx, pw = ar.info["posts"]
    p = prop("arch", ar.img, ax, ay)
    for x in (lx, rx):
        shade(ground, (ax + x - 1, ay + ar.img.height - 2, ax + x + pw + 1, ay + ar.img.height + 1))
        blockers.append(("rect", ax + x, ay + ar.img.height - 4, ax + x + pw - 1, ay + ar.img.height - 1))

    # signs, and the brambles across the road to Bramblebrook (they clear once the fox kit is home)
    for name, (sx, sb), arrow in (("sign_n", SIGN_N, "up"), ("sign_s", SIGN_S, "down")):
        s_ = F.sign(arrow)
        prop(name, s_, sx - s_.width // 2, sb - s_.height + 1, sb)
        blockers.append(("ellipse", sx, sb - 1, 3, 2))
    gate = []
    for i, x in enumerate((ROAD_X - 34, ROAD_X - 4)):
        b = F.bramble(60 + i)
        prop(f"bramble_s{i}", b, x, BRAMBLE_Y)
        gate.append(("ellipse", x + 18, BRAMBLE_Y + 17, 17, 4))
    blockers += gate

    # the lily pond: reeds, a bench, a willow
    for i, (dx, dy) in enumerate(((-42, -12), (-32, -22), (26, -26), (-44, 10), (8, -30))):
        r = F.reeds(80 + i, 13, 20)
        prop(f"reeds{i}", r, px + dx, py + dy - r.height + 1, py + dy, wind=(r.height - 3, 1.3, 2.7))
    bench = render(BENCH, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    shade(ground, (BENCH_AT[0] - 2, BENCH_AT[1] + 3, BENCH_AT[0] + 18, BENCH_AT[1] + 9))
    prop("bench", bench, *BENCH_AT)
    blockers.append(("rect", BENCH_AT[0] + 1, BENCH_AT[1] + 4, BENCH_AT[0] + 14, BENCH_AT[1] + 6))
    wl = SH.willow(21)
    wx, wb = 556, 476
    shade(ground, (wx - 18, wb - 4, wx + 18, wb + 3))
    prop("willow", wl, wx - wl.width // 2, wb - wl.height + 1, wb, wind=(wl.height - 14, 1.2, 3.4), fade=True)
    blockers.append(("ellipse", wx, wb - 1, 6, 2))

    # lantern posts along the roads
    lp = F.lantern_post(1)
    for lx_, lb in ((278, 196), (312, 236), (176, 230), (384, 302), (276, 330), (312, 440), (276, 520), (312, 540)):
        shade(ground, (lx_ - 3, lb - 1, lx_ + 4, lb + 2))
        prop("lantern", lp, lx_ - 3, lb - lp.height + 1, lb)
        blockers.append(("ellipse", lx_, lb - 1, 2, 1))
    # trees
    for seed, x, base, kind in TREES:
        if kind in ("pink", "lilac"):
            ramp, out = (F.PINK, F.PINK_OUT) if kind == "pink" else (F.LILAC, F.LILAC_OUT)
            t = F.blossom_tree(seed, ramp, out, random.Random(seed).choice((.9, 1.0, 1.08)))
            prnd = random.Random(seed)
            for _ in range(24):
                a, d = prnd.uniform(0, math.tau), prnd.uniform(8, 26)
                px_, py_ = round(x + math.cos(a) * d), round(base + 2 + math.sin(a) * d * .45)
                if 0 <= px_ < W and 0 <= py_ < H and ground.getpixel((px_, py_))[:3] in [tuple(c) for c in F.GRASS]:
                    F.px(ground, px_, py_, prnd.choice((ramp[0], ramp[1], (255, 250, 252))))
        else:
            t = F.tree(seed, size=random.Random(seed).choice((.92, 1.0, 1.08)))
        shade(ground, (x - 15, base - 4, x + 15, base + 3))
        p = prop(f"tree{seed}", t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .9, 3.6), fade=True)
        if kind in ("pink", "lilac"):
            p["petals"] = ["#%02x%02x%02x" % c for c in (ramp[0], ramp[1], (255, 250, 252))]
        blockers.append(("ellipse", x, base - 1, 9, 3))
    # little things
    for i, (x, y) in enumerate(((190, 132), (250, 150), (316, 140), (384, 236), (200, 250), (360, 380), (240, 452),
                                (40, 400), (130, 480), (60, 580), (150, 600), (220, 560), (420, 460), (540, 530),
                                (420, 540), (14, 300), (178, 300), (380, 560), (520, 380), (450, 384), (560, 300 + 80))):
        f = F.flower_patch(500 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(((210, 110), (330, 330), (60, 470), (350, 596), (130, 540), (200, 400), (460, 400), (560, 600))):
        g = F.tall_grass(30 + i)
        prop(f"grass{i}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    for x in range(404, 560, 16):                                     # sunflowers along the paddock's fence
        f = F.tall_flowers(260 + x)
        prop(f"sun{x}", f, x + (x * 7) % 5 - 2, PAD[3] + 3 + (x * 13) % 4, wind=(f.height - 1, 1.1, 2.1))
    for i, (x, y, kind) in enumerate(((22, 410, "red"), (182, 510, "pink"), (372, 384, "blue"), (520, 600, "red"))):
        prop(f"shrooms_{kind}{i}", F.mushroom_cluster(i + 7, kind), x, y)
    ts = F.toadstool(4, 15, F.TOAD_PINK, F.TOAD_PINK_OUT, door=True)
    shade(ground, (8, 500, 26, 505))
    prop("toadstool", ts, 10, 503 - ts.height + 1, 503)
    blockers.append(("ellipse", 17, 502, 4, 2))
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in ((24, 214), (380, 214), (444, 420), (40, 380), (186, 590), (520, 560)):
        prop("rock", stone, x, y)
        blockers.append(("ellipse", x + 4, y + 4, 5, 2))
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in ((186, 236), (96, 470), (150, 506), (380, 500), (14, 360), (176, 360), (420, 600)):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))

    extra = {"pond": pond, "gate": gate}
    return ground, sprites, props, blockers, extra
