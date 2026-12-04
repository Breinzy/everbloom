"""EverBloom style-test actors: player + animals (hand-placed pixel grids).

Every actor follows the Art Bible:
  * 1px INK outline on the outer silhouette, interior lines use ramp darks
  * light from the top-left, 3 tones per material (+1 highlight max)
  * player frame 16x24, animals sized relative to the 16px tile
"""
from ebart import grid, mirror

BLANK = "." * 16

# ---------------------------------------------------------------- PLAYER ----
# Frame 16x24, pivot = bottom-centre (8, 23). Visible body ~12x22 px.
PLAYER_KEYS = {
    "k": "INK",
    "h": "B2", "H": "B1", "j": "B3",          # hair (warm brown)
    "s": "K2", "S": "K3", "w": "K1",          # skin (light tone)
    "r": "P1",                                 # blush
    "t": "R2", "T": "R1", "u": "R3",          # tunic (coral) — never grass-green
    "p": "C1", "P": "C0", "q": "C2",          # trousers (cloth blue)
    "b": "B2", "B": "B1",                     # boots
    "g": "G4", "G": "G2",                     # sprout hair-clip (EverBloom motif)
}

PLAYER_DOWN = [
    ".........kkk....",
    "........kggGk...",
    "....kkkkkGkk....",
    "...khhjjjhhhk...",
    "..khjjhhhhhhHk..",
    "..khjhhhhhhhHk..",
    "..khhhhhhhhhHk..",
    "..kHhhshhhshHk..",
    "..kHsswssssSHk..",
    "..kHskssssksHk..",
    "..kHskssssksHk..",
    "..kSrssssssrSk..",
    "...kssssssSSk...",
    "...kkuttttTkk...",
    "..kuuttttttTTk..",
    "..kukttttttkTk..",
    "..kskttttttksk..",
    "..kkkPppppPkkk..",
    "....kqppppPk....",
    "....kqPkkpPk....",
    "....kqPkkpPk....",
    "...kbbBkkbbBk...",
    "...kBBBkkBBBk...",
    "....kkk..kkk....",
]

PLAYER_UP = [
    ".........kkk....",
    "........kggGk...",
    "....kkkkkGkk....",
    "...khhjjjhhhk...",
    "..khjjhhhhhhHk..",
    "..khjhhhhhhhHk..",
    "..khhjhhhhhhHk..",
    "..khhhhhhhhhHk..",
    "..kHhhhhhhhhHk..",
    "..kHhhhhhhhHHk..",
    "..kHHhhhhhHHHk..",
    "..kSHHHHHHHHSk..",
    "...kSSSSSSSSk...",
    "...kkuttttTkk...",
    "..kuuttttttTTk..",
    "..kukttttttkTk..",
    "..kskttttttksk..",
    "..kkkPppppPkkk..",
    "....kqppppPk....",
    "....kqPkkpPk....",
    "....kqPkkpPk....",
    "...kbbBkkbbBk...",
    "...kBBBkkBBBk...",
    "....kkk..kkk....",
]

PLAYER_RIGHT = [
    "........kkk.....",
    ".......kggGk....",
    "....kkkkkGkk....",
    "...khhjjjhhk....",
    "..khjjhhhhhhk...",
    "..khjhhhhhhhhk..",
    "..kHhhhhhhhhhk..",
    "..kHHhhhhhhshk..",
    "..kHHhhhsswssk..",
    "..kHHhhSsssksk..",
    "..kHHhhSsssksk..",
    "..kSHHhSsssrsk..",
    "...kSHHssssSk...",
    "....kkTuuuTk....",
    "....kTtkuttk....",
    "....kTtkuttk....",
    "....kTtksstk....",
    "....kPPkkpPk....",
    ".....kPppPk.....",
    ".....kPkqPk.....",
    ".....kPkpPk.....",
    "....kBbkbbBk....",
    "....kBBkBBBk....",
    ".....kk.kkk.....",
]


def player_walk_down():
    """4-frame walk @ 8 fps: contact, pass-L, contact, pass-R.
    Contact frames drop the body 1px (legs 1px shorter); passing frames lift one boot."""
    b = PLAYER_DOWN
    contact = [BLANK] + b[:19] + b[20:]
    pass_l = b[:20] + ["...kbbBkkqPk....",
                       "...kBBBkkbbBk...",
                       "....kkk.kBBBk...",
                       ".........kkk...."]
    pass_r = b[:20] + ["....kqPkkbbBk...",
                       "...kbbBkkBBBk...",
                       "...kBBBk.kkk....",
                       "....kkk........."]
    return [contact, pass_l, contact, pass_r]


def player_walk_right():
    b = PLAYER_RIGHT
    contact = [BLANK] + b[:19] + b[20:]
    stride = b[:18] + ["....kPPppPk.....",
                       "....kPkkqPk.....",
                       "...kPk..kpPk....",
                       "..kBbk..kbbBk...",
                       "..kBBk..kBBBk...",
                       "...kk....kkk...."]
    return [contact, b, contact, stride]


def player(view="down"):
    return grid({"down": PLAYER_DOWN, "up": PLAYER_UP, "right": PLAYER_RIGHT}[view], PLAYER_KEYS)


def player_left():
    return mirror(player("right"))


def player_walk_frames(view="down"):
    seq = player_walk_down() if view == "down" else player_walk_right()
    return [grid(f, PLAYER_KEYS) for f in seq]


# --------------------------------------------------------------- ANIMALS ----
# Animals are drawn as material maps; the INK silhouette outline is added
# automatically (ebart.outline), so every animal gets an identical 1px line.
from ebart import outline as _outline

ANIMAL_KEYS = {
    "k": "INK",
    "n": "N0", "m": "N1", "l": "S3", "L": "S2",   # white coat: base / shade / deep shade
    "b": "B2", "B": "B1", "c": "B3",               # brown patches / plumage
    "p": "P2", "P": "P1",                           # pink skin
    "r": "R2", "R": "R1",                           # comb
    "y": "Y1", "Y": "Y0",                           # beak / feet
    "h": "B5",                                      # horn
    "f": "B0",                                      # hoof
    "w": "S1",                                      # sheep face / legs
    "W": "S0",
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
    "...ww.nm..PP.....ww.nm........",
    "...ww.nl.........ww.nl........",
    "...ww.nl.........ww.nl........",
    "...ff.ff.........ff.ff........",
]
COW_BLINK = [r.replace("k", "m", 1) if i == 4 else r for i, r in enumerate(COW)]

# Sheep — 24x24 frame, side view: cloud-cluster wool (3 tones) + slate face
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
    im = _outline(grid(rows, ANIMAL_KEYS))
    from PIL import Image
    w, h = pad_to
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    out.alpha_composite(im, ((w - im.width) // 2, h - im.height))
    return out


def chicken(frame=0):
    return _animal([CHICKEN, CHICKEN_PECK][frame], (16, 16))


def cow(frame=0):
    return _animal([COW, COW_BLINK][frame], (32, 24))


def sheep(frame=0):
    rows = SHEEP if frame == 0 else [BLANK[:len(SHEEP[0])]] + SHEEP[:11] + SHEEP[12:]
    return _animal(rows, (24, 24))
