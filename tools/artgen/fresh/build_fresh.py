"""Build the fresh-style ladder: one character at 24, 32, 48 and 64 px tall.

    python3 tools/artgen/fresh/build_fresh.py      (run from the repo root; needs Pillow)

Writes art/explore/fresh_style/:
  ladder.png        all four sizes, five poses each, at the same 4x zoom (true relative size)
  same_height.png   the idle pose of each size scaled to about the same height, to compare detail
  expressions.gif   every size cycling through the five expressions
  sprites_1x/       every pose at 1x
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import s24, s32, s48, s64  # noqa: E402
from kit import zoom, BG  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, "art", "explore", "fresh_style")
ONE = os.path.join(OUT, "sprites_1x")
os.makedirs(ONE, exist_ok=True)

PAPER = (251, 247, 238, 255)
INK = (59, 42, 42, 255)
MUTED = (120, 104, 96, 255)
PANEL = tuple(int(BG[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
SIZES = [
    (24, s24, "24 px tall", "head 8, eyes 1 x 2, one-pixel mouth"),
    (32, s32, "32 px tall", "head 11, eyes 3 x 2 with lid and white"),
    (48, s48, "48 px tall", "head 15, brows, lid, white and two-tone iris, open mouths"),
    (64, s64, "64 px tall", "head 21, 5 x 4 eyes with catchlight and lash flick, collar, pleats, boot shine"),
]
POSES = [("smile", "down", "idle, smile"), ("laugh", "cheer", "cheer, laughing"), ("wink", "wave", "wave, wink"),
         ("surprised", "down", "surprised"), ("shy", "hip", "shy, hand on hip")]


def font(size, weight="Regular"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{weight}.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def label(s, size=15, weight="Regular", fill=INK):
    f = font(size, weight)
    l, t, r, b = f.getbbox(s)
    im = Image.new("RGBA", (r + 2, size + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((0, 2), s, font=f, fill=fill)
    return im


def stack(ims, gap, horizontal, align="top"):
    if horizontal:
        w, h = sum(i.width for i in ims) + gap * (len(ims) - 1), max(i.height for i in ims)
    else:
        w, h = max(i.width for i in ims), sum(i.height for i in ims) + gap * (len(ims) - 1)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    p = 0
    for i in ims:
        if horizontal:
            out.alpha_composite(i, (p, h - i.height if align == "bottom" else 0)); p += i.width + gap
        else:
            out.alpha_composite(i, (0, p)); p += i.height + gap
    return out


def panel(ims, k, gap=10, pad=12, captions=None):
    """Sprites on a grey panel, bottom-aligned, each in a cell wide enough for its caption."""
    zs = [zoom(i, k) for i in ims]
    labs = [label(c, 13, fill=MUTED) for c in captions] if captions else [None] * len(zs)
    cw = [max(z.width, l.width if l else 0) for z, l in zip(zs, labs)]
    hmax = max(z.height for z in zs)
    w = sum(cw) + gap * k // 2 * (len(zs) - 1) + 2 * pad
    top = Image.new("RGBA", (w, hmax + 2 * pad), PANEL)
    caps = Image.new("RGBA", (w, (labs[0].height + 6) if captions else 0), (0, 0, 0, 0))
    x = pad
    for z, l, c in zip(zs, labs, cw):
        top.alpha_composite(z, (x + (c - z.width) // 2, pad + hmax - z.height))
        if l:
            caps.alpha_composite(l, (x + (c - l.width) // 2, 4))
        x += c + gap * k // 2
    return stack([top, caps], 0, False) if captions else top


def ladder():
    k = 4
    rows = [stack([label("EverBloom: one character, four pixel sizes", 26, "SemiBold"),
                   label("Flat colour clusters, no outlines; the expression lives in the brows, lids and mouth. "
                         "Same 4x zoom on every row, so the sizes are true to each other.", 15, fill=MUTED)], 2, False)]
    for h, mod, name, note in SIZES:
        head = stack([label(name, 18, "SemiBold"), label(note, 14, fill=MUTED)], 0, False)
        body = panel([mod.sprite(f, a) for f, a, _ in POSES], k, captions=[c for _, _, c in POSES])
        rows.append(stack([head, body], 6, False))
    body = stack(rows, 26, False)
    sheet = Image.new("RGBA", (body.width + 80, body.height + 80), PAPER)
    sheet.alpha_composite(body, (40, 40))
    return sheet


def same_height():
    ks = {24: 10, 32: 8, 48: 5, 64: 4}
    cells = []
    for h, mod, name, _ in SIZES:
        z = zoom(mod.sprite("smile", "down"), ks[h])
        p = Image.new("RGBA", (z.width + 24, z.height + 24), PANEL)
        p.alpha_composite(z, (12, 12))
        cells.append(stack([p, label(f"{name} at {ks[h]}x", 15, "SemiBold")], 6, False))
    body = stack([stack([label("Same height on screen: how much detail each size buys", 24, "SemiBold"),
                         label("The idle pose of each size, zoomed to roughly the same height.", 15, fill=MUTED)],
                        2, False), stack(cells, 24, True)], 18, False)
    sheet = Image.new("RGBA", (body.width + 80, body.height + 80), PAPER)
    sheet.alpha_composite(body, (40, 40))
    return sheet


def expressions_gif():
    k = 3
    frames = []
    for f, a, _ in POSES:
        ims = [zoom(mod.sprite(f, a), k) for _, mod, _, _ in SIZES]
        row = stack(ims, 30, True, "bottom")
        fr = Image.new("RGBA", (row.width + 40, row.height + 40), PANEL)
        fr.alpha_composite(row, (20, 20))
        frames.append(fr.convert("RGB").quantize(colors=128, dither=Image.Dither.NONE))
    frames[0].save(os.path.join(OUT, "expressions.gif"), save_all=True, append_images=frames[1:],
                   duration=900, loop=0, disposal=2)


if __name__ == "__main__":
    for h, mod, _, _ in SIZES:
        for f, a, _ in POSES:
            mod.sprite(f, a).save(os.path.join(ONE, f"girl{h}_{f}_{a}.png"))
    ladder().save(os.path.join(OUT, "ladder.png"))
    same_height().save(os.path.join(OUT, "same_height.png"))
    expressions_gif()
    print("ok", OUT)
