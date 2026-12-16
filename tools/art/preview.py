"""Renders rig frames to preview sheets and GIFs.

    python3 preview.py OUT_DIR
"""
import os
import sys

from PIL import Image

import palette
import rig
from pixel import render, zoom, strip

GRASS = (124, 178, 96)
BG = (132, 126, 135)


def frames(cycle, view=rig.front, pal=None):
    pal = pal or palette.build()
    return [render(view(p), pal) for p in cycle]


def sheet(imgs, scale=6, bg=BG):
    return strip([zoom(i, scale, bg) for i in imgs], gap=scale * 2, bg=bg)


def gif(imgs, path, scale=6, ms=100, bg=GRASS):
    big = [zoom(i, scale, bg).convert("P", palette=Image.ADAPTIVE) for i in imgs]
    big[0].save(path, save_all=True, append_images=big[1:], duration=ms, loop=0, disposal=2)


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    walk = frames(rig.WALK_FRONT)
    idle = frames(rig.IDLE_FRONT)
    sheet(walk).save(os.path.join(out, "walk_front_sheet.png"))
    sheet(idle).save(os.path.join(out, "idle_front_sheet.png"))
    gif(walk, os.path.join(out, "walk_front.gif"), ms=95)
    gif(idle, os.path.join(out, "idle_front.gif"), ms=[700, 300, 400, 150])
