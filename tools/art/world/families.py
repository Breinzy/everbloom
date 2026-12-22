"""Export everything families need: the coats (coats.py) and the young ones
(babies.py) and the eggs (eggs.py) as one sheet for the canvas (game/zone/wild/fam.png + fam.json),
the coat table the game reads (wild/coats.json), and portraits for cards and
the journal (icons/coat_*, icons/kit_*, icons/egg_*, straw, nest).

Run on its own (python3 world/families.py) or from zone_export's main.
"""
import json
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from pixel import zoom  # noqa: E402
from world import coats as CO, babies as BB  # noqa: E402


def export(out, save_icon):
    from world.zone_export import pack
    from world import eggs                                    # (it reads the coat table)
    sprites = {**CO.sprites(), **BB.sprites(), **{n: f() for n, f in eggs.SMALL.items()}}
    atlas, rects = pack(sprites, 512)
    d = os.path.join(out, "wild")
    atlas.save(os.path.join(d, "fam.png"), optimize=True)
    with open(os.path.join(d, "fam.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    with open(os.path.join(d, "coats.json"), "w") as f:
        json.dump(CO.table(), f, separators=(",", ":"))
    for kind, coats in CO.COATS.items():
        for co in coats:
            save_icon(f"coat_{kind}_{co['id']}", CO.coat_img(kind, co["id"], "open"), 3)
            save_icon(f"kit_{kind}_{co['id']}", BB.kit_img(kind, co["id"], "open"), 4)
            save_icon(f"egg_{kind}_{co['id']}", eggs.shell(kind, co["id"], "mid"), 3)
    save_icon("egg", eggs.plain(), 3)
    for n, f in BB.ICONS.items():
        save_icon(n, f())
    print("families:", len(sprites), "sprites,", atlas.size)


if __name__ == "__main__":
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
    out = os.path.join(root, "game", "zone")
    sizes_path = os.path.join(out, "icons", "sizes.json")
    sizes = json.load(open(sizes_path))

    def save_icon(name, im, k=4):
        zoom(im, k).save(os.path.join(out, "icons", name + ".png"))
        sizes[name] = [im.width * k, im.height * k]
    export(out, save_icon)
    with open(sizes_path, "w") as f:
        json.dump(sizes, f, separators=(",", ":"))
