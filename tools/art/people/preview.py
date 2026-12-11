"""Preview sheets and GIFs for the villagers.

    python3 -m people.preview OUT_DIR [key ...]
"""
import os
import sys

from PIL import Image

from pixel import render, zoom
from people import rig
from people.cast import CAST

GRASS = (124, 178, 96)


def frames(folk, view, anim):
    return [render(rig.frame(folk, view, p), folk.pal) for p in rig.CYCLES[(view, anim)]]


def sheet(folk, scale=6):
    rows = []
    for view in ("down", "side", "up"):
        rows.append(frames(folk, view, "idle")[:1] + frames(folk, view, "walk"))
    cw, ch = rig.CELL_W * scale, (rig.CELL_H - 4) * scale
    out = Image.new("RGBA", (cw * 5 + 8 * 4, ch * 3 + 8 * 2), (250, 244, 236, 255))
    for r, imgs in enumerate(rows):
        for c, im in enumerate(imgs):
            big = zoom(im.crop((0, 4, rig.CELL_W, rig.CELL_H)), scale, GRASS)
            out.alpha_composite(big, (c * (cw + 8), r * (ch + 8)))
    return out


def gif(folk, view, anim, path, scale=5):
    imgs = frames(folk, view, anim)
    big = [zoom(i, scale, GRASS).convert("P", palette=Image.ADAPTIVE) for i in imgs]
    ms = rig.TIMING[anim]
    big[0].save(path, save_all=True, append_images=big[1:], duration=ms, loop=0, disposal=2)


def lineup(cast, scale=4):
    """Everyone side by side, front idle, with the witch for scale."""
    import palette
    import rig as wrig
    ims = [render(wrig.front(wrig.IDLE_FRONT[0], {"hat": False}), palette.build())]
    ims += [render(rig.frame(f, "down", rig.IDLE_FRONT[0]), f.pal) for f in cast]
    w = rig.CELL_W - 10
    out = Image.new("RGBA", (w * len(ims) * scale, (rig.CELL_H - 2) * scale), GRASS + (255,))
    for i, im in enumerate(ims):
        out.alpha_composite(zoom(im.crop((5, 2, rig.CELL_W - 5, rig.CELL_H)), scale), (i * w * scale, 0))
    return out


if __name__ == "__main__":
    out = sys.argv[1]
    keys = sys.argv[2:]
    os.makedirs(out, exist_ok=True)
    cast = [f for f in CAST if not keys or f.key in keys]
    for f in cast:
        sheet(f).save(os.path.join(out, f"{f.key}_sheet.png"))
        for view in ("down", "side"):
            gif(f, view, "walk", os.path.join(out, f"{f.key}_{view}_walk.gif"))
    lineup(CAST).save(os.path.join(out, "lineup.png"))
