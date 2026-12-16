"""Lakeside: up the north trail from Whisperwood, once Bram has cut it back.
A big, deep lake with an old dock to fish from, a reedy marsh on the east
side (with small hoofprints in the mud, for a rescue to come), pines all
round, and a shingle beach. Two screens wide and two tall (390 x 600).

    build() -> ground, sprites, props, blockers, extra    (like bigwood)
"""
import math
import random

from PIL import Image

from pixel import render
from world import forest as F, shore as SH, townprops as TP
from world.paint import rgba, mix, shade

W, H = 390, 600
SW, SH_ = 195, 300
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 86, H - 16, 12
AREAS = [["The Old Dock", "Misty Reeds"], ["Willow Shore", "Pine Shore"]]

LAKE = (178, 208, 156, 110)                 # centre, radii
POOLS = [(356, 178, 16, 9), (372, 236, 11, 7), (348, 282, 13, 7)]      # little pools in the marsh
DOCK = (150, 163, 236, 330)                 # x0, x1, y0, y1
PATH = [(292, 606), (292, 560), (282, 500), (252, 440), (210, 392), (176, 356), (158, 334)]
PATH_E = [(262, 452), (296, 438), (330, 428), (362, 424), (396, 422)]      # east, up to Mistpine Ridge
EAST = (406, 438)                           # the gap in the trees on the east edge: y0, y1
SIGN_E = (352, 412)
SIGN_S = (318, 566)
BOAT = (84, 328)
BENCH = (222, 356)
FIRE = (96, 470)
PRINTS = [(330, 300), (336, 293), (326, 287), (333, 280), (340, 272)]


