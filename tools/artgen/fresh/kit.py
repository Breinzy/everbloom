"""Fresh style kit: flat colour clusters, no outlines (after the user's reference sheets).

Each size module (s24, s32, s48, s64) draws the same original character as layers of letter
grids: hair back, head, body/outfit, arms (pose), face (expression), hair front. Letters map
straight to colours in PAL. Nothing is traced: the references set the rules only (flat clusters,
expression in brows, lids and mouth, thin limbs, big wavy hair)."""
from PIL import Image, ImageDraw

PAL = {
    # hair (chestnut): darkest, dark, base, light, highlight
    "q": "#4a2029", "r": "#6e2f2c", "t": "#94473a", "y": "#b8694a", "u": "#d98f62",
    # skin: light, base, shade, blush
    "l": "#fde2cc", "S": "#f7bb98", "s": "#e88d7c", "b": "#ef7d8c",
    # face: lid/brow, white, iris dark, iris light, mouth, mouth dark, tongue
    "e": "#3a1f2b", "w": "#ffffff", "v": "#2e6a6a", "x": "#66b8a0", "m": "#c2445e", "M": "#5a2038", "p": "#f27a90",
    # blouse cream: light, base, shade
    "W": "#fff8ee", "X": "#f1e2cf", "V": "#d2bcae",
    # pinafore rose: light, base, shade, dark
    "D": "#f49aaa", "C": "#e06c88", "B": "#b54b6c", "A": "#8a3355",
    # boots butter: light, base, shade
    "z": "#ffe79a", "Z": "#f6c64e", "Y": "#d39a36",
    # daisy: petal, centre, leaf
    "f": "#ffffff", "h": "#f6c64e", "o": "#5f9a5a",
}
BG = "#857f88"

def grid(parts, W, H):
    g = [["."] * W for _ in range(H)]
    for y, x, s in parts:
        for i, ch in enumerate(s):
            if ch != "." and 0 <= x + i < W and 0 <= y < H:
                g[y][x + i] = ch
    return ["".join(r) for r in g]

def mirror(parts, W):
    """Add the left-right mirror of every part (for symmetric shapes)."""
    out = list(parts)
    for y, x, s in parts:
        out.append((y, W - x - len(s), s[::-1]))
    return out

def render(layers, W, H, pal=PAL):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = im.load()
    for g in layers:
        for y, row in enumerate(g[:H]):
            for x, ch in enumerate(row[:W]):
                if ch != ".":
                    c = pal[ch]
                    px[x, y] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    return im

def zoom(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)

def board(rows, k, bg=BG, pad=4):
    w = max(sum(i.width + pad for i in r) for r in rows) + pad
    h = sum(max(i.height for i in r) + pad for r in rows) + pad
    out = Image.new("RGBA", (w, h), bg)
    y = pad
    for r in rows:
        x = pad
        for i in r:
            out.alpha_composite(i, (x, y + max(j.height for j in r) - i.height)); x += i.width + pad
        y += max(i.height for i in r) + pad
    return zoom(out, k)
