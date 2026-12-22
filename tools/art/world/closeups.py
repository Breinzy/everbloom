"""The close-ups: each rescue's puzzle on a screen of its own (the mockups: a card
with the scene up top and a cream panel below). A sheet of its own like the
brook's: game/zone/wild/closeup.png + closeup.json.

Each backdrop is the place itself, close up, made from the zone's own art (its
ground and its props), so it matches what she's just walked through:
  cu_meadow   Clover Meadow by the bramble corner: the treeline along the top,
              grass and wildflowers, bushes in the bottom corners (the bunny)
  cu_oak      the foot of the Old Oak in Whisperwood: its trunk and hollow up
              top, a stump, ferns and bluebells, painted for the night (the owl)
And the pieces the puzzles put on them:
  cu_stake, cu_stake_lit   a post of the old berry cage, seen from above: a ring
              of sawn wood with the twine knotted round it
  cu_pad1..3  a dark patch of earth under a singing mushroom, with one, two or
              three cream dots: which note it is, even in the dark
  cu_slot, cu_slot_on      a note's place in the owl's song: a pale stone with
              a dash, and lit (the one that's wanted next)
  cu_note_red/blue/pink    a note in its place: its colour, and its dots

    python3 tools/art/world/closeups.py [--preview out.png]
"""
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from PIL import Image

from pixel import check, zoom


