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
  cu_wood     the grass by the hollow log, a trodden spot at every step (the fox)
  cu_cover, cu_twigs, cu_snug   a bush to hide in, dry twigs, and the corner of
              pink blanket it drags home to its basket
  cu_hollow   the cold hollow by the leaf pile, and cu_leaf_*, eight leaves of
              different shapes to tuck in round it (the hedgehog)
  cu_crag     the ledge on Mistpine Ridge, with cu_stone (steady) and cu_crack
              (cracked) to pile into steps (the goat kid)
  cu_yard     the green under the stone bridge and its hollow, and cu_ball0/1,
              the pink ball (the bridge pup)
  cu_marsh_*  the Misty Reeds: open grass, a mud flat, a still pool; cu_reeds0..2
              and cu_parted, the clumps; cu_in_*, who else is in them; and
              cu_skinny, a very thin tree to hide behind (the fawn)
  cu_starry   the Moonlit Glade at midnight: sky, pines, moon pool; cu_wreath, the
              star lily wreath (the white stag)
  cu_hollows  a rock face in the Mossy Hollows, a ledge at its foot; cu_cap_on and
              cu_cap_off, a glowcap awake and asleep (the bat pup)
  cu_earth    soft earth in the Old Workings, under a timbered wall (the mole)
  cu_springs  a crystal cave wall, two springs at the top and a basin below;
              cu_ch_i0/1, cu_ch_l0..3, cu_ch_x, the stone channels that turn (the axolotl)
  cu_ember    a warm ledge in the Ember Deep, from above, with fire in its cracks;
              cu_st_0..15, the stones on it, each with the way it rolls carved in (the tortoise)
  cu_frost    a snowy hall in the Frost Vaults; cu_ice_f and cu_ice_c, a frosted block of ice
              and a clear one; cu_heap, cu_heap_b, a heap of snow and what's left of one;
              cu_paws, the marks where it stops to look (the snow leopard)
  cu_warren   Clover Meadow cut away: five burrows under the grass; cu_rab_w, _b, _g (and
              _c, eyes shut), the rabbits; cu_bis_0/1 (and _c, _j), Biscuit upside down, stuck
  cu_ridge    a snowfield up on Mistpine Ridge; cu_snow_0..2, a patch of it; cu_dug_0..3a/b, a
              patch brushed away, cold to warm; cu_hare, cu_hare_c, a snow hare; cu_juni and
              cu_juni_o, Juniper curled up under it, asleep and awake
  cu_ferns    a clearing in Whisperwood; cu_sc_d, _m, _b, _l, what a nose stirs up there: a
              daisy, a mushroom, berries, a leaf; cu_step, somewhere
              to step, cu_scent, a step she's sure of; cu_log, the
              log the order's laid out on; cu_fern_0/1, the ferns with Clementine's tail in
              them, cu_fern_f, the same ferns in front of her
  cu_cove     Gull Cove at low tide: the sandbar with the old boat, shallow water, her
              own beach; cu_pl_h, cu_pl_v, a plank; cu_pip_1..6, the spots on half a plank;
              cu_stone_s, a stone to start or end on; cu_gull_0..2, a gull stood, and flying
  cu_slot, cu_slot_on      a note's place in the owl's song: a pale stone with
              a dash, and lit (the one that's wanted next)
  cu_note_red/blue/pink    a note in its place: its colour, and its dots

    python3 tools/art/world/closeups.py [--preview out.png]
"""
import json
import math
import os
import random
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
from world.lostdogs import fernbed  # noqa: E402  (Clementine's ferns)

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


# ------------------------------------------------------------------ the old pine, for the red panda
PINE_LIT, PINE_MID, PINE_DARK, PINE_INK = (130, 184, 164), (84, 146, 134), (58, 112, 110), (30, 58, 66)
BARK_K, BARK_L, BARK_M, BARK_D = (64, 38, 36), (176, 118, 78), (142, 90, 60), (104, 64, 48)
BOUGHS = [25, 52, 79, 105]                                          # where things stand: the panda's bough, two more, the ground


def pine():
    """Close in among the boughs of the old pine: misty trees behind, its trunk up the
    middle, and three long branches with the needles hanging under them."""
    w, h = 96, 124
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):                                              # the mist, a little lighter lower down
        c = [(150, 192, 200), (164, 204, 206), (180, 214, 210), (194, 222, 212)][min(3, y // 28)]
        for x in range(w):
            px[x, y] = c + (255,)
    z = zone("ridge")
    for n, x, b, k in (("pine15", 10, 66, .52), ("pine34", 86, 60, .52), ("pine6", 30, 104, .4), ("pine23", 70, 106, .4), ("pine27", 2, 110, .34), ("pine31", 95, 112, .34)):
        p = part(z, n); q = p.load()                                # far pines, faded into the mist
        for j in range(p.height):
            for i in range(p.width):
                r, g, bb, a = q[i, j]
                if a:
                    q[i, j] = tuple(int(v * k + m * (1 - k)) for v, m in zip((r, g, bb), (160, 200, 204))) + (255,)
        paste(im, p, x - p.width // 2, b - p.height + 1)
    px = im.load()
    for y in range(0, 108):                                         # the trunk
        x0 = 41 - y // 40; x1 = 54 + y // 40
        for x in range(x0, x1 + 1):
            c = BARK_K if x in (x0, x1) else BARK_L if x < x0 + 4 else BARK_D if x > x1 - 5 else BARK_M
            if BARK_K != c and (x * 3 + y // 4 * 5) % 11 == 0 and y % 4 != 0:
                c = BARK_D
            px[x, y] = c + (255,)
    for i, b in enumerate(BOUGHS[:3]):                              # the branches, a fringe of needles hanging under each
        for x in range(w):
            sag = abs(x - 48) // 22
            y0 = b + sag
            depth = [7, 9, 6, 8, 5, 9, 7, 6][(x // 3 + i * 3) % 8] - (1 if x % 3 != 1 else 0)
            for y in range(y0 + 3, y0 + 3 + depth):
                k = y - y0 - 3
                c = PINE_LIT if k < 2 and x % 5 else PINE_MID if k < 4 else PINE_DARK
                px[x, y] = (PINE_INK if k == depth - 1 else c) + (255,)
            for k, c in enumerate((BARK_K, BARK_L, BARK_M, BARK_D)):
                px[x, y0 + k - 1 + 1] = c + (255,) if k else BARK_K + (255,)
    g = z["_ground"].crop((290, 372, 290 + w, 372 + 20))            # the grass at its foot
    im.paste(g, (0, 104))
    for x in range(w):
        if (x * 5) % 7 < 3:
            px[x, 103] = im.getpixel((x, 105))
    return im


def outlined(rows, pal, ink):
    """A fill drawn in letters, given its dark outline all round (1 px bigger each way)."""
    w, h = len(rows[0]) + 2, len(rows) + 2
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    full = {(x + 1, y + 1): ch for y, r in enumerate(rows) for x, ch in enumerate(r) if ch != "."}
    for (x, y) in full:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in full:
                px[x + dx, y + dy] = ink + (255,)
    for (x, y), ch in full.items():
        px[x, y] = pal[ch] + (255,)
    return im


# what's caught in the branches, six kinds: each its own shape as well as its own colour
BITS = {
    "cone": (check(["....hbb....", "...hbdbb...", "..hbhbdbd..", ".hbdbhbdbd.", ".bdbhbdbhd.", "hbhbdbhbdbd", "bdbdbhbdbhd", ".bhbdbdbhd.", ".dbdbhbdbd.", "..dbdbdbd..", "....ddd...."], "cone"),
             {"h": (222, 164, 108), "b": (178, 116, 70), "d": (122, 74, 50)}, (70, 40, 36)),
    "maple": (check([".....r.....", "r...rrr...r", "rr..rhr..rr", "rrr.rhr.rrr", ".rrrrhrrrr.", ".rhrrhrrhr.", "rrrhrhrhrrr", "rrrrhhhrrrr", "..rrrhrrr..", ".rrrrhrrrr.", ".....d.....", ".....d....."], "maple"),
              {"r": (232, 78, 62), "h": (255, 150, 116), "d": (150, 48, 48)}, (98, 28, 40)),
    "ginkgo": (check([".yyy...yyy.", "yyhyy.yyhyy", "yhyyy.yyyhy", "yyhyyyyyhyy", "yyyhyyyhyyy", ".yyhyyyhyy.", ".yyyhyhyyy.", "..yyyhyyy..", "...yyyyy...", ".....d.....", ".....d.....", "......d...."], "ginkgo"),
               {"y": (250, 204, 72), "h": (255, 238, 150), "d": (190, 134, 48)}, (118, 74, 34)),
    "berry": (check(["......gGg..", "....sgGg...", "..bb.s.bb..", ".bhbbsbhbb.", "bhbbbbhbbbb", "bbbbbbbbbbd", "bbbbdbbbbdd", ".bbdbbbddd.", "...bhbbb...", "...bbbbd...", "....bdd...."], "berry"),
              {"b": (88, 128, 232), "h": (190, 216, 255), "d": (58, 84, 180), "g": (120, 196, 96), "G": (74, 150, 78), "s": (74, 120, 70)}, (34, 38, 92)),
    "bloom": (check(["....ppp....", "...pphpp...", ".ppphppppp.", "pphppppphpp", "phppyyyphpp", "ppppyoyyppp", ".pppyyyppp.", ".pppppppqp.", "pphpp.pphpq", "pppq...pppq", ".qq.....qq."], "bloom"),
              {"p": (250, 148, 196), "h": (255, 214, 232), "q": (218, 100, 160), "y": (255, 222, 104), "o": (232, 160, 60)}, (112, 40, 84)),
    "cap": (check(["...vvvvv...", "..vhvvvwv..", ".vhvvwvvvv.", "vvvvvvvvwvv", "vwvvvwvvvvu", "uvvvvvvvvuu", ".uuuuuuuuu.", "....ccd....", "....ccd....", "...cccdd...", "...ccddd..."], "cap"),
            {"v": (156, 108, 214), "h": (206, 170, 246), "w": (240, 226, 255), "u": (112, 72, 168), "c": (255, 240, 214), "d": (222, 194, 166)}, (62, 34, 92)),
}


def bit(name):
    return outlined(*BITS[name])


def tray():
    """Her basket for them: five places."""
    w, h = 91, 19
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    for y in range(h):
        for x in range(w):
            if (x in (0, w - 1) and y in (0, 1, h - 1, h - 2)) or (x in (1, w - 2) and y in (0, h - 1)):
                continue
            edge = x in (0, w - 1) or y in (0, h - 1) or (x in (1, w - 2) and y in (1, h - 2))
            c = BARK_K if edge else (214, 160, 104) if y == 1 else (150, 96, 62) if y == h - 2 else (186, 130, 82)
            i = (x - 3) % 17
            if 2 <= y <= h - 3 and 3 <= x < 88 and i < 16:
                inner = 0 < i < 15 and 2 < y < h - 3
                c = (104, 66, 50) if not inner else (246, 226, 190) if y > 4 else (222, 192, 152)
            px[x, y] = c + (255,)
    return im


# ------------------------------------------------------------------ Whisperwood, for the fox's trail
# Six patches across and seven down (game/zone/trail.js, which has the same map):
# S the log's mouth, B a bush to hide in, t dry twigs, r something in the way, G the blanket
TRAIL = ["LLLSrB", "tB...B", "B.tt.t", "t..B.B", ".B.tt.", "rrt.B.", "GGB..."]
TW, TH, TX, TY = 15, 15, 3, 13                                     # a patch's size, and where the first one starts


def wood():
    """Close in on the grass by the hollow log, a trodden spot at every step of the way."""
    z = zone("whisperwood"); w, h = 96, TY + TH * 7 + 2
    g = z["_ground"]
    im = Image.new("RGBA", (w, h)); im.paste(g.crop((300, 476, 396, 536)), (0, 0)); im.paste(g.crop((300, 476, 396, 536)).transpose(Image.FLIP_LEFT_RIGHT), (0, 60))
    px = im.load()
    lit, edge = (172, 214, 118), (160, 206, 110)
    for r, row in enumerate(TRAIL):
        for c, ch in enumerate(row):
            if ch in "LrG":
                continue
            cx, cy = TX + c * TW + 7, TY + r * TH + 10
            for y in range(-3, 4):
                for x in range(-6, 7):
                    d = (x / 6.4) ** 2 + (y / 3.4) ** 2
                    if d < 1 and 0 <= cx + x < w and 0 <= cy + y < h:
                        px[cx + x, cy + y] = (lit if d < .55 else edge if (x + y) % 2 else px[cx + x, cy + y][:3]) + (255,)
    put(im, z, "flowers_b1", 8, 96) if "flowers_b1" in z["sprites"] else None
    st = plain_stump(z)
    paste(im, st, TX + 7 - 4, TY + 5 * TH - 3)                       # in the way: a stump, and a couple of stones
    rk = part(z, "rock")
    paste(im, rk, TX + 4 * TW + 1, TY + 4); paste(im, rk, TX + 4 * TW + 6, TY + 8)
    return im


def blob(w, h, balls, ink, pal):
    """A bush: round clumps of leaves, back to front, each lit from the top left and
    shaded where it tucks under the next; the dark line only round the outside."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load(); on = set()
    for cx, cy, r in balls:
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                dx, dy = x - cx, (y - cy) * 1.1
                d = math.hypot(dx, dy)
                if d > r:
                    continue
                k = (dx * .6 + dy) / r
                c = pal[3] if d > r - .9 and k > .1 else pal[0] if k < -.55 else pal[1] if k < .42 else pal[2]
                px[x, y] = c + (255,); on.add((x, y))
    for x, y in on:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in on:
                px[x + a, y + b] = ink + (255,)
    return im


def cover(kind=0):
    """A little bush, big enough for a fox kit to vanish behind: plain, or in flower."""
    im = blob(21, 16, [(6, 6.5, 4.6), (14.5, 6, 4.6), (10, 5, 4.4), (4.6, 10.5, 3.9), (16, 10.4, 3.9), (10.4, 10, 5)],
              (36, 74, 66), [(150, 206, 108), (112, 178, 96), (84, 150, 88), (62, 122, 82)])
    px = im.load()
    for x, y in ((5, 4), (13, 3), (9, 7), (3, 9), (15, 9), (11, 11)):     # leaves catching the light
        px[x, y] = (186, 228, 130, 255); px[x + 1, y + 1] = (170, 218, 120, 255)
    if kind:
        for x, y in ((7, 5), (14, 6), (5, 11), (12, 9), (17, 11)):
            for a, b in ((0, 0), (1, 0), (0, 1), (1, 1)):
                px[x + a, y + b] = ((255, 214, 232) if a + b == 0 else (244, 150, 190)) + (255,)
    return im


TWIGS = check([
    "..........kkk.",
    "kkk.....kkhbk.",
    "kbhkk.kkhbkk..",
    ".kkbhkhbkk....",
    "...kkbbhkkk...",
    "..kkhbkkbhkkk.",
    ".khbkk..kkbhbk",
    ".kkk......kkk.",
], "twigs")
TWIG_PAL = {"k": (88, 58, 44), "b": (176, 126, 82), "h": (222, 180, 126), "d": (130, 88, 58)}


def snug():
    """At home, its basket: a corner of the pink blanket, dragged in over the rim."""
    rows = check([".kkkkkkkk..", "kPwPwPwPwk.", "kwPwPwPwPk.", "kPwPwPwPwk.", ".kPwPwPwk..", "..kwPwPk...", "...kPwk....", "....kk....."], "snug")
    return render(rows, {"k": (170, 74, 112), "P": (240, 146, 180), "w": (255, 218, 230)})


# ------------------------------------------------------------------ Clover Meadow, for the hedgehog's nest
# Eight leaves, each its own shape, stem down (game/zone/nest.js turns them by
# quarters, and makes the gaps out of the same shapes). All 15 by 15.
LEAVES = {
    "oak": (["....oo.....", "...ohoo....", ".ooohooo.o.", "oohoohooooo", ".oohohohoo.", "..ooohooo..", ".oohohohoo.", "ooooohooooo", "ohooohooohr", ".rr.oho.rr.", ".....d....."],
            {"o": (214, 132, 62), "h": (250, 190, 108), "r": (176, 98, 50), "d": (120, 70, 44)}, (92, 48, 34)),
    "willow": (["..g..", ".ggg.", ".ghg.", "gghgg", "gghgr", "gghgr", "gghgr", "gghgr", "gghgr", ".ghr.", ".ghr.", "..h..", "..d.."],
               {"g": (122, 190, 96), "h": (204, 236, 150), "r": (82, 150, 84), "d": (60, 104, 70)}, (34, 76, 62)),
    "heart": ([".....p.....", "....phr....", "...pphrr...", "..pphhrrr..", ".pphphprrr.", "ppphphphrrr", "pphpphpprhr", "ppppphprrrr", ".pppphrrrr.", "..pp.d.rr..", ".....d....."],
              {"p": (240, 104, 124), "h": (255, 188, 190), "r": (204, 66, 98), "d": (130, 44, 70)}, (98, 28, 56)),
    "fern": ([".....g.....", "...g.h.g...", "...gghgg...", ".g..ghg..g.", ".gg..h..gg.", "..gg.h.gg..", "g..gghgg..g", "gg..ghg..gg", ".gg..h..gg.", "..ggghggg..", "....ghg....", ".....d....."],
             {"g": (74, 164, 130), "h": (170, 226, 178), "d": (44, 100, 84)}, (24, 70, 66)),
    "birch": ([".....y.....", "....yhy....", "...yyhyo...", ".y.yyhyo.o.", ".yyhyhyhoo.", "yyyyhhhyooo", ".yyyyhyyoo.", "yyhyyhyyhoo", ".yyyhhhyoo.", "..y.yhy.o..", ".....d....."],
              {"y": (248, 206, 78), "h": (255, 244, 170), "o": (222, 160, 56), "d": (150, 96, 44)}, (116, 70, 34)),
    "clover": (["...cc.cc...", "..chccchc..", "..cchchcc..", "...cchcc...", ".cc..h..cc.", "chcc.h.ccrc", "cchhchchhcr", "ccrc.h.crrc", ".cr..h..rr.", ".....h.....", ".....d....."],
               {"c": (110, 196, 118), "h": (214, 246, 186), "r": (72, 156, 98), "d": (52, 112, 78)}, (28, 82, 66)),
}


def leaf(name):
    im = bit(name) if name in BITS else outlined([r.ljust(max(map(len, LEAVES[name][0])), ".") for r in LEAVES[name][0]], *LEAVES[name][1:])
    out = Image.new("RGBA", (15, 15), (0, 0, 0, 0))
    out.alpha_composite(im, ((15 - im.width) // 2, (15 - im.height) // 2))
    return out


def hollow():
    """The hollow by the leaf pile where it's curled up: bare cold earth, a rim of
    straw round it, and a clear patch of grass below for the leaves."""
    z = zone("meadow"); w, h = 96, 118
    g = z["_ground"].crop((150, 46, 246, 134))
    im = Image.new("RGBA", (w, h)); im.paste(g, (0, 0)); im.paste(g.transpose(Image.FLIP_LEFT_RIGHT), (0, 80))
    px = im.load()
    straw = [(238, 208, 134), (214, 176, 100), (250, 228, 168), (190, 148, 84)]
    for y in range(h):
        for x in range(w):
            wob = 1.4 * math.sin(math.atan2(y - 40, x - 48) * 9) + .8 * math.sin(math.atan2(y - 40, x - 48) * 23)
            d = math.hypot((x - 48) / 1.2, (y - 40)) + wob * .5
            if d > 38:
                continue
            if d > 34.5:
                n = (x * 7 + y * 13 + (x * y) % 5) % 7
                c = straw[n % 4] if n < 6 else px[x, y][:3]
            elif d > 33:
                c = (110, 74, 54)
            else:
                n = (x * 11 + y * 17 + (x * x + y) % 13) % 41
                c = (164, 116, 78) if n > 2 else (142, 98, 68) if n else (190, 142, 98)
                if d > 30.5:
                    c = (142, 98, 68)
            px[x, y] = c + (255,)
    return im


def leaflet():
    """The tiny leaf that rides about on its back, at home."""
    return outlined(["..p..", ".php.", "pphpp", ".phr."], LEAVES["heart"][1], LEAVES["heart"][2])


# ------------------------------------------------------------------ Mistpine Ridge, for the goat's steps
ROCK = {"k": (64, 62, 88), "l": (214, 218, 226), "m": (172, 176, 192), "d": (132, 134, 160), "e": (104, 106, 134)}
SAND = {"k": (96, 62, 52), "l": (240, 210, 162), "m": (214, 172, 122), "d": (178, 132, 94), "e": (146, 102, 78)}


def crag():
    """The misty ridge, close in: the ledge it's stuck on down the left (a line across
    it at every stone's height), and room for four piles on the grass beside it."""
    w, h = 96, 118
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):
        c = [(150, 192, 200), (164, 204, 206), (180, 214, 210), (194, 222, 212)][min(3, y // 26)]
        for x in range(w):
            px[x, y] = c + (255,)
    z = zone("ridge")
    for n, x, b, k in (("pine15", 34, 84, .34), ("pine34", 90, 78, .34), ("pine6", 62, 92, .26), ("pine23", 20, 96, .3), ("pine27", 80, 100, .3)):
        p = part(z, n); q = p.load()
        for j in range(p.height):
            for i in range(p.width):
                r, g, bb, a = q[i, j]
                if a:
                    q[i, j] = tuple(int(v * k + m * (1 - k)) for v, m in zip((r, g, bb), (164, 204, 206))) + (255,)
        paste(im, p, x - p.width // 2, b - p.height + 1)
    im.paste(z["_ground"].crop((300, 412, 300 + w, 412 + 22)), (0, 97))
    px = im.load()
    for x in range(w):
        if (x * 5) % 7 < 3:
            px[x, 96] = im.getpixel((x, 98))
    for y in range(34, 104):                                          # the ledge
        edge = 17 + (1 if (y // 5) % 3 == 0 else 0) - (1 if y == 34 else 0)
        for x in range(0, edge + 1):
            k = (y - 34) % 14
            c = ROCK["k"] if x == edge or y == 34 or y == 103 else ROCK["e"] if k == 0 and x > 3 else ROCK["l"] if y < 38 else ROCK["d"] if x > edge - 5 else ROCK["m"]
            if c == ROCK["m"] and (x * 7 + y * 5) % 19 == 0:
                c = ROCK["d"]
            px[x, y] = c + (255,)
    for x in range(0, 17):                                            # moss along the top of it
        for y in range(35, 36 + (x * 5 % 3)):
            px[x, y] = ((132, 188, 92) if (x + y) % 3 else (164, 212, 112)) + (255,)
    return im


def stone(kind, v=0):
    """A flat-topped stone, a pile's worth high (14): steady and grey, or sandy and cracked."""
    P = SAND if kind == "c" else ROCK
    w, h = 18, 15
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load()
    for y in range(h):
        inset = {0: 2, 1: 1, h - 1: 2, h - 2: 1}.get(y, 0)
        for x in range(inset, w - inset):
            edge = x in (inset, w - 1 - inset) or y in (0, h - 1) or (y in (1, h - 2) and x in (inset, w - 1 - inset))
            c = P["k"] if edge else P["l"] if y < 5 - (x + v) % 5 // 4 else P["d"] if x > 11 + v or y > 11 else P["m"]
            if not edge and y > 5 and (x * 5 + y * 3 + v * 4) % 13 == 0:
                c = P["e"]
            px[x, y] = c + (255,)
    if kind == "c":
        for x, y in ((8, 1), (8, 2), (7, 3), (7, 4), (8, 5), (9, 6), (9, 7), (8, 8), (7, 9), (7, 10), (8, 11), (10, 7), (11, 8), (12, 8), (6, 4), (5, 5), (4, 5)):
            px[x, y] = P["k"] + (255,)
        for x, y in ((9, 2), (8, 3), (10, 6), (9, 8), (8, 9)):
            px[x, y] = P["l"] + (255,)
    elif v:                                                          # a little moss on some of the steady ones
        for x in range(3, 9):
            px[x, 1] = (132, 188, 92, 255)
        for x in (4, 6, 7):
            px[x, 2] = (110, 166, 84, 255)
    return im


# ------------------------------------------------------------------ the yard under the stone bridge, for the pup
# Six squares across, seven down (game/zone/fetch.js has the same map): what stands in the way
YARD = [".....b", ".c....", "....c.", "s...bs", "..c...", "......", "...b.."]
YX, YY, YW, YH = 3, 22, 15, 14
BRICK = [(222, 212, 200), (204, 192, 182), (186, 172, 166)]


def yard():
    """The bridge's side along the top, with the dark hollow in it, and a mown green in
    front (its squares show which way a ball will go), with a stone kerb all round."""
    z = zone("town"); w, h = 96, YY + YH * 7 + 4
    im = Image.new("RGBA", (w, h)); px = im.load()
    a, b = (150, 200, 104), (162, 210, 112)
    for y in range(h):
        for x in range(w):
            c = a if ((x - YX) // YW + (y - YY) // YH) % 2 else b
            n = (x * 13 + y * 29 + (x * y) % 17) % 97
            px[x, y] = ((118, 172, 88) if n == 0 else (180, 222, 128) if n == 1 else c) + (255,)
    for y in range(YY - 1):                                           # the bridge
        for x in range(w):
            row = y // 5; k = (x + row % 2 * 5) % 11
            c = (142, 128, 128) if y % 5 == 4 or k == 10 else BRICK[(x + row % 2 * 5) // 11 * 3 % 3 if (row + (x + row % 2 * 5) // 11) % 3 else 1]
            if y % 5 == 0 and k != 10:
                c = tuple(min(255, v + 14) for v in c)
            px[x, y] = c + (255,)
    for x in range(w):
        px[x, YY - 1] = (96, 78, 76, 255); px[x, YY] = (112, 160, 82, 255)
        if x % 4 != 2:
            px[x, YY + 1] = (128, 180, 92, 255)
    cx = YX + 3 * YW + 7                                              # the hollow under it
    for y in range(1, YY):
        for x in range(cx - 14, cx + 15):
            d = math.hypot((x - cx) / 13, (y - 13) / 13) if y < 13 else abs(x - cx) / 13
            if d <= 1.02:
                px[x, y] = ((238, 230, 218) if d > .88 and x < cx else (196, 182, 174) if d > .88 else (104, 80, 88) if d > .78 else (134, 106, 110) if y < 9 else (150, 122, 122)) + (255,)
    for y in range(YY, h):                                            # the kerb
        for x in (0, 1, 2, w - 3, w - 2, w - 1):
            i = x if x < 3 else w - 1 - x
            px[x, y] = ((142, 128, 128) if i == 2 or y % 9 == 8 else BRICK[y // 9 % 3]) + (255,)
    for x in range(w):
        for y in range(h - 4, h):
            px[x, y] = ((142, 128, 128) if y in (h - 4, h - 1) or x % 11 == 10 else BRICK[x // 11 % 3]) + (255,)
    return im


def toy(turn=0):
    """Yuuki's pink ball, close up; two frames, to roll it."""
    rows = [["...kkk...", ".kkppwkk.", ".kpppwwk.", "kpppwwPPk", "kppwwpPPk", "kpwwpppPk", ".kwwpppk.", ".kkwppkk.", "...kkk..."],
            ["...kkk...", ".kkhppkk.", ".khhpppk.", "khppppPPk", "kwwwwwwwk", "kwwwwwwPk", ".kpppPPk.", ".kkpPPkk.", "...kkk..."]][turn]
    return render(check(rows, "toy"), {"k": (120, 40, 84), "p": (244, 116, 168), "P": (210, 78, 136), "w": (255, 236, 244), "h": (255, 184, 212)})


# ------------------------------------------------------------------ the Misty Reeds, for the fawn's hide-and-seek
REED = [(170, 218, 122), (128, 190, 100), (92, 160, 92), (62, 124, 86)]
REED_INK = (34, 70, 66)


def rim(im, ink):
    """A dark line round the outside only."""
    px = im.load(); on = {(x, y) for x in range(im.width) for y in range(im.height) if px[x, y][3]}
    for x, y in on:
        for a, b in ((1, 0), (-1, 0), (0, -1)):
            p = (x + a, y + b)
            if p not in on and 0 <= p[0] < im.width and 0 <= p[1] < im.height:
                px[p] = ink + (255,)
    return im


def outer(im):
    """Room for a line round it."""
    o = Image.new("RGBA", (im.width + 2, im.height + 2), (0, 0, 0, 0)); o.alpha_composite(im, (1, 1))
    return o


def clump(seed, parted=False):
    """A clump of reeds, thick enough to hide a fawn: broad blades from one foot, dark at
    the back and light in front. Parted: bent aside, so you can see nobody's in there."""
    w, h = 27, 25
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); px = im.load(); r = random.Random(seed)
    for layer, (n, tall) in enumerate(((9, 23), (8, 20), (7, 15))):
        for i in range(n):
            u = (i + .5) / n * 2 - 1
            if parted and abs(u) < .34:
                continue
            x0 = 13 + u * 8.6; hh = tall * (1 - .3 * u * u) * r.uniform(.84, 1); lean = u * 3.4 + r.uniform(-1.4, 1.4)
            if parted:
                lean = (1 if u > 0 else -1) * r.uniform(3.5, 6.5); hh *= .72
            for s in range(int(hh) + 1):
                k = s / hh; x = x0 + lean * k * k; y = h - 1 - s
                wd = 3 if k < .55 else 2 if k < .86 else 1
                for j in range(wd):
                    xx = int(round(x - wd / 2 + j))
                    if 1 <= xx < w - 1 and 1 <= y < h:
                        c = REED[min(3, 3 - layer + (1 if j == wd - 1 and wd > 1 else 0) - (1 if j == 0 and k > .3 else 0))]
                        px[xx, y] = c + (255,)
    for x in range(w):                                                # its foot, in shadow
        for y in range(h - 3, h):
            if px[x, y][3]:
                px[x, y] = tuple(int(v * .84) for v in px[x, y][:3]) + (255,)
    return rim(im, REED_INK)


def marsh(kind, h=124):
    """What's behind the reeds: open marsh grass ("grass"), a wet mud flat with grass round
    it ("mud"), or a still pool with a bank along the top ("pool"). Mist and trees beyond."""
    w = 96
    im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random({"grass": 3, "mud": 5, "pool": 8}[kind])
    top = [30 + round(1.4 * math.sin(x * .11 + 1)) for x in range(w)]
    for y in range(h):
        for x in range(w):
            px[x, y] = ((206, 230, 226) if y < 9 else (188, 220, 214) if y < 19 else (172, 208, 200)) + (255,)
    for base, c, hs, step in ((27, (150, 192, 184), (9, 17), 7), (32, (120, 170, 154), (6, 12), 9)):       # trees in the mist
        for cx in range(-3, w + 6, step):
            t = r.randint(*hs); rad = r.uniform(4, 6)
            for y in range(int(base - t - rad), base):
                for x in range(int(cx - rad), int(cx + rad) + 1):
                    if 0 <= x < w and 0 <= y < h and (y > base - t or math.hypot(x - cx, y - (base - t)) < rad):
                        px[x, y] = c + (255,)
    gl, gm, gd = (160, 206, 116), (142, 192, 104), (118, 172, 92)
    for x in range(w):
        for y in range(top[x], h):
            n = r.random(); band = math.sin(x * .07 + y * .19) + math.sin(y * .11 - x * .05)
            c = gl if band > .75 else gm
            px[x, y] = (gd if n < .012 else (184, 224, 134) if n < .022 else c) + (255,)
        px[x, top[x]] = (190, 226, 144, 255)
    def puddle(cx, cy, a, b):
        for y in range(int(cy - b) - 1, int(cy + b) + 2):
            for x in range(int(cx - a) - 1, int(cx + a) + 2):
                d = math.hypot((x - cx) / a, (y - cy) / b)
                if d <= 1.05 and 0 <= x < w and 0 <= y < h:
                    px[x, y] = ((96, 142, 92) if d > .92 else (122, 186, 200) if y < cy - b * .35 else (150, 208, 214)) + (255,)
        for x in range(int(cx - a * .4), int(cx + a * .2)):
            if 0 <= x < w: px[x, int(cy + b * .2)] = (214, 238, 236, 255)
    if kind == "grass":
        for p in ((33, 71, 9, 2.4), (66, 98, 11, 2.6), (12, 119, 12, 2.6), (90, 63, 8, 2.2)): puddle(*p)
        for _ in range(9):                                            # little flowers
            x, y = r.randrange(3, w - 4), r.randrange(38, h - 4)
            if px[x, y][:3] in (gl, gm):
                for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)): px[x + a, y + b] = (255, 250, 236, 255)
                px[x, y] = (250, 206, 96, 255)
    if kind == "mud":
        ml, mm, md = (206, 172, 134), (194, 158, 120), (176, 140, 106)
        for y in range(44, h):
            for x in range(w):
                d = math.hypot((x - 48) / 42, (y - 88) / 40) + .05 * math.sin(math.atan2(y - 88, x - 48) * 7 + 1)
                if y > 92: d = min(d, abs(x - 48) / 40 + .03 * math.sin(y * .5))
                if d < 1:
                    n = r.random()
                    px[x, y] = ((104, 144, 84) if d > .965 else md if d > .93 or n < .01 else ml if n < .02 or math.sin(x * .13 + 2 * math.sin(y * .09)) + math.sin(y * .21 + math.sin(x * .1)) > 1.35 else mm) + (255,)
    if kind == "pool":
        for x in range(w):
            e = 56 + round(.8 * math.sin(x * .2))
            for y in range(e, h):
                px[x, y] = ((122, 104, 72) if y == e else (74, 124, 142) if y < e + 3 else (112, 176, 196)) + (255,)
        for y in range(62, h, 6):                                     # a glint here and there
            for _ in range(2):
                x = r.randrange(2, w - 12)
                for i in range(r.randint(4, 9)): px[x + i, y] = (138, 198, 212, 255)
        for x, y in ((8, 112), (84, 117), (70, 106)):
            for j, row in enumerate((".ggggg.", "gGGGGgg", "gGGGg..", ".ggggg.")):
                for i, ch in enumerate(row):
                    if ch != ".": px[x + i, y + j] = ((96, 166, 96) if ch == "G" else (70, 132, 84)) + (255,)
    return im


# who else is in the reeds: what shows over the top looks a bit like ears, or not
DECOYS = {
    # two bulrushes, side by side
    "rush": (["..k......k..", ".kbk....kbk.", ".kbk....kBk.", ".kBk....kBk.", ".kBk....kBk.", ".kBk....kbk.", "..g......g..", "..g......g..", "...g....g...", "...g....g...", "....g..g....", "....g..g...."],
             {"k": (84, 50, 42), "b": (188, 122, 82), "B": (150, 90, 64), "g": (92, 150, 88)}),
    # a pair of curled brown leaves
    "leaf": (["kk.........kk", "kokk.....kkok", ".kook...kook.", ".kOook.kooOk.", "..kOok.koOk..", "...kOk.kOk...", "....kk.kk....", ".....g.g.....", ".....g.g.....", "......g......", "......g......"],
             {"k": (116, 70, 44), "o": (232, 160, 86), "O": (198, 122, 66), "g": (110, 146, 80)}),
    # a pink moth, asleep with its wings open
    "moth": ([".kkk......kkk.", "kpppk....kpppk", "kpPppkkkkppPpk", ".kpPppddppPpk.", "..kppPddPppk..", "...kkpddpkk...", "....kkddkk....", "......kk......"],
             {"k": (120, 62, 92), "p": (250, 178, 196), "P": (230, 136, 168), "d": (110, 78, 70)}),
    # two pink buds
    "bud": (["...k.....k...", "..kpk...kpk..", ".kppPk.kppPk.", ".kpPPk.kpPPk.", ".kkPkk.kkPkk.", "...g.....g...", "...gg...gg...", "....g...g....", "....gg.gg....", ".....g.g....."],
            {"k": (126, 58, 90), "p": (255, 200, 214), "P": (238, 144, 178), "g": (92, 150, 88)}),
    # a wild bunny
    "hare": (["...kk...kk...", "..kbpk.kpbk..", "..kbpk.kpbk..", "..kbpk.kpbk..", "..kbpk.kpbk..", "..kbbkkkbbk..", ".kbbbbbbbbbk.", "kbbbbbbbbbbbk", "kbbkbbbbbkbbk", "kbbkbbbbbkbbk", "kbbbbwnwbbbbk", ".kbbwwwwwbbk.", "..kbbwwwbbk..", ".kbbbbbbbbbk.", ".kbbwbbbwbbk.", "..kkkkkkkkk.."],
             {"k": (74, 50, 46), "b": (190, 158, 126), "p": (244, 176, 176), "w": (244, 230, 212), "n": (222, 124, 132)}),
    # a duck
    "duck": (["....kkkkk....", "...kgggggk...", "..kgGgggGgk..", "..kgkgggkgk..", "..kgkyyykgk..", "..kgyyyyygk..", "...kgyyygk...", "...kwwwwwk...", "..kbbbbbbbk..", ".kbbbbbbbbbk.", ".kbBbbbbbBbk.", ".kbBBbbbBBbk.", "..kkkkkkkkk.."],
             {"k": (48, 44, 54), "g": (76, 154, 108), "G": (116, 190, 132), "y": (246, 190, 82), "w": (250, 246, 236), "b": (186, 144, 112), "B": (152, 110, 88)}),
    # a frog
    "frog": (["..kkk...kkk..", ".kgwkk.kkwgk.", ".kgkkgkgkkgk.", "kggggggggggGk", "kgkggggggkgGk", "kggkkkkkkggGk", ".kwwwwwwwwGk.", "kgkwwwwwwkgGk", "kgGkkkkkkgGGk", ".kkk.....kkk."],
             {"k": (44, 74, 52), "g": (134, 200, 92), "G": (98, 164, 78), "w": (232, 240, 190)}),
}


def decoy(name):
    rows, pal = DECOYS[name]
    return render(rows, pal)


SKINNY = check([".....kkk.....", "...kkhhgkk...", "..khhhgggGk..", ".khhggggGGGk.", ".khggggGGGDk.", ".kggGggGGDDk.", "..kGGGGGDDk..", "...kkDDDkk...", ".....ktk.....", *[".....ktk....."] * 17, "....kttTk....", "....kkkkk...."], "skinny")


# ------------------------------------------------------------------ the Moonlit Glade at midnight, for the white stag
def starry(h=140):
    """A big clear sky to draw in, a line of pines, and the glade with its moon pool."""
    w, hz = 96, 88
    im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(12)
    bands = [(26, 28, 62), (32, 36, 76), (40, 46, 92), (52, 60, 110), (68, 80, 132), (88, 104, 154)]
    for y in range(hz + 2):
        for x in range(w):
            k = (y / hz) ** 1.5 * 5; i = int(k); f = k - i
            i += 1 if f > .82 or (f > .55 and (x + y) % 2 == 0) or (f > .3 and x % 2 == 0 and y % 2 == 0) else 0
            px[x, y] = bands[min(5, i)] + (255,)
    for _ in range(46):                                               # far stars, small and dim
        x, y = r.randrange(1, w - 1), r.randrange(1, 74)
        px[x, y] = r.choice([(108, 118, 170), (90, 100, 152), (132, 140, 188)]) + (255,)
    for base, c, lo, hi, step in ((hz, (48, 62, 104), 10, 15, 6), (hz + 3, (32, 48, 80), 8, 14, 9)):      # the pines
        for cx in range(-2, w + 6, step):
            x0 = cx + r.randint(-1, 1); t = r.randint(lo, hi)
            if base > hz and abs(x0 - 48) < 13:                       # the gap where the deer path comes in
                continue
            for j in range(t):
                half = (j % 5) * .55 + j * .32
                for x in range(int(x0 - half), int(x0 + half) + 1):
                    if 0 <= x < w:
                        px[x, base - t + j] = c + (255,)
    gm, gl, gd = (62, 108, 114), (78, 128, 124), (50, 92, 104)
    for y in range(hz + 1, h):
        for x in range(w):
            if y < hz + 3 and px[x, y][:3] == (32, 48, 80):
                continue
            n = r.random(); b = math.sin(x * .1 + 2 * math.sin(y * .13)) + math.sin(y * .24 - x * .05)
            c = gl if b > 1.2 else gd if b < -1.35 else gm
            px[x, y] = ((96, 150, 138) if n < .012 else gd if n < .03 else c) + (255,)
    cx, cy = 58, 119                                                  # the moon pool
    for y in range(cy - 13, cy + 14):
        for x in range(cx - 32, cx + 33):
            if not 0 <= x < w:
                continue
            d = math.hypot((x - cx) / 30, (y - cy) / 10.5) + .03 * math.sin(math.atan2(y - cy, x - cx) * 5)
            if d < 1.04:
                px[x, y] = ((34, 62, 84) if d > .97 and y < cy + 2 else (110, 150, 206) if d > .93 else (92, 126, 192) if d > .76 else (74, 102, 172) if d > .5 else (62, 84, 152)) + (255,)
    for y in range(-3, 4):
        for x in range(-4, 5):
            if (x / 4.4) ** 2 + (y / 3.2) ** 2 <= 1:
                px[cx + 12 + x, cy - 2 + y] = (252, 250, 226, 255)
    for x0, y0, n in ((64, 124, 7), (74, 126, 5), (40, 117, 6), (52, 113, 5)):
        for x in range(n):
            px[x0 + x, y0] = (150, 182, 226, 255)
    for x, y in ((26, 113), (30, 127), (91, 112), (84, 131), (70, 134), (40, 133), (6, 124), (12, 135), (92, 134), (52, 104), (76, 104)):     # star lilies
        for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            if 0 <= x + a < w and 0 <= y + b < h: px[x + a, y + b] = (236, 240, 255, 255)
        px[x, y] = (250, 214, 120, 255)
    return im


WREATH = check([
    "...ggwgg...", ".gGwywGgg..", ".gg.w...gG.", "wGg......gw", "ywg.....gwy", "wGg......gw", ".gG.....pg.", "..gGw.wpPp.", "...gwywGp..", "....gwg...."], "wreath")


# ------------------------------------------------------------------ down the mine: a rock face, close up
def rockface(w, h, pal, seed, cell=17, up=0):
    """Rounded blocks fitted together: each lit from the upper left, dark in the joints.
    pal: joint, dark, face, light, rim. up: that many more rows above it (closeup_edges.py)."""
    r = random.Random(seed); pts = []
    for j in range(-1, h // cell + 2):
        for i in range(-1, w // cell + 2):
            pts.append((i * cell + (j % 2) * cell / 2 + r.uniform(-4, 4), j * cell * .86 + r.uniform(-3, 3), r.random()))
    for j in range(-2, -2 - math.ceil(up / cell / .86), -1):
        for i in range(-1, w // cell + 2):
            pts.append((i * cell + (j % 2) * cell / 2 + r.uniform(-4, 4), j * cell * .86 + r.uniform(-3, 3), r.random()))
    im = Image.new("RGBA", (w, h + up)); px = im.load()
    for y in range(-up, h):
        for x in range(w):
            near = sorted((((x - a) * .92) ** 2 + ((y - b) * 1.08) ** 2, a, b, v) for a, b, v in pts)[:2]
            d0, d1 = math.sqrt(near[0][0]), math.sqrt(near[1][0]); e = d1 - d0; _, a, b, v = near[0]
            side = ((x - a) + (y - b) * 1.3) / cell
            if e < 1.5:
                c = pal[0]
            elif e < 3.6 and side > .15:
                c = pal[1]
            elif e < 3.4 and side < -.35:
                c = pal[4]
            else:
                c = pal[3] if v > .72 or side < -.62 else pal[1] if v < .16 else pal[2]
                n = (x * 7 + y * 13 + (x * y) % 11) % 61
                c = pal[1] if n == 0 else pal[3] if n == 1 else c
            px[x, y + up] = c + (255,)
    return im


ICONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "game", "zone", "icons")
HOLLOWS = [(58, 50, 66), (78, 70, 88), (98, 88, 108), (114, 105, 124), (138, 128, 146)]
MOSSY = [(70, 100, 72), (92, 130, 80), (124, 164, 92), (164, 200, 112)]


def moss(im, x0, y0, n, seed, down=1, wide=9):
    """A cushion of moss, hanging in little tufts off whatever it's on."""
    r = random.Random(seed); px = im.load()
    for i in range(n):
        x = x0 + int((i / max(1, n - 1) - .5) * wide * 2); ln = max(1, int((1 - abs(i / max(1, n - 1) - .5) * 1.7) * r.uniform(4, 9)))
        for k in range(ln):
            y = y0 + k * down
            for q in (0, 1):
                if 0 <= x + q < im.width and 0 <= y < im.height:
                    c = MOSSY[3] if k == 0 and r.random() < .5 else MOSSY[2] if k < ln * .4 else MOSSY[1] if k < ln - 1 else MOSSY[0]
                    px[x + q, y] = c + (255,)


def hollows(h=126):
    """The rock face the glowcaps grow on, and the mossy ledge under it."""
    w = 96
    im = rockface(w, h, HOLLOWS, 7); px = im.load()
    for y in range(h):                                                # darker up in the roof, and down the sides
        for x in range(w):
            k = 1 - .3 * max(0, 1 - y / 26) - .2 * max(0, abs(x - 48) - 34) / 14
            px[x, y] = tuple(int(v * k) for v in px[x, y][:3]) + (255,)
    for i, (x, y, n, wd) in enumerate(((6, 0, 11, 14), (30, 0, 8, 9), (70, 0, 9, 10), (92, 0, 9, 10), (2, 46, 5, 6), (95, 62, 5, 6), (0, 84, 4, 5))):
        moss(im, x, y, n * 2, 40 + i, 1, wd)
    top = [106 + (1 if (x // 7) % 3 == 0 else 0) + (1 if x < 14 or x > 84 else 0) for x in range(w)]
    for x in range(w):                                                # the ledge
        for y in range(top[x], h):
            k = y - top[x]; n = (x * 11 + y * 5 + (x * y) % 13) % 43
            c = (44, 38, 52) if k == 0 else MOSSY[3] if k == 1 and x % 5 != 2 else MOSSY[2] if k < 4 - (x * 7 % 3 == 0) else MOSSY[1] if k < 9 + (x * 5 % 4) else MOSSY[0]
            c = MOSSY[1] if c == MOSSY[2] and n == 0 else MOSSY[2] if c == MOSSY[1] and n < 2 else c
            px[x, y] = c + (255,)
    for x, y in ((9, 114), (22, 120), (78, 113), (88, 119), (70, 121), (4, 122)):      # little pale flowers
        for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            px[x + a, y + b] = (214, 226, 214, 255)
        px[x, y] = (240, 214, 130, 255)
    return im


CAP = check([
    "......kkkkk......",
    "....kkwwLLLkk....",
    "...kwwLLLLLLLk...",
    "..kwLLOOLLLLLlk..",
    ".kwLLLOOLLLOLLlk.",
    ".kLLLLLLLLLLLllk.",
    "kLOLLLLLLOOLLLllk",
    "kLLLLLLLLOOLLlllk",
    ".kllllllllllllkk.",
    "..kkkssssssskk...",
    "....kSSSSSSSk....",
    "....kSeSSSeSk....",
    "....kSESmSESk....",
    "....kbSSSSSbk....",
    ".....kSSSSSk.....",
    "......kkkkk......"], "cap")


def cap(on):
    pal = {"k": (34, 66, 74), "w": (250, 255, 226), "L": (186, 244, 178), "l": (126, 208, 154), "O": (255, 252, 214), "s": (196, 176, 148), "S": (255, 244, 220), "e": (52, 42, 60), "E": (52, 42, 60), "m": (214, 112, 122), "b": (255, 190, 178)}
    if not on:                                                       # asleep: its light out, its eyes shut
        pal = {"k": (36, 34, 56), "w": (128, 142, 164), "L": (92, 106, 136), "l": (72, 82, 114), "O": (122, 132, 158), "s": (98, 88, 104), "S": (150, 140, 152), "e": (150, 140, 152), "E": (62, 52, 76), "m": (150, 140, 152), "b": (164, 136, 152)}
    im = render(CAP, pal)
    if not on:
        for x in (5, 7, 9, 11):
            im.putpixel((x, 12), (62, 52, 76, 255))
        for x in (6, 10):
            im.putpixel((x, 12), (150, 140, 152, 255)); im.putpixel((x, 13), (62, 52, 76, 255))
    return im


def tuft():
    """The bit of ledge and moss a glowcap grows from."""
    im = Image.new("RGBA", (21, 9), (0, 0, 0, 0)); px = im.load()
    for y, (a, b) in enumerate(((3, 17), (1, 19), (1, 19), (2, 18), (4, 16))):
        for x in range(a, b + 1):
            c = MOSSY[3] if y == 0 and x % 4 != 1 else MOSSY[2] if y < 2 else HOLLOWS[3] if y == 2 and x < 9 else HOLLOWS[1] if y > 2 else HOLLOWS[2]
            px[x, y] = c + (255,)
    for x, n in ((3, 3), (6, 2), (11, 4), (15, 3), (18, 2)):
        for y in range(2, 2 + n):
            px[x, y] = MOSSY[1 if y < 1 + n else 0] + (255,)
    return rim_all(im, HOLLOWS[0])


def rim_all(im, ink):
    px = im.load(); on = {(x, y) for x in range(im.width) for y in range(im.height) if px[x, y][3]}
    for x, y in on:
        for a, b in ((1, 0), (-1, 0), (0, 1)):
            p = (x + a, y + b)
            if p not in on and 0 <= p[0] < im.width and 0 <= p[1] < im.height:
                px[p] = ink + (255,)
    return im


WORKINGS = [(58, 46, 42), (82, 69, 61), (102, 87, 76), (119, 102, 90), (142, 124, 108)]
EARTH = [(50, 35, 34), (66, 46, 41), (78, 55, 47), (90, 64, 53), (124, 92, 72)]
TIMBER = [(66, 42, 32), (112, 74, 48), (148, 100, 62), (184, 132, 84)]


def earth(h=122):
    """A patch of soft, dug-over earth, and behind it the wall with its old props."""
    w = 96
    im = rockface(w, h, WORKINGS, 23, 13); px = im.load(); r = random.Random(5)
    for y in range(20, h):
        for x in range(w):
            lip = 20 + math.sin(x * .21) * 1.3 + math.sin(x * .57 + 1) * .8
            if y < lip:
                px[x, y] = WORKINGS[0] + (255,); continue
            b = math.sin(x * .11 + 1.7 * math.sin(y * .09)) + math.sin(y * .17 - x * .06 + 1)
            c = EARTH[3] if b > 1.25 else EARTH[1] if b < -1.2 else EARTH[2]
            n = r.random()
            c = EARTH[0] if y < lip + 2 else EARTH[4] if n < .008 else EARTH[1] if n < .035 else EARTH[3] if n < .055 else c
            px[x, y] = c + (255,)
    for _ in range(30):                                               # crumbs, and a pebble here and there
        x, y = r.randrange(3, w - 4), r.randrange(28, h - 4)
        a, b = (EARTH[4], EARTH[0]) if r.random() < .7 else ((178, 166, 150), (92, 82, 78))
        px[x, y] = px[x + 1, y] = a + (255,); px[x, y + 1] = px[x + 1, y + 1] = b + (255,)

    def beam(x0, y0, x1, y1):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if not (0 <= x < w and 0 <= y < h):
                    continue
                long = x1 - x0 > y1 - y0; e = x in (x0, x1) or y in (y0, y1); k = (y - y0) if long else (x - x0); al = x if long else y
                c = TIMBER[0] if e else TIMBER[3] if k == 1 else TIMBER[1] if (al * 3 + k * 7) % 23 < 7 and k % 2 else TIMBER[2]
                px[x, y] = c + (255,)
    for x in (12, 82):
        beam(x - 4, 0, x + 4, 24)
    beam(-1, 2, w, 9)
    for x in (12, 82):
        for a, b in ((-2, 4), (2, 4), (-2, 7), (2, 7)):
            px[x + a, b] = (206, 210, 214, 255)
    lx = 48                                                           # a lantern on its hook, lit
    for y, row in enumerate(["..k..", "..k..", ".kkk.", "k...k", "kkkkk", "kyYyk", "kYWYk", "kYWYk", "kyYyk", "kkkkk"]):
        for x, ch in enumerate(row):
            c = {"k": (52, 44, 48), "y": (240, 170, 80), "Y": (255, 214, 120), "W": (255, 248, 210)}.get(ch)
            if c:
                px[lx - 2 + x, 9 + y] = c + (255,)
    return im


CRYSTAL = [(40, 34, 58), (62, 54, 84), (82, 73, 106), (100, 91, 126), (128, 118, 156)]
SPX, SPY, SPT, SPN = 3, 16, 18, 5                                   # the channels: where they start, their size, how many across
GEMS = {"v": [(74, 48, 128), (134, 92, 206), (182, 142, 246), (232, 214, 255)], "b": [(38, 70, 128), (74, 132, 212), (128, 190, 246), (220, 244, 255)], "p": [(122, 46, 104), (212, 98, 168), (246, 150, 204), (255, 222, 242)]}


def shard(im, x, base, h, w, lean, g):
    """One crystal, standing on its foot: a lit side, a dark side and a bright edge."""
    P = GEMS[g]; px = im.load()
    for k in range(h):
        y = base - k; half = w / 2 * (1 if k < h * .62 else max(.12, (h - k) / (h * .38))); cx = x + lean * k / h
        for i in range(int(round(cx - half)) - 1, int(round(cx + half)) + 2):
            if 0 <= i < im.width and 0 <= y < im.height:
                e = i < cx - half + .2 or i > cx + half - .2 or k == h - 1
                px[i, y] = (P[0] if e else P[3] if i - cx < -half * .35 and k % 7 != 3 else P[2] if i < cx + .4 else P[1]) + (255,)


def springs(h=138):
    w = 96
    im = rockface(w, h, CRYSTAL, 31, 15); px = im.load()
    x1, y1 = SPX + SPT * SPN, SPY + SPT * SPN
    for y in range(SPY - 2, y1 + 2):                                  # the recess the channels sit in
        for x in range(SPX - 1, x1 + 1):
            px[x, y] = (30, 25, 46, 255)
    for y in range(y1 + 2, h):                                        # the basin: a ledge, and a hollow in it
        for x in range(w):
            d = ((x - 47.5) / 45) ** 2 + (max(0, y - (y1 + 8)) / 25) ** 2
            if y > y1 + 6 and d < 1:
                c = CRYSTAL[0] if d > .86 or y < y1 + 9 else (52, 46, 74) if d > .6 else (60, 53, 84)
                n = (x * 7 + y * 11 + x * y % 7) % 31
                c = (74, 66, 100) if n == 0 and d < .8 else c
                px[x, y] = c + (255,)
            elif y == y1 + 6 or (y > y1 + 6 and d < 1.12):
                px[x, y] = CRYSTAL[4] + (255,)
    for x in range(w):                                                # a shaded lip under the channels
        px[x, y1 + 2] = CRYSTAL[0] + (255,)
    for a in ((5, 14, 9, 4, -2, "b"), (10, 14, 13, 5, 1, "b"), (16, 14, 7, 4, 2, "b"), (80, 14, 7, 4, -2, "p"), (86, 14, 13, 5, 0, "p"), (92, 14, 9, 4, 2, "p"),
              (30, 13, 6, 3, -1, "v"), (47, 13, 10, 5, 0, "v"), (52, 13, 7, 4, 2, "v"), (66, 13, 6, 3, 1, "v"), (3, 118, 9, 4, 0, "v"), (93, 120, 10, 4, -1, "b"), (89, 137, 7, 4, 1, "v"), (6, 137, 8, 4, -1, "b")):
        shard(im, *a)
    return im


def channel(kind, rot):
    """A square of stone with a channel cut in it. The light stays put as it turns."""
    n = SPT; im = Image.new("RGBA", (n, n)); px = im.load()
    ways = {"i": [(rot % 2), (rot % 2) + 2], "l": [rot, (rot + 1) % 4], "x": [0, 1, 2, 3]}[kind]
    a, b = 6, 11                                                      # the channel, across

    def cut(x, y):
        if a <= x <= b and a <= y <= b:
            return True
        return (0 in ways and a <= x <= b and y < a) or (2 in ways and a <= x <= b and y > b) or (1 in ways and a <= y <= b and x > b) or (3 in ways and a <= y <= b and x < a)
    base = CRYSTAL if kind != "x" else [(66, 46, 96), (92, 66, 130), (118, 88, 160), (144, 112, 190), (186, 156, 226)]
    for y in range(n):
        for x in range(n):
            if cut(x, y):
                c = (28, 32, 58) if not cut(x, y - 1) or not cut(x - 1, y) else (44, 52, 86)
            elif x in (0, n - 1) and y in (0, n - 1):
                c = (30, 25, 46)
            elif x == 0 or y == 0:
                c = base[3]
            elif x == n - 1 or y == n - 1:
                c = base[0]
            elif cut(x, y + 1) or cut(x + 1, y):
                c = base[1]
            elif cut(x, y - 1) or cut(x - 1, y):
                c = base[4]
            else:
                c = base[1] if (x * 5 + y * 3) % 17 == 0 else base[3] if (x * 3 + y * 7) % 23 == 0 else base[2]
            px[x, y] = c + (255,)
    return im


EMBER = [(56, 34, 40), (84, 54, 54), (106, 72, 66), (124, 88, 78), (152, 112, 96)]
FIRE = [(122, 42, 32), (214, 92, 42), (255, 168, 78), (255, 232, 160)]
STONE = [[(52, 34, 46), (92, 76, 88), (140, 122, 130), (166, 148, 152), (206, 190, 186)], [(56, 32, 36), (108, 72, 66), (160, 114, 96), (186, 140, 116), (224, 184, 154)],
         [(44, 34, 52), (78, 70, 94), (118, 110, 136), (144, 136, 160), (188, 180, 198)]]
# the stones: x, y, how wide, how tall, which way (the same list as stones.js)
STX, STY, STT = 3, 14, 15
STONES = [(1, 5, 3, 1, "r"), (4, 3, 1, 3, "u"), (2, 2, 3, 1, "l"), (1, 2, 1, 3, "u"), (1, 0, 3, 1, "r"), (0, 2, 1, 3, "d"), (2, 1, 3, 1, "r"), (5, 0, 1, 3, "d"),
          (5, 3, 1, 3, "d"), (3, 6, 3, 1, "l"), (1, 6, 2, 1, "l"), (0, 5, 1, 2, "d"), (1, 1, 1, 1, "l"), (0, 1, 1, 1, "u"), (4, 0, 1, 1, "u"), (0, 0, 1, 1, "u")]


def ember(h=134, up=0):
    """The ledge from above: big flat slabs with the glow coming up between them."""
    w = 96; r = random.Random(12)
    pts = [(i * 19 + (j % 2) * 9 + r.uniform(-5, 5), j * 17 + r.uniform(-4, 4), r.random()) for j in range(-1, 10) for i in range(-1, 7)]
    more = random.Random(13)                                          # (closeup_edges.py asks for more of it, above and below)
    pts += [(i * 19 + (j % 2) * 9 + more.uniform(-5, 5), j * 17 + more.uniform(-4, 4), more.random()) for j in [*range(10, h // 17 + 2), *range(-2 - up // 17, -1)] for i in range(-1, 7)]
    im = Image.new("RGBA", (w, h + up)); px = im.load()
    for y in range(-up, h):
        for x in range(w):
            near = sorted((math.hypot(x - a, y - b), a, b, v) for a, b, v in pts)[:2]
            e = near[1][0] - near[0][0]; _, a, b, v = near[0]; mx, my = (x + (a + near[1][1]) / 2) / 2, (y + (b + near[1][2]) / 2) / 2
            hot = math.sin(mx * .09 + 1.2) + math.sin(my * .07 + mx * .03) + .35 * math.sin(x * .5 + y * .4)      # some of the cracks have fire in them
            if e < 1.3:
                c = FIRE[2] if hot > 1.05 else FIRE[1] if hot > .5 else FIRE[0] if hot > -.1 else EMBER[0]
            elif e < 2.6:
                c = FIRE[0] if hot > .75 else EMBER[1] if (x - a) + (y - b) > 0 else EMBER[4]
            else:
                n = r.random()
                c = EMBER[3] if v > .7 else EMBER[1] if v < .2 else EMBER[2]
                c = EMBER[1] if n < .03 else EMBER[4] if n < .045 else c
            px[x, y + up] = c + (255,)
    return im


def emberstone(i):
    _, _, cw, ch, d = STONES[i]; P = STONE[(i * 5 + cw) % 3]; w, h = cw * STT, ch * STT
    im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(40 + i); W, H = w - 1, h - 1

    def inside(x, y, x0=0, y0=0, x1=None, y1=None, k=3):
        x1, y1 = W - 1 if x1 is None else x1, H - 1 if y1 is None else y1
        if not (x0 <= x <= x1 and y0 <= y <= y1):
            return False
        a, b = min(x - x0, x1 - x), min(y - y0, y1 - y)
        return a + b >= k - (1 if (x // 3 + y // 3 + i) % 3 == 0 else 0)
    for y in range(H):
        for x in range(W):
            if not inside(x, y):
                continue
            top = inside(x, y, 1, 1, W - 2, H - 5)                    # the flat of it; the rest is its side
            if not all(inside(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c = P[0]
            elif not top:
                c = P[1] if y > H - 6 else P[2]
            elif not inside(x, y - 1, 1, 1, W - 2, H - 5) or not inside(x - 1, y, 1, 1, W - 2, H - 5):
                c = P[4]
            else:
                n = r.random(); c = P[2] if n < .07 else P[4] if n < .09 else P[3]
            px[x, y] = c + (255,)
    # the arrow: cut into the flat of it, with the glow in the bottom of the cut
    dx, dy = {"u": (0, -1), "r": (1, 0), "d": (0, 1), "l": (-1, 0)}[d]; cx, cy = W // 2, (H - 4) // 2
    ln = max(3, (w if dx else h) // 2 - 6); pts = set()
    put = lambda a, b: pts.add((cx + dx * a + (b if dy else 0), cy + dy * a + (b if dx else 0)))
    for k in range(5 if ln == 3 else 6):                              # its head, a solid three-corner
        for b in range(-k, k + 1):
            if k < (4 if ln == 3 else 5):
                put(ln + (1 if ln == 3 else 0) - k, b)
    for k in range(-ln, ln - (2 if ln == 3 else 3)):                  # and its tail
        for b in (-1, 0, 1):
            put(k, b)
    for x, y in pts:
        for a, b in ((0, 1), (1, 0), (1, 1)):
            if (x + a, y + b) not in pts and 0 < x + a < W and 0 < y + b < H and px[x + a, y + b][3]:
                px[x + a, y + b] = P[4] + (255,)
    for x, y in pts:
        if 0 <= x < W and 0 <= y < H:
            edge = (x, y - 1) not in pts or (x - 1, y) not in pts
            px[x, y] = (FIRE[0] if edge else FIRE[2]) + (255,)
    return im


FROST = [(44, 60, 92), (74, 98, 136), (106, 136, 174), (142, 174, 206), (206, 230, 246)]
SNOW = [(122, 146, 188), (164, 186, 218), (196, 214, 236), (222, 234, 248), (250, 253, 255)]


def frost(h=134):
    """A hall of blue ice, its floor deep in snow, with icicles along the top."""
    w = 96
    im = rockface(w, h, FROST, 41, 17); px = im.load(); r = random.Random(8)
    for y in range(24, h):
        for x in range(w):
            lip = 27 + math.sin(x * .13 + .6) * 2 + math.sin(x * .41) * 1
            if y < lip:
                continue
            b = math.sin(x * .07 + 1.4 * math.sin(y * .08)) + math.sin(y * .12 - x * .05 + 2)
            c = SNOW[3] if b > .9 else SNOW[1] if b < -1.35 else SNOW[2]
            n = r.random()
            c = SNOW[4] if y < lip + 1.5 or n < .012 else SNOW[1] if n < .024 else c
            px[x, y] = c + (255,)
    for x0, y0, n in ((8, 60, 13), (70, 50, 15), (40, 88, 12), (82, 104, 10), (14, 112, 15), (60, 126, 13)):      # drifts: a soft lit edge, and its shade
        for i in range(n):
            y = y0 - int(round(math.sin(i / (n - 1) * math.pi) * 2))
            if x0 + i < w:
                px[x0 + i, y] = SNOW[4] + (255,); px[x0 + i, y + 1] = SNOW[1] + (255,)
    for x, ln, wd in ((3, 12, 5), (11, 7, 3), (17, 15, 5), (26, 8, 3), (35, 11, 5), (44, 6, 3), (52, 13, 5), (61, 7, 3), (69, 10, 5), (78, 6, 3)):      # icicles
        for k in range(ln):
            half = wd / 2 * (1 - k / ln)
            for i in range(-3, 4):
                if abs(i) <= half + .4 and 0 <= x + i < w:
                    px[x + i, k] = (SNOW[4] if i < 0 else FROST[3] if i == 0 else FROST[2]) + (255,)
            for i in (-int(half) - 1, int(half) + 1):
                if 0 <= x + i < w:
                    px[x + i, k] = FROST[0] + (255,)
    return im


def iceblock(clear):
    """A squat block of ice, a cap of snow on it. Frosted: white right through. Clear:
    only its edges and a shine, and whatever's behind it showing."""
    rows = ["......kkkkk......",
            "....kkSSSSSkk....",
            "...kSSSSSSSSSk...",
            "..kSSSSSSSSSSsk..",
            "..kSsSSSSssSssk..",
            ".kllsssllfssfffk.",
            ".klLLfflLfffddfk.",
            ".klLfffLLffdddfk.",
            "klLLffLLfffddddfk",
            "klLfffLfffffdddfk",
            "klLffffffffLdddfk",
            "klffffflfffLfddfk",
            "klffffLlffLfffdfk",
            "klfffLlfffffffdfk",
            "klfffLffffffffdfk",
            "klffffffffffdfdfk",
            "kSlffffsffffddfSk",
            "kSSslfsSSsfffsSSk",
            ".kSSSSSSSSSSSSSk.",
            "..kkkkkkkkkkkkk.."]
    P = {"k": (52, 72, 116), "S": SNOW[4], "s": SNOW[2], "l": (206, 224, 244), "L": (178, 202, 232), "f": (138, 164, 206), "d": (104, 130, 180)} if not clear else \
        {"k": (44, 104, 160), "S": SNOW[4], "s": SNOW[2], "l": (190, 240, 255), "L": (255, 255, 255), "f": None, "d": (96, 190, 232)}
    im = Image.new("RGBA", (17, len(rows))); px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch == ".":
                continue
            c = P[ch]
            if clear and ch in "fd" and y > 4:
                px[x, y] = (112, 206, 244, 105 if ch == "f" else 150)
            elif clear and ch == "l" and y > 4:
                px[x, y] = (214, 246, 255, 190)
            elif c:
                px[x, y] = c + (255,)
    return im


def heap(flat):
    rows = ["......kkkkkkk......",
            "....kkSSSSSSskk....",
            "...kSSSSSSSssssk...",
            "..kSSSSSSSssssssk..",
            ".kSSSSsSSsssssaask.",
            ".kSSSsSSsssssaaaak.",
            "kSSSSSssssssaaaaaak",
            "kSSsSssssssaaaaaaak",
            "ksssssssaaaaaaaaaak",
            ".kkaaaaaaaaaaaaakk.",
            "...kkkkkkkkkkkkk..."] if not flat else \
           [".kk......kk....kk..",
            "kSSkkk.kkSSkk.kSSk.",
            "kSSSssaaassSSkSsssk",
            "kssssaaaaaassssssak",
            ".kkaaaakkkaaaaaakk.",
            "...kkkk...kkkkkk..."]
    P = {"k": (92, 118, 166), "S": SNOW[4], "s": SNOW[3], "a": SNOW[2]}
    im = Image.new("RGBA", (19, len(rows))); px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = P[ch] + (255,)
    return im


def paws():
    im = Image.new("RGBA", (15, 9)); px = im.load()
    for x0, y0 in ((0, 3), (8, 0)):
        for x, y in ((0, 1), (2, 0), (4, 1), (1, 3), (2, 3), (3, 3), (1, 4), (2, 4), (3, 4), (2, 2)):
            px[x0 + x, y0 + y] = (112, 138, 188, 255)
    return im


SOIL = [(74, 46, 38), (104, 68, 50), (128, 86, 60), (146, 102, 70), (176, 130, 88)]
BURROWS = [10, 27, 48, 69, 86]


def warren(h=112):
    """The meadow, and what's under it: five burrows side by side, straw at the bottom."""
    w = 96; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(6)
    for y in range(h):
        for x in range(w):
            hill = 27 + math.sin(x * .06 + .8) * 5 + math.sin(x * .13) * 1.5; near = 35 + math.sin(x * .09 + 3) * 2.5; top = 42 + math.sin(x * .5) * .7
            if y < hill:
                c = (190, 226, 244) if y < 9 + math.sin(x * .2) else (208, 236, 246) if y < 18 + math.sin(x * .17 + 1) else (228, 244, 246)
            elif y < near:
                c = (164, 206, 138) if y < hill + 2 else (146, 194, 122)
            elif y < top:
                c = (142, 198, 98) if y < near + 1.5 else (118, 178, 82)
            elif y < top + 3.5 + (x * 7 % 5) * .7:
                c = (84, 142, 66) if y < top + 2 else (64, 112, 56)
            else:
                b = math.sin(y * .16 + math.sin(x * .08) * 1.6); n = r.random()
                c = SOIL[3] if b > .75 else SOIL[1] if b < -.7 else SOIL[2]
                c = SOIL[4] if n < .012 else SOIL[1] if n < .05 else c
            px[x, y] = c + (255,)
    for cx, cy, s in ((20, 11, 1), (70, 8, 1.2)):                     # a couple of clouds
        for y in range(-4, 4):
            for x in range(-12, 13):
                if (x / 11 / s) ** 2 + (y / 3.4 / s) ** 2 < 1 or ((x - 3) / 5 / s) ** 2 + ((y + 3) / 3.4 / s) ** 2 < 1:
                    if y < 2 and 0 <= cx + x < w:
                        px[cx + x, cy + y] = (255, 255, 255, 255) if y < 1 else (232, 244, 250, 255)
    for i, c in enumerate(BURROWS):
        half = 9 if i == 2 else 7; bot = 103
        for y in range(43, bot + 2):
            lip = max(0, 46 - y) * .5; wob = math.sin(y * .31 + i * 2) * .5
            for x in range(c - half - 3, c + half + 4):
                if not 0 <= x < w:
                    continue
                d = abs(x - c - (.3 if y % 7 < 3 else 0)); cut = max(0, y - (bot - 5)); inn = half + lip - .4 + wob * (y < bot - 6) - (cut * cut) / 6.5; deep = (y - 43) / 60
                if d <= inn and y <= bot:
                    c0, c1 = (70, 44, 42), (46, 29, 36)
                    k = min(1, deep + (.45 if d > inn - 2 else 0) + (.5 if y < 46 else 0)); n = (x * 13 + y * 7 + x * y % 11) % 37
                    px[x, y] = ((88, 58, 48) if n == 0 and d < inn - 2 else tuple(int(a + (b_ - a) * k) for a, b_ in zip(c0, c1))) + (255,)
                elif d <= inn + 1.2 and y > 45:
                    px[x, y] = (SOIL[4] if x > c or y > bot - 3 else SOIL[0]) + (255,)
        for k in range(16 if i != 2 else 20):                         # straw to sleep on
            x = c + r.randint(-half + 3, half - 3); y = bot - r.randint(0, 2)
            for q in range(3):
                if abs(x + q - 1 - c) < half - 1:
                    px[x + q - 1, y] = ((232, 200, 116) if k % 3 else (196, 156, 84)) + (255,)
    for x, y, a in ((37, 70, 0), (59, 92, 1), (18, 58, 0), (59, 60, 0), (77, 86, 1), (12, 107, 0), (40, 108, 1), (64, 106, 0), (88, 108, 1)):      # stones
        for dx in range(2):
            for dy in range(2):
                if x + dx < w:
                    px[x + dx, y + dy] = ((206, 190, 170) if dx + dy == 0 else (150, 134, 122)) + (255,)
    for x, y, f in ((3, 41, 0), (18, 40, 1), (37, 41, 2), (59, 41, 0), (78, 40, 2), (94, 41, 1)):       # clover, and a daisy or two
        for dx, dy in ((-1, 0), (1, 0), (0, -1)):
            if 0 <= x + dx < w:
                px[x + dx, y + dy] = ((255, 255, 255) if f == 1 else (240, 170, 204) if f == 0 else (255, 236, 130)) + (255,)
        px[x, y] = ((255, 206, 84) if f == 1 else (96, 158, 72)) + (255,)
        px[x, y + 1] = (74, 130, 60, 255)
    for x in range(0, w):                                             # blades of grass along the top
        if (x * 7 + x * x % 5) % 6 < 2 and not any(abs(x - c) < 8 for c in BURROWS):
            px[x, 40] = (142, 198, 98, 255); px[x, 41] = (118, 178, 82, 255)
    return im


RABBIT = {"w": (["...kk...kk...", "..kpFk.kFpk..", "..kpFk.kFpk..", "..kpFkkkFpk..", ".kFFFFFFFFFk.", "kFFFFFFFFFFDk", "kFFeFFFFFeFDk", "kFcFFFnFFFcDk", "kFFFFFWFFFFDk", ".kFFWWWWWFDk.", ".kFWWWWWWWDk.", "..kkkkkkkkk.."],
                {"F": (250, 244, 240), "D": (214, 204, 214), "W": (255, 255, 255), "p": (246, 178, 186), "k": (92, 70, 92), "e": (60, 40, 60), "n": (236, 130, 146), "c": (250, 196, 200)}),
          "b": (["...kkkkkkk...", "..kFFFFFFFk..", ".kFFFFFFFFFk.", "kkFFFFFFFFFkk", "kDkFFFFFFFkDk", "kDkFeFFFeFkDk", "kDkcFFnFFckDk", "kDkFFWWWFFkDk", "kkkFWWWWWFkkk", ".kFFWWWWWFFk.", ".kFFWWWWWFFk.", "..kkkkkkkkk.."],
                {"F": (196, 128, 76), "D": (142, 84, 54), "W": (246, 220, 184), "p": (240, 170, 160), "k": (70, 38, 36), "e": (44, 24, 28), "n": (92, 48, 48), "c": (226, 144, 110)}),
          "g": (["...kk........", "..kpFk.kkkk..", "..kpFk.kFFFk.", "..kpFkkkFkDk.", ".kFFFFFFFFkk.", "kFFFFFFFFFFDk", "kFFeFFFFFeFDk", "kFcFFFnFFFcDk", "kFFFFFWFFFFDk", ".kFFWWWWWFDk.", ".kFWWWWWWWDk.", "..kkkkkkkkk.."],
                {"F": (134, 146, 182), "D": (98, 106, 146), "W": (222, 228, 244), "p": (232, 170, 190), "k": (44, 42, 72), "e": (28, 24, 48), "n": (60, 50, 84), "c": (170, 160, 200)})}


def rabbit(kind, shut=False):
    rows, P = RABBIT[kind]; im = Image.new("RGBA", (13, 12)); px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = P["F" if shut and ch == "e" else ch] + (255,)
    if shut:
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch == "e":
                    for dx, dy in ((-1, 0), (0, -1), (1, 0)):
                        px[x + dx, y + dy] = P["e"] + (255,)
    return im


def biscuit(kick, mood):
    """Biscuit down a burrow, head first: her back legs in the air, her face at the
    bottom of it, the wrong way up. Made from her own drawings (lostdogs.py)."""
    icon = lambda n: (lambda i: i.resize((i.width // 4, i.height // 4), 0))(Image.open(os.path.join(ICONS, n + ".png")).convert("RGBA"))
    back = icon("burrow%d" % kick).crop((5, 9, 21, 21)).rotate(180); face = icon("dog_biscuit_" + mood).crop((0, 0, 19, 14)).rotate(180)
    bp = back.load()                                                  # (only her: not the turf she was under)
    for y in range(back.height):
        for x in range(back.width):
            c = bp[x, y]
            if c[3] and (c[1] > c[0] or c[0] in range(110, 160) and c[2] < 100 and c[0] - c[2] < 90):
                bp[x, y] = (0, 0, 0, 0)
    im = Image.new("RGBA", (19, 46)); px = im.load()
    for y in range(10, 34):
        for x in range(2, 17):
            e = x in (2, 16)
            px[x, y] = ((0, 0, 0) if e else (255, 250, 242) if 6 < x < 12 else (226, 160, 92) if x > 13 else (240, 186, 112)) + (255,)
    im.alpha_composite(back, (2, 0)); im.alpha_composite(face, (0, 32))
    return im


PINE = [(38, 66, 74), (54, 92, 92), (78, 122, 112)]


def ridge(h=124):
    """Up on the ridge: a pale winter sky, pines with snow on them, and a white field."""
    w = 96; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(9)
    for y in range(h):
        for x in range(w):
            peak = 15 - abs((x - 26) % 60 - 30) * .42 + math.sin(x * .7) * .8; edge = 26 + math.sin(x * .12) * 1.6 + math.sin(x * .37 + 1) * .7
            if y >= edge:
                b = math.sin(x * .08 + 1.3 * math.sin(y * .07)) + math.sin(y * .1 - x * .04)
                c = SNOW[4] if y < edge + 1.4 else SNOW[3] if b > .4 else SNOW[2] if b > -1.2 else SNOW[1]
            elif y >= peak + 3:
                c = (188, 206, 232) if (x + y) % 9 else (204, 220, 240)
            elif y >= peak:
                c = (244, 248, 255)
            else:
                c = (214, 222, 242) if y < 6 else (228, 228, 244) if y < 12 else (244, 232, 240)
            px[x, y] = c + (255,)

    def pine(cx, base, tall):
        for k in range(tall):
            y = base - k; tier = (tall - k) / tall; half = tier * tall * .34 * (.62 + .38 * ((k % 6) < 4) - .05 * (k % 6))
            for x in range(int(cx - half), int(cx + half) + 1):
                if 0 <= x < w and 0 <= y < h:
                    e = x in (int(cx - half), int(cx + half))
                    px[x, y] = ((SNOW[4] if k % 6 in (4, 5) and x < cx + half * .3 else SNOW[2]) if k % 6 in (4, 5) else PINE[0] if e or x > cx + half * .35 else PINE[2] if x < cx - half * .3 else PINE[1]) + (255,)
        for y in (base + 1, base + 2):
            for x in (cx - 1, cx):
                if 0 <= x < w:
                    px[x, y] = (86, 58, 52, 255)
    for cx, base, tall in ((5, 25, 22), (17, 23, 15), (29, 25, 19), (62, 24, 17), (75, 25, 22), (91, 24, 18)):
        pine(cx, base, tall)
    for y in range(-5, 12):                                           # the snowman, watching
        for x in range(-5, 6):
            if math.hypot(x, (y - 6) * 1.05) < 5 or math.hypot(x, y) < 3.6:
                px[46 + x, 16 + y] = (SNOW[4] if x < 1 else SNOW[2]) + (255,)
    for x, y, c in ((45, 15, (60, 50, 70)), (48, 15, (60, 50, 70)), (47, 17, (240, 146, 70)), (48, 17, (240, 146, 70)), (46, 21, (60, 50, 70)), (46, 24, (60, 50, 70))):
        px[x, y] = c + (255,)
    for x in range(43, 51):
        px[x, 19] = (206, 82, 92, 255)
    return im


def lump(x, y, seed, r0):
    """Is (x, y) in a soft, uneven, roundish square? How far in, about."""
    u, v = (x - 8) / r0, (y - 8) / r0; an = math.atan2(v, u)
    d = (abs(u) ** 3.4 + abs(v) ** 3.4) ** (1 / 3.4) + .055 * math.sin(an * 3 + seed * 1.9) + .04 * math.sin(an * 5 + seed)
    return 1 - d


def snowpatch(i):
    """A soft little drift, a pixel bigger all round than its patch: lit from the upper
    left, blue in its own shade."""
    im = Image.new("RGBA", (17, 17)); px = im.load(); r = random.Random(70 + i)
    for y in range(17):
        for x in range(17):
            d = lump(x, y, i, 8.9)
            if d < 0:
                continue
            s_ = (x - 8) * .8 + (y - 8) * 1.15 + math.sin(x * .9 + i * 2) * .8
            c = (150, 178, 220) if s_ > 8.8 or (d < .1 and s_ > 2) else (182, 204, 236) if s_ > 5 else (206, 222, 244) if s_ > .5 else (240, 246, 255) if s_ < -5.2 else (224, 235, 250)
            c = (246, 250, 255) if r.random() < .05 and s_ < 5 else c
            px[x, y] = c + (255,)
    return im


def dug(heat, v):
    """A patch brushed away: ice, then slush, then thawed earth with grass in it."""
    base, dark, light = [((140, 178, 224), (108, 144, 198), (184, 214, 246)), ((166, 178, 208), (134, 146, 182), (200, 208, 230)), ((172, 150, 142), (136, 114, 114), (204, 186, 180)), ((146, 110, 84), (108, 78, 66), (176, 138, 104))][heat]
    im = Image.new("RGBA", (15, 15)); px = im.load(); r = random.Random(80 + heat + v * 10)
    for y in range(15):
        for x in range(15):
            n = r.random(); px[x, y] = (dark if n < .06 else light if n < .12 else base) + (255,)
    if heat == 0:                                                     # a frost star in the ice
        for dx, dy in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1), (-2, 0), (2, 0), (0, -2), (0, 2), (-2, -2), (2, 2), (-2, 2), (2, -2), (-1, -1), (1, 1), (1, -1), (-1, 1)):
            px[7 + dx - v, 7 + dy + v] = (232, 244, 255, 255)
    if heat == 2:
        for x, y in (((4, 11), (5, 10), (10, 12)), ((9, 5), (10, 4), (4, 9)))[v]:
            px[x, y] = (128, 150, 108, 255)
    if heat == 3:
        for cx, cy in (((4, 11), (11, 12), (8, 6)), ((10, 9), (4, 6), (6, 13)))[v]:       # tufts
            for dx, dy, c in ((-1, 0, 0), (0, 0, 0), (1, 0, 0), (-1, -1, 1), (1, -1, 1), (0, -1, 0), (0, -2, 1)):
                px[cx + dx, cy + dy] = ((86, 138, 72) if c == 0 else (128, 184, 92)) + (255,)
        if v:
            px[11, 4] = (255, 255, 255, 255); px[11, 5] = (86, 138, 72, 255)                 # and a snowdrop
    return im


def hare(shut):
    rows, P = RABBIT["w"]; P = dict(P, k=(78, 88, 124), D=(206, 216, 236), F=(250, 252, 255))
    im = Image.new("RGBA", (13, 12)); px = im.load(); q = rabbit("w", shut).load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = ((52, 54, 76) if y < 2 and ch in "Fp" else P[ch] if ch not in "e" and q[x, y][:3] != RABBIT["w"][1]["e"] else q[x, y][:3]) + (255,)
    return im


def juniper(awake):
    """Juniper, curled up nose to tail: her own face, on a round furry back."""
    face = (lambda i: i.resize((i.width // 4, i.height // 4), 0))(Image.open(os.path.join(ICONS, "dog_juniper_%s.png" % ("open" if awake else "closed"))).convert("RGBA")).crop((0, 0, 19, 13))
    im = Image.new("RGBA", (30, 27)); px = im.load()
    C, K, D, L, WH, WS = (198, 100, 64), (0, 0, 0), (156, 70, 50), (222, 132, 88), (255, 252, 248), (222, 226, 240)
    body = lambda x, y: ((x - 15) / 13.6) ** 2 + ((y - 14.5) / 11) ** 2 <= 1
    for y in range(27):
        for x in range(30):
            if body(x, y):
                e = not all(body(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                px[x, y] = (K if e else L if y < 9 and x < 20 and (x + y) % 3 else D if x > 23 or (x * 3 + y * 5) % 17 == 0 else C) + (255,)
    tail = lambda x, y: ((x - 17) / 11.5) ** 2 + ((y - 21.5) / 4.6) ** 2 <= 1                          # the tail, round to her nose
    im.alpha_composite(face, (2, 6))
    for y in range(27):
        for x in range(30):
            if tail(x, y):
                e = not all(tail(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                px[x, y] = (K if e else WH if x < 13 else WS if x < 15 else L if y < 20 else C if y < 24 else D) + (255,)
    return im


MOSSGREEN = [(44, 78, 66), (62, 104, 74), (82, 128, 80), (104, 150, 86), (136, 176, 98)]


def fernclearing(h=138):
    """Whisperwood, deep in: big trunks, sun coming down between them, a mossy floor."""
    w = 96; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(12)
    for y in range(h):
        for x in range(w):
            edge = 29 + math.sin(x * .3) * 1.2 + math.sin(x * .11 + 2) * 1.4
            if y >= edge:
                b = math.sin(x * .1 + 1.6 * math.sin(y * .06)) + math.sin(y * .09 + x * .05); n = r.random()
                c = MOSSGREEN[1] if y < edge + 1.5 or b < -1.1 else MOSSGREEN[2]
                c = MOSSGREEN[3] if n < .05 else MOSSGREEN[1] if n < .1 else c
            else:
                c = (52, 92, 92) if y < 12 + math.sin(x * .4) * 3 else (72, 118, 104) if y < 21 + math.sin(x * .33 + 1) * 2 else (98, 146, 112)
            px[x, y] = c + (255,)
    for x0, wd, tone in ((-3, 11, 0), (15, 7, 1), (30, 5, 2), (43, 9, 0), (60, 5, 2), (70, 7, 1), (87, 12, 0)):          # trunks, near and far
        d, m, l = [((58, 40, 46), (86, 58, 54), (118, 82, 66)), ((62, 56, 64), (82, 72, 72), (106, 92, 82)), ((66, 84, 88), (80, 100, 96), (96, 118, 106))][tone]; base = 31 if tone == 0 else 30 if tone == 1 else 28
        for y in range(base):
            fl = max(0, y - base + 5) * .5 if tone < 2 else 0
            for x in range(int(x0 - fl), int(x0 + wd + fl)):
                if 0 <= x < w:
                    u = (x - x0) / wd; px[x, y] = (l if u < .22 else d if u > .72 or (x * 5 + y // 3 * 7) % 11 == 0 else m) + (255,)
    for k, x0 in enumerate((10, 38, 54, 80)):                         # sunbeams
        for y in range(0, 60):
            for x in range(int(x0 + y * .35), int(x0 + y * .35 + 5 + y * .06)):
                if 0 <= x < w:
                    a = .2 * (1 - y / 62); c = px[x, y]; px[x, y] = tuple(int(c[i] + ((255, 246, 190)[i] - c[i]) * a) for i in range(3)) + (255,)
    for x in range(w):                                                # leaves overhead
        for y in range(int(4 + 2.2 * math.sin(x * .55) + 1.6 * math.sin(x * 1.3 + 1))):
            px[x, y] = ((40, 74, 70) if y < 2 or (x + y) % 5 == 0 else (58, 100, 80)) + (255,)
    return im


def scent(on):
    """Somewhere to step: a soft lit patch of moss. (on: she's sure of this one.)"""
    im = Image.new("RGBA", (15, 15)); px = im.load(); r = random.Random(31)
    for y in range(15):
        for x in range(15):
            q = ((x - 7) / 7.2) ** 2 + ((y - 7.4) / 6.8) ** 2 + .07 * math.sin(math.atan2(y - 7, x - 7) * 5)
            if q <= 1:
                c = ((226, 196, 112) if q > .78 else (252, 236, 164)) if on else (MOSSGREEN[1] if q > .8 and y > 7 else MOSSGREEN[4] if q > .74 and y < 7 else MOSSGREEN[3])
                c = c if on or r.random() > .06 else MOSSGREEN[4]
                px[x, y] = c + (255,)
    return im


SCENTS = {"d": (["...ww.ww...", "..wWwkwWw..", ".wWWWwWWWw.", ".wWWyyyWWw.", "..wyyYyyw..", ".wWWyyyWWw.", ".wWWWwWWWw.", "..wWwgwWw..", "...ww.gww..", ".....Gg.G..", "......GG..."], {"w": (198, 200, 226), "W": (255, 255, 255), "y": (255, 206, 84), "Y": (232, 158, 52), "g": (70, 128, 64), "G": (54, 102, 60), "k": (198, 200, 226)}),
          "m": (["...kkkkk...", "..kRRRRRk..", ".kRWWRRRRk.", "kRRWWRRWRRk", "kRRRRRRRRDk", "kDRWRRRDDDk", ".kkkkkkkkk.", "...kCCck...", "...kCCck...", "..kCCCcck..", "...kkkkk..."], {"k": (92, 36, 48), "R": (222, 70, 72), "D": (172, 44, 64), "W": (255, 246, 236), "C": (252, 236, 212), "c": (218, 190, 170)}),
          "b": (["......gg...", "..gg.gGGg..", ".gGGgGGg...", "..gGgkkkk..", ".kkkkBBbbk.", "kBBbkBWBbk.", "kBWBbkbbbkk", "kBBbbkkkBBk", ".kbbkkBWBbk", "..kk.kBBbbk", "......kkkk."], {"k": (38, 40, 92), "B": (92, 122, 222), "b": (64, 84, 178), "W": (206, 222, 255), "g": (54, 102, 60), "G": (118, 176, 88)}),
          "l": (["....kkkkkk.", "..kkYYYYYLk", ".kYYYYOYLYk", ".kYOYYYLYYk", "kYYYOYLYOYk", "kYYYYLYYYYk", "kYOYLYYOYOk", "kYYLOYYYOk.", ".kLYYYOOk..", "kLkkkkkk...", "kk........."], {"k": (138, 78, 34), "Y": (250, 186, 66), "L": (255, 226, 140), "O": (226, 138, 48)})}


def scentthing(k):
    rows, P = SCENTS[k]; im = Image.new("RGBA", (11, 11)); px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                px[x, y] = P[ch] + (255,)
    return im


def orderlog():
    """A mossy old log, cut flat on top, with room for four things in a row."""
    w, h = 72, 17; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(17)
    for y in range(h):
        for x in range(w):
            if (x in (0, w - 1) and (y < 2 or y > h - 3)) or (x < 2 and y in (0, h - 1)) or (x > w - 3 and y in (0, h - 1)):
                continue
            c = (74, 48, 46) if y in (0, h - 1) or x in (0, w - 1) else (238, 208, 156) if y < 13 else (134, 92, 66)
            if 1 < y < 12 and (y * 5 + int(3 * math.sin(x * .16))) % 13 == 0:
                c = (224, 188, 134)
            if y >= 13 and y < h - 1 and (x * 3 + y) % 11 < 2:
                c = (108, 72, 58)
            px[x, y] = c + (255,)
    for x in range(3, w - 3):                                          # moss along the front
        if math.sin(x * .5) + math.sin(x * .23 + 1) > .5:
            px[x, 13] = MOSSGREEN[3] + (255,); px[x, 14] = MOSSGREEN[2] + (255,)
    for i in range(3):                                                 # this, then this
        cx = 18 + i * 17
        for dx, dy in ((-1, -2), (0, -1), (1, 0), (0, 1), (-1, 2)):
            px[cx + dx, 6 + dy] = (156, 108, 78, 255)
    return im


SHALLOWS = [(58, 134, 168), (84, 168, 190), (118, 198, 206), (160, 222, 218), (222, 246, 238)]
BEACH = [(206, 172, 122), (226, 194, 142), (240, 212, 162), (250, 230, 190)]


def cove(h=138):
    """Gull Cove, the tide a long way out: a sandbar over there, a beach over here."""
    w = 96; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(23)
    bar = lambda x, y: ((x - 80) / 34) ** 2 + ((y - 42) / 17) ** 2 + .05 * math.sin(x * .5) + .05 * math.sin(y * .7 + x * .2)
    shore = lambda x: 106 + 1.6 * math.sin(x * .12 + 1) + math.sin(x * .31) - 21 * smooth((x - 70) / 14.)
    for y in range(h):
        for x in range(w):
            n = r.random(); b, d = bar(x, y), y - shore(x)
            if y < 17:
                c = (178, 222, 240) if y < 7 else (204, 234, 242) if y < 12 else (232, 244, 238)
            elif y < 19:
                c = (52, 112, 156)
            elif d >= 0:
                c = SHALLOWS[4] if d < 1.2 else BEACH[0] if d < 3 else BEACH[1] if d < 5 else BEACH[2]
                c = BEACH[3] if d > 5 and n < .05 else BEACH[1] if d > 5 and n < .11 else c
            elif b < 1.3 and y > 19:
                c = BEACH[2] if b < .8 else BEACH[1] if b < .93 else BEACH[0] if b < 1 else SHALLOWS[4] if b < 1.06 else SHALLOWS[3] if b < 1.17 else SHALLOWS[2]
                c = BEACH[3] if b < .8 and n < .07 else c
            else:
                deep = 0 if y < 26 + 2 * math.sin(x * .2) else 1 if y < 40 + 3 * math.sin(x * .13 + 1) else 2
                wv = math.sin(y * .8 + 2.2 * math.sin(x * .1 + y * .03)) + .5 * math.sin(x * .27)
                c = SHALLOWS[deep + 1] if wv > 1.1 else SHALLOWS[deep]
                if d > -5 or (d > -8 and wv > .4):
                    c = SHALLOWS[3]
            px[x, y] = c + (255,)
    for cx, cy, s_ in ((16, 7, 1), (52, 5, .8)):                         # clouds
        for y in range(-3, 3):
            for x in range(-11, 12):
                if ((x / 10 / s_) ** 2 + (y / 2.6 / s_) ** 2 < 1 or ((x + 2) / 5 / s_) ** 2 + ((y + 2) / 2.8 / s_) ** 2 < 1) and y < 2 and 0 <= cx + x < w and cy + y >= 0:
                    px[cx + x, cy + y] = (255, 255, 255, 255)
    for y in range(6, 19):                                            # the lighthouse on the point
        for x in range(33, 39):
            half = 1.6 + (y - 6) * .09
            if abs(x - 35.5) < half + .5:
                px[x, y] = (((222, 92, 86) if (y - 9) // 3 % 2 == 0 and y > 8 else (255, 246, 214) if y < 9 else (250, 246, 240)) if x < 37 else ((180, 70, 76) if (y - 9) // 3 % 2 == 0 and y > 8 else (214, 206, 214))) + (255,)
    px[35, 5] = px[36, 5] = (120, 60, 70, 255)
    for x in range(24, 47):
        if abs(x - 35) < 11 - abs(x % 3 - 1):
            px[x, 18] = (110, 146, 96, 255); px[x, 17 if abs(x - 35) < 7 else 18] = (134, 172, 108, 255)
    for x, y, c in ((8, 128, 0), (90, 101, 1), (61, 110, 1), (72, 52, 0), (92, 34, 1), (25, 134, 1), (50, 134, 0)):      # shells and pebbles
        px[x, y] = ((250, 200, 200) if c == 0 else (176, 160, 160)) + (255,); px[x + 1, y] = ((236, 160, 170) if c == 0 else (140, 126, 134)) + (255,)
        px[x, y - 1] = ((255, 236, 230) if c == 0 else (206, 194, 190)) + (255,)
    for y in range(38, 62):                                            # an old post, for a gull to stand on
        for x in range(12, 17):
            px[x, y] = ((74, 52, 52) if x in (12, 16) or y == 38 else (170, 132, 100) if x == 13 else (134, 100, 82)) + (255,)
    for x in range(9, 20):
        px[x, 62] = SHALLOWS[4] + (255,)
        if x % 3:
            px[x, 63] = SHALLOWS[3] + (255,)
    return im


def smooth(t):
    t = max(0, min(1, t))
    return t * t * (3 - 2 * t)


def plankpiece(flat):
    """A short white-painted plank, a groove across the middle. (flat: laid sideways.)"""
    w, h = 12, 22; im = Image.new("RGBA", (w, h)); px = im.load(); r = random.Random(41)
    for y in range(h):
        for x in range(w):
            if x in (0, w - 1) and y in (0, h - 1):
                continue
            e = x in (0, w - 1) or y in (0, h - 1)
            c = (84, 58, 58) if e else (255, 251, 242) if x < 3 or y == 1 else (222, 206, 192) if x == w - 2 or y == h - 2 else (246, 238, 226)
            if not e and y in (10, 11) and (x < 3 or x > 8 or y == 10):
                c = (196, 170, 156) if y == 10 else (255, 251, 242)
            px[x, y] = c + (255,)
    return im.transpose(Image.Transpose.TRANSPOSE) if flat else im


PIPS = {1: ((224, 82, 92), [(1, 1)]), 2: ((58, 124, 214), [(0, 0), (2, 2)]), 3: ((58, 158, 92), [(0, 0), (1, 1), (2, 2)]), 4: ((158, 92, 204), [(0, 0), (2, 0), (0, 2), (2, 2)]),
        5: ((232, 138, 40), [(0, 0), (2, 0), (1, 1), (0, 2), (2, 2)]), 6: ((92, 66, 66), [(0, 0), (2, 0), (0, 1), (2, 1), (0, 2), (2, 2)])}


def pips(n):
    im = Image.new("RGBA", (10, 10)); px = im.load(); c, at = PIPS[n]
    for a, b in at:
        for dx in range(2):
            for dy in range(2):
                px[1 + a * 3 + dx, 1 + b * 3 + dy] = (tuple(int(v * .82) for v in c) if dx and dy else c) + (255,)
    return im


def markstone():
    """A flat pale stone with room for spots: the walkway starts and ends on one."""
    im = Image.new("RGBA", (16, 16)); px = im.load()
    f = lambda x, y: (abs((x - 7.5) / 8.1) ** 3 + abs((y - 7.5) / 8.1) ** 3)
    for y in range(16):
        for x in range(16):
            if f(x, y) <= 1:
                e = any(f(x + a, y + b) > 1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                px[x, y] = ((86, 80, 98) if e else (170, 164, 178) if y > 12 or x > 12 else (238, 234, 236) if y < 4 or x < 3 else (218, 212, 218)) + (255,)
    return im


GULL = [(["....kkk.....", "...kWWWk....", "...kWeWkk...", "...kWWWOOk..", "...kWWkkk...", "..kWWWWk....", ".kGGGWWk....", "kGGGGGWk....", "kkGGGGWk....", "k.kkkkk.....", "....o.o.....", "...oo.oo...."], 12),
        (["kk........kk", "kGk..kkk.kGk", "kGGkkWWWkGGk", ".kGGkWeWkGk.", "..kGGWWWOOk.", "...kGWWWkk..", "....kWWWk...", ".....kkk....", ".....o.o....", "............", "............", "............"], 12),
        (["............", ".....kkk....", "....kWWWk...", "....kWeWkk..", ".kkkGWWWOOk.", "kGGGGWWWGGk.", "kkkkkWWWkkkk", ".....kkk....", ".....o.o....", "............", "............", "............"], 12)]


def gull(i):
    P = {"k": (70, 74, 96), "W": (255, 255, 255), "G": (176, 188, 208), "e": (40, 40, 56), "O": (250, 168, 56), "o": (232, 140, 48)}
    im = Image.new("RGBA", (12, 12)); px = im.load()
    for y, row in enumerate(GULL[i][0]):
        for x, ch in enumerate(row[:12]):
            if ch != ".":
                px[x, y] = P[ch] + (255,)
    return im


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
        "cu_pine": pine(), "cu_tray": tray(), **{"cu_bit_" + n: bit(n) for n in BITS},
        "cu_wood": wood(), "cu_cover": cover(), "cu_cover_b": cover(1), "cu_twigs": render(TWIGS, TWIG_PAL), "cu_snug": snug(),
        "cu_hollow": hollow(), "cu_leaflet": leaflet(), **{"cu_leaf_" + n: leaf(n) for n in ("maple", "ginkgo", *LEAVES)},
        "cu_crag": crag(), "cu_stone": stone("s"), "cu_stone_b": stone("s", 1), "cu_crack": stone("c"),
        **{"cu_marsh_" + k: marsh(k) for k in ("grass", "mud", "pool")}, **{"cu_reeds%d" % i: clump(20 + i) for i in range(3)}, "cu_parted": clump(31, True),
        **{"cu_in_" + n: decoy(n) for n in DECOYS}, "cu_skinny": render(SKINNY, {"k": (44, 50, 56), "h": (150, 210, 124), "g": (98, 172, 104), "G": (70, 140, 96), "D": (54, 112, 86), "t": (190, 142, 100), "T": (146, 104, 78)}),
        "cu_starry": starry(), "cu_wreath": rim(outer(render(WREATH, {"g": (104, 184, 112), "G": (66, 140, 92), "w": (250, 250, 255), "y": (250, 212, 110), "p": (246, 160, 196), "P": (222, 112, 164)})), (30, 48, 62)),
        "cu_hollows": hollows(), "cu_cap_on": cap(True), "cu_cap_off": cap(False), "cu_tuft": tuft(),
        "cu_cove": cove(), "cu_pl_h": plankpiece(True), "cu_pl_v": plankpiece(False), "cu_stone_s": markstone(), **{"cu_pip_%d" % n: pips(n) for n in PIPS}, **{"cu_gull_%d" % i: gull(i) for i in range(3)},
        "cu_ferns": fernclearing(), "cu_scent": scent(True), "cu_step": scent(False), "cu_log": orderlog(), "cu_fern_0": fernbed(0), "cu_fern_1": fernbed(1), "cu_fern_f": fernbed(0, True),
        **{"cu_sc_" + k: scentthing(k) for k in SCENTS},
        "cu_ridge": ridge(), **{"cu_snow_%d" % i: snowpatch(i) for i in range(3)}, **{"cu_dug_%d%s" % (i, "ab"[v]): dug(i, v) for i in range(4) for v in (0, 1)},
        "cu_hare": hare(False), "cu_hare_c": hare(True), "cu_juni": juniper(False), "cu_juni_o": juniper(True),
        "cu_warren": warren(), **{"cu_rab_" + k + ("_c" if c else ""): rabbit(k, c) for k in "wbg" for c in (0, 1)},
        **{"cu_bis_%d%s" % (f, t): biscuit(f, m) for f in (0, 1) for t, m in (("", "teary"), ("_c", "closed"), ("_j", "joy"))},
        "cu_frost": frost(), "cu_ice_f": iceblock(False), "cu_ice_c": iceblock(True), "cu_heap": heap(False), "cu_heap_b": heap(True), "cu_paws": paws(),
        "cu_ember": ember(), **{"cu_st_%d" % i: emberstone(i) for i in range(16)}, "cu_springs": springs(), "cu_ch_x": channel("x", 0), **{"cu_ch_i%d" % i: channel("i", i) for i in range(2)}, **{"cu_ch_l%d" % i: channel("l", i) for i in range(4)},
        "cu_earth": earth(), "cu_yard": yard(), "cu_ball0": toy(), "cu_ball1": toy(1),
        "cu_note_red": slot(note="red", dots=1), "cu_note_blue": slot(note="blue", dots=2), "cu_note_pink": slot(note="pink", dots=3),
    }


def export():
    ims = sprites()
    Wd = sum(i.width + 1 for i in ims.values()); Hd = max(i.height for i in ims.values())
    sheet = Image.new("RGBA", (Wd, Hd), (0, 0, 0, 0)); rects = {}; x = 0
    for name, im in ims.items():
        sheet.alpha_composite(im, (x, 0)); rects[name] = [x, 0, im.width, im.height]; x += im.width + 1
    from world import closeup_edges                                    # each backdrop again, on out to the edges of the screen
    edges = closeup_edges.sheet(ims)
    full = Image.new("RGBA", (max(Wd, edges[0].width), Hd + 1 + edges[0].height), (0, 0, 0, 0))
    full.alpha_composite(sheet, (0, 0)); full.alpha_composite(edges[0], (0, Hd + 1)); sheet = full
    rects["_edges"] = {n: [a, b + Hd + 1, c, e, closeup_edges.OX, closeup_edges.OY] for n, (a, b, c, e) in edges[1].items()}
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
