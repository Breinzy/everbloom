"""Exports the witch rig as layered, recolourable sprite data for the game.

    python3 export.py OUT.json

Each animation frame is a list of [layer name, RLE grid] in draw order. A
grid is CELL_W x CELL_H colour keys, row-major, run-length encoded as
"<count><key>" ("." is transparent, a count of 1 is omitted). The palette
section maps keys to colours per customisation group; see palette.py.
Layers named "<part>:<style>" belong to one hairstyle; "hat", "glasses",
"flower" and "freckles" are optional extras ("flower" hides under a hat).
"""
import json
import sys

import hair
import palette
import rig

TIMING = {"walk": 95, "idle": [700, 300, 450, 150]}


def rle(rows):
    s = "".join(rows)
    out, i = [], 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        n = j - i
        out.append((str(n) if n > 1 else "") + s[i])
        i = j
    return "".join(out)


def build():
    anims = {}
    for (view, kind), cycle in rig.CYCLES.items():
        frames = []
        for p in cycle:
            layers = rig.VIEWS[view](p)
            frames.append([[name, rle(c.rows())] for name, c in layers.items()
                           if any(ch != "." for row in c.g for ch in row)])
        anims[f"{view}_{kind}"] = {"ms": TIMING[kind], "frames": frames,
                                   "landing": [0, 4] if kind == "walk" else []}
    return {
        "cell": [rig.CELL_W, rig.CELL_H],
        "feet": [20, rig.FEET_Y],
        "styles": hair.STYLES,
        "groups": palette.GROUPS,
        "fixed": palette.FIXED,
        "presets": palette.PRESETS,
        "default": palette.DEFAULT,
        "anims": anims,
    }


if __name__ == "__main__":
    data = build()
    with open(sys.argv[1], "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print(sys.argv[1], sum(len(json.dumps(a)) for a in data["anims"].values()), "bytes of frames")
