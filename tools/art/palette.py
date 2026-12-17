"""Colour keys used by the witch drawings, and customisation presets.

Default colours follow the artist's sheet with warm highlights and plum shadows. Each customisable group
is a small ramp of keys; a preset supplies colours for every key in its group.
"""

GROUPS = {
    "skin": "aefkr",    # base, shade, pink (ears/blush/far limb), deep pink (mouth), freckles
    "hair": "lbcx",     # highlight, base, shade, deep
    "eyes": "gz",       # iris, iris glint
    "outfit": "dDq",    # base, shade, highlight
    "sash": "hHE",      # base, shade, light
    "hat": "mMnN",      # brim/crown, shade, band, band light
}

FIXED = {
    "i": (55, 31, 74),      # lashes, brows
    "o": (255, 249, 233),   # eye whites
    "O": (214, 207, 233),   # eye whites in shadow
    "Z": (246, 196, 84),    # daisy centre
    "j": (124, 81, 56),     # staff wood
    "J": (92, 58, 42),      # staff wood shade
    "u": (172, 75, 153),    # staff flower
    "v": (215, 89, 153),
    "w": (241, 118, 153),
    "y": (255, 230, 242),
    "G": (69, 42, 60),      # glasses frame (plum)
    "Y": (226, 240, 255),   # glasses glint
    "s": (170, 230, 240),   # magic sparkle
    "S": (255, 248, 224),
}

PRESETS = {
    "skin": {
        "porcelain": [(248, 228, 216), (244, 206, 200), (240, 168, 178), (206, 124, 156), (214, 160, 140)],
        "peach": [(237, 210, 185), (242, 190, 181), (242, 156, 164), (203, 117, 153), (206, 150, 120)],
        "golden": [(228, 184, 142), (218, 158, 130), (210, 126, 122), (170, 88, 104), (184, 124, 88)],
        "olive": [(206, 166, 124), (194, 144, 110), (190, 116, 108), (148, 82, 90), (160, 112, 78)],
        "brown": [(170, 114, 82), (152, 96, 72), (160, 86, 86), (116, 58, 66), (126, 80, 56)],
        "deep": [(118, 76, 58), (102, 62, 50), (124, 62, 68), (84, 40, 50), (86, 52, 40)],
    },
    "hair": {
        "lavender": [(177, 151, 186), (134, 108, 150), (116, 88, 148), (90, 66, 124)],
        "brunette": [(170, 120, 90), (128, 86, 66), (104, 66, 54), (78, 46, 44)],
        "black": [(98, 92, 122), (62, 56, 82), (46, 40, 64), (30, 26, 46)],
        "blonde": [(252, 230, 166), (228, 192, 120), (198, 154, 94), (160, 116, 72)],
        "ginger": [(242, 154, 94), (208, 110, 66), (174, 80, 54), (132, 56, 46)],
        "pink": [(252, 184, 208), (228, 138, 176), (198, 106, 152), (152, 74, 122)],
        "silver": [(238, 238, 246), (198, 200, 216), (162, 164, 188), (122, 124, 152)],
        "teal": [(142, 208, 218), (94, 162, 188), (72, 124, 162), (54, 90, 130)],
    },
    "eyes": {
        "plum": [(55, 31, 74), (203, 219, 252)],
        "brown": [(96, 58, 42), (220, 176, 136)],
        "hazel": [(112, 102, 52), (206, 204, 126)],
        "green": [(46, 122, 78), (172, 232, 172)],
        "blue": [(46, 96, 172), (172, 212, 252)],
        "gray": [(88, 94, 112), (212, 218, 228)],
    },
    "outfit": {
        "plum": [(91, 38, 87), (66, 26, 68), (124, 56, 114)],
        "forest": [(72, 103, 73), (49, 70, 60), (112, 144, 95)],
        "navy": [(46, 56, 112), (32, 38, 82), (72, 86, 150)],
        "rose": [(184, 84, 114), (144, 58, 90), (216, 120, 144)],
        "cream": [(236, 222, 196), (204, 186, 160), (250, 242, 226)],
        "black": [(48, 42, 56), (30, 26, 38), (74, 66, 84)],
        "sky": [(112, 162, 212), (82, 126, 178), (152, 196, 238)],
    },
    "sash": {
        "olive": [(108, 121, 62), (82, 94, 48), (140, 156, 90)],
        "gold": [(214, 168, 64), (176, 128, 44), (242, 208, 114)],
        "pink": [(226, 120, 150), (186, 86, 118), (246, 168, 188)],
        "sky": [(120, 176, 214), (88, 138, 182), (170, 210, 236)],
        "brown": [(140, 94, 68), (106, 70, 52), (174, 126, 92)],
    },
    "hat": {
        "midnight": [(60, 55, 112), (42, 36, 86), (125, 31, 82), (175, 46, 91)],
        "black": [(46, 42, 58), (30, 26, 40), (150, 40, 70), (200, 70, 100)],
        "forest": [(65, 94, 71), (45, 65, 56), (180, 126, 59), (232, 182, 94)],
        "rose": [(196, 92, 128), (152, 64, 98), (90, 40, 90), (130, 60, 120)],
    },
}

DEFAULT = {"skin": "peach", "hair": "brunette", "eyes": "plum", "outfit": "plum", "sash": "olive", "hat": "midnight"}


def build(choice=None):
    choice = dict(DEFAULT, **(choice or {}))
    pal = dict(FIXED)
    for group, keys in GROUPS.items():
        for key, colour in zip(keys, PRESETS[group][choice[group]]):
            pal[key] = colour
    return pal
