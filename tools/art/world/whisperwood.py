"""Composes the Whisperwood clearing for the mockups.

    scene(**opts) -> RGBA image W x H at 1:1
"""
import random

from PIL import Image

import palette
import rig as witch_rig
from pixel import render
from pets import rig as pet_rig
from world import forest as F, fox, items
from world.paint import rgba, mix, shade

W, H = F.W, F.H
STREAM_Y, STREAM_D = 212, 18
LOG_AT = (130, 150)
BRAMBLE_AT = (10, 256)
STRIPPED = [(130, 262), (158, 276)]
BERRY_AT = (16, 300)
PATH_LOW = [(104, 440), (100, 380), (92, 318), (86, 270), (90, 236)]
PATH_HIGH = [(92, 202), (86, 176), (70, 140), (58, 96), (62, 60)]
STONES = [(84, 217), (95, 223), (86, 229)]
PRINTS_LOW = [(150, 296), (140, 286), (133, 276), (124, 266), (118, 254), (110, 244)]
PRINTS_HIGH = [(106, 198), (113, 190), (118, 182), (124, 176), (128, 170)]
# (seed, trunk centre x, trunk base y): the tree line and the trees framing both sides
TREES = ((201, 20, 70), (202, 120, 66), (203, 176, 74), (204, 66, 60),
         (31, -8, 166), (32, 200, 150), (33, -14, 236), (34, 204, 250),
         (35, -6, 352), (36, 206, 344), (41, 2, 432), (42, 190, 436),
         (37, 32, 126))
MUSHROOMS = ((LOG_AT[0] + 40, LOG_AT[1] + 12), (LOG_AT[0] + 45, LOG_AT[1] + 15), (LOG_AT[0] - 4, LOG_AT[1] + 16),
             (30, 182), (178, 196))
FERNS = ((LOG_AT[0] + 26, LOG_AT[1] + 16), (30, 112), (150, 100), (46, 190), (150, 196), (172, 318), (20, 400))
GRASS_CLUMPS = ((60, 120), (106, 108), (16, 200), (120, 196), (168, 182), (40, 336),
                (150, 340), (126, 396), (60, 404), (176, 296), (100, 140))
ROCKS = ((112, 128), (176, 236), (54, 310), (186, 162))
BITTEN = ((136, 284), (150, 290), (171, 296))


def ground(seed=11, ripples=True):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(img, rnd)
    F.flowers(img, rnd, (6, 90, 190, 200), 16)
    F.flowers(img, rnd, (6, 250, 190, 400), 18)
    F.path(img, rnd, PATH_LOW, 16)
    F.path(img, rnd, PATH_HIGH, 13)
    F.stream(img, rnd, STREAM_Y, STREAM_D, ripples=ripples)
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in STONES:
        shade(img, (x - 1, y + 3, x + 9, y + 7), (.8, .85, .9))
        img.alpha_composite(stone, (x, y))
    return img


