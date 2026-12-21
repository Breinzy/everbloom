"""Art for the rescue puzzles (animal_rescue.md), a sheet of its own like the
brook's: game/zone/wild/rescue.png + rescue.json.

The bunny, caught in the old berry cage's ties (Clover Meadow):
  bunny_pinned[_l|_r]  ears pressed flat by the rope, teary; looking left or right
  bunny_ear[_l|_r]     one rope gone: one ear springs up, eyes open
  bunny_paw[_l|_r]     two gone: both ears up, a front paw out
  berry_posts          the old cage's two leaning posts and the heap of net at the
                       foot, with the hanging net gone (it's the four ties now,
                       drawn by the game so they can light up and fall away);
                       the posts stand taller than the net's, for a fourth knot
  tie_knot, tie_lit    a twist of twine round a post, and lit up
  bunny_ribbon[_w]     at the ranch: a loose gift ribbon round her (and wriggling)
  ribbon_loose         the ribbon left on the grass once she's hopped out

The owl's singing mushrooms, at the foot of the Old Oak (Whisperwood):
  song_<kind>[_lit|_down]  a cluster that rings a note when tapped, marked on its
                           big cap with one, two or three cream dots: red (low,
                           squat and wide), blue (middle), pink (high, tall and
                           slim). _lit: glowing as it sings; _down: squashed, as
                           it's tapped

    python3 tools/art/world/rescues.py [--preview out.png]
"""
import json
import math
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image

from pixel import check, render, zoom
from world.critters import BUNNY_PAL, bunny
from world import critters as CR
from world.paint import rgba
from world.town import Sprite, PLANK, PLANK_OUT
from world.meadow import NET_C
from world import forest as F
from world.fish import outline

TWINE = {"T": (214, 176, 118), "t": (176, 136, 88), "u": (240, 214, 160), "k": (92, 58, 40)}
LIT = {"T": (255, 226, 150), "t": (246, 190, 104), "u": (255, 250, 214), "k": (150, 92, 40)}
RIBBON = {"R": (246, 128, 168), "r": (214, 86, 132), "h": (255, 190, 214), "k": (0, 0, 0)}


def grid(rows):
    return [list(r) for r in rows]


def rows_of(g):
    return ["".join(r) for r in g]


# ------------------------------------------------------------------ the bunny
# ears pushed out to either side by the tie across her head
SPLAY = check([
    "kk...........kk",
    "kWk.........kWk",
    "kPWk.......kWPk",
    ".kPWk.....kWPk.",
    "..kPWk...kWPk..",
    "..kWWkkkkkWWk..",
], "splayed ears")


def ears_flat(g):
    """Ears pushed out flat to either side (the top six rows)."""
    for y, r in enumerate(SPLAY):
        g[y] = list(r)
    return g


def ear_up(g, side):
    """One ear springs back up (side 0: on the left of the picture)."""
    up = grid(bunny("open"))
    cols = range(0, 7) if side == 0 else range(8, 15)
    for y in range(6):
        for x in cols:
            g[y][x] = up[y][x]
    return g


def gaze(g, look):
    """Eyes to one side: every eye pixel steps one over, the fur fills in behind."""
    if not look:
        return g
    d = -1 if look == "l" else 1
    eyes = [(x, y) for y in range(7, 11) for x in range(15) if g[y][x] in "ex"]
    keep = {(x, y): g[y][x] for x, y in eyes}
    for x, y in eyes:
        g[y][x] = "W"
    for (x, y), ch in keep.items():
        g[y][x + d] = ch
    return g


def bunny_pinned(look=""):
    return rows_of(gaze(ears_flat(grid(bunny("teary"))), look))


def bunny_ear(look=""):
    g = ears_flat(grid(bunny("open")))
    return rows_of(gaze(ear_up(g, 0), look))


def paw_out(g):
    """A front paw up over the rope, pad showing."""
    g[11][9:11] = list("kk")
    g[12][8:12] = list("kWWk")
    g[13][8:12] = list("kWPk")
    g[14][9:11] = list("kk")
    return g