def build():
    rnd = random.Random(52)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    F.flowers(ground, rnd, (14, 340, 376, 590), 70)
    F.path(ground, rnd, PATH, 13, box=F.path_box(PATH, 13))
    F.path(ground, rnd, PATH_E, 11, box=F.path_box(PATH_E, 11))
    # the beach: shingle along the near shore
    lake_in = SH.wobbly(*LAKE, a=.05, b=.04, seed=2)
    for x in range(W):
        for y in range(160, 360):
            if lake_in(x, y):
                continue
            for d in range(1, 10):
                if lake_in(x, y - d):
                    c = SH.SAND[1] if (x * 7 + y * 3) % 11 else SH.SAND[2]
                    if d > 7:
                        c = mix(SH.SAND[1], F.GRASS[1], .5)
                    F.px(ground, x, y, c)
                    break
    # the marsh: darker, muddier ground round the little pools
    marsh = SH.noise(31, 14)
    for y in range(120, 340):
        for x in range(280, W):
            d = min(((x - cx) / (rx + 12)) ** 2 + ((y - cy) / (ry + 9)) ** 2 for cx, cy, rx, ry in POOLS)
            m = marsh(x, y)
            if d < 1 and m > .3:
                F.px(ground, x, y, mix(F.BANK, F.GRASS[2], .55) if m > .55 and d < .8 else F.GRASS[3])
            elif d < 2.6 and m > .62 and (x + y) % 2 == 0:
                F.px(ground, x, y, F.GRASS[2])
    lake = SH.water(ground, lake_in, pal=SH.LAKE, bands=(5, 14, 30), seed=3)
    pools = set()
    for cx, cy, rx, ry in POOLS:
        pools |= SH.water(ground, SH.wobbly(cx, cy, rx, ry, seed=cx), pal=SH.LAKE, bands=(3, 7, 99), seed=cx)
    F.bridge(ground, *DOCK)
    for i, (x, y) in enumerate(PRINTS):                  # hoofprints in the mud by the marsh
        F.px(ground, x - 1, y + 1, (150, 120, 92))
        SH.hoofprint(ground, x, y, (110, 84, 66))
    # the far forest: a dark mass of pines along the top
    for y in range(0, 62):
        for x in range(W):
            ground.putpixel((x, y), rgba(F.DEEP[3] if y < 30 else F.DEEP[2]))
    for i, x in enumerate(range(-12, W + 20, 17)):
        t = SH.pine(600 + i, 40 + (i * 7) % 12, ramp=F.DEEP, out=(18, 38, 36))
        ground.alpha_composite(t, (x - t.width // 2, 34 - t.height + (i % 3) * 5))
    for i, x in enumerate(range(-6, W + 20, 23)):
        t = SH.pine(640 + i, 44 + (i * 5) % 10)
        ground.alpha_composite(t, (x - t.width // 2, 70 - t.height + (i % 2) * 6))
    for y in range(H):                                   # and down the sides
        for x in list(range(0, 5)) + list(range(W - 5, W)):
            if not (x > W // 2 and EAST[0] - 2 <= y <= EAST[1] + 2):
                ground.putpixel((x, y), rgba(F.DEEP[2]))

    sprites, props, blockers = {}, [], []

    def prop(name, img, x, y, base=None, wind=None, fade=False):
        sprites[name] = img
        p = {"sprite": name, "x": x, "y": y, "base": base if base is not None else y + img.height - 1}
        if wind:
            p["wind"] = list(wind)
        if fade:
            p["fade"] = True
        props.append(p)
        return p

    # lily pads in the shallows, reeds round the edge
    for i, (x, y, fl) in enumerate(((40, 160, True), (58, 176, False), (30, 196, False), (300, 150, False), (316, 168, True),
                                    (296, 260, False), (60, 268, True), (90, 290, False), (248, 296, False))):
        ground.alpha_composite(F.lily_pad(fl, flip=i % 2 == 1), (x, y))
    reeds = [(26, 250), (36, 282), (80, 314), (110, 324), (232, 322), (262, 314), (300, 296), (318, 270), (330, 238),
             (336, 200), (330, 160), (346, 150), (360, 206), (380, 262), (362, 300), (342, 314), (370, 170)]
    for i, (x, y) in enumerate(reeds):
        r = F.reeds(700 + i, 13, 18 + i % 3 * 2)
        prop(f"reeds{i % 6}", r, x - r.width // 2, y - r.height + 1, y, wind=(r.height - 3, 1.3, 2.7))
    # the dock's posts, the rowboat on the beach, a bench to watch the water from
    post = TP.jetty_post().img
    for x, y in ((DOCK[0] - 4, DOCK[2] + 2), (DOCK[1] - 2, DOCK[2] + 2)):
        prop("dockpost", post, x, y)
    boat = TP.boat().img
    shade(ground, (BOAT[0] + 2, BOAT[1] + 11, BOAT[0] + 34, BOAT[1] + 16), (.8, .82, .88))
    prop("rowboat", boat, BOAT[0], BOAT[1])
    blockers.append(("rect", BOAT[0] + 2, BOAT[1] + 6, BOAT[0] + 31, BOAT[1] + 13))
    from world.homestead import BENCH as BENCH_ROWS
    bench = render(BENCH_ROWS, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    shade(ground, (BENCH[0] - 2, BENCH[1] + 3, BENCH[0] + 18, BENCH[1] + 9))
    prop("bench", bench, BENCH[0], BENCH[1])
    blockers.append(("rect", BENCH[0] + 1, BENCH[1] + 4, BENCH[0] + 14, BENCH[1] + 6))
    s = F.sign("down")
    prop("sign_s", s, SIGN_S[0] - s.width // 2, SIGN_S[1] - s.height + 1, SIGN_S[1])
    blockers.append(("ellipse", SIGN_S[0], SIGN_S[1] - 1, 3, 2))
    s = F.sign("right")
    prop("sign_e", s, SIGN_E[0] - s.width // 2, SIGN_E[1] - s.height + 1, SIGN_E[1])
    blockers.append(("ellipse", SIGN_E[0], SIGN_E[1] - 1, 3, 2))
    lp = F.lantern_post(2)
    for lx, lb in ((306, 520), (238, 420), (180, 352)):
        shade(ground, (lx - 3, lb - 1, lx + 4, lb + 2))
        prop("lantern", lp, lx - 3, lb - lp.height + 1, lb)
        blockers.append(("ellipse", lx, lb - 1, 2, 1))
    # pines and willows along the shore and down the sides
    trees = [(2, 12, 470, "pine"), (3, 22, 560, "pine"), (4, 376, 360, "pine"), (5, 378, 488, "pine"),
             (6, 370, 548, "pine"), (7, 40, 372, "willow"), (8, 140, 520, "pine"), (9, 36, 526, "pine"), (10, 352, 120, "pine"),
             (11, 20, 132, "pine"), (12, 214, 524, "teal"), (13, 340, 500, "teal"), (14, 108, 590, "pine"), (15, 244, 596, "pine"),
             (16, 18, 210, "pine"), (17, 136, 430, "willow")]
    for seed, x, base, kind in trees:
        if kind == "pine":
            t = SH.pine(800 + seed, 46 + (seed * 7) % 14)
        elif kind == "willow":
            t = SH.willow(800 + seed)
        else:
            t = F.tree(800 + seed, ramp=[(110, 184, 128), (72, 144, 106), (52, 112, 88), (38, 84, 70)])
        r = {"pine": 12, "willow": 22, "teal": 14}[kind]
        shade(ground, (x - r, base - 3, x + r, base + 3))
        prop(f"tree{seed}", t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .7, 3.8), fade=True)
        blockers.append(("ellipse", x, base - 1, {"pine": 6, "willow": 5, "teal": 9}[kind], 3))
    # a fire pit with two log seats, for evenings by the water
    fx, fy = FIRE
    pit = SH.firepit()
    ground.alpha_composite(pit, (fx - 11, fy - 7))
    blockers.append(("ellipse", fx, fy, 9, 4))
    seat = SH.log_seat()
    for sx, sy in ((fx - 30, fy - 4), (fx + 12, fy + 6)):
        shade(ground, (sx, sy + 5, sx + 18, sy + 10))
        prop("logseat", seat, sx, sy)
        blockers.append(("rect", sx + 1, sy + 3, sx + 16, sy + 6))
    for i, (x, y) in enumerate(((196, 334), (284, 336), (62, 398))):
        b = F.boulder(900 + i, 18 + i % 2 * 4, 12 + i % 2 * 2)
        prop(f"boulder{i}", b, x, y)
        blockers.append(("ellipse", x + b.width // 2, y + b.height - 4, b.width // 2, 3))
    for i, (x, y) in enumerate(((150, 400), (300, 410), (40, 420), (200, 470), (330, 480), (90, 556), (180, 580), (350, 590))):
        f = F.flower_patch(950 + i % 8, w=15, n=6)
        prop(f"patch{i % 8}", f, x, y, wind=(f.height - 2, .7, 2.2))
    for i, (x, y) in enumerate(((120, 380), (260, 460), (30, 330), (370, 330), (230, 560))):
        g = F.tall_grass(970 + i)
        prop(f"grass{i}", g, x, y, wind=(g.height - 1, 1.0, 1.9))
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in ((150, 470), (330, 430), (130, 470), (260, 520), (52, 352)):
        prop("fern", fern, x, y, wind=(fern.height - 1, .8, 2.3))
    for i, (x, y, kind) in enumerate(((40, 470, "red"), (346, 520, "blue"))):
        prop(f"shrooms_{kind}", F.mushroom_cluster(30 + i, kind), x, y)

    extra = {"lake": lake, "pools": pools}
    return ground, sprites, props, blockers, extra
