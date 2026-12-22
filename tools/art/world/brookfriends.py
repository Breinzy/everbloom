"""Two friends from the brook in Bramblebrook:

  the otter pup   thin and on its own, pinching Bram's bait at dawn. She
                  leaves it a fish on the jetty three mornings, and it comes
                  home to the ranch pond.
  the bridge pup  the scruffy stray living under the stone bridge, the
                  "dragon" Theo keeps feeding. One ear up, one ear down, a
                  patch over one eye. Theo names it Dragon.

Drawn to sit with the fox kit and the other critters: black outline, big head,
small body, 1x2 eyes, moods from critters.moods (open, teary, joy, closed).

A small sheet of its own (game/zone/wild/brook.png + brook.json), like the fawn's:
  otter_<mood>        sat up, paws together
  otter_eat0/1        sat up, nibbling a fish
  otter_swim0/1       just its head over the water, a ripple round it
  otter_curl          asleep, curled nose to tail (at night, by the ranch pond)
  dragon_<mood>       the stray, sat facing her
  dragon_ball         with Yuuki's pink ball in its mouth
  dragon_peek0/1      two eyes in the dark under the bridge, and a blink
  dragon_home_<mood>  after Theo adopts him: a green bandana (dragon green)
  doghouse            the one Ada builds for him in Theo's garden

    python3 tools/art/world/brookfriends.py [--preview out.png]
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image  # noqa: E402
from pixel import check, render, zoom  # noqa: E402
from world import critters as C  # noqa: E402

K = (0, 0, 0)

# ------------------------------------------------------------------ the otter pup
# Keys: k outline, B brown, b its shade, L light brown, c cream face and chest,
# C its shade, P inner ear, n nose, D paws, e eyes, p blush, m mouth
OTTER_SIT = check(C.mirror([
    "....kkkkkk",
    "..kkBBBBBB",
    ".kBBBBBBBB",
    "kPkBBBBBBB",
    "kPkBBBBBBB",
    ".kBBBBBBBB",
    ".kBBBBeBBB",
    ".kBBBBeBBB",
    ".kBpcccccn",
    ".kcccCcccn",
    "..kcccccmc",
    "...kkccccm",
    "..kBBkcccc",
    "..kBBBcccc",
    "..kBBBcBBc",
    "..kBBBcCbC",
    "..kbBBcccc",
    "..kbBkBBcc",
    "...kkkkkkk",
]), "otter sit")
OTTER_EYES = [(6, 6), (12, 6)]

OTTER_TAIL = check([
    "......kk",
    ".....kBk",
    "kkkkkBbk",
    "BBBBBBbk",
    "bbbbbbk.",
    "kkkkkk..",
], "otter tail")

OTTER_PAL = {"k": K, "B": (146, 100, 70), "b": (114, 76, 54), "L": (178, 132, 96), "c": (240, 224, 198),
             "C": (214, 194, 166), "P": (206, 150, 128), "n": (50, 34, 34), "D": (96, 62, 46), "e": K,
             "p": (240, 170, 160), "m": (120, 80, 70), "x": C.WET, "t": C.TEAR,
             "F": (170, 196, 214), "f": (120, 150, 176), "G": (226, 238, 246),
             "R": (214, 236, 246), "r": (150, 196, 222), "S": (250, 214, 200), "s": (226, 168, 150)}


def otter(mood="open"):
    return C.moods(OTTER_SIT, OTTER_EYES, mood, wet="x", fur="B")


def _with_tail(rows, pal):
    body, tail = render(rows, pal), render(OTTER_TAIL, pal)
    im = Image.new("RGBA", (body.width + 5, body.height), (0, 0, 0, 0))
    im.alpha_composite(tail, (body.width - 3, body.height - tail.height))
    im.alpha_composite(body, (0, 0))
    return im


def otter_img(mood="open"):
    return _with_tail(otter(mood), OTTER_PAL)


# a little silver fish, held crosswise in its paws: F body, f its back, G belly shine
FISH = [
    "..kkkkk..kk",
    ".kGFFFFkkFk",
    "kFeFFFFFFk.",
    ".kfffffkkFk",
    "..kkkkk..kk",
]


def otter_eat(frame=0):
    """Sat up nibbling a fish held crosswise; frame 1 the eyes shut, chewing."""
    rows = otter("open" if frame == 0 else "closed")
    g = [list(r) for r in rows]
    y0, x0 = 12 + frame, 4                      # over its chest and paws
    for dy, r in enumerate(FISH):
        for dx, ch in enumerate(r):
            if ch != ".":
                g[y0 + dy][x0 + dx] = ch
    return _with_tail(["".join(r) for r in g], OTTER_PAL)


def otter_swim(frame=0, mood="open"):
    """Its head over the water, chin and all, with a ring of ripple round it."""
    head = otter(mood)[:12]
    w = len(head[0]) + 6
    out = [["."] * w for _ in range(len(head) + 2)]
    for y, r in enumerate(head):
        for x, ch in enumerate(r):
            if ch != ".":
                out[y][x + 3] = ch
    y = len(head) - 1                           # the waterline, under its chin
    for x in range(w):
        if out[y][x] == "." or x in (3, 4, w - 4, w - 5):
            out[y][x] = "r" if (x + frame) % 4 == 0 else "R"
    for x in range(1, w - 1):
        out[y + 1][x] = "r" if (x + frame * 2) % 3 else "."
    for x in range(4, w - 4):
        out[y + 2][x] = "r" if (x + frame) % 5 == 0 else "."
    return render(["".join(r) for r in out], OTTER_PAL)


def otter_curl():
    """Asleep, curled nose to tail on the bank: the fox kit's curl in otter
    colours, with little round ears instead of pointy ones."""
    from world import fox
    swap = {"O": "B", "r": "b", "c": "c", "d": "B", "i": "P"}
    g = [[swap.get(ch, ch) for ch in r] for r in fox.CURL]
    g[0] = list("." * len(g[0]))
    g[1] = list("..........." + "".join(g[1][11:]))
    g[1][2:5] = list("kk.")
    g[1][7:10] = list(".kk")
    g[2][1:11] = list(".kPkkkkPk.")
    return ["".join(r) for r in g]


# ------------------------------------------------------------------ the bridge pup
# Keys: k outline, O coat, o coat light, r coat shade, E the floppy ear, i inner
# ear, M the patch over one eye, c muzzle and chest, C its shade, n nose,
# t tongue, e eyes, b bandana, B its shade
DRAGON_SIT = check([
    "..k................",
    ".kok...............",
    ".kiok........kkk...",
    "kOiiok......kOOOkk.",
    "kOiiiOk..k..kOOOOEk",
    "kOiiiOOkkokkOOOOEEk",
    "kOOiOOOOOcOOOOOkEEk",
    "kOOOOOOOOcOOOOOOkEk",
    "kOOMoMMOOcOOoOOOOkk",
    "kOMMMMeOOcOOeOOOOOk",
    "ocMMMMeMcccOeOOOOco",
    "kccMMMMcccccOOOOcck",
    ".kccccccnnncccccck.",
    "..kcccccmnmccccck..",
    "..ckkcccccccccckkc.",
    "...kOcccccccccOk...",
    "..kOOcccccccccOOk..",
    "..kOOcCcccccCcOOk..",
    "..kOOkccckccckOOk..",
    "...kkkkkkkkkkkkk...",
], "bridge pup")
DRAGON_EYES = [(6, 9), (12, 9)]

DRAGON_PAL = {"k": K, "O": (196, 158, 110), "o": (222, 192, 144), "r": (158, 122, 84), "E": (124, 90, 66),
              "i": (238, 190, 176), "M": (150, 108, 76), "c": (242, 232, 214), "C": (212, 200, 180),
              "n": K, "t": (240, 120, 140), "m": (60, 40, 40), "e": K, "x": C.WET, "T": C.TEAR,
              "b": (98, 176, 98), "B": (70, 138, 74), "P": (242, 122, 166), "p": (255, 230, 240), "Q": (201, 70, 122)}


def dragon(mood="open"):
    rows = C.moods(DRAGON_SIT, DRAGON_EYES, mood, wet="x", tear="T", fur="O")
    g = [list(r) for r in rows]                 # the patch eye keeps its patch round it
    for y in range(8, 12):
        for x in range(3, 9):
            if g[y][x] == "O" and DRAGON_SIT[y][x] == "M":
                g[y][x] = "M"
    return ["".join(r) for r in g]


def dragon_ball():
    """Sat up proudly with Yuuki's pink ball in its mouth."""
    g = [list(r) for r in dragon("joy")]
    ball = [".kkk.", "kpPPk", "kPPPk", "kPPQk", ".kkk."]
    for dy, r in enumerate(ball):
        for dx, ch in enumerate(r):
            if ch != ".":
                g[13 + dy][7 + dx] = ch
    return ["".join(r) for r in g]