def bunny_paw(look=""):
    g = grid(bunny("open"))
    return rows_of(gaze(paw_out(g), look))


# ------------------------------------------------------------------ the cage's posts, without the net
POSTS_UP = 13          # the posts stand this much taller than the net's, for a fourth knot
POSTS_OUT = 10         # and this much further out each side, so four ties have room


def berry_posts():
    """meadow.berry_net() without the sagging net: the two leaning posts and the
    heap at the foot, in the same place, so it can stand in for it. The posts are
    taller (POSTS_UP) and further apart (POSTS_OUT), so the sprite is drawn that
    much higher and further left (rescues.js)."""
    o = POSTS_OUT
    w, h = 56 + 2 * o, 34 + POSTS_UP
    s = Sprite(w, h)
    lpost, rpost = (6, 4), (49 + 2 * o, 6)
    gy = h - 2
    for x in range(26 + o, 50 + o):
        for y in range(gy - 5, gy + 1):
            d = ((x - 38 - o) / 12) ** 2 + ((y - gy) / 5) ** 2
            if d <= 1 and ((x + y) % 3 == 0 or (x - y) % 3 == 0):
                s.put(x, y, NET_C[0] if y < gy - 3 else NET_C[1])
    for (px, py), lean in ((lpost, 1), (rpost, -1)):
        for y in range(py, gy + 1):
            x = px + round(lean * (gy - y) * .12)
            for dx, c in ((-1, PLANK_OUT), (0, PLANK[1]), (1, PLANK[2]), (2, PLANK_OUT)):
                s.put(x + dx, y, c)
        x = px + round(lean * (gy - py) * .12)
        for dx in range(-1, 3):
            s.put(x + dx, py - 1, PLANK_OUT)
    return s.img


TIE = check([
    ".kkkkk.",
    "kuTtTuk",
    "kTtTtTk",
    ".kkkkk.",
], "tie")


# ------------------------------------------------------------------ at home: a gift ribbon
def bunny_ribbon(wriggle=False):
    """Got herself into a gift ribbon: a bow on her head, the ribbon round her
    middle. Wriggling, it's slipped down, the bow's askew, eyes screwed shut."""
    g = grid(bunny("closed" if wriggle else "open"))
    o = 1 if wriggle else 0
    bow = {3: "kk.kk", 4: "kRRkRRk", 5: "kRkRk", 6: "r.r"}
    starts = {3: 5, 4: 4, 5: 5, 6: 6}
    for y, r in bow.items():
        for dx, ch in enumerate(r):
            if ch != ".":
                g[y][starts[y] + dx + o] = ch
    band = 13 + (2 if wriggle else 0)
    for x in range(1, 14):
        if g[band][x] not in ".k":
            g[band][x] = "h" if x in (5, 6) else "R"
        if g[band + 1][x] not in ".k" and x % 4 == 1:
            g[band + 1][x] = "r"
    return rows_of(g)


RIBBON_LOOSE = check([
    "..kk.kk....",
    ".kRhkhRk...",
    "..kRkRk....",
    ".kRr.rRkkk.",
    "kRk..krRRRk",
    ".k....kkkk.",
], "ribbon loose")


# ------------------------------------------------------------------ the owl's singing mushrooms
# kind: (dots, cap width, cap height, stem width, stem height, colours, outline)
SONG = {
    "red": (1, 14, 6, 4, 2, F.TOAD_RED, F.TOAD_OUT),
    "blue": (2, 12, 6, 4, 4, F.TOAD_BLUE, F.TOAD_BLUE_OUT),
    "pink": (3, 12, 7, 3, 6, F.TOAD_PINK, F.TOAD_PINK_OUT),
}


def litup(c, k=.45):
    return tuple(round(v + (255 - v) * k) for v in c)


