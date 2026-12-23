"""Each rescue's backdrop (closeups.py) carried on past its own edges, so it fills any phone:
the same place, with more of its sky or treetops above and more of its ground below. The
puzzle's own part of it stays exactly as it was, pixel for pixel, in the middle.

    python3 -m world.closeup_edges out.png     a sheet of them all, to look at (closeups.py exports them)
"""
import math
import random
import sys

import numpy as np
from PIL import Image

from world import closeups as C

BW, BH, OX, OY = 128, 250, 16, 52                                   # the whole picture, and where the puzzle's part sits in it
DOWN = BH - OY                                                      # from the top of the puzzle's part to the bottom
SCENES = ["cu_meadow", "cu_oak", "cu_pond", "cu_pine", "cu_wood", "cu_hollow", "cu_crag", "cu_marsh_grass", "cu_marsh_mud", "cu_marsh_pool", "cu_starry",
          "cu_hollows", "cu_cove", "cu_ferns", "cu_ridge", "cu_warren", "cu_frost", "cu_ember", "cu_springs", "cu_earth", "cu_yard"]


def quilt(src, w, h, seed, left=None, block=22, lap=7):
    """More of a piece of ground: patches of the real thing laid over each other, cut along
    the line where they already match, so there's no seam. top: what it carries on from."""
    s = np.asarray(src.convert("RGB")).astype(int); r = random.Random(seed)
    H, W = s.shape[:2]; step = block - lap
    out = np.zeros((h + block, w + block, 3), int); done = np.zeros((h + block, w + block), bool)
    if left is not None:                                            # (a strip along the top that's already there)
        t = np.asarray(left.convert("RGB")).astype(int); out[:t.shape[0], :t.shape[1]] = t; done[:t.shape[0], :t.shape[1]] = True
    for y in range(0, h, step):
        for x in range(0, w, step):
            o, d = out[y:y + block, x:x + block], done[y:y + block, x:x + block]
            best = None
            for _ in range(140):
                a, b = r.randrange(0, H - block + 1), r.randrange(0, W - block + 1)
                p = s[a:a + block, b:b + block]; e = (((p - o) ** 2).sum(2) * d).sum()
                if best is None or e < best[0]:
                    best = (e, p)
            p = best[1]; e = ((p - o) ** 2).sum(2); keep = np.zeros((block, block), bool)
            if d[0].any() and y:                                    # the cut along the top
                c = e[:lap].T.copy().astype(float)
                for i in range(1, block):
                    q = np.pad(c[i - 1], 1, constant_values=1e18); c[i] += np.minimum(np.minimum(q[:-2], q[1:-1]), q[2:])
                j = int(c[-1].argmin())
                for i in range(block - 1, -1, -1):
                    keep[:j, i] = True
                    if i:
                        lo = max(0, j - 1); j = lo + int(c[i - 1][lo:j + 2].argmin())
            if x:                                                   # and down the side
                c = e[:, :lap].copy().astype(float)
                for i in range(1, block):
                    q = np.pad(c[i - 1], 1, constant_values=1e18); c[i] += np.minimum(np.minimum(q[:-2], q[1:-1]), q[2:])
                j = int(c[-1].argmin())
                for i in range(block - 1, -1, -1):
                    keep[i, :j] = True
                    if i:
                        lo = max(0, j - 1); j = lo + int(c[i - 1][lo:j + 2].argmin())
            m = ~(keep & d); o[m] = p[m]; d[:] = True
    return Image.fromarray(out[:h, :w].astype(np.uint8)).convert("RGBA")


def grass(zid, box, w, h, seed):
    return quilt(C.zone(zid)["_ground"].crop(box), w, h, seed)


def sky(row, w, h, seed, puffs=((24, 26, 1.1), (88, 12, .8)), deep=((40, .97), (22, .94))):
    """The sky, higher up: a touch deeper in bands, with a cloud or two."""
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):
        k = 1
        for at, v in deep:
            if y < at - (seed + y) % 2:
                k = v
        for x in range(w):
            c = row[x % len(row)]; kk = k
            px[x, y] = (int(c[0] * (2 * kk - 1)), int(c[1] * kk), int(c[2] * (1 + kk) / 2), 255)
    for cx, cy, s in puffs:
        for y in range(-6, 3):
            for x in range(-18, 19):
                if ((x / 15 / s) ** 2 + (y / 3.2 / s) ** 2 < 1 or ((x - 4) / 7 / s) ** 2 + ((y + 3) / 4 / s) ** 2 < 1 or ((x + 5) / 5 / s) ** 2 + ((y + 1.6) / 3 / s) ** 2 < 1) and y < 2 and 0 <= cx + x < w and 0 <= cy + y < h:
                    px[cx + x, cy + y] = (255, 255, 255, 255) if y < 1 else (236, 246, 250, 255)
    return im


