"""The last step for any picture the game's world is drawn from: matching inks, and a little more colour.

inks    The sheets come from several drawing scripts, and each has its own black, green and
        white. This paints the one set into the files (black lines go to plum, greens warm
        up a little, whites go to cream).
colour  And then the sheets, the grounds and the people have their colours made a little
        fuller. (It used to be a filter over the whole screen; this way it costs a phone
        nothing. The contrast that went with it is grade() in game.js, and vivid() there is
        the same as this, for what the game colours in itself.)

    python3 tools/art/ink.py            do whatever's come out of the drawing scripts since last time
    python3 tools/art/ink.py --check    only say what still needs it (tests/speed.js looks too)

A picture that's been done says so in the file, so it's never done twice.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image
from PIL.PngImagePlugin import PngInfo

ZONE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "game", "zone")
SHEETS = ("zones/*/atlas.png", "zones/*/hab_*.png", "wild/*.png")
OTHERS = ("zones/*/ground*.png", "people/people.png", "intro/*.png")


def pictures():
    """(file, the steps it needs)"""
    for group, steps in ((SHEETS, ("inks", "colour")), (OTHERS, ("colour",))):
        for p in group:
            for f in sorted(glob.glob(os.path.join(ZONE, p))):
                yield f, steps


def ink(px, habitat):
    """px: rows x columns x 4. A habitat's sheet has its ground on it too, so only its lines change."""
    r, g, b, a = (px[..., i].astype(int) for i in range(4))
    seen = a > 0
    black = seen & (r == 0) & (g == 0) & (b == 0)
    out = [r.copy(), g.copy(), b.copy()]
    if not habitat:
        green = seen & ~black & (g > r + 22) & (g > b + 20)
        white = seen & ~black & ~green & (np.minimum(np.minimum(r, g), b) >= 244)
        out[0][green] += np.floor((g - r)[green] * .19 + .5).astype(int)
        out[2][green] += 4
        for c, by in zip(out, (5, -3, -14)):
            c[white] += by
    for c, v in zip(out, (68, 40, 61)):
        c[black] = v
    return np.dstack([np.clip(c, 0, 255) for c in out] + [a]).astype(np.uint8)


def colour(px):
    """Saturation up by 12%, and 3% brighter to make up for what the contrast takes."""
    c = px[..., :3].astype(float)
    grey = (c @ np.array([.213, .715, .072]))[..., None]
    out = np.clip(np.floor((c * 1.12 + grey * -.12) * 1.0316 + .5), 0, 248)
    return np.dstack([out, px[..., 3:]]).astype(np.uint8)


def main():
    left = 0
    for f, steps in pictures():
        im = Image.open(f)
        todo = [s for s in steps if s not in im.info]
        if not todo:
            continue
        left += 1
        name = os.path.relpath(f, ZONE)
        if "--check" in sys.argv:
            print("still needs its", " and ".join(todo) + ":", name)
            continue
        px = np.array(im.convert("RGBA" if im.mode != "RGB" else "RGB"))
        if "inks" in todo:
            px = ink(px, "/hab_" in f.replace(os.sep, "/"))
        if "colour" in todo:
            px = colour(px)
        info = PngInfo()
        for s in steps:
            info.add_text(s, "done")
        before = os.path.getsize(f)
        Image.fromarray(px).save(f, optimize=True, pnginfo=info)
        print(f"{name}: {before // 1024} KB, now {os.path.getsize(f) // 1024} KB")
    sys.exit(1 if left and "--check" in sys.argv else 0)


if __name__ == "__main__":
    main()
