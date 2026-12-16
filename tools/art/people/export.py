"""Exports the villagers for the game: one atlas of frames, plus portraits.

    python3 -m people.export OUT_DIR      # writes people.png and people.json

people.json: {cell, feet, folk: {key: {name, anims: {"<view>_<anim>":
{ms, frames: [[x, y], ...]}}, portrait: {"open"|"joy": [x, y, w, h]}}}}.
Frames are CELL_W x CELL_H cells in the atlas; side frames face left. A
portrait is the head and shoulders from the front, for the talk card.
"""
import json
import os
import sys

from PIL import Image

from pixel import render
from people import rig
from people.cast import CAST

PW, PH = 30, 28            # portrait size


def portrait(folk, eyes):
    img = render(rig.frame(folk, "down", dict(rig.IDLE_FRONT[0], eyes=eyes)), folk.pal)
    top = img.getbbox()[1]
    return img.crop((5, top - 1, 5 + PW, top - 1 + PH))


def build():
    cells, index = [], {}

    def add(img):
        key = img.tobytes()
        if key not in index:
            index[key] = len(cells)
            cells.append(img)
        return index[key]

    folk = {}
    for f in CAST:
        anims = {}
        for (view, anim), cycle in rig.CYCLES.items():
            ids = [add(render(rig.frame(f, view, p), f.pal)) for p in cycle]
            anims[f"{view}_{anim}"] = {"ms": rig.TIMING[anim], "frames": ids}
        for anim, (view, cycle, ms) in f.extra.items():
            ids = [add(render(rig.frame(f, view, p), f.pal)) for p in cycle]
            anims[f"{view}_{anim}"] = {"ms": ms, "frames": ids}
        folk[f.key] = {"name": f.name, "anims": anims, "portrait": {e: portrait(f, e) for e in ("open", "joy")}}
    cols = 16
    rows = (len(cells) + cols - 1) // cols
    W, H = rig.CELL_W, rig.CELL_H
    nport = sum(len(v["portrait"]) for v in folk.values())
    atlas = Image.new("RGBA", (cols * W, rows * H + PH * ((nport + 15) // 16)), (0, 0, 0, 0))
    for i, img in enumerate(cells):
        atlas.alpha_composite(img, ((i % cols) * W, (i // cols) * H))
    n = 0
    for v in folk.values():
        for a in v["anims"].values():
            a["frames"] = [[(i % cols) * W, (i // cols) * H] for i in a["frames"]]
        for e, img in list(v["portrait"].items()):
            x, y = (n % 16) * PW, rows * H + (n // 16) * PH
            atlas.alpha_composite(img, (x, y))
            v["portrait"][e] = [x, y, PW, PH]
            n += 1
    return atlas, {"cell": [W, H], "feet": [20, rig.FEET_Y], "folk": folk}


if __name__ == "__main__":
    out = sys.argv[1]
    atlas, data = build()
    atlas.save(os.path.join(out, "people.png"))
    with open(os.path.join(out, "people.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print("people:", atlas.size, len(json.dumps(data)), "bytes")
