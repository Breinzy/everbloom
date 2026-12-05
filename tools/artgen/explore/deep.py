"""Style exploration: EverBloom characters and pets at a Star Realms-like density.

Original sprites (nothing traced or copied). What we borrow from Star Realms is the
construction only: a 24 px-class density, 4-5 hue-shifted tones per material (shade
leans blue/violet, light leans yellow), outlines in each material's own darkest tone
(ink only where the form is darkest), big chibi heads with 3 px eyes.

Sprites are layered so a character creator can recolour and swap parts:
    hair_back -> body -> outfit -> face -> hair_front -> accessory
Every layer is a grid of letters; each letter is (ramp slot, tone index), resolved
against the palettes chosen in the creator.
"""
from PIL import Image

INK = "#1d1b2e"

# ------------------------------------------------------------------ palettes --
SKIN = {   # line, shade, base, light
    "porcelain": ["#b8636a", "#e3a08f", "#f8cfb4", "#fff0e2"],
    "light":     ["#a85a4c", "#d98d6c", "#f1b88f", "#fddab8"],
    "tan":       ["#8a4a3e", "#b9704f", "#d9966b", "#f0bb8d"],
    "brown":     ["#5e3132", "#8a4f3c", "#ad6d4e", "#cf9269"],
    "deep":      ["#3e2130", "#5c3433", "#7c4a3d", "#a0674c"],
}
HAIR = {   # line, dark, mid, light, highlight
    "black":      ["#1d1b2e", "#2e2c48", "#433f66", "#5f5a8a", "#8a86b4"],
    "dark brown": ["#2a1a26", "#46262e", "#653833", "#8a5240", "#b07656"],
    "brown":      ["#3d2333", "#6b3a3a", "#93553f", "#b97a4f", "#dca56c"],
    "auburn":     ["#4a1f2e", "#7c2f34", "#ab463b", "#d06a45", "#f09a62"],
    "blonde":     ["#6e4634", "#a8733f", "#d6a755", "#f1d07a", "#fff0b0"],
    "pastel pink":["#6a3354", "#a8527a", "#d77d9e", "#f3a9bd", "#ffd6df"],
}
EYES = {   # iris dark, iris light
    "brown": ["#4f2a2e", "#93553f"],
    "hazel": ["#4a4a2a", "#8f9a45"],
    "green": ["#1f4a3e", "#3f9a6a"],
    "blue":  ["#233a74", "#4f8fd0"],
    "grey":  ["#3a3f58", "#8790ae"],
}
CLOTH = {  # line, dark, mid, light, highlight
    "rose":     ["#4e1f3b", "#8a3050", "#c9506a", "#ec8a92", "#ffc4bc"],
    "sage":     ["#1f3b3d", "#2f5e4e", "#4e8a5e", "#7fb36e", "#b8dc8e"],
    "sky":      ["#232c5e", "#34529a", "#4f82c8", "#7fb6e8", "#c4e6f6"],
    "butter":   ["#6a4a2e", "#a8733a", "#dcac4a", "#f4d670", "#fff2b0"],
    "lavender": ["#2f2a5a", "#4f4a94", "#7b70c8", "#a99ce8", "#d8ceff"],
    "denim":    ["#1f2a4e", "#2c3f74", "#44629e", "#6e8fc4", "#a8c4e6"],
    "cocoa":    ["#2a1a26", "#4f2c32", "#764236", "#9c5e44", "#c48a62"],
    "cream":    ["#5e4a5e", "#9c8a9a", "#cfc1c2", "#efe6dc", "#fffbf2"],
}
BLUSH = "#ef8f98"
MOUTH = "#8a3050"
WHITE = "#fffbf2"

# letter -> (slot, tone)
KEYS = {
    "k": ("skin", 0), "s": ("skin", 1), "S": ("skin", 2), "l": ("skin", 3),
    "q": ("hair", 0), "r": ("hair", 1), "t": ("hair", 2), "y": ("hair", 3), "u": ("hair", 4),
    "A": ("top", 0), "B": ("top", 1), "C": ("top", 2), "D": ("top", 3), "E": ("top", 4),
    "F": ("bottom", 0), "G": ("bottom", 1), "J": ("bottom", 2), "K": ("bottom", 3), "M": ("bottom", 4),
    "V": ("trim", 0), "W": ("trim", 1), "X": ("trim", 2), "Y": ("trim", 3), "Z": ("trim", 4),
    "f": ("shoes", 0), "g": ("shoes", 1), "p": ("shoes", 2), "z": ("shoes", 3),
    "a": ("acc", 0), "d": ("acc", 1), "i": ("acc", 2), "j": ("acc", 3),
    "v": ("eyes", 0), "x": ("eyes", 1),
    "e": ("ink", 0), "w": ("white", 0), "b": ("blush", 0), "m": ("mouth", 0),
    "H": ("acc", 4), "n": ("leaf", 1), "o": ("leaf", 2), "c": ("leaf", 3), "h": ("pollen", 0),
}
LEAF = ["#1f3b3d", "#2f6e4e", "#56a05a", "#9ad06e"]
POLLEN = "#f4d670"


def mirror_rows(rows):
    """16-char left halves -> 32-char symmetric rows; 32-char rows pass through."""
    return [r if len(r) == 32 else r + r[::-1] for r in rows]


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)


