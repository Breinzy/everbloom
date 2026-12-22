"""Every small picture in game/zone/icons on one sheet, so the game asks for one file and not four hundred.
Run after drawing or changing an icon:  python3 -m world.iconsheet

The single files stay in the repository (the art tools write them, and the page itself uses a few of them);
farm.js cuts them back out of the sheet, at the size they were."""
import glob
import json
import os

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "game", "zone", "icons")
SKIP = {"sheet", "fish"}                                    # itself, and the fish, which have a sheet of their own
W = 512


def scale(a):
    """How many times over the picture was blown up: 4, 3, 2 or 1."""
    h, w = a.shape[:2]
    for k in (4, 3, 2):
        if h % k == 0 and w % k == 0 and (a == np.repeat(np.repeat(a[::k, ::k], k, 0), k, 1)).all():
            return k
    return 1


def main():
    pics = []
    for f in sorted(glob.glob(os.path.join(OUT, "*.png"))):
        n = os.path.basename(f)[:-4]
        if n in SKIP:
            continue
        a = np.array(Image.open(f).convert("RGBA"))
        k = scale(a)
        pics.append((n, k, Image.fromarray(a[::k, ::k])))
    pics.sort(key=lambda p: (-p[2].height, p[0]))
    x = y = row = 0
    at = {}
    for n, k, im in pics:
        if x + im.width > W:
            x, y, row = 0, y + row + 1, 0
        at[n] = [x, y, im.width, im.height, k]
        x += im.width + 1
        row = max(row, im.height)
    sheet = Image.new("RGBA", (W, y + row))
    for n, k, im in pics:
        sheet.paste(im, at[n][:2])
    sheet.save(os.path.join(OUT, "sheet.png"), optimize=True)
    with open(os.path.join(OUT, "sheet.json"), "w") as f:
        json.dump(dict(sorted(at.items())), f, separators=(",", ":"))
    print(len(at), "icons", sheet.size, os.path.getsize(os.path.join(OUT, "sheet.png")) // 1024, "KB")


if __name__ == "__main__":
    main()
