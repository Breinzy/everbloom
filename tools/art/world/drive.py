"""The drive north, for the story: a side-on scene that scrolls past her
little car. Layers, back to front, each scrolled at its own speed:

    sky     the screen, fixed: a golden-hour sky with the sun going down
    far     a long strip: the city's towers in the haze, then hills, then
            blue mountains with a fringe of pines
    mid     a longer strip: the city's streets, then the outskirts, fields,
            a barn, a windmill, then the forest getting deeper
    road    a tile that repeats: verge, the road and its dashes, verge
    car     her car, packed to the roof: boxes and a plant on the rack, the
            pups' heads out of the back window, Queso in the hatch. Two
            frames (a bump and the ears flapping). She's drawn in the
            driver's window by the game, in her own colours.

    build() -> {name: image}, info
"""
import math
import random

from PIL import Image

from world import town as T, cabin as CB
from world.paint import rgba, mix

W, H = 195, 422
HORIZON = 224                 # where the far layer stands
MID_BASE = 264                # where the mid layer stands (the far verge)
ROAD_Y = 262                  # the road tile's top
Sprite = T.Sprite

SKY = [(150, 168, 222), (178, 180, 226), (214, 190, 220), (244, 200, 196), (255, 214, 176), (255, 230, 180)]
SUN = [(255, 250, 220), (255, 236, 170)]
HAZE = [(206, 178, 204), (190, 162, 198), (176, 148, 190)]      # far city, hills
MOUNT = [(164, 150, 200), (142, 130, 186), (122, 112, 170)]
GRASS = [(170, 214, 120), (140, 192, 104), (110, 164, 92), (82, 132, 84)]
HEDGE = [(98, 156, 96), (74, 128, 84), (56, 102, 74)]
PINE = [(76, 140, 110), (58, 116, 96), (44, 92, 82), (32, 70, 66)]
PINE_BACK = [(110, 150, 140), (92, 130, 126), (78, 112, 112)]
ROAD = [(132, 124, 142), (118, 110, 130), (100, 94, 114)]
BRICK = [(214, 140, 120), (192, 116, 102), (160, 92, 86)]
STONE = [(232, 222, 210), (214, 202, 190), (184, 172, 166)]
SLATE = [(150, 160, 190), (124, 134, 168), (100, 108, 144)]
LIT = (255, 226, 150)
OUT = (70, 56, 80)


def _px(img):
    return img.load()


# ------------------------------------------------------------------ the sky: fixed
def sky():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    p = img.load()
    n = len(SKY) - 1
    for y in range(H):
        f = min(1, y / HORIZON)
        i = min(n - 1, int(f * n))
        k = f * n - i
        k = round(k * 4) / 4                                       # banded, like the rest of the art
        c = mix(SKY[i], SKY[i + 1], k)
        for x in range(W):
            p[x, y] = rgba(c)
    sx, sy = 48, 176
    for y in range(sy - 30, sy + 30):                              # the sun and its glow
        for x in range(sx - 30, sx + 30):
            d = math.hypot(x - sx, y - sy)
            if d <= 11:
                p[x, y] = rgba(SUN[0] if d < 9 else SUN[1])
            elif d <= 26:
                r, g, b, a = p[x, y]
                k = .35 if d < 17 else .18
                p[x, y] = rgba(mix((r, g, b), (255, 240, 200), k))
    for y in range(HORIZON, H):                                    # far-off fields under the hills, in bands
        for x in range(W):
            band = (y - HORIZON) // 6
            c = [(214, 214, 150), (196, 206, 134), (222, 206, 140), (184, 198, 128), (170, 190, 120), (156, 182, 112), (146, 174, 108)][min(6, band)]
            if (y - HORIZON) % 6 == 0:
                c = mix(c, (150, 170, 110), .5)                     # a hedge line between fields
            p[x, y] = rgba(c)
    rnd = random.Random(3)
    for cx, cy, ln in ((120, 96, 46), (30, 120, 36), (160, 150, 30), (84, 60, 40)):   # long clouds, lit pink underneath
        for i in range(ln):
            for dy in range(3):
                x, y = cx - ln // 2 + i, cy + dy - (1 if 6 < i < ln - 6 else 0)
                if 0 <= x < W and (dy < 2 or 4 < i < ln - 5):
                    p[x, y] = rgba((255, 236, 236) if dy == 0 else (250, 196, 206) if dy == 1 else (236, 170, 190))
    return img