def canopy(im, zid, names, lines, tint=None, keep=.7, dark=(30, 74, 70), top=0):
    """Rows of the place's own trees, the back ones first; dark between them. lines: (base, gap, first)."""
    z = C.zone(zid); px = im.load()
    for y in range(top, max(0, lines[-1][0] - 12)):
        for x in range(im.width):
            px[x, y] = dark + (255,)
    i = 0
    for base, gap, x0 in lines:
        for x in range(x0, im.width + 30, gap):
            p = C.part(z, names[i % len(names)], flip=i % 3 == 1); i += 1
            if tint:
                p = C.night(p, tint, keep)
            C.paste(im, p, x - p.width // 2, base + (i * 5 % 4) - p.height + 1)


MEADOW, WOODS = ["tree26", "tree20", "tree23", "tree4", "tree8", "tree14"], ["tree371", "tree332", "tree315", "tree335", "tree363", "tree361"]


def column(im, up, down):
    """above, the puzzle's part, and below, all one picture; and a little more of it to each side."""
    w = im.width; out = Image.new("RGBA", (w, BH))
    out.paste(down.crop((0, 0, w, DOWN)), (0, OY)); out.paste(up, (0, 0)); out.paste(im, (0, OY))
    o = (BW - w) // 2; full = Image.new("RGBA", (BW, BH)); full.paste(out, (OX, 0))
    full.paste(out.crop((0, 0, OX, BH)).transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
    r = BW - OX - w
    full.paste(out.crop((w - r, 0, w, BH)).transpose(Image.FLIP_LEFT_RIGHT), (OX + w, 0))
    return full


def wide(im, zid, box, seed, tree_line=None, names=MEADOW, tint=None, ground=None):
    """A puzzle on open grass: more grass all round it, and trees along the top."""
    full = Image.new("RGBA", (BW, BH)); g = ground or grass(zid, box, BW, BH, seed)
    full.paste(g, (0, 0))
    return full


def rowof(im, y=0):
    return [im.getpixel((x, y))[:3] for x in range(im.width)]


def meadow(im):
    z = C.zone("meadow"); full = grass("meadow", (104, 40, 268, 150), BW, BH, 3)
    full.paste(z["_ground"].crop((134, 0, 134 + BW, 126)), (0, OY - 22))
    canopy(full, "meadow", MEADOW, [(20, 31, 6), (OY - 14, 33, -8)])
    full.paste(im, (OX, OY))
    C.put(full, z, "bush2", OX + 3, OY + 97); C.put(full, z, "bush4", OX + 94, OY + 99, flip=True)
    for n, x, b, f in (("tallf3", 34, OY + 126, 0), ("shrooms_pink", 98, OY + 136, 0), ("bush4", 8, OY + 142, 0)):
        if n in z["sprites"]:
            C.put(full, z, n, x, b, bool(f))
    return full


def oak(im):
    z = C.zone("whisperwood")
    full = C.glade(grass("whisperwood", (30, 170, 172, 330), BW, BH, 5))
    canopy(full, "whisperwood", WOODS, [(24, 30, 0), (OY - 6, 34, 14)], (150, 176, 196), .7, (24, 34, 58))
    big = C.night(C.part(z, "oak"), (150, 176, 196), .7); C.paste(full, big, OX + 48 - big.width // 2, OY + 34 - big.height + 1)
    full.paste(im, (OX, OY))
    for n, x, b, f in (("bush3", 1, 34, 0), ("bush5", 95, 36, 1)):   # (whole, where the puzzle's part cuts them off)
        p = C.night(C.part(z, n, bool(f)), (112, 140, 176), .7); C.paste(full, p, OX + x - p.width // 2, OY + b - p.height + 1)
    for n, x, b in (("bigfern1", 6, OY + 74), ("bigfern3", 120, OY + 88), ("bush3", 112, OY + 132), ("bigfern1", 22, OY + 128), ("flowers_b1", 66, OY + 118)):
        if n in z["sprites"]:
            p = C.night(C.part(z, n), (112, 140, 176) if n[0] == "b" else (150, 150, 200), .7); C.paste(full, p, x - p.width // 2, b - p.height + 1)
    return full


def pond(im):
    lite = im.getpixel((2, 60))[:3]; w = im.width
    down = Image.new("RGBA", (w, DOWN), lite + (255,)); down.paste(im, (0, 0))
    g = C.zone("town")["_ground"]
    for (sx, sy), (x, y) in {(110, 675): (22, 122), (170, 679): (66, 131), (150, 715): (40, 152), (110, 676): (84, 160)}.items():
        down.alpha_composite(C.lily(g, sx, sy), (x, y))
    px = down.load(); r = random.Random(4)
    for _ in range(16):                                              # a glint here and there
        x, y = r.randrange(2, w - 12), r.randrange(112, DOWN - 2)
        for i in range(r.randint(4, 9)):
            if px[x + i, y][:3] == lite: px[x + i, y] = (142, 204, 226, 255)
    up = grass("meadow", (150, 40, 268, 100), w, OY + 6, 9); more = up.crop((0, OY, w, OY + 6))
    canopy(up, "meadow", MEADOW, [(12, 29, 4), (OY - 16, 34, -6)])
    full = column(im, up.crop((0, 0, w, OY)), down); px = full.load(); q = more.load()
    for y in range(6):                                               # the grass, joined up
        for x in range(w):
            if im.getpixel((x, y))[1] > 150 and (x * 7 + y * 13 + x * y % 5) % 6 > y: px[OX + x, OY + y] = q[x, y]
    for y in range(OY + 25, BH):                                     # and open water to each side of the deep part
        for x in [*range(OX - 1), *range(OX + w, BW)]:
            if px[x, y][:3] not in (lite, (142, 204, 226)) and y < OY + 112: px[x, y] = lite + (255,)
    C.put(full, C.zone("town"), "bush2", OX + 45, OY + 15)            # (the bush on the bank, all of it)
    return full


def pine(im):
    row = rowof(im); up = Image.new("RGBA", (96, OY)); px = up.load(); z = C.zone("ridge")
    for y in range(OY):
        for x in range(96):
            px[x, y] = ((150, 192, 200) if y > 26 - y % 2 else (142, 184, 196)) + (255,)
    for n, x, b in (("pine15", 22, 50), ("pine34", 76, 44)):
        p = C.part(z, n); q = p.load()
        for j in range(p.height):
            for i in range(p.width):
                a = q[i, j]
                if a[3]: q[i, j] = tuple(int(v * .4 + m * .6) for v, m in zip(a[:3], (156, 196, 202))) + (255,)
        C.paste(up, p, x - p.width // 2, b - p.height + 1)
    px = up.load()
    for y in range(OY):                                              # its trunk, on up
        Y = y - OY
        for x in range(41, 55):
            c = C.BARK_K if x in (41, 54) else C.BARK_L if x < 45 else C.BARK_D if x > 49 else C.BARK_M
            if c != C.BARK_K and (x * 3 + Y // 4 * 5) % 11 == 0 and Y % 4: c = C.BARK_D
            px[x, y] = c + (255,)
    for i, b in ((4, 24),):                                          # one more bough, over their heads
        for x in range(96):
            y0 = b + abs(x - 48) // 22; depth = [7, 9, 6, 8, 5, 9, 7, 6][(x // 3 + i * 3) % 8] - (1 if x % 3 != 1 else 0)
            for y in range(y0 + 3, y0 + 3 + depth):
                k = y - y0 - 3; px[x, y] = (C.PINE_INK if k == depth - 1 else C.PINE_LIT if k < 2 and x % 5 else C.PINE_MID if k < 4 else C.PINE_DARK) + (255,)
            for k, c in enumerate((C.BARK_K, C.BARK_L, C.BARK_M, C.BARK_D)): px[x, y0 + k] = c + (255,)
    down = Image.new("RGBA", (96, DOWN)); down.paste(grass("ridge", (330, 412, 428, 556), 96, DOWN - 122, 6), (0, 122))
    return column(im, up, down)


def wood(im):
    full = grass("whisperwood", (300, 440, 440, 604), BW, BH, 21)
    canopy(full, "whisperwood", WOODS, [(8, 30, 2), (OY - 20, 34, -10)])
    z = C.zone("whisperwood")
    soften(full, im)
    for n, x, b in (("bigfern1", 6, OY + 40), ("bush3", 122, OY + 128), ("flowers_b1", 28, OY + 146), ("bigfern3", 120, OY + 66), ("bush5", 6, OY + 118)):
        if n in z["sprites"]: C.put(full, z, n, x, b)
    return full


def hollow(im):
    full = grass("meadow", (104, 40, 268, 150), BW, BH, 11)
    canopy(full, "meadow", MEADOW, [(8, 31, 2), (OY - 20, 33, -8)])
    z = C.zone("meadow"); soften(full, im)
    for n, x, b in (("bush2", 4, OY + 108), ("bush4", 124, OY + 124), ("tallf3", 34, OY + 140), ("shrooms_pink", 96, OY + 146)):
        if n in z["sprites"]: C.put(full, z, n, x, b)
    return full


def soften(full, im, m=5):
    """Set the puzzle's part down on more of the same ground, its edge broken up so it doesn't show."""
    a, b = full.load(), im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            d = min(x, y, w - 1 - x, h - 1 - y)
            if d >= m or (x * 7 + y * 13 + x * y % 5) % m <= d:
                a[OX + x, OY + y] = b[x, y]


def crag(im):
    up = sky([(150, 192, 200)], 96, OY, 3, ((24, 40, .9), (74, 26, 1.1), (34, 12, .8)))
    down = Image.new("RGBA", (96, DOWN)); down.paste(grass("ridge", (330, 412, 428, 556), 96, DOWN - 114, 8), (0, 114))
    full = column(im, up, down); z = C.zone("ridge")
    for n, x, b in (("bush2", 112, OY + 146), ("rock", 28, OY + 138)):
        if n in z["sprites"]: C.put(full, z, n, x, b)
    return full


def marsh(kind):
    def make(im):
        full = column(im, sky([(206, 230, 226)], 96, OY, 5, ((26, 30, .9), (76, 14, .7))), C.marsh(kind, DOWN)); px = full.load()
        for y in range(OY + 40, BH) if kind == "mud" else ():         # (no more mud to each side of it)
            for x in [*range(OX), *range(OX + im.width, BW)]:
                c = px[x, y][:3]
                if c[0] > c[1] or c == (104, 144, 84): px[x, y] = (142, 192, 104, 255)
        return full
    return make


def starry(im):
    up = Image.new("RGBA", (96, OY), (26, 28, 62, 255)); px = up.load(); r = random.Random(3)
    for y in range(24):
        for x in range(96):
            if y < 12 or (x + y) % 2 == 0: px[x, y] = (22, 24, 54, 255)
    for _ in range(26):
        px[r.randrange(1, 95), r.randrange(1, OY)] = r.choice([(108, 118, 170), (90, 100, 152), (132, 140, 188)]) + (255,)
    full = column(im, up, C.starry(DOWN))
    a = full.crop((OX + 96, OY + 140, BW, OY + 178)); full.paste(a, (OX + 96, OY + 101))      # (one pool's enough)
    return full


def dim(im, y0, k0, k1):
    """Darker, the further up into the roof it goes."""
    px = im.load()
    for y in range(y0):
        k = k0 + (k1 - k0) * (y // 4 * 4) / y0
        for x in range(im.width):
            px[x, y] = tuple(int(v * k) for v in px[x, y][:3]) + (255,)
    return im


def hollows(im):
    up = C.rockface(96, 126, C.HOLLOWS, 7, up=OY).crop((0, 0, 96, OY)); dim(up, OY, .45, .7)
    down = C.hollows(DOWN); px = down.load(); r = random.Random(8)
    for y in range(126, DOWN):                                       # the ledge, getting darker as it comes towards her
        for x in range(96):
            n = r.random(); b = math.sin(x * .13 + 1.4 * math.sin(y * .1)) + math.sin(y * .16 - x * .05)
            c = C.MOSSY[2] if b > 1.3 else C.MOSSY[0] if b < -.9 else C.MOSSY[1]
            c = C.MOSSY[0] if y < 138 and (x * 7 + y * 11 + x * y % 5) % 12 > y - 127 else c
            px[x, y] = (C.MOSSY[3] if n < .02 else C.MOSSY[0] if n < .07 else c) + (255,)
    im = im.copy(); raw = C.rockface(96, 126, C.HOLLOWS, 7); q, p = raw.load(), im.load()
    for y in range(16):
        for x in range(96):
            k = 1 - .3 * max(0, 1 - y / 26) - .2 * max(0, abs(x - 48) - 34) / 14; p[x, y] = tuple(int(v * k) for v in q[x, y][:3]) + (255,)
    full = column(im, up, down)
    for x0 in range(0, BW, 26):                                      # moss off the roof, well out of the way
        C.moss(full, x0 + 6, 0, 16, 60 + x0, 1, 11)
    return full


def cove(im):
    full = column(im, sky([(178, 222, 240)], 96, OY, 2, ((70, 30, 1.1), (20, 14, .8))), C.cove(DOWN))
    full.paste(im.crop((20, 36, 36, 66)).transpose(Image.FLIP_LEFT_RIGHT), (0, OY + 36))      # (and one post)
    return full


def ferns(im):
    up = Image.new("RGBA", (96, OY)); px = up.load(); r = random.Random(6)
    for y in range(OY):
        for x in range(96):
            px[x, y] = (40, 74, 70, 255)
    for i in range(120):                                             # leaves on leaves, right over her head
        cx, cy, rad = r.uniform(-4, 100), r.uniform(-4, OY + 1), r.uniform(4, 7)
        for y in range(int(cy - rad), int(cy + rad) + 1):
            for x in range(int(cx - rad), int(cx + rad) + 1):
                if 0 <= x < 96 and 0 <= y < OY and math.hypot(x - cx, y - cy) < rad:
                    k = ((x - cx) * .5 + (y - cy)) / rad
                    px[x, y] = ((74, 122, 90) if k < -.62 and (x + y) % 3 else (58, 100, 80) if k < .2 else (48, 86, 76) if k < .7 else (40, 74, 70)) + (255,)
    return column(im, up, C.fernclearing(DOWN))


def ridge(im):
    return column(im, sky([(214, 222, 242)], 96, OY, 4, ((74, 32, 1), (22, 18, .8)), ((36, .985), (18, .97))), C.ridge(DOWN))


def soil(im):
    px = im.load()                                                   # darker, the deeper it goes
    for y in range(106, im.height):
        k = max(.6, 1 - (y - 106) // 6 * .035)
        for x in range(im.width): px[x, y] = tuple(int(v * k) for v in px[x, y][:3]) + (255,)
    return im


def warren(im):
    return column(im, sky([(190, 226, 244)], 96, OY, 1, ((60, 34, 1), (16, 16, .8))), soil(C.warren(DOWN)))


def frost(im):
    up = C.rockface(96, 134, C.FROST, 41, 17, up=OY).crop((0, 0, 96, OY)); dim(up, OY, .62, .95); px = up.load()
    for x in range(96):                                              # a ledge deep in snow, for the icicles to hang from
        t = OY - 7 + round(1.6 * math.sin(x * .17 + 1) + .8 * math.sin(x * .43))
        for y in range(t, OY):
            px[x, y] = (C.FROST[0] if y == OY - 1 else C.SNOW[1] if y == OY - 2 else C.SNOW[4] if y < t + 2 else C.SNOW[3] if y < t + 4 else C.SNOW[2]) + (255,)
    return column(im, up, C.frost(DOWN))


def ember(im):
    big = C.ember(DOWN, OY)
    return column(im, big.crop((0, 0, 96, OY)), big.crop((0, OY, 96, OY + DOWN)))


def springs(im):
    up = C.rockface(96, 138, C.CRYSTAL, 31, 15, up=OY).crop((0, 0, 96, OY)); dim(up, OY, .5, .96)
    for a in ((14, 30, 10, 4, 1, "v"), (74, 22, 12, 5, -1, "b"), (52, 40, 8, 4, 1, "p"), (90, 44, 9, 4, -1, "v")): C.shard(up, *a)
    down = C.rockface(96, DOWN, C.CRYSTAL, 31, 15); down.paste(C.springs(DOWN).crop((0, 0, 96, DOWN)), (0, 0))
    for a in ((12, 186, 13, 5, -1, "v"), (18, 187, 8, 4, 2, "p"), (82, 178, 12, 5, 1, "b"), (88, 179, 8, 4, 2, "v")): C.shard(down, *a)
    return column(im, up, down)


def earth(im):
    up = C.rockface(96, 122, C.WORKINGS, 23, 13, up=OY).crop((0, 0, 96, OY)); dim(up, OY, .5, 1); px = up.load()
    for x0 in (12, 82):                                              # the props, on up into the dark
        for y in range(OY):
            k = .5 + .5 * (y // 4 * 4) / OY
            for x in range(x0 - 4, x0 + 5):
                q = x - x0 + 4; c = C.TIMBER[0] if q in (0, 8) else C.TIMBER[3] if q == 1 else C.TIMBER[1] if ((y - OY) * 3 + q * 7) % 23 < 7 and q % 2 else C.TIMBER[2]
                px[x, y] = tuple(int(v * k) for v in c) + (255,)
    return column(im, up, C.earth(DOWN))


def yard(im):
    w = 96; z = C.zone("town")
    up = sky([(178, 222, 240)], BW, OY, 6, ((30, 14, 1), (100, 22, .8)))
    canopy_on = [(OY - 15, 30, 8)]
    for base, gap, x0 in canopy_on:                                  # treetops over the parapet
        for i, x in enumerate(range(x0, BW + 24, gap)):
            p = C.part(C.zone("meadow"), MEADOW[i % 6], flip=i % 2 == 1); C.paste(up, p, x - p.width // 2, base + i % 3 - p.height + 10)
    full = Image.new("RGBA", (BW, BH)); full.paste(up, (0, 0)); px = full.load()
    for y in range(OY - 22, OY + C.YY):                              # the bridge, on up to its coping, and on past the green each side
        for x in range(BW):
            Y, X = y - OY, x - OX
            if Y < -18: c = (236, 228, 216) if Y == -22 else (142, 128, 128) if Y == -19 or x % 15 == 14 else (214, 204, 194); px[x, y] = c + (255,); continue
            row = Y // 5; k = (X + row % 2 * 5) % 11
            c = (142, 128, 128) if Y % 5 == 4 or k == 10 else C.BRICK[(X + row % 2 * 5) // 11 * 3 % 3 if (row + (X + row % 2 * 5) // 11) % 3 else 1]
            if Y % 5 == 0 and k != 10: c = tuple(min(255, v + 14) for v in c)
            px[x, y] = c + (255,)
    full.paste(grass("whisperwood", (30, 170, 172, 330), BW, BH - OY - C.YY, 31), (0, OY + C.YY))
    full.paste(im, (OX, OY))
    for n, x, b in (("bush2", 8, OY + 142), ("bush4", 116, OY + 154), ("flowers_b1", 60, OY + 146)):
        zz = C.zone("meadow")
        if n in zz["sprites"]: C.put(full, zz, n, x, b)
    return full


MAKE = {"cu_meadow": meadow, "cu_oak": oak, "cu_pond": pond, "cu_pine": pine, "cu_wood": wood, "cu_hollow": hollow, "cu_crag": crag, "cu_marsh_grass": marsh("grass"),
        "cu_marsh_mud": marsh("mud"), "cu_marsh_pool": marsh("pool"), "cu_starry": starry, "cu_hollows": hollows, "cu_cove": cove, "cu_ferns": ferns, "cu_ridge": ridge,
        "cu_warren": warren, "cu_frost": frost, "cu_ember": ember, "cu_springs": springs, "cu_earth": earth, "cu_yard": yard}


def sheet(ims):
    """All of them, side by side; and where each one is."""
    out = Image.new("RGBA", ((BW + 1) * len(MAKE), BH), (0, 0, 0, 0)); at = {}
    for i, (n, f) in enumerate(MAKE.items()):
        im = f(ims[n].convert("RGBA")); assert im.size == (BW, BH), n
        out.paste(im, (i * (BW + 1), 0)); at[n] = (i * (BW + 1), 0, BW, BH)
    return out, at


if __name__ == "__main__":
    s, at = sheet(C.sprites())
    if len(sys.argv) > 1:
        s.save(sys.argv[1])