def dragon_home(mood="open"):
    """Theo's dog now: a green bandana knotted round his neck."""
    g = [list(r) for r in dragon(mood)]
    for x in range(4, 15):
        if g[14][x] not in ".k":
            g[14][x] = "b"
    for x in range(6, 13):
        if g[15][x] not in ".k":
            g[15][x] = "B" if x in (6, 12) else "b"
    for x in range(8, 11):
        g[16][x] = "b"
    g[17][9] = "B"
    return ["".join(r) for r in g]


def dragon_peek(frame=0):
    """Two eyes shining in the dark under the bridge (frame 1: a blink)."""
    w, h = 13, 5
    g = [["."] * w for _ in range(h)]
    for x0 in (2, 9):
        if frame == 0:
            g[1][x0] = g[2][x0] = "x"
            g[1][x0 + 1] = g[2][x0 + 1] = "y"
        else:
            g[2][x0] = g[2][x0 + 1] = "y"
    return render(["".join(r) for r in g], {"x": (255, 250, 220), "y": (236, 214, 140)})


# ------------------------------------------------------------------ Ada's doghouse, in Theo's garden
# Keys: k outline, R roof, r its shade, W boards, w their shade, d the dark door, B the bone sign
DOGHOUSE = check([
    "........kk........",
    "......kkRRkk......",
    "....kkRRRRRRkk....",
    "..kkRRRRRRRRRRkk..",
    "kkRRRRRRRRRRRRRRkk",
    "kRrrrrrrrrrrrrrrRk",
    ".kWWWWWkBBkWWWWWk.",
    ".kWwWWWWkkWWWWwWk.",
    ".kWwWWWkddkWWWwWk.",
    ".kWwWWkddddkWWwWk.",
    ".kWwWWkddddkWWwWk.",
    ".kWwWWkddddkWWwWk.",
    ".kwwwwkddddkwwwwk.",
    ".kkkkkkkkkkkkkkkk.",
], "doghouse")
DOGHOUSE_PAL = {"k": (60, 36, 34), "R": (196, 84, 72), "r": (150, 60, 56), "W": (214, 166, 110), "w": (176, 128, 84),
                "d": (52, 34, 34), "B": (248, 240, 222)}