def song_cap(kind, down=False):
    """One big cap on its stem (fills only: outline() rings it). The dots sit
    in a row across its middle, two by two, never touching the rim."""
    n, w, h, sw, sh, _, _ = SONG[kind]
    if down:
        h, sh, w = h - 1, sh - 1, w + 2
    cx = (w - 1) / 2
    rows = []
    for y in range(h):
        if y == h - 1:                                          # the underside, in shade
            rows.append("".join("g" if 1 <= x <= w - 2 else "." for x in range(w)))
            continue
        k = (h - 1.4 - y) / (h - 1.2)
        hw = w / 2 * max(0, 1 - k * k) ** .5 + .35
        row = ""
        for x in range(w):
            if abs(x - cx) > hw:
                row += "."
                continue
            v = (x - cx) / w * 2 + y / h
            left = x - (cx - hw)                                 # how far in from its left edge
            shine = (y == 1 and 1 <= left < 4.5) or (y == 2 and 1 <= left < 2.5)
            row += "C" if shine else "d" if v > .85 or (y == h - 2 and x > cx + 2) else "c"
        rows.append(row)
    g = [list(r) for r in rows]
    dy = h // 2 - 1
    span = n * 2 + (n - 1)
    x0 = round(cx - (span - 1) / 2)
    for i in range(n):
        for yy in (dy, dy + 1):
            for xx in (x0 + i * 3, x0 + i * 3 + 1):
                g[yy][xx] = "w"
    s0 = round(cx - (sw - 1) / 2)
    for y in range(sh):
        g.append(["S" if s0 <= x < s0 + sw - 1 else "s" if x == s0 + sw - 1 else "." for x in range(w)])
    g[h][s0:s0 + sw] = ["s"] * sw                                # the cap's shadow on the stem's top
    return ["".join(r) for r in g]


def song_cluster(kind, mode=""):
    """The big singing cap and a little one tucked by its foot (no dots on that)."""
    n, w, h, sw, sh, cap, out = SONG[kind]
    lit = mode in ("lit", "down")
    capc = [litup(cap[0], .5), cap[0], cap[1], cap[2]] if lit else cap    # lit from within: each shade a step up
    pal = {"k": litup(out, .25) if lit else out, "o": litup(out, .25) if lit else out,
           "C": capc[0], "c": capc[1], "d": capc[2], "g": capc[3],
           "w": (255, 255, 255) if lit else (255, 250, 236), "S": F.STEM[0], "s": F.STEM[2]}
    big = render(outline(song_cap(kind, mode == "down"), m=1), pal)
    small = render([r.replace("w", "C") for r in F.SHROOM_SMALL], pal)
    W, H = 22, 18
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    side = {"red": 1, "blue": -1, "pink": 1}[kind]
    tuck = 2 if kind == "red" else 4                            # the wide red cap would hide it
    bx = (W - big.width) // 2 + (-2 if side > 0 else 2)
    sx = bx + big.width - tuck if side > 0 else bx - small.width + tuck
    img.alpha_composite(small, (sx, H - small.height))
    img.alpha_composite(big, (bx, H - big.height))
    return img


# ------------------------------------------------------------------ the red panda (Mistpine Ridge)
def panda_grid(mood="open"):
    return grid(CR.redpanda(mood))


def panda_gaze(g, look):
    """Eyes to one side (l or r): each eye pixel steps over, rust fills in behind."""
    if not look:
        return g
    d = -1 if look == "l" else 1
    eyes = [(x, y) for y in range(8, 12) for x in range(len(g[0])) if g[y][x] in "ex"]
    keep = {(x, y): g[y][x] for x, y in eyes}
    for x, y in eyes:
        g[y][x] = "R"
    for (x, y), ch in keep.items():
        g[y][x + d] = ch
    return g


# one ear flicked back and down, listening (the left one, in the picture)
EAR_FLICK = [
    "..........",
    "..........",
    "..kkk.....",
    ".kWWWkk...",
    "kWIIIWkkkk",
]


def panda_flick(g, side):
    w = len(g[0])
    for y, r in enumerate(EAR_FLICK):
        for x, ch in enumerate(r):
            if side == "l":
                g[y][x] = ch
            else:
                g[y][w - 1 - x] = ch
    return g


