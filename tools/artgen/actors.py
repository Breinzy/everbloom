"""EverBloom style-test actors: the player and animals.

Calibrated to Concept A:
  * the player's front and back views ARE Concept A's sprite (extracted pixel-for-pixel);
    the side view and the walk frames are new, drawn to the same construction
  * the rabbit (sit + hop) is Concept A's; chicken, sheep and cow are new, built to its rules
  * characters: 1 px outline in I1 (warm near-black brown); pale animals: 1 px outline in U0
    (soft brown), stepping to I1 only where the outline meets a dark fill
  * light from the top-left, 2-3 tones per material + at most 1 highlight
"""
from PIL import Image

from ebart import grid, mirror, to_grid, rgb
import concept

# ---------------------------------------------------------------- PLAYER ----
# Frame 16x24, pivot = bottom-centre (8, 23). Hat brim = full 16 px width; body 12 px.
PLAYER_KEYS = {
    "k": "I1",                              # outline
    "e": "I0", "n": "N3",                   # eye + eye light
    "s": "K1", "S": "K0", "b": "P1",        # skin, skin shade, blush
    "t": "T1", "T": "T0", "u": "N2",        # khaki hat (+ hat light / shirt)
    "g": "G1",                              # hat band
    "H": "H0", "h": "H1",                   # hair (also satchel flap)
    "o": "O1", "O": "O0", "q": "O2",        # orange jacket (+ mouth = O0)
    "l": "U1", "y": "Y1",                   # satchel + buckle
    "p": "U0", "P": "W0",                   # trousers, boots
}
BLANK = "." * 16

PLAYER_DOWN = to_grid(concept.sprite("player_down"), PLAYER_KEYS)   # Concept A, front
PLAYER_UP = to_grid(concept.sprite("player_up"), PLAYER_KEYS)       # Concept A, back

# New: side view, facing right (left = mirror). Same hat, head height and body block.
PLAYER_RIGHT = PLAYER_DOWN[:7] + [
    ".kHHHHHHHHHHHHk.",
    ".kHhhhhhhhhhssk.",
    ".kHhhhhhhhssssk.",
    ".kHhhhhhssnesssk",
    ".kHhhhhSsseesssk",
    ".kHHhhhhsssbsOk.",
    "..kHHHHHSsssSk..",
    "...kqoooouuok...",
    "..kqooooooooOk..",
    "..kqoOooooooOk..",
    "..kqoOoooooOOk..",
    ".khhkoOooooOOk..",
    ".klylkOsOOOOk...",
    "..khhkpppppk....",
    ".....kppPppk....",
    ".....kPPPPPPk...",
    "......kkkkkk....",
]


def _legs(rows, legs):
    return rows[:20] + legs


FRONT_PASS_L = ["...kPPPkPppk....",
                "....kkkkPPPk....",
                "........kkk....."]
FRONT_PASS_R = ["...kppPkPPPk....",
                "...kPPPkkkk.....",
                "....kkk........."]


def player_walk(view="down"):
    """4-frame walk @ 125 ms. Front/back: contact, pass-L, contact, pass-R (contact frames drop
    the body 1 px). Side: stride (body down 1 px), pass, stride, pass."""
    if view in ("down", "up"):
        b = PLAYER_DOWN if view == "down" else PLAYER_UP
        contact = [BLANK] + b[:21] + b[22:]
        pass_l = b[:21] + FRONT_PASS_L
        pass_r = b[:21] + FRONT_PASS_R
        return [contact, pass_l, contact, pass_r]
    b = PLAYER_RIGHT
    stride = [BLANK] + b[:20] + ["....kppk.kppk...",
                                 "...kPPPk.kPPPk..",
                                 "....kkk...kkk..."]
    return [stride, b, stride, b]


def player(view="down"):
    if view == "left":
        return mirror(player("right"))
    return grid({"down": PLAYER_DOWN, "up": PLAYER_UP, "right": PLAYER_RIGHT}[view], PLAYER_KEYS)


def player_left():
    return player("left")


def player_walk_frames(view="down"):
    return [grid(f, PLAYER_KEYS) for f in player_walk(view)]


# --------------------------------------------------------------- ANIMALS ----
DARK = {rgb(k)[:3] for k in ("I0", "I1", "W0", "W1", "D0", "H0", "S0", "U0")}