# ------------------------------------------------------------------ their faces, for the journal and the toasts
A_OTTER = check([
    ".kk.......kk.",
    "kPBkkkkkkkBPk",
    "kBBBBBBBBBBBk",
    "kBBkBBBBBkBBk",
    "kBpcccccccpBk",
    ".kcccnnnccck.",
    "..kcccmccck..",
    "...kkkkkkk...",
], "otter face")
A_DRAGON = check([
    "k............",
    "kik.....kkkk.",
    "kiik..kkOOEEk",
    "kOOOkkOOOOOEk",
    "kMMMOOcOOOkEk",
    "kMkMOcccOkOOk",
    "kOMOcccccOOOk",
    ".kcccknkccck.",
    "..kccctccck..",
    "...kkkkkkk...",
], "bridge pup face")
ICONS = {"a_otter": lambda: render(A_OTTER, OTTER_PAL), "a_dragon": lambda: render(A_DRAGON, DRAGON_PAL)}



# ------------------------------------------------------------------ the log jam on the mill pond
# Sawn logs from the mill, jammed in the pond between the otter pup and the minnows.
# Cells are 13 wide and 11 tall (the pond seen at a slant); a log fills its cells
# but a pixel in at each side, so neighbours never touch.
from world import forest as _F  # noqa: E402

LOG_CW, LOG_CH = 13, 11
_BARK, _OUT, _WOOD = _F.BARK, _F.BARK_OUT, _F.WOOD
_RING, _WET = (188, 146, 98), (96, 92, 92)
_MOSS = [(150, 190, 104), (108, 156, 88)]


def _endgrain(im, cx, cy, rx, ry):
    """A sawn end: pale wood, one growth ring, a dark rim."""
    for y in range(im.height):
        for x in range(im.width):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if d > 1:
                continue
            c = _OUT if d > .62 else _RING if .2 < d < .38 else _WOOD[0] if (x + .5 - cx) + (y + .5 - cy) * .6 < .5 else _WOOD[1]
            im.putpixel((x, y), c + (255,))