def with_tail(rows):
    body, tail = render(check(rows_of(rows) if isinstance(rows[0], list) else rows), CR.PANDA_PAL), render(CR.PANDA_TAIL, CR.PANDA_PAL)
    im = Image.new("RGBA", (body.width + 4, body.height), (0, 0, 0, 0))
    im.alpha_composite(tail, (body.width - 4, body.height - tail.height - 1))
    im.alpha_composite(body, (0, 0))
    return im


def panda_look(look, flick=False):
    """Looking at one of the pups, an ear flicking her way when it's she who's
    the trouble."""
    g = panda_gaze(panda_grid("open"), look)
    if flick:
        g = panda_flick(g, look)
    return with_tail(g)


# the soft bed of old needles under the lowest bough, where it means to land
NEEDLES = {"k": (92, 52, 40), "n": (196, 120, 70), "N": (226, 160, 96), "m": (160, 90, 56), "g": F.MOSS[1]}
NEEDLE_BED = check([
    "....kkkkkkkkkk....",
    "..kkNnNmnNNmnNkk..",
    ".kNnmNNnNmgNnNnNk.",
    "kmNnNgnNmNnNmNnmNk",
    "kkmnmmnmmnmmnmnmkk",
    "..kkkkkkkkkkkkkk..",
], "needle bed")


# a cushion of moss beside her: somewhere soft and flat for Pika
MOSS_C = {"k": (44, 92, 60), "M": F.MOSS[0], "m": F.MOSS[1], "d": F.MOSS[2], "h": (196, 226, 140), "w": (255, 250, 236), "y": (255, 214, 96)}
MOSS_PAD = check([
    "....kkkkkkkk....",
    "..kkhMhMMhMwkk..",
    ".khMMmMhMMwyMhk.",
    "kMMmMMMmMMhMmMMk",
    "kdmMmdmMmMmdmMdk",
    ".kddmddmdmddmdk.",
    "..kkkkkkkkkkkk..",
], "moss pad")


def glow(im, k=.5, warm=(255, 244, 196)):
    """Lit up, for when a pup's showing her the way (the outline stays put)."""
    out = im.copy(); px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a and r + g + b > 260:
                px[x, y] = (int(r + (warm[0] - r) * k), int(g + (warm[1] - g) * k), int(b + (warm[2] - b) * k), a)
    return out


# a tussock of long grass, far off down the slope: somewhere a ball could
# vanish, and Yuuki would have to hunt for it. Drawn like the ridge's own
# tall grass (no outline), only fuller, with seed heads; it leans in the wind
def tussock(sway=0):
    import random
    W, H = 21, 16
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = im.load()
    rnd = random.Random(31)
    G = [c + (255,) for c in F.GRASS]
    deep, shade, seed = F.LEAF[2] + (255,), F.LEAF[3] + (255,), (240, 228, 170, 255)
    cx = (W - 1) / 2
    for y in range(H - 5, H):                             # a dense, dark heart low down, so it reads as one clump
        half = 7.5 - (H - 1 - y) * .4 if y < H - 1 else 6
        for x in range(round(cx - half), round(cx + half) + 1):
            px[x, y] = shade if y == H - 1 or abs(x - cx) > half - 1 else deep
    blades = []
    for i in range(22):
        x0 = 3 + i * 14 / 21 + rnd.uniform(-.4, .4)
        d = (x0 - cx) / 7                                 # -1 .. 1 across
        hgt = round(14 - abs(d) ** 1.5 * 7 + rnd.choice((-1, 0, 0, 1)))
        blades.append((x0, hgt, d * 3.2 + rnd.uniform(-.6, .6), i))
    blades.sort(key=lambda b: -abs(b[0] - cx) - b[1] * .1)  # the outer ones behind
    for x0, hgt, lean, i in blades:
        body = G[3] if i % 3 == 0 else G[2] if i % 3 == 1 else deep
        for k in range(hgt):
            f = k / max(1, hgt - 1)
            x = round(x0 + (lean + sway * (.7 + .3 * (i % 2))) * f * f)
            y = H - 2 - k
            if 0 <= x < W and y >= 0:
                px[x, y] = G[0] if f > .82 and i % 3 != 0 else G[1] if f > .6 and i % 3 == 2 else body
        if i % 5 == 2:                                    # a seed head on its tip
            x = round(x0 + lean + sway * (.7 + .3 * (i % 2)))
            y = H - 2 - hgt
            for dy in (0, 1):
                if 0 <= x < W and 0 <= y + dy < H:
                    px[x, y + dy] = seed
    return im