def place_tree(seed, x, base, ramp=F.LEAF, out=F.LEAF_OUT):
    """A drawable: tree whose trunk base sits on y = base, centred on x."""
    t = F.tree(seed, ramp=ramp, out=out)
    def draw(im):
        shade(im, (x - 15, base - 4, x + 15, base + 3))
        im.alpha_composite(t, (x - t.width // 2, base - t.height + 1))
    return (base, draw)


def forest_top(img):
    """The far forest along the top: a dark mass with rows of trees."""
    for y in range(0, 50):
        for x in range(W):
            img.putpixel((x, y), rgba(F.DEEP[3] if y < 34 else F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        t = F.tree(100 + i, ramp=F.DEEP, out=(20, 40, 38))
        img.alpha_composite(t, (x - t.width // 2, -30 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 38)):
        t = F.tree(150 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        img.alpha_composite(t, (x - t.width // 2, -12 + (i % 3) * 4))


def props(img, opts):
    rnd = random.Random(5)
    D = []                                            # (base y, draw fn), sorted with the actors
    def at(sprite, x, y, sh=None):
        def draw(im):
            if sh:
                shade(im, sh)
            im.alpha_composite(sprite, (x, y))
        D.append((y + sprite.height, draw))
    # tree line and the trees framing both sides
    for seed, x, base in TREES:
        D.append(place_tree(seed, x, base))
    # clearing
    lx, ly = LOG_AT
    at(F.log(eyes=opts.get("eyes"), glow=opts.get("eyes")), lx, ly, (lx + 2, ly + 14, lx + 42, ly + 22))
    mush = render(F.MUSHROOM, F.MUSH_PAL)
    for x, y in MUSHROOMS:
        at(mush, x, y)
    fern = render(F.FERN, F.FERN_PAL)
    for x, y in FERNS:
        at(fern, x, y)
    for i, (x, y) in enumerate(GRASS_CLUMPS):
        at(F.tall_grass(i), x, y)
    stone = render(F.STONE_ROWS, F.STONE_PAL)
    for x, y in ROCKS:
        at(stone, x, y)
    # lower meadow
    bx, by = BRAMBLE_AT
    at(F.bramble(5, fur=opts.get("fur", True)), bx, by, (bx, by + 16, bx + 36, by + 23))
    at(F.bush(7, berries=6), BERRY_AT[0], BERRY_AT[1], (BERRY_AT[0], BERRY_AT[1] + 16, BERRY_AT[0] + 34, BERRY_AT[1] + 23))
    for i, (x, y) in enumerate(STRIPPED):
        b = F.stripped_bush(8 + i)
        at(b, x, y, (x, y + b.height - 5, x + b.width, y + b.height + 2))
    for x, y in BITTEN:                               # bitten leaves dropped
        F.px(img, x, y, F.LEAF[1]); F.px(img, x + 1, y, F.LEAF[2])
    if opts.get("prints", True):
        for x, y in PRINTS_LOW + PRINTS_HIGH:
            F.paw(img, x, y, (92, 74, 58))
    return D


def actors(img, opts, front):
    pal = palette.build()
    drawn = list(front)
    w = opts.get("witch")
    if w:
        x, y, view, p, flip = w
        def dw(im, x=x, y=y, view=view, p=p, flip=flip):
            shade(im, (x - 8, y - 2, x + 8, y + 2))
            s = render(view(p), pal)
            if flip:
                s = s.transpose(Image.FLIP_LEFT_RIGHT)
            im.alpha_composite(s, (x - 20, y - witch_rig.FEET_Y))
        drawn.append((y, dw))
    for key in ("dog", "dog2", "cat"):
        d = opts.get(key)
        if d:
            name, x, y, view, params, flip = d
            def dd(im, name=name, x=x, y=y, view=view, params=params, flip=flip):
                shade(im, (x - 7, y - 1, x + 7, y + 2))
                s = render(pet_rig.frame(name, view, params), pet_rig.PETS[name]["palette"])
                ax = x - pet_rig.CX
                if flip:
                    s = s.transpose(Image.FLIP_LEFT_RIGHT)
                    ax -= pet_rig.CELL_W - 1 - 2 * pet_rig.CX
                im.alpha_composite(s, (ax, y - pet_rig.FEET_Y))
            drawn.append((y, dd))
    if opts.get("lure"):
        bx, by = LOG_AT[0] - 30, LOG_AT[1] + 19
        def dl(im):
            im.alpha_composite(items.blanket(), (bx, by))
            if opts.get("lure") == "tart":
                im.alpha_composite(items.tart(), (bx + 9, by + 1))
            elif opts.get("lure") == "crumbs":
                for x, y in ((bx + 7, by + 6), (bx + 10, by + 7), (bx + 22, by + 4), (bx + 24, by + 6)):
                    F.px(im, x, y, (226, 176, 104))
        drawn.append((by + 4, dl))
    f = opts.get("fox")
    if f:
        mood, x, y = f
        def df(im, mood=mood, x=x, y=y):
            if mood == "curl":
                s = render(fox.CURL, fox.PALETTE)
                shade(im, (x - 10, y - 2, x + 11, y + 2))
                im.alpha_composite(s, (x - 10, y - s.height + 1))
            else:
                body = render(fox.sit(mood), fox.PALETTE)
                tail = render(fox.TAIL, fox.PALETTE)
                shade(im, (x - 9, y - 1, x + 12, y + 2))
                im.alpha_composite(tail, (x + 3, y - 10))
                im.alpha_composite(body, (x - 9, y - body.height + 1))
        drawn.append((y, df))
    for _, fn in sorted(drawn, key=lambda d: d[0]):
        fn(img)


GRADES = {
    # (multiply, add) at the top of the screen and at the bottom
    "dusk": (((.84, .74, .96), (40, 12, 48)), ((1.0, .87, .76), (26, 6, 4))),
    "morning": (((1.02, 1.0, .94), (20, 16, 8)), ((1.02, .98, .9), (10, 6, 0))),
    "night": (((.38, .42, .66), (6, 8, 30)), ((.38, .42, .66), (6, 8, 30))),
}


def tint(img, tod):
    if tod == "day":
        return img
    (m0, a0), (m1, a1) = GRADES[tod]
    out = img.copy()
    p = out.load()
    for y in range(out.height):
        t = y / (out.height - 1)
        m = [m0[i] + (m1[i] - m0[i]) * t for i in range(3)]
        a = [a0[i] + (a1[i] - a0[i]) * t for i in range(3)]
        for x in range(out.width):
            r, g, b, al = p[x, y]
            p[x, y] = (min(255, int(r * m[0] + a[0])), min(255, int(g * m[1] + a[1])), min(255, int(b * m[2] + a[2])), al)
    return out


def scene(**opts):
    img = ground()
    forest_top(img)
    front = props(img, opts)
    actors(img, opts, front)
    img = tint(img, opts.get("tod", "day"))
    for (x, y) in opts.get("sparkles", []):
        F.sparkle(img, x, y)
    for (x, y) in opts.get("glows", []):
        F.sparkle(img, x, y, big=False, c=(255, 250, 200), c2=(230, 220, 120))
    if opts.get("scent"):
        for i, (x, y) in enumerate(opts["scent"]):        # little wisps of scent
            o = 1 if i % 2 else -1
            F.px(img, x, y, (255, 255, 255))
            F.px(img, x + 1, y - o, (226, 206, 255))
            F.px(img, x - 1, y + o, (226, 206, 255))
    return img