def log_h(n, seed=1, h=9):
    """Lying across the water, both sawn ends showing. n cells long."""
    import random
    rnd = random.Random(seed)
    w = n * LOG_CW - 2
    im = Image.new("RGBA", (w, h + 1), (0, 0, 0, 0))
    for y in range(h):
        for x in range(2, w - 2):
            c = _OUT if y in (0, h - 1) else _BARK[0] if y < 3 else _BARK[1] if y < 6 else _WET if y == h - 2 else _BARK[2]
            im.putpixel((x, y), c + (255,))
    for gy in (3, 5):                                   # bark grooves
        x = 4 + rnd.randrange(3)
        while x < w - 5:
            k = rnd.randint(3, 6)
            for i in range(k):
                if x + i < w - 4:
                    im.putpixel((x + i, gy), _BARK[2] + (255,))
            x += k + rnd.randint(2, 4)
    for x in range(5, w - 5):                           # a little moss along the top
        if rnd.random() < .28:
            im.putpixel((x, 1), _MOSS[0] + (255,))
            if rnd.random() < .5:
                im.putpixel((x, 2), _MOSS[1] + (255,))
    _endgrain(im, 2.5, h / 2, 2.6, h / 2 + .1)
    _endgrain(im, w - 2.5, h / 2, 2.6, h / 2 + .1)
    for x in range(1, w - 1):                           # the waterline lapping along its underside
        if (x * 7 + seed) % 5 < 3:
            im.putpixel((x, h), OTTER_PAL["R"] + (200,))
    return im


def log_v(n, seed=2, ch=LOG_CH):
    """Lying pointing away up the pond: the near sawn end at the bottom, the
    far end a rounded rim at the top. n cells long."""
    import random
    rnd = random.Random(seed)
    w, h = 10, n * ch - 2
    im = Image.new("RGBA", (w + 2, h + 1), (0, 0, 0, 0))
    for y in range(2, h - 3):
        for x in range(w):
            c = _OUT if x in (0, w - 1) else _BARK[0] if x < 3 else _BARK[1] if x < 7 else _WET if x == w - 2 else _BARK[2]
            im.putpixel((x, y), c + (255,))
    for gx in (3, 6):                                   # grooves running along it
        y = 4 + rnd.randrange(3)
        while y < h - 7:
            k = rnd.randint(3, 6)
            for i in range(k):
                if y + i < h - 6:
                    im.putpixel((gx, y + i), _BARK[2] + (255,))
            y += k + rnd.randint(2, 4)
    for y in range(4, h - 6):
        if rnd.random() < .25:
            im.putpixel((1, y), _MOSS[0] + (255,))
            if rnd.random() < .5:
                im.putpixel((2, y), _MOSS[1] + (255,))
    for y in range(0, 4):                               # the far end: bark rounding away, no cut face
        for x in range(w):
            d = ((x + .5 - w / 2) / (w / 2)) ** 2 + ((y + .5 - 3.2) / 3.2) ** 2
            if d <= 1 and y < 3.2:
                c = _OUT if d > .55 else _BARK[0] if x < 4 else _BARK[1]
                im.putpixel((x, y), c + (255,))
    _endgrain(im, w / 2, h - 3.5, w / 2, 3.6)           # the near end, facing her
    for y in range(3, h - 2):                           # the water lapping along its far side
        if (y * 7 + seed) % 5 < 3:
            im.putpixel((w, y), OTTER_PAL["R"] + (200,))
    for x in range(1, w - 1):
        if (x * 3 + seed) % 4 < 2:
            im.putpixel((x, h), OTTER_PAL["R"] + (200,))
    return im


# a little school of minnows, darting about (two frames): d back, s silver belly, g glint
MINNOWS = [                                  # a little school, small enough for one space of the jam
    [".......ddd.d.",
     "......gsssss.",
     ".......sss.s.",
     ".ddd.d.......",
     "gsssss.......",
     ".sss.s.......",
     ".....ddd.d...",
     "....gsssss...",
     ".....sss.s..."],
    ["......ddd.d..",
     ".....gsssss..",
     "......sss.s..",
     "..ddd.d......",
     ".gsssss......",
     "..sss.s......",
     "....ddd.d....",
     "...gsssss....",
     "....sss.s...."],
]
MINNOW_PAL = {"d": (50, 78, 98), "s": (214, 230, 238), "g": (255, 255, 255)}

# the shell he brings her: S pink, s its shade, k outline
SHELL = check([
    ".kkkkkk.",
    "kSsSsSsk",
    "kSsSsSsk",
    "kSsSsSsk",
    ".kSsSsk.",
    "..kssk..",
    ".kkkkkk.",
], "shell")


def otter_shell():
    """Sat up holding the shell out in both paws, pleased with himself."""
    g = [list(r) for r in otter("joy")]
    y0, x0 = 12, 6
    for dy, r in enumerate(SHELL):
        for dx, ch in enumerate(r):
            if ch != ".":
                g[y0 + dy][x0 + dx] = ch
    return _with_tail(["".join(r) for r in g], OTTER_PAL)