# her pink blanket, held up by its two top corners, sagging between them
BLANKET_HELD = check([
    ".kk............kk.",
    "kPPkkkkkkkkkkkkPPk",
    "kpPppPpfpPppPfpPpk",
    "kPPPPPPfPPPPPfPPPk",
    "kppPppPfpPppPfpPpk",
    "kppPppPfpPppPfpPpk",
    "kPPPPPPfPPPPPfPPPk",
    "kpPppPpfpPppPfpPpk",
    "kpPppPpfpPppPfpPpk",
    "kPPPPPPfPPPPPfPPPk",
    "kffffffffffffffffk",
    ".kkkkkkkkkkkkkkkk.",
], "blanket held")
BLANKET_C = {"k": (40, 28, 36), "p": (250, 220, 228), "P": (242, 156, 178), "f": (222, 120, 150)}


# ------------------------------------------------------------------ the sheet
def sprites():
    pal = BUNNY_PAL
    out = {}
    for look in ("", "l", "r"):
        sfx = "_" + look if look else ""
        out["bunny_pinned" + sfx] = render(check(bunny_pinned(look)), pal)
        out["bunny_ear" + sfx] = render(check(bunny_ear(look)), pal)
        out["bunny_paw" + sfx] = render(check(bunny_paw(look)), pal)
    out["berry_posts"] = berry_posts()
    out["tie_knot"] = render(TIE, TWINE)
    out["tie_lit"] = render(TIE, LIT)
    out["bunny_ribbon"] = render(check(bunny_ribbon()), pal | RIBBON)
    out["bunny_ribbon_w"] = render(check(bunny_ribbon(True)), pal | RIBBON)
    out["ribbon_loose"] = render(RIBBON_LOOSE, RIBBON)
    for look in ("l", "r"):
        out["panda_look_" + look] = panda_look(look)
        out["panda_flick_" + look] = panda_look(look, True)
    out["needle_bed"] = render(NEEDLE_BED, NEEDLES)
    out["moss_pad"] = render(MOSS_PAD, MOSS_C)
    out["moss_pad_lit"] = glow(out["moss_pad"], .32)
    out["tussock"] = tussock()
    out["tussock_l"] = tussock(-1)
    out["tussock_r"] = tussock(1)
    out["tussock_lit"] = glow(out["tussock"], .32)
    out["blanket_held"] = render(BLANKET_HELD, BLANKET_C)
    for kind in SONG:
        out[f"song_{kind}"] = song_cluster(kind)
        out[f"song_{kind}_lit"] = song_cluster(kind, "lit")
        out[f"song_{kind}_down"] = song_cluster(kind, "down")
    return out


def export(root):
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, "game", "zone", "wild")
    sheet.save(os.path.join(d, "rescue.png"))
    with open(os.path.join(d, "rescue.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    return sheet, rects


def preview(path, scale=8):
    from world import forest as F
    ims = list(sprites().values())
    W = sum(i.width for i in ims) + 4 * (len(ims) + 1); H = max(i.height for i in ims) + 8
    im = Image.new("RGBA", (W, H), F.GRASS[1] + (255,))
    x = 4
    for i in ims:
        im.alpha_composite(i, (x, H - 4 - i.height)); x += i.width + 4
    zoom(im, scale).save(path)


if __name__ == "__main__":
    root = os.path.join(os.path.dirname(__file__), "..", "..", "..")
    export(root)
    if "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