def soft_outline(im):
    """Animal outline: U0 (soft brown) around pale fills, I1 where it touches a dark fill."""
    w, h = im.size
    out = Image.new("RGBA", (w + 2, h + 2), (0, 0, 0, 0))
    out.paste(im, (1, 1))
    src = out.copy().load()
    px = out.load()
    for y in range(h + 2):
        for x in range(w + 2):
            if src[x, y][3]:
                continue
            nbs = [src[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                   if 0 <= x + dx < w + 2 and 0 <= y + dy < h + 2 and src[x + dx, y + dy][3]]
            if nbs:
                px[x, y] = rgb("I1") if any(n[:3] in DARK for n in nbs) else rgb("U0")
    return out


ANIMAL_KEYS = {
    "k": "I0",                                      # eye
    "n": "N3", "m": "N2", "l": "N1", "L": "N0",    # white/cream coat: base / shade / deep / deepest
    "b": "H1", "B": "H0", "c": "W3",               # brown patches
    "p": "P1", "P": "P0",                           # pink skin
    "r": "R1", "R": "R0",                           # comb
    "y": "Y1", "Y": "Y0",                           # beak / feet
    "h": "N1",                                      # horn
    "f": "W0",                                      # hoof
    "w": "D1", "W": "D0",                           # sheep face / legs
}

# Chicken — tile-sized (16x16 frame incl. outline), ~12x13 visible
CHICKEN = [
    "..............",
    "..........rr..",
    ".........rRr..",
    "........nnnn..",
    "........nnkny.",
    ".nn.....nnnnyY",
    "nmnn...nnnnR..",
    "nmmnnnnnnnnn..",
    "nmmnnnnmmnnn..",
    ".nmnnmmmnnnm..",
    ".lmmnnnnnnml..",
    "..lmmmmmmmll..",
    "...lllllll....",
    "....Y...Y.....",
]
CHICKEN_PECK = [
    "..............",
    "..............",
    "..............",
    "..............",
    "..........rr..",
    ".nn......rRr..",
    "nmnn....nnnn..",
    "nmmnnnnnnnkny.",
    "nmmnnnnmmnnnyY",
    ".nmnnmmmnnnR..",
    ".lmmnnnnnnml..",
    "..lmmmmmmmll..",
    "...lllllll....",
    "....Y...Y.....",
]

# Cow — 32x24 frame, side view (mirror for left)
COW = [
    "......................h...h...",
    "......................hn.nh...",
    ".....................nnnnnnn..",
    "...................mnnnnnnnnn.",
    "...................mmnnnknnnn.",
    "..nnnnbbbbnnnnnnnnnnnnnnknnnn.",
    ".nnnnbbbbbbnnnnnnnnnbnnnnnnnn.",
    "nnnnnnbbbBnnnnnbbbnnbbnnpppppp",
    "nnnnnnnnnnnnnnbbbbbnnnnnppPpPp",
    "nnnnnnnnnnnnnnnbbBnnnnnnpppppp",
    "nmnnnnnnnnnnnnnnnnnnnnnmmpppp.",
    "nmmnnnnnnnnnnnnnnnnnnnmm......",
    "nmmmmnnnnnnnnnnnnnnnnmmm......",
    ".lmmmmmmmmmmmmmmmmmmmmml......",
    "..lllmmlllpplllllmmllll.......",
    "...LL.ml..PP.....LL.ml........",
    "...LL.ml.........LL.ml........",
    "...LL.ml.........LL.ml........",
    "...ff.ff.........ff.ff........",
]
COW_BLINK = [r.replace("k", "m", 1) if i == 4 else r for i, r in enumerate(COW)]

# Sheep — 24x24 frame, side view: cloud-cluster wool (3 tones) + dark face
SHEEP = [
    "......nnn..nnn......",
    "....nnnnnnnnnnnn....",
    "...nnnnnnnnnnnnnnww.",
    "..nnnmnnnnnnnnnnwwwww",
    ".nnnnmmnmnnnnnnnwwkww",
    ".nmnnnnmmnnnmmnmwwwww",
    "nnmmnnnnnnnmmnnmmwwWW",
    "nmmnnmmnnnnnnnmmmWWW.",
    "nmmmnnmmmnnnnmmmm....",
    ".lmmmmmmmmnmmmmml....",
    ".llmmllmmmmmmlmml....",
    "..llllllllllllll.....",
    "....ww.ww...ww.ww....",
    "....ww.ww...ww.ww....",
    "....WW.WW...WW.WW....",
]


def _animal(rows, pad_to):
    rows = [r.ljust(max(len(x) for x in rows), ".") for r in rows]
    im = soft_outline(grid(rows, ANIMAL_KEYS))
    w, h = pad_to
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.alpha_composite(im, ((w - im.width) // 2, h - im.height))
    return out


def chicken(frame=0):
    return _animal([CHICKEN, CHICKEN_PECK][frame], (16, 16))


def cow(frame=0):
    return _animal([COW, COW_BLINK][frame], (32, 24))


def sheep(frame=0):
    rows = SHEEP if frame == 0 else ["." * len(SHEEP[0])] + SHEEP[:11] + SHEEP[12:]
    return _animal(rows, (24, 24))


# Rabbit — Concept A (18x16 sitting, 21x13 hopping), frame 24x20
def rabbit(frame="sit"):
    """frames: sit, blink, crouch, hop_high, hop_low."""
    out = Image.new("RGBA", (24, 20), (0, 0, 0, 0))
    if frame in ("sit", "blink", "crouch"):
        s = concept.sprite("rabbit_sit")
        if frame == "blink":
            px = s.load()
            for y in range(s.height):
                for x in range(s.width):
                    if px[x, y][:3] == rgb("I0")[:3]:
                        px[x, y] = rgb("U0")          # closed eye = soft line
                    elif px[x, y][:3] == rgb("N3")[:3] and 6 <= y <= 10 and x > 10:
                        px[x, y] = rgb("N2")          # eye light -> fur
        if frame == "crouch":   # squash: drop the top row of the body block by 1 px
            s = s.crop((0, 0, s.width, s.height))
            t = Image.new("RGBA", s.size, (0, 0, 0, 0))
            t.alpha_composite(s.crop((0, 0, s.width, 9)), (0, 1))
            t.alpha_composite(s.crop((0, 10, s.width, s.height)), (0, 10))
            s = t
        out.alpha_composite(s, (3, 20 - s.height))
    else:
        s = concept.sprite("rabbit_hop")
        lift = 3 if frame == "hop_high" else 1
        out.alpha_composite(s, (1, 20 - s.height - lift))
    return out


def rabbit_hop_frames():
    return [rabbit("sit"), rabbit("crouch"), rabbit("hop_high"), rabbit("hop_low"), rabbit("sit")]
