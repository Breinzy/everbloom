"""The mailbox by the lane at home: a periwinkle mailbox on a wooden post,
with a pink flag that's up when there's mail. Two frames side by side in
game/zone/mail/mailbox.png: flag down, flag up.

    python3 -m world.mailbox OUT_DIR
"""
import os
import sys

from PIL import Image

from pixel import render, zoom

PAL = {
    "o": (80, 52, 44),                                     # outline, as the signs
    "L": (186, 204, 242), "B": (140, 162, 222), "b": (104, 120, 186), "D": (120, 140, 204),
    "h": (246, 226, 150),                                  # the door's brass knob
    "w": (196, 146, 100), "W": (222, 176, 126), "x": (162, 114, 80),   # the post
    "f": (236, 96, 128), "F": (190, 62, 98), "r": (110, 62, 52),       # the flag and its rod
    "g": (112, 168, 80), "G": (88, 140, 66), "y": (255, 240, 190), "p": (246, 166, 196),
}

BOX = [
    "....oooooooooo....",
    "..ooLLLLLLLLLLoo..",
    ".oLLLLLLLLLLLLLLo.",
    ".oDLBBBBBBBBBBBBo.",
    ".oDBBBBBBBBBBBBBo.",
    ".ohBBBfBfBBBBBBBo.",
    ".oDBBBBfBBBBBBBBo.",
    ".oDbbbbbbbbbbbbbo.",
    "..oooooooooooooo..",
    "......oxWwwo......",
    ".......oWwo.......",
    ".......oWwo.......",
    ".......oWwo.......",
    ".......oWwo.......",
    ".......oWwo.......",
    ".......oWwo.......",
    ".......oWxo.......",
    ".....g.oWxo.y.....",
    "....gGgoWxogGg....",
    "...gGpGGGGGGGGg...",
]

# the flag lies along the side when there's nothing in it
DOWN = {4: (9, "rrrrrff"), 5: (9, "o....fF")}
# and stands up when there's mail
UP = {-4: (12, "ffff"), -3: (12, "rfFF"), -2: (12, "r"), -1: (12, "r"), 0: (12, "r"), 1: (12, "r"), 2: (12, "r"), 3: (12, "r"), 4: (12, "o")}

TOP = 4                     # room above the box for the flag


def frame(flag):
    rows = ["." * 18] * TOP + list(BOX)
    rows = [list(r) for r in rows]
    for dy, (x, px) in flag.items():
        for i, ch in enumerate(px):
            if ch != ".":
                rows[TOP + dy][x + i] = ch
    return ["".join(r) for r in rows]


def build():
    a, b = render(frame(DOWN), PAL), render(frame(UP), PAL)
    out = Image.new("RGBA", (a.width * 2, a.height), (0, 0, 0, 0))
    out.alpha_composite(a, (0, 0)); out.alpha_composite(b, (a.width, 0))
    return out


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    im = build()
    im.save(os.path.join(out, "mailbox.png"))
    zoom(im, 10, (150, 198, 100)).save(os.path.join(out, "mailbox_x10.png"))
    print(im.size)


# ------------------------------------------------------------------ the envelope, for the bag and the letter card
ENV_PAL = {"o": (40, 28, 36), "W": (255, 250, 236), "S": (236, 222, 200), "V": (196, 168, 150),
           "f": (236, 96, 128), "F": (190, 62, 98)}
ENVELOPE = [
    "ooooooooooooo",
    "oVWWWWWWWWWVo",
    "oWVWWWWWWWVWo",
    "oWWVWWWWWVWWo",
    "oWWWffWffWWWo",
    "oWWWfffffWWWo",
    "oWWWSfffSWWWo",
    "oWWSSSfSSSWWo",
    "oSSSSSSSSSSSo",
    "ooooooooooooo",
]


def envelope():
    return zoom(render(ENVELOPE, ENV_PAL), 4)
