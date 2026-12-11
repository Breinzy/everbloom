"""Gull Cove: down the brook in Bram's boat, the Dumpling. The sea, a sandy
beach with a wooden pier, tide pools among the rocks, a little striped
lighthouse on the point and the dunes behind. Two screens wide and two
tall (390 x 600). The only way back is the boat.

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
WALK_TOP, WALK_BOTTOM, WALK_SIDE = 40, H - 30, 10
AREAS = [["The Pier", "Lighthouse Point"], ["Tide Pools", "The Dunes"]]

PIER = (120, 133, 96, 0)            # x0, x1, y0 (far end), y1 is the shore, filled in below
BOAT = (136, 118)                   # the Dumpling, moored by the pier's end
LIGHT = (350, 150)                  # the lighthouse's foot
POOLS = [(48, 296, 15, 7), (86, 318, 11, 5), (30, 334, 9, 4)]
CASTLE = (214, 292)
POTS = (96, 238)
SIGN = (152, 248)
BENCH = (300, 200)
DUNE_Y = 486
DUNES = [(56, 446, 48, 13), (168, 458, 58, 15), (292, 440, 50, 13), (384, 466, 40, 12), (110, 492, 36, 10), (250, 498, 42, 11)]
HUT = (300, 386)                    # top left


def smooth(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def shore_y(x):
    """Where the sea stops, column by column; it rises to the north round
    the point on the right."""
    base = 222 + 7 * math.sin(x / 29 + .6) + 3 * math.sin(x / 11 + 2)
    return base - smooth((x - 250) / 80) * 150


def point(x, y):
    """The grassy headland the lighthouse stands on."""
    return ((x - 420) / 150) ** 2 + ((y - 150) / 120) ** 2 < 1


def dune_y(x):
    return DUNE_Y + 10 * math.sin(x / 41 + 1) + 5 * math.sin(x / 13)


def build():
    rnd = random.Random(61)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    sea_top = [round(shore_y(x)) for x in range(W)]
    # sand from the sea to the dunes, grass on the point and behind the dunes
    grain = SH.noise(5, 9)
    for x in range(W):
        for y in range(sea_top[x], H):
            if point(x, y) or y > dune_y(x) + 18 * grain(x, y):
                continue
            n = rnd.random()
            c = SH.SAND[1] if n < .8 else SH.SAND[0] if n < .9 else SH.SAND[2]
            if grain(x * 2, y * 3) > .72 and (x + y) % 2:
                c = SH.SAND[2]
            F.px(ground, x, y, c)
    for x in range(W):                                   # wet sand, darker by the water
        for d in range(0, 9):
            y = sea_top[x] + d
            if not point(x, y):
                F.px(ground, x, y, SH.WET_SAND[1] if d < 4 else SH.WET_SAND[0] if d < 7 or (x + d) % 2 else SH.SAND[1])
    for x in range(W):                                   # where the sand meets the dune grass: a soft, dotted edge
        for y in range(int(dune_y(x)) - 6, H):
            if 0 <= y < H and not point(x, y):
                here = ground.getpixel((x, y))[:3] in SH.SAND
                below = y + 1 < H and ground.getpixel((x, y + 1))[:3] in F.GRASS
                if here and below and (x % 3):
                    F.px(ground, x, y, mix(SH.SAND[2], F.GRASS[1], .5))
    # dunes: soft humps, lit on top and shaded under the near edge, all
    # dithered so they melt into the beach, with wind ripples across them
    for cx, cy, rx, ry in DUNES:
        for y in range(cy - ry - 2, cy + ry + 4):
            for x in range(cx - rx - 2, cx + rx + 3):
                if not (0 <= x < W and 0 <= y < H) or point(x, y) or ground.getpixel((x, y))[:3] in F.GRASS:
                    continue
                d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
                lit = ((x + .5 - cx + rx * .2) / (rx * .75)) ** 2 + ((y + .5 - cy + ry * .3) / (ry * .6)) ** 2
                shadow = ((x + .5 - cx - rx * .1) / rx) ** 2 + ((y - 2.5 - cy) / ry) ** 2
                chk = (x + y) % 2 == 0
                if lit <= .8 or (lit <= 1.1 and chk):
                    F.px(ground, x, y, SH.SAND[0])
                elif d > 1 and y > cy and (shadow <= .92 or (shadow <= 1.05 and chk)):
                    F.px(ground, x, y, SH.SAND[2])
        for k in range(-2, 3):                           # ripples
            yy = cy + k * 4 + 1
            for x in range(cx - rx + 6, cx + rx - 6):
                y = yy + round(math.sin(x / 5 + k) * 1.2)
                if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 < .8 and (x // 3 + k) % 4 and 0 <= y < H:
                    F.px(ground, x, y, SH.SAND[2])
    # the point: rocks along its sea edge
    for x in range(250, W):
        for d in range(0, 5):
            y = sea_top[x] + d
            if point(x, y):
                F.px(ground, x, y, F.STONE[2] if d < 2 else F.STONE[1] if d < 4 else F.STONE[0] if x % 3 else F.STONE[1])
    for y in range(H):                                   # where the point meets the beach, a sandy lip
        for x in range(240, W):
            if point(x, y) and not point(x - 1, y) and y > sea_top[x] + 4:
                F.px(ground, x - 1, y, SH.SAND[2]); F.px(ground, x, y, mix(SH.SAND[2], F.GRASS[2], .5))
    # the sea
    pix = {(x, y) for x in range(-120, W + 120) for y in range(-200, round(shore_y(min(W - 1, max(0, x)))))}
    sea = SH.water(ground, None, pal=SH.SEA, bands=(6, 22, 48), seed=11, pix=pix)
    sea = {(x, y) for (x, y) in sea if 0 <= x < W and 0 <= y < H}
    for x in range(W):                                   # undo the pond's grass line: here it's sand
        y = sea_top[x]
        if not point(x, y):
            F.px(ground, x, y, mix(SH.SEA[1], SH.WET_SAND[0], .4))
    # little wave marks out on the water
    for i in range(70):
        x, y = rnd.randrange(4, W - 8), rnd.randrange(4, 200)
        if all((x + k, y) in sea and (x + k, y + 14) in sea for k in range(5)):
            c = ground.getpixel((x, y))[:3]
            lit = SH.SEA[2] if c in (SH.SEA[4], SH.SEA[5]) else SH.SEA[1]
            n = 3 + i % 3
            for k in range(n):
                F.px(ground, x + k, y - (1 if 0 < k < n - 1 else 0), lit)
            F.px(ground, x + n // 2, y - 1, SH.SEA[1] if lit == SH.SEA[2] else SH.SEA[0])
    # tide pools in the rocks
    pools = set()
    for cx, cy, rx, ry in POOLS:
        pools |= SH.water(ground, SH.wobbly(cx, cy, rx, ry, seed=cx), pal=SH.SEA, bands=(3, 6, 99), seed=cx,
                          bank=(120, 116, 128), grass=[(150, 146, 156)] * 4)
    # the pier, out into the water, and the Dumpling moored at its end
    x0, x1, y0, _ = PIER
    y1 = max(sea_top[x] for x in range(x0, x1 + 1)) + 4
    F.bridge(ground, x0, x1, y0, y1)
    boat = TP.boat().img
    shade(ground, (BOAT[0] + 2, BOAT[1] + 10, BOAT[0] + 34, BOAT[1] + 16), (.78, .82, .88))
    ground.alpha_composite(boat, BOAT)
    for x in range(BOAT[0] - 4, BOAT[0] + 3):            # its rope to the post
        F.px(ground, x, BOAT[1] + 6 + (x - BOAT[0] + 4) // 4, (226, 206, 160))
    # bits washed up on the sand
    wash = [(30, 250, "shell0"), (180, 246, "star"), (246, 262, "shell1"), (60, 380, "shell1"), (226, 344, "shell0"),
            (170, 330, "star"), (120, 380, "shell0"), (280, 300, "shell1"), (14, 290, "star")]
    for x, y, kind in wash:
        im = SH.starfish() if kind == "star" else SH.shell(int(kind[-1]))
        ground.alpha_composite(im, (x, y))
    for i, (x, y) in enumerate(((60, 258), (200, 380), (262, 324))):
        d = SH.driftwood(400 + i, 22 + i * 4)
        shade(ground, (x, y + 4, x + d.width, y + 8), (.85, .85, .88))
        ground.alpha_composite(d, (x, y))
    for i, (x, y) in enumerate(((150, 300), (154, 304), (160, 298), (166, 302), (172, 296))):   # a gull's footprints
        for a, b in ((0, 0), (-1, -1), (1, -1), (0, 1)):
            F.px(ground, x + a, y + b, SH.SAND[3])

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

    post = TP.jetty_post().img
    for x, y in ((x0 - 4, y0 + 2), (x1 - 2, y0 + 2)):
        prop("pierpost", post, x, y)
    g = SH.gull()
    for i, (x, y) in enumerate(((x0 - 5, y0 - 6), (236, 270), (48, 284), (322, 178))):
        im = g.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else g
        prop(f"gull{i % 2}", im, x, y, y + 20 if i == 0 else None)
    # the lighthouse on the point, lit at dusk
    lx, ly = LIGHT
    lh, lit = SH.lighthouse(), SH.lighthouse_lit()
    shade(ground, (lx - 13, ly - 3, lx + 13, ly + 3))
    p = prop("lighthouse", lh, lx - lh.width // 2, ly - lh.height + 1, ly)
    sprites["lighthouse_lit"] = lit
    p["night"] = "lighthouse_lit"
    blockers.append(("ellipse", lx, ly - 3, 10, 4))
    from world.homestead import BENCH as BENCH_ROWS
    bench = render(BENCH_ROWS, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    shade(ground, (BENCH[0] - 2, BENCH[1] + 3, BENCH[0] + 18, BENCH[1] + 9))
    prop("bench", bench, BENCH[0], BENCH[1])
    blockers.append(("rect", BENCH[0] + 1, BENCH[1] + 4, BENCH[0] + 14, BENCH[1] + 6))
    # tide-pool rocks
    rocks = [(14, 300, 18, 12), (62, 288, 16, 11), (70, 326, 20, 13), (100, 310, 14, 10), (8, 330, 14, 10), (44, 340, 16, 10)]
    for i, (x, y, w, h) in enumerate(rocks):
        b = F.boulder(500 + i, w, h)
        prop(f"rock{i}", b, x, y)
        blockers.append(("ellipse", x + w // 2, y + h - 4, w // 2 - 1, 3))
    for i, (x, y, w, h) in enumerate(((262, 150, 20, 13), (284, 120, 18, 12), (300, 96, 22, 14), (250, 186, 16, 11))):
        b = F.boulder(520 + i, w, h)
        prop(f"crag{i}", b, x, y)
        for a in range(0, 360, 6):                       # a ring of foam where the sea meets it
            fx = round(x + w / 2 + math.cos(math.radians(a)) * (w / 2 + 2))
            fy = round(y + h - 4 + math.sin(math.radians(a)) * 4)
            if (fx, fy) in sea:
                F.px(ground, fx, fy, SH.SEA[0] if a % 12 else SH.SEA[1])
        blockers.append(("ellipse", x + w // 2, y + h - 4, w // 2 - 1, 3))
    # a sandcastle someone left, crab pots by the pier, the cove's sign
    sc = SH.sandcastle()
    shade(ground, (CASTLE[0] - 1, CASTLE[1] + 18, CASTLE[0] + 26, CASTLE[1] + 24), (.86, .86, .9))
    prop("sandcastle", sc, *CASTLE)
    blockers.append(("ellipse", CASTLE[0] + 13, CASTLE[1] + 20, 11, 3))
    pot = SH.crab_pot()
    px_, py_ = POTS
    for i, (dx, dy) in enumerate(((0, 8), (12, 9), (6, 0))):
        prop("crabpot", pot, px_ + dx, py_ + dy, py_ + 18 + i)
    blockers.append(("rect", px_, py_ + 12, px_ + 25, py_ + 18))
    s = F.sign("up")
    prop("sign", s, SIGN[0] - s.width // 2, SIGN[1] - s.height + 1, SIGN[1])
    blockers.append(("ellipse", SIGN[0], SIGN[1] - 1, 3, 2))
    # the dunes: grass tufts, sea pinks and a sand fence
    for i in range(34):
        cx, cy, rx, ry = DUNES[i % len(DUNES)]
        a = (i * 2.4) % (2 * math.pi)
        x = int(cx + math.cos(a) * rx * .8) - 6
        y = int(cy - ry * .2 + math.sin(a) * ry * .6) - 11
        if point(x, y) or not (4 < x < W - 16):
            continue
        t = SH.beach_grass(600 + i)
        prop(f"bgrass{i % 6}", t, x, y, wind=(t.height - 1, 1.2, 2.0))
    for i in range(14):
        x = 8 + (i * 67) % 370
        y = int(dune_y(x)) + 2 + (i * 29) % 16
        t = SH.beach_grass(640 + i)
        prop(f"bgrass{i % 6}", t, x, y - t.height, wind=(t.height - 1, 1.2, 2.0))
    for i in range(10):                                  # the fence, posts and slats, half buried
        fx, fy = 120 + i * 12, 418 + round(math.sin(i * .7) * 2)
        if i % 2 == 0:
            for yy in range(fy - 8, fy):
                F.px(ground, fx, yy, F.BARK[1] if yy > fy - 8 else F.WOOD[0]); F.px(ground, fx + 1, yy, F.BARK[2])
        for xx in range(fx, fx + 12):
            if i < 9:
                F.px(ground, xx, fy - 6, F.WOOD[1]); F.px(ground, xx, fy - 3, F.WOOD[1])
                F.px(ground, xx, fy - 5, F.BARK[2]) if xx % 3 == 0 else None
    blockers.append(("rect", 120, 410, 228, 420))
    thrift = [((255, 186, 206), (232, 120, 160)), ((255, 236, 244), (246, 170, 196))]
    for i, (x, y) in enumerate(((200, 516), (262, 530), (90, 520), (330, 516), (160, 548), (300, 556), (40, 540))):
        f = F.flower_patch(970 + i, w=15, n=6, kinds=thrift)
        prop(f"thrift{i}", f, x, y, wind=(f.height - 2, .7, 2.2))
    hut = SH.beach_hut()
    hx, hy = HUT
    shade(ground, (hx + 1, hy + hut.height - 6, hx + hut.width + 3, hy + hut.height + 1))
    prop("beachhut", hut, hx, hy)
    blockers.append(("rect", hx + 3, hy + 22, hx + hut.width - 4, hy + hut.height - 4))
    # pines along the back
    for i, (x, base) in enumerate(((20, 560), (60, 590), (110, 574), (170, 598), (226, 580), (280, 598), (330, 572),
                                  (372, 596), (360, 300), (378, 360), (360, 420), (380, 480))):
        t = SH.pine(700 + i, 44 + (i * 5) % 12)
        shade(ground, (x - 12, base - 3, x + 12, base + 3))
        prop(f"pine{i}", t, x - t.width // 2, base - t.height + 1, base, wind=(t.height - 12, .7, 3.8), fade=True)
        blockers.append(("ellipse", x, base - 1, 6, 3))

    extra = {"sea": sea, "pools": pools, "surf": sea_top, "pier": (x0, x1, y0, y1)}
    return ground, sprites, props, blockers, extra
