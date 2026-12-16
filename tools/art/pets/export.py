"""Exports the pets as sprite data for the game.

    python3 -m pets.export OUT.json

Per pet: its palette (key -> RGB) and animations "<view>_<anim>", each with
frame timings and RLE grids of CELL_W x CELL_H keys (same encoding as the
witch, see export.py). Side frames face left; flip them to face right.
"""
import json
import sys

from export import rle
from pets import rig


def build():
    pets = {}
    for key, p in rig.PETS.items():
        anims = {}
        for (view, anim), cycle in rig.CYCLES.items():
            if key not in rig.ONLY.get(anim, (key,)):
                continue
            anims[f"{view}_{anim}"] = {
                "ms": rig.TIMING[anim],
                "frames": [rle(rig.frame(key, view, f)) for f in cycle],
            }
        pets[key] = {"name": p["name"], "palette": p["palette"], "anims": anims}
    return {"cell": [rig.CELL_W, rig.CELL_H], "feet": [rig.CX, rig.FEET_Y], "pets": pets}


if __name__ == "__main__":
    data = build()
    with open(sys.argv[1], "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print(sys.argv[1], len(json.dumps(data)), "bytes")