def ramps(look):
    """look: dict of slot -> palette name. Returns slot -> list of hex."""
    out = {
        "skin": SKIN[look["skin"]], "hair": HAIR[look["hair"]], "eyes": EYES[look["eyes"]],
        "top": CLOTH[look["top"]], "bottom": CLOTH[look["bottom"]], "trim": CLOTH[look.get("trim", "cream")],
        "shoes": CLOTH[look.get("shoes", "cocoa")], "acc": CLOTH[look.get("acc", "rose")],
        "ink": [INK], "white": [WHITE], "blush": [BLUSH], "mouth": [MOUTH],
        "leaf": LEAF, "pollen": [POLLEN],
    }
    return out


def compose(layers, look, size, outline=True):
    """layers: list of row lists (already full width), drawn in order.
    Returns RGBA image with a material-coloured outline round the silhouette."""
    W, H = size
    R = ramps(look)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = im.load()
    slot = [[None] * W for _ in range(H)]
    for rows in layers:
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch == "." or ch == " " or x >= W or y >= H:
                    continue
                s, t = KEYS[ch]
                px[x, y] = rgb(R[s][t])
                slot[y][x] = s
    if outline:
        add = {}
        for y in range(H):
            for x in range(W):
                if slot[y][x] is not None:
                    continue
                for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < W and 0 <= ny < H and slot[ny][nx] is not None:
                        s = slot[ny][nx]
                        line = INK if s in ("shoes", "ink", "eyes") else R[s][0]
                        add[(x, y)] = line
                        break
        for (x, y), c in add.items():
            px[x, y] = rgb(c)
    return im


def zoom(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def canvas(parts, W=32, H=38):
    """parts: list of (y, x, text). '.' in text = leave as is. Returns list of rows."""
    g = [["."] * W for _ in range(H)]
    for y, x, s in parts:
        for i, ch in enumerate(s):
            if ch != "." and 0 <= x + i < W and 0 <= y < H:
                g[y][x + i] = ch
    return ["".join(r) for r in g]


def span(y, x0, x1, ch):
    return (y, x0, ch * (x1 - x0 + 1))


# ------------------------------------------------------------------ pets ----
COAT = {   # line, dark, mid, light, highlight
    "slate grey": ["#2b2d45", "#474c6b", "#686f8f", "#9097b3", "#bcc1d6"],
    "blonde":     ["#6e4634", "#a8733f", "#d39d58", "#ecc47c", "#fbe4a8"],
    "chocolate":  ["#2a1a26", "#4f2c32", "#764236", "#9c5e44", "#c48a62"],
    "black":      ["#14131f", "#262538", "#3b3a55", "#57567a", "#7f7ea3"],
}
WHITE_FUR = ["#5c5878", "#9c98b4", "#cdc9dc", "#efedf2", "#fffdf8"]   # line, dark, shade, base, highlight
POINTS = {   # colourpoint cats: the soft colour on face, ears and tail rings
    "flame":     ["#9a5038", "#d4804f", "#eca066", "#f6c08c", "#fde0bc"],
    "seal":      ["#2a1a26", "#4f2c32", "#764236", "#9c5e44", "#c48a62"],
    "blue":      ["#2b2d45", "#474c6b", "#686f8f", "#9097b3", "#bcc1d6"],
    "chocolate": ["#4a2a28", "#7a4636", "#a0644a", "#c48a66", "#e2b490"],
}
CAT_EYES = ["#233a74", "#5f9fe0"]
BELL = ["#a8733a", "#f4d670"]
PET_KEYS = {
    "2": ("coat", 1), "3": ("coat", 2), "4": ("coat", 3), "5": ("coat", 4), "1": ("coat", 0),
    "6": ("fur", 0), "7": ("fur", 1), "8": ("fur", 2), "9": ("fur", 3), "0": ("fur", 4),
    "e": ("ink", 0), "n": ("ink", 0), "w": ("white", 0), "p": ("tongue", 0),
    "a": ("acc", 0), "d": ("acc", 2), "i": ("acc", 3),
    "v": ("eyes", 0), "x": ("eyes", 1), "g": ("bell", 0), "h": ("bell", 1),
}


def compose_pet(layers, coat, bow, size, coats=None):
    R = {"coat": (coats or COAT)[coat], "fur": WHITE_FUR, "ink": [INK], "white": [WHITE], "tongue": ["#ec8a92"],
         "acc": CLOTH[bow], "eyes": CAT_EYES, "bell": BELL}
    W, H = size
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = im.load()
    slot = [[None] * W for _ in range(H)]
    for rows in layers:
        for y, row in enumerate(rows):
            for x, ch in enumerate(row):
                if ch in ". " or x >= W or y >= H:
                    continue
                s, t = PET_KEYS[ch]
                px[x, y] = rgb(R[s][t])
                slot[y][x] = s
    add = {}
    for y in range(H):
        for x in range(W):
            if slot[y][x] is not None:
                continue
            for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < W and 0 <= ny < H and slot[ny][nx] is not None:
                    s = slot[ny][nx]
                    add[(x, y)] = INK if s in ("ink",) else R[s][0]
                    break
    for (x, y), c in add.items():
        px[x, y] = rgb(c)
    return im