def render(rows, pal):
    """Rows of letters to pixels; a colour may carry its own alpha (a soft shadow)."""
    im = Image.new("RGBA", (len(rows[0]), len(rows)), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal:
                c = tuple(pal[ch])
                im.putpixel((x, y), c if len(c) == 4 else c + (255,))
    return im

from world import brookfriends as B  # noqa: E402  (the logs)

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..")
ZONES = os.path.join(ROOT, "game", "zone", "zones")
W, H = 96, 100


def zone(zid):
    with open(os.path.join(ZONES, zid, "zone.json")) as f:
        z = json.load(f)
    z["_atlas"] = Image.open(os.path.join(ZONES, zid, "atlas.png")).convert("RGBA")
    z["_ground"] = Image.open(os.path.join(ZONES, zid, "ground.png")).convert("RGBA")
    return z


def part(z, name, flip=False):
    x, y, w, h = z["sprites"][name][:4]
    im = z["_atlas"].crop((x, y, x + w, y + h))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


def put(im, z, name, x, base, flip=False):
    """A prop stood on its feet: x is its middle, base its bottom row."""
    p = part(z, name, flip)
    im.alpha_composite(p, (int(round(x - p.width / 2)), int(base - p.height + 1)))


# ------------------------------------------------------------------ Clover Meadow, for the bunny
def meadow():
    z = zone("meadow")
    g = z["_ground"]
    im = g.crop((150, 22, 150 + W, 22 + H)).copy()
    put(im, z, "bush2", 3, 97)
    put(im, z, "bush4", 94, 99, flip=True)
    put(im, z, "shrooms_pink", 22, 97)
    put(im, z, "tallf3", 74, 96)
    put(im, z, "grass2", 60, 28)
    return im


# ------------------------------------------------------------------ the Old Oak, for the owl
# Painted for the night here, not darkened by the game: a navy glade, the trees a
# muted green, and the stump left warm, so the owl on it is what she looks at.
NAVY = [(30, 32, 66), (40, 43, 84), (50, 55, 102), (60, 66, 116), (84, 92, 146)]


def lum(c):
    return .3 * c[0] + .59 * c[1] + .11 * c[2]


def night(im, tint, keep=1.0):
    """The colours of an image by moonlight: times a tint, some of its colour let go."""
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a:
                l = lum((r, g, b))
                c = [(v * keep + l * (1 - keep)) * t / 255 for v, t in zip((r, g, b), tint)]
                px[x, y] = tuple(int(max(0, min(255, v))) for v in c) + (a,)
    return im


def glade(im):
    """Its grass, by night: each green to a step of navy by how light it is."""
    im = im.copy(); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            l = lum((r, g, b))
            if g > r and g > b:
                n = 0 if l < 105 else 1 if l < 132 else 2 if l < 162 else 3 if l < 185 else 4
                px[x, y] = NAVY[n] + (a,)
            else:                                                       # a flower: its own colour, dimmed
                px[x, y] = (int(r * .62), int(g * .6), int(b * .82), a)
    return im


def oak():
    z = zone("whisperwood")
    im = glade(z["_ground"].crop((36, 214, 36 + W, 214 + H)))

    def at(name, x, base, tint, flip=False, keep=.7):
        p = night(part(z, name, flip), tint, keep)
        paste(im, p, x - p.width // 2, base - p.height + 1)
    trees, near = (150, 176, 196), (112, 140, 176)
    at("bush3", 1, 34, near)
    at("bush5", 95, 36, near, flip=True)
    at("oak", 48, 34, trees)                                       # its crown along the top, its trunk behind the owl
    at("bigfern1", 9, 58, near)
    at("bigfern3", 88, 60, near, flip=True)
    at("flowers_b1", 5, 80, (150, 150, 200))
    at("flowers_b3", 92, 82, (150, 150, 200))
    st = night(plain_stump(z), (232, 214, 224), .95)               # where the owl sits, in front of it
    paste(im, st, 48 - st.width // 2, 53 - st.height + 1)
    return im


def paste(im, p, x, y):
    """alpha_composite that may hang off the edges."""
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0)); layer.paste(p, (x, y)); im.alpha_composite(layer)


# The wood's stump has a little door in it (someone lives there); the owl's is
# just a stump: the door painted out with its bark, the moss kept
STUMP_INK = {"a": (58, 38, 36), "c": (236, 206, 150), "e": (212, 174, 118), "f": (152, 106, 72),
             "g": (118, 80, 56), "h": (184, 136, 92), "o": (84, 56, 44)}
# (row: first column, the bark that goes there)
STUMP_FIX = {6: (12, "cec"), 7: (11, "ggggg"), 8: (11, "fffgggggg"), 9: (11, "fffgggoggg"),
             10: (11, "fffgggoggg"), 11: (11, "fffff"), 12: (11, "fffff"), 13: (10, "ffffooo")}


def plain_stump(z):
    im = part(z, "stump")
    for y, (x0, r) in STUMP_FIX.items():
        for i, ch in enumerate(r):
            im.putpixel((x0 + i, y), STUMP_INK[ch] + (255,))
    return im


# ------------------------------------------------------------------ the mill pond, for the otter
def pond():
    """The bank along the top, reeds and pads at the edges, and open water for the jam."""
    z = zone("town")
    g = z["_ground"]
    w, h, bank = 99, 108, (122, 104, 72)
    lite = g.getpixel((60, 690))[:3]; deep = g.getpixel((130, 690))[:3]; shade = g.getpixel((130, 641))[:3]
    im = Image.new("RGBA", (w, h), lite + (255,))
    im.paste(zone("meadow")["_ground"].crop((150, 60, 150 + w, 90)), (0, 0))
    edge = [21, 21, 21, 21, 20, 20, 20, 20, 20, 19, 19, 19, 19, 19, 19, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18]
    px = im.load()
    for x in range(w):
        e = edge[min(24, min(x, w - 1 - x) // 2)]
        px[x, e] = bank + (255,); px[x, e + 1] = shade + (255,); px[x, e + 2] = shade + (255,)
        for y in range(e + 3, h):
            d = ((x - 52) / 47) ** 2 + ((y - 70) / 34) ** 2
            px[x, y] = (deep if d < 1 else lite) + (255,)
    for (sx, sy), (x, y) in {(110, 675): (1, 100), (170, 679): (88, 101), (150, 715): (44, 102)}.items():   # its lily pads
        im.alpha_composite(lily(g, sx, sy), (x, y))
    for n, x, b in (("reeds0", 6, 24), ("reeds3", 14, 23), ("reeds2", 74, 22), ("grass2", 30, 17), ("bush2", 45, 15)):
        put(im, z, n, x, b)
    return im


def lily(g, x, y):
    """A pad off the pond, its water left behind."""
    c = g.crop((x, y, x + 10, y + 7)).copy(); px = c.load()
    for j in range(c.height):
        for i in range(c.width):
            r, gg, b, a = px[i, j]
            if b > gg:
                px[i, j] = (0, 0, 0, 0)
    return c


# ------------------------------------------------------------------ the pieces
STAKE_PAL = {"k": (74, 46, 36), "w": (232, 196, 140), "r": (196, 140, 86), "c": (166, 104, 58),
             "d": (120, 76, 44), "s": (0, 0, 0, 60), "t": (214, 176, 116), "T": (250, 230, 180)}
STAKE = check([
    "...kkkkk...",
    "..kwwwwwk..",
    ".kwrrrrrwk.",
    "kwrrcccrrwk",
    "kwrcrrrcrwk",
    "kwrrcccrrwk",
    ".kwrrrrrwk.",
    "kdkwwwwwkdk",
    "kddkkkkkddk",
    "kdddddddddk",
    ".kdddddddk.",
    "..sssssss..",
], "stake")


def stake(lit=False):
    pal = dict(STAKE_PAL)
    if lit:
        pal.update({"w": (255, 236, 176), "r": (248, 204, 120), "c": (226, 160, 82)})
    return render(STAKE, pal)


PAD_PAL = {"k": (40, 26, 34), "m": (64, 42, 50), "o": (255, 244, 214), "s": (0, 0, 0, 50)}


def pad(n):
    w = 19
    rows = ["..kkkkkkkkkkkkkkk..",
            ".kmmmmmmmmmmmmmmmk.",
            "kmmmmmmmmmmmmmmmmmk",
            "kmmmmmmmmmmmmmmmmmk",
            ".kmmmmmmmmmmmmmmmk.",
            "..kkkkkkkkkkkkkkk.."]
    g = [list(r) for r in rows]
    xs = {1: [9], 2: [6, 11], 3: [4, 8, 12]}[n]
    for x in xs:
        for dx in (0, 1):
            for dy in (2, 3):
                g[dy][x + dx] = "o"
    return render(["".join(r) for r in g], PAD_PAL)


SLOT_PAL = {"k": (74, 46, 60), "p": (255, 246, 226), "q": (226, 208, 190), "h": (255, 255, 248), "m": (150, 120, 124),
            "o": (255, 246, 226), "s": (0, 0, 0, 55)}
SLOT = check([
    "...kkkkkkkk...",
    ".kkppppppppkk.",
    "khhppppppppppk",
    "khppppppppppqk",
    "kppppppppppppk",
    "kppppppppppppk",
    "kppppppppppppk",
    "kqppppppppppqk",
    ".kkqqqqqqqqkk.",
    "...kkkkkkkk...",
    "..ssssssssss..",
], "slot")
# a note in its place: the note's own colour, and its one, two or three dots
NOTE_PALS = {
    "red": {"k": (98, 34, 44), "p": (236, 92, 84), "q": (196, 60, 64), "h": (255, 168, 156)},
    "blue": {"k": (40, 52, 104), "p": (104, 168, 236), "q": (70, 124, 204), "h": (190, 226, 255)},
    "pink": {"k": (104, 40, 84), "p": (240, 140, 196), "q": (206, 98, 160), "h": (255, 210, 234)},
}


def slot(lit=False, note=None, dots=0):
    g = [list(r) for r in SLOT]
    pal = dict(SLOT_PAL)
    if note:
        pal.update(NOTE_PALS[note])
        for x in {1: [6], 2: [4, 8], 3: [2, 6, 10]}[dots]:
            for dx in (0, 1):
                for dy in (4, 5):
                    g[dy][x + dx] = "o"
    else:
        for x in range(5, 9):
            g[5][x] = "m"                                           # an empty place: a little dash
        if lit:
            pal.update({"p": (255, 236, 168), "q": (240, 200, 120), "m": (214, 150, 80), "k": (140, 84, 50)})
    return render(["".join(r) for r in g], pal)


def sprites():
    return {
        "cu_meadow": meadow(), "cu_oak": oak(),
        "cu_stake": stake(), "cu_stake_lit": stake(True),
        "cu_pad1": pad(1), "cu_pad2": pad(2), "cu_pad3": pad(3),
        "cu_slot": slot(), "cu_slot_on": slot(True),
        "cu_pond": pond(),
        "cu_log_h2": B.log_h(2, 1, 10), "cu_log_h2b": B.log_h(2, 5, 10), "cu_log_v2": B.log_v(2, 2, 12), "cu_log_v2b": B.log_v(2, 7, 12), "cu_log_v3": B.log_v(3, 3, 12),
        "cu_note_red": slot(note="red", dots=1), "cu_note_blue": slot(note="blue", dots=2), "cu_note_pink": slot(note="pink", dots=3),
    }


def export():
    ims = sprites()
    Wd = sum(i.width + 1 for i in ims.values()); Hd = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    d = os.path.join(ROOT, "game", "zone", "wild")
    sheet.save(os.path.join(d, "closeup.png"))
    with open(os.path.join(d, "closeup.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    return ims


if __name__ == "__main__":
    ims = export()
    if "--preview" in sys.argv:
        out = sys.argv[sys.argv.index("--preview") + 1]
        strip = Image.new("RGBA", (W * 2 + 12, H + 40), (40, 30, 40, 255))
        strip.alpha_composite(ims["cu_meadow"], (0, 0)); strip.alpha_composite(ims["cu_oak"], (W + 12, 0))
        x = 2
        for n in ["cu_stake", "cu_stake_lit", "cu_pad1", "cu_pad2", "cu_pad3", "cu_slot", "cu_slot_on", "cu_note_red", "cu_note_blue", "cu_note_pink"]:
            strip.alpha_composite(ims[n], (x, H + 14)); x += ims[n].width + 6
        zoom(strip, 5).save(out)