# a dive: his back rolling under, then just the tail tip and the rings
OTTER_DIVE = [check([
    "..R.........kk..",
    "R...kkkkk..kBk..",
    "...kBBBBBkkBbk..",
    "..kBBBBBBBBbk...",
    ".kBBbbbbbbbk....",
    "RkkkkkkkkkkRRrR.",
    ".r.rRr...rRr.r..",
    "...r.r....r.r...",
], "otter dive 0"), check([
    "........kk......",
    ".......kBk......",
    "......kBbk......",
    ".....kBbk.......",
    "RRRrRkbkRrRRRR..",
    ".r..r.RR.r..r...",
    "..r..r..r..r....",
], "otter dive 1")]


def pond_rock(seed=4):
    """A mossy stone poking out of the pond: the logs bump up against it."""
    import random
    rnd = random.Random(seed)
    w, h = 12, 8
    im = Image.new("RGBA", (w, h + 1), (0, 0, 0, 0))
    stone = [(176, 174, 166), (142, 140, 136), (110, 108, 108)]
    for y in range(h):
        for x in range(w):
            d = ((x + .5 - w / 2) / (w / 2)) ** 2 + ((y + .5 - h) / (h - .5)) ** 2
            if d > 1:
                continue
            c = _OUT if d > .7 else stone[0] if y < 3 and x < 7 else stone[1] if y < 6 else stone[2]
            im.putpixel((x, y), c + (255,))
    for x in range(3, 9):
        if rnd.random() < .6 and im.getpixel((x, 1))[3]:
            im.putpixel((x, 1), _MOSS[0] + (255,))
        if rnd.random() < .4 and im.getpixel((x, 2))[:3] != _OUT:
            im.putpixel((x, 2), _MOSS[1] + (255,))
    for x in range(w):
        if (x + seed) % 3:
            im.putpixel((x, h), OTTER_PAL["R"] + (210,))
    return im


# ------------------------------------------------------------------ the sheet
def sprites():
    out = {f"otter_{m}": otter_img(m) for m in ("open", "teary", "joy", "closed")}
    out.update({"otter_eat0": otter_eat(0), "otter_eat1": otter_eat(1),
                "otter_swim0": otter_swim(0), "otter_swim1": otter_swim(1),
                "otter_curl": render(otter_curl(), OTTER_PAL)})
    out.update({f"dragon_{m}": render(dragon(m), DRAGON_PAL) for m in ("open", "teary", "joy", "closed")})
    out["dragon_ball"] = render(dragon_ball(), DRAGON_PAL)
    out.update({f"dragon_home_{m}": render(dragon_home(m), DRAGON_PAL) for m in ("open", "joy", "closed")})
    out.update({"dragon_peek0": dragon_peek(0), "dragon_peek1": dragon_peek(1)})
    out["doghouse"] = render(DOGHOUSE, DOGHOUSE_PAL)
    out.update({"log_h2": log_h(2, 1), "log_h2b": log_h(2, 5), "log_v2": log_v(2, 2), "log_v2b": log_v(2, 7), "log_v3": log_v(3, 3)})
    out.update({f"minnows{i}": render(m, MINNOW_PAL) for i, m in enumerate(MINNOWS)})
    out["shell"] = render(SHELL, OTTER_PAL)
    out["otter_shell"] = otter_shell()
    out.update({f"otter_dive{i}": render(r, OTTER_PAL) for i, r in enumerate(OTTER_DIVE)})
    out["pond_rock"] = pond_rock(4)
    out["pond_rock2"] = pond_rock(9)
    return out


def export(root):
    ims = sprites()
    W = sum(i.width + 1 for i in ims.values()); H = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(root, "game", "zone", "wild")
    sheet.save(os.path.join(d, "brook.png"))
    with open(os.path.join(d, "brook.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    return sheet, rects


def preview(path, scale=8):
    """Every sprite on grass, then on pond water, for checking at zoom."""
    from world import forest as F
    ims = list(sprites().values()) + [f() for f in ICONS.values()]
    W = sum(i.width for i in ims) + 4 * (len(ims) + 1); H = max(i.height for i in ims) + 8
    im = Image.new("RGBA", (W, H * 2), F.GRASS[1] + (255,))
    im.paste((92, 150, 176, 255), (0, H, W, H * 2))
    x = 4
    for i in ims:
        im.alpha_composite(i, (x, H - 4 - i.height)); im.alpha_composite(i, (x, 2 * H - 4 - i.height)); x += i.width + 4
    zoom(im, scale).save(path)


if __name__ == "__main__":
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    if "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
    else:
        print(export(root)[1])