# ------------------------------------------------------------------ far: towers in the haze, hills, mountains
def far(length=1000, h=110):
    img = Image.new("RGBA", (length, h), (0, 0, 0, 0))
    p = img.load()
    rnd = random.Random(5)
    top = [h] * length
    x = 0
    while x < 330:                                                 # the city's towers
        bw, bh = rnd.randint(8, 18), rnd.randint(22, 64) if x < 260 else rnd.randint(10, 26)
        for xx in range(x, min(length, x + bw)):
            top[xx] = min(top[xx], h - bh)
        x += bw + rnd.randint(-2, 3)
    for xx in range(length):                                       # hills, rising into mountains
        f = max(0, min(1, (xx - 240) / 500))
        hill = 14 + 8 * math.sin(xx / 37) + 5 * math.sin(xx / 13 + 1)
        mtn = 30 + 26 * f + 16 * math.sin(xx / 61) + 9 * abs(math.sin(xx / 23)) - 4 * math.cos(xx / 9)
        top[xx] = min(top[xx], int(h - (hill * (1 - f) + mtn * f) * min(1, max(0, (xx - 200) / 120))) if xx > 200 else top[xx])
    for xx in range(length):
        for y in range(top[xx], h):
            mountain = xx > 420
            k = 0 if y < top[xx] + 2 else 1 if y < h - 12 else 2
            f = max(0, min(1, (xx - 360) / 160))                       # the hills turn blue as they become mountains
            col = mix(HAZE[k], MOUNT[k], f)
            if mountain and y - top[xx] < 3 and xx > 640 and (h - top[xx]) > 58:
                col = (246, 236, 246)                              # snow on the tops
            if xx < 330 and k and xx % 3 == 1 and y % 4 == 1 and y < h - 6 and (xx * 31 + y * 17) % 7 < 2:
                col = mix(LIT, col, .35)                           # lit windows, far off
            p[xx, y] = rgba(col)
    for xx in range(560, length, 3):                               # a fringe of pines on the foothills
        ph = 5 + (xx * 7) % 5
        for i in range(ph):
            for dx in range(-(i // 2), i // 2 + 1):
                x, y = xx + dx, h - 18 + i - ph + (xx % 4)
                if 0 <= x < length and 0 <= y < h:
                    p[x, y] = rgba(PINE_BACK[1] if dx <= 0 else PINE_BACK[2])
    for xx in range(length):
        for y in range(h - 18 + (xx % 4) + 2, h):
            if xx > 540:
                p[xx, y] = rgba(PINE_BACK[2])
    return img


# ------------------------------------------------------------------ mid: streets, fields, forest
def building(img, x, base, w, h, kind, rnd):
    s = Sprite(w, h + 6)
    body = {"brick": BRICK, "stone": STONE, "slate": SLATE}[kind]
    s.box(0, 6, w - 1, h + 5, lambda xx, yy: body[0] if xx < 2 else body[1] if xx < w - 3 else body[2], OUT)
    s.box(-1 if False else 0, 3, w - 1, 6, lambda xx, yy: body[2], OUT)                       # parapet
    for wy in range(10, h - 8, 10):                                                           # windows, some lit
        for wx in range(3, w - 5, 7):
            lit = rnd.random() < .35
            s.box(wx, wy, wx + 3, wy + 5, lambda xx, yy, lit=lit: LIT if lit else (150, 170, 210) if yy < wy + 2 else (120, 140, 186), OUT)
    dx = w // 2 - 3                                                                            # a shop at the bottom
    if rnd.random() < .6:
        aw = rnd.choice([(240, 130, 150), (130, 190, 170), (240, 200, 110)])
        s.box(1, h - 10, w - 2, h - 7, lambda xx, yy: aw if (xx // 3) % 2 else (255, 250, 240), OUT)
        s.box(3, h - 6, w - 4, h + 5, lambda xx, yy: (200, 220, 240) if yy < h else (150, 170, 200), OUT)
    else:
        s.box(dx, h - 4, dx + 6, h + 5, lambda xx, yy: (120, 90, 90), OUT)
    img.alpha_composite(s.img, (x, base - h - 6))


def tree(img, x, base, r, cols=HEDGE):
    s = Sprite(r * 2 + 3, r * 2 + 8)
    s.box(r, r * 2 - 2, r + 2, r * 2 + 7, lambda xx, yy: (140, 100, 80), (80, 56, 50))
    s.part(lambda xx, yy: (xx - r - 1) ** 2 + (yy - r) ** 2 <= r * r, lambda xx, yy: cols[0] if xx + yy < r * 1.6 else cols[1], cols[2])
    img.alpha_composite(s.img, (x - r - 1, base - r * 2 - 8))


def pine(img, x, base, h, cols=PINE):
    w = max(7, int(h * .5)) | 1
    s = Sprite(w, h)
    c = w // 2
    s.box(c - 1, h - 5, c + 1, h - 1, lambda xx, yy: (120, 86, 70), (70, 50, 46))

    def inside(xx, yy):
        if yy > h - 4:
            return False
        tier = (yy % max(4, h // 5))
        half = (yy / (h - 4)) * (w / 2) * (.75 + .25 * tier / max(4, h // 5))
        return abs(xx - c) <= half + .3
    s.part(inside, lambda xx, yy: cols[0] if xx < c - 1 and yy % 5 < 2 else cols[1] if xx <= c else cols[2], cols[3])
    img.alpha_composite(s.img, (x - c, base - h))


def barn(img, x, base):
    w, h = 34, 30
    s = Sprite(w, h)
    s.part(lambda xx, yy: yy >= 10 or abs(xx - w / 2 + .5) <= yy * 1.7, lambda xx, yy: (214, 90, 90) if xx < w - 6 else (180, 70, 76), (110, 44, 56))
    s.part(lambda xx, yy: yy <= 11 and abs(xx - w / 2 + .5) <= yy * 1.7 + 1 and abs(xx - w / 2 + .5) >= yy * 1.7 - 1.5, lambda xx, yy: (250, 246, 236), (110, 44, 56))
    s.box(11, 16, w - 12, h - 1, lambda xx, yy: (250, 246, 236) if (xx - 11) in (0, w - 24) or (xx - yy) % 6 == 0 or (xx + yy) % 6 == 0 else (196, 76, 82), (110, 44, 56))
    img.alpha_composite(s.img, (x, base - h))


def windmill(img, x, base):
    w, h = 24, 44
    s = Sprite(w, h)
    s.part(lambda xx, yy: 14 <= yy <= h - 1 and abs(xx - 11.5) <= 3 + (yy - 14) * .12, lambda xx, yy: STONE[0] if xx < 12 else STONE[1], OUT)
    s.part(lambda xx, yy: 10 <= yy <= 15 and abs(xx - 11.5) <= 4, lambda xx, yy: (200, 110, 100), OUT)
    for a in (0.4, 0.4 + math.pi / 2, 0.4 + math.pi, 0.4 + 3 * math.pi / 2):     # sails
        for t in range(2, 11):
            for o in (-1, 0, 1):
                xx = 11.5 + math.cos(a) * t - math.sin(a) * o
                yy = 13 + math.sin(a) * t + math.cos(a) * o
                s.put(round(xx), round(yy), (250, 246, 236) if o else (180, 150, 130))
    s.box(10, h - 7, 13, h - 1, lambda xx, yy: (120, 90, 90), OUT)
    img.alpha_composite(s.img, (x, base - h))


def bale(img, x, base):
    s = Sprite(12, 10)
    s.part(lambda xx, yy: (xx - 5.5) ** 2 / 36 + (yy - 4.5) ** 2 / 25 <= 1, lambda xx, yy: (246, 214, 130) if (xx + yy) % 3 else (226, 186, 100), (150, 110, 60))
    img.alpha_composite(s.img, (x, base - 10))


def fence(img, x0, x1, base):
    p = img.load()
    for x in range(x0, x1):
        for y in (base - 7, base - 4):
            p[x, y] = rgba((230, 206, 170) if y == base - 7 else (206, 180, 146))
        if (x - x0) % 9 == 0:
            for y in range(base - 9, base):
                p[x, y] = rgba((206, 180, 146))
                p[x + 1, y] = rgba((170, 140, 116))


def sign(img, x, base, text_px):
    s = Sprite(26, 22)
    s.box(11, 8, 13, 21, lambda xx, yy: (150, 110, 84), (80, 56, 50))
    s.part(lambda xx, yy: 0 <= xx <= 22 and 1 <= yy <= 9 or (xx > 22 and abs(yy - 5) <= 25 - xx), lambda xx, yy: (240, 220, 180), (110, 80, 60))
    for xx, yy in text_px:
        s.put(xx, yy, (110, 80, 60))
    img.alpha_composite(s.img, (x, base - 22))


def mid(length=2000, h=140):
    img = Image.new("RGBA", (length, h), (0, 0, 0, 0))
    rnd = random.Random(8)
    base = h - 2
    # the city: a row of buildings and the odd street tree
    x = -6
    while x < 470:
        w = rnd.randint(24, 40)
        bh = rnd.randint(46, 96) if x < 360 else rnd.randint(30, 50)
        building(img, x, base, w, bh, rnd.choice(["brick", "stone", "slate", "brick"]), rnd)
        x += w + rnd.choice([0, 0, 2, 8])
        if rnd.random() < .3:
            tree(img, x - 2, base + 1, 6)
    # the outskirts: houses with pitched roofs and gardens
    while x < 700:
        w = rnd.randint(22, 30)
        s = Sprite(w + 4, 40)
        body = rnd.choice([STONE, BRICK, ((236, 230, 246), (214, 206, 230), (186, 178, 206))])
        s.box(2, 18, w + 1, 39, lambda xx, yy, b=body: b[0] if xx < 4 else b[1], OUT)
        s.part(lambda xx, yy: 6 <= yy <= 18 and abs(xx - (w + 3) / 2) <= (yy - 6) * 1.25 + 1, lambda xx, yy: SLATE[1] if xx < (w + 3) / 2 else SLATE[2], OUT)
        s.box(6, 24, 10, 29, lambda xx, yy: LIT, OUT)
        s.box(w - 7, 24, w - 3, 29, lambda xx, yy: (150, 170, 210), OUT)
        s.box(w // 2, 31, w // 2 + 4, 39, lambda xx, yy: (200, 110, 110), OUT)
        img.alpha_composite(s.img, (x, base - 39))
        x += w + 6
        tree(img, x + 4, base + 1, rnd.randint(6, 9))
        x += 14
    # the fields: hedgerows, a fence, a barn, bales, a windmill, a few round trees
    p = img.load()
    for xx in range(700, 1320):
        hh = 5 + int(3 * abs(math.sin(xx / 7)) + 2 * math.sin(xx / 3.1))
        for y in range(base - hh, base + 1):
            p[xx, y] = rgba(HEDGE[0] if y < base - hh + 2 else HEDGE[1] if y < base - 2 else HEDGE[2])
    tree(img, 740, base - 4, 11)
    fence(img, 760, 880, base)
    barn(img, 900, base - 2)
    for bx in (950, 968, 1040, 1058, 1076):
        bale(img, bx, base - 1)
    tree(img, 1000, base - 4, 14)
    windmill(img, 1110, base - 3)
    fence(img, 1150, 1270, base)
    tree(img, 1196, base - 4, 9)
    # the forest: pines, a back row and a front row, ever taller; a sign to Whisperwood
    for xx in range(1260, length, 7):
        f = min(1, (xx - 1260) / 400)
        if rnd.random() < .25 + .7 * f:
            pine(img, xx + rnd.randint(-2, 2), base - 6, int(28 + 50 * f * rnd.uniform(.7, 1)), PINE_BACK + [PINE_BACK[2]])
    for xx in range(1290, length, 11):
        f = min(1, (xx - 1290) / 400)
        if rnd.random() < .3 + .65 * f:
            pine(img, xx + rnd.randint(-3, 3), base + 1, int(24 + 60 * f * rnd.uniform(.6, 1)))
    W_ = [(3, 3), (3, 4), (3, 5), (4, 6), (5, 5), (6, 6), (7, 5), (7, 4), (7, 3), (9, 3), (9, 4), (9, 5), (9, 6), (10, 4), (11, 4), (11, 3),
          (11, 5), (11, 6), (13, 3), (13, 4), (13, 5), (13, 6), (15, 3), (16, 3), (15, 4), (15, 5), (16, 5), (15, 6), (16, 6), (18, 3), (18, 4), (18, 5), (19, 6), (20, 6)]
    sign(img, 1560, base + 1, W_)
    return img


# ------------------------------------------------------------------ the road, a tile that repeats
def road(w=96, h=52):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    p = img.load()
    for y in range(h):
        for x in range(w):
            if y < 6:
                c = GRASS[1] if y > 1 or (x * 5) % 7 < 4 else GRASS[0]
            elif y < 8:
                c = (210, 200, 186)                                 # the kerb
            elif y < 34:
                c = ROAD[0] if y < 10 else ROAD[1]
                if (x * 13 + y * 7) % 31 == 0:
                    c = ROAD[2]
                if y in (20, 21) and (x % 24) < 12:
                    c = (250, 244, 226)                             # the dashes down the middle
            elif y < 36:
                c = (210, 200, 186)
            else:
                c = GRASS[1] if y < 40 else GRASS[2]
                if (x * 7 + y * 3) % 23 == 0:
                    c = GRASS[0]
                if y > 38 and (x * 11 + y) % 29 == 0:
                    c = (255, 210, 226)                             # a daisy or two
            p[x, y] = rgba(c)
    return img


def foreground():
    """Below the road: grass, darkening down to the bottom of the screen
    (where the words go)."""
    img = Image.new("RGBA", (W, H - (ROAD_Y + 52)), (0, 0, 0, 0))
    p = img.load()
    for y in range(img.height):
        k = min(1, y / 60)
        for x in range(W):
            c = mix(GRASS[2], (40, 52, 60), round(k * 4) / 4)
            if (x * 7 + y * 13) % 29 == 0 and y < 40:
                c = mix(c, GRASS[1], .6)
            p[x, y] = rgba(c)
    return img


# ------------------------------------------------------------------ her car
MINT = [(196, 236, 222), (160, 216, 198), (126, 190, 176), (96, 156, 150)]
MINT_OUT = (48, 88, 92)
CREAM = [(255, 250, 236), (240, 230, 210)]
GLASS = [(206, 228, 246), (170, 200, 230)]
GREY_PUP = [(226, 226, 234), (192, 192, 206), (130, 130, 150), (84, 84, 104)]
BLONDE_PUP = [(252, 234, 190), (238, 204, 146), (196, 150, 100), (126, 90, 64)]


# The pups' heads, facing right, by hand: o outline, a light, b shade, c ear,
# e eye, n nose, t tongue, p the grey pup's bow. Ears hang, or stream back in the wind.
HEAD = ["....pp....",
        "...oaaoo..",
        "..oaaaaao.",
        ".caaaaaeao",
        "ccaaaaaaan",
        "ccabaaaaao",
        ".cbbbbbato",
        "..ccbbbo..",
        "...ccc...."]
HEAD_WIND = ["....pp....",
             "cc.oaaoo..",
             ".ccaaaaao.",
             "..caaaaeao",
             "..aaaaaaan",
             ".oabaaaaao",
             ".obbbbbato",
             "..obbbbo..",
             "...ooo...."]


def car(frame=0, packed=True, pups=True):
    """A little round mint hatchback seen from the side, facing right."""
    w, h = 62, 52
    s = Sprite(w, h)
    lift = 1 if frame else 0                                        # the body bobs on its springs
    by = 24 - lift

    def body(x, y):
        if y < by + 2 or y > by + 20 or x < 3 or x > w - 3:
            return False
        if y < by + 9 and x > 47:                                  # the bonnet slopes down
            return y >= by + 2 + (x - 47) * .55
        return not (x < 6 and y < by + 4)
    s.part(body, lambda x, y: MINT[0] if y < by + 6 else MINT[1] if y < by + 15 else MINT[2], MINT_OUT)

    def cab(x, y):
        return by - 7 <= y <= by + 3 and 7 <= x <= 47 and not (y < by - 4 and (x < 10 or x > 43)) and not (y < by - 1 and x > 45)
    s.part(cab, lambda x, y: CREAM[0] if y < by - 4 else CREAM[1], MINT_OUT)
    s.box(10, by - 4, 22, by + 3, lambda x, y: GLASS[0] if (x - y) % 7 else GLASS[1], MINT_OUT)          # the pups' window
    s.box(25, by - 4, 41, by + 3, lambda x, y: GLASS[0] if (x - y) % 9 else GLASS[1], MINT_OUT)          # hers
    s.box(4, by - 1, 7, by + 4, lambda x, y: GLASS[1], MINT_OUT)                                          # the hatch
    s.box(23, by - 3, 23, by + 12, lambda x, y: MINT[3], MINT[3])                                        # the door line
    s.box(43, by - 4, 44, by + 3, lambda x, y: CREAM[1], MINT_OUT)
    s.box(17, by + 7, 20, by + 7, lambda x, y: MINT[3], MINT[3])                                         # door handles
    s.box(36, by + 7, 39, by + 7, lambda x, y: MINT[3], MINT[3])
    s.box(w - 4, by + 7, w - 3, by + 10, lambda x, y: (255, 246, 200), (150, 120, 70))                   # a headlight
    s.box(2, by + 6, 3, by + 9, lambda x, y: (240, 110, 120), (140, 60, 70))                             # a tail light
    s.box(1, by + 15, w - 2, by + 17, lambda x, y: (220, 226, 232), (110, 116, 130))                     # the bumper line
    for wx in (13, 47):                                                                                    # wheels
        cy = by + 20 + lift
        s.part(lambda x, y, wx=wx: (x - wx) ** 2 + (y - cy) ** 2 <= 30, lambda x, y: (60, 56, 72), (30, 28, 40))
        s.part(lambda x, y, wx=wx: (x - wx) ** 2 + (y - cy) ** 2 <= 6, lambda x, y: (214, 214, 226), (120, 120, 140))
        s.put(wx + (1 if frame else -1), cy, (120, 120, 140))
    if packed:
        # the roof rack: two boxes, a rolled rug and the plant from the flat
        s.box(9, by - 9, 44, by - 8, lambda x, y: (90, 90, 104), (60, 60, 74))
        s.box(11, by - 17, 22, by - 10, lambda x, y: CB.CARD[0] if y < by - 15 else CB.CARD[1], CB.CARD_OUT)
        s.box(16, by - 16, 17, by - 10, lambda x, y: CB.PINK[1], CB.PINK[2])
        s.box(23, by - 14, 34, by - 10, lambda x, y: CB.CARD[1] if x < 32 else CB.CARD[2], CB.CARD_OUT)
        s.box(28, by - 14, 29, by - 10, lambda x, y: CB.BLUE[1], CB.BLUE[2])
        s.part(lambda x, y: 35 <= x <= 43 and by - 13 <= y <= by - 10, lambda x, y: (246, 214, 130) if (x // 2) % 2 else (226, 186, 96), (150, 110, 60))
        s.box(13, by - 18, 14, by - 9, lambda x, y: (240, 110, 130), (150, 60, 80))                       # straps
        s.box(30, by - 15, 31, by - 9, lambda x, y: (240, 110, 130), (150, 60, 80))
        s.box(24, by - 18, 28, by - 15, lambda x, y: CB.COPPER[1], CB.COPPER[3])                          # the plant, in its pot
        s.part(lambda x, y: ((x - 26) / 4.2) ** 2 + ((y - (by - 21)) / 3.2) ** 2 <= 1 and not (y < by - 22 and (x + y) % 3 == 0),
               lambda x, y: CB.LEAF[0] if x < 26 and y < by - 21 else CB.LEAF[1], CB.LEAF[3])                  # a bushy little fern
    if pups:
        def head(x0, y0, pal, wind, bow):
            rows = HEAD_WIND if wind else HEAD
            col = {"o": pal[3], "a": pal[0], "b": pal[1], "c": pal[2], "e": (40, 30, 40), "n": (40, 30, 40), "t": (240, 120, 140),
                   "p": (240, 120, 160) if bow else None}
            for j, row in enumerate(rows):
                for i, ch in enumerate(row):
                    if ch != "." and col.get(ch):
                        s.put(x0 + i, y0 + j, col[ch])
        head(8, by - 3, BLONDE_PUP, False, False)                       # the blonde one inside, looking out
        head(18, by - 7 - lift, GREY_PUP, True, True)                   # the grey one leaning right out, ears flying
        if not frame:                                                   # the ears flap: up one frame, down the next
            s.put(18, by - 6, GREY_PUP[2]); s.put(19, by - 6, GREY_PUP[3])
        # Queso in the hatch window, unimpressed
        for x, y in ((5, by + 1), (6, by + 1), (5, by + 2), (6, by + 2)):
            s.put(x, y, (255, 252, 248))
        s.put(5, by, (255, 252, 248)); s.put(6, by, (246, 200, 146)); s.put(6, by + 2, (62, 78, 112))
    return s.img


def build():
    imgs = {"sky": sky(), "far": far(), "mid": mid(), "road": road(), "fore": foreground()}
    for f in (0, 1):
        imgs[f"car{f}"] = car(f)
    imgs["car_parked"] = car(0, packed=True, pups=False)
    info = {"horizon": HORIZON, "midBase": MID_BASE, "roadY": ROAD_Y,
            # the driver's window in the car, where the game draws her: x0, y0, x1, y1 (frame 0; frame 1 is a pixel higher)
            "driver": [25, 20, 41, 27], "carSize": list(imgs["car0"].size)}
    return imgs, info


if __name__ == "__main__":
    import sys
    from pixel import zoom
    imgs, info = build()
    out = imgs["sky"].copy()
    off = int(sys.argv[2]) if len(sys.argv) > 2 else 0
    fo = int(off * .3)
    out.alpha_composite(imgs["far"].crop((fo, 0, fo + W, imgs["far"].height)), (0, HORIZON - imgs["far"].height))
    out.alpha_composite(imgs["mid"].crop((off, 0, off + W, imgs["mid"].height)), (0, MID_BASE - imgs["mid"].height))
    for x in range(-((off * 2) % 96), W, 96):
        out.alpha_composite(imgs["road"], (x, ROAD_Y)) if x >= 0 else out.alpha_composite(imgs["road"].crop((-x, 0, 96, 52)), (0, ROAD_Y))
    out.alpha_composite(imgs["fore"], (0, ROAD_Y + 52))
    out.alpha_composite(imgs["car0"], (66, ROAD_Y + 22 - 48))
    zoom(out, 3).save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/drive.png")
