"""Every small picture for the cards, the bag and the journal, ready to show, in one file: game/zone/icons/pics.json,
a name and its PNG (as text). So the game asks for one file and not five hundred, and never has to cut a picture out
for itself: an iPhone handed those back empty.
Run after drawing or changing an icon, a decoration, a bug, a gnome or a neighbour (after tools/art/ink.py, if it's
one of those):  python3 -m world.iconsheet

The single icons stay in the repository (the art tools write them, and the page itself uses a few of them). The rest
of them here come off the sheets the world is drawn from:
  bug_*, squirrel, crab, robin    wild/life.png        gn_*, gnome      wild/gnomes.png
  dc_*                            wild/decor.png       face_*, folk_*   people/people.png
"""
import base64
import glob
import io
import json
import os
import re

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ZONE = os.path.join(HERE, "..", "..", "..", "game", "zone")
OUT = os.path.join(ZONE, "icons")
SKIP = {"fish"}                                             # the fish have a sheet of their own

NET = ["..........hhhh....", "........hhwwwwhh..", ".......hwwbwwbwwh.", ".......hwbwwbwwbh.", "......hwwwbwwbwwwh", "......hwbwwbwwbwwh", "......hhwwbwwbwwh.", ".......hhhwwwbwwh.",
       "......rr.hhhhwhh..", ".....rrr....hh....", "....ssr...........", "...sss............", "..sss.............", ".sss..............", "sss...............", "ss................"]
NET_PAL = {"h": (185, 86, 63, 255), "w": (255, 255, 252, 235), "b": (207, 224, 234, 255), "r": (224, 162, 60, 255), "s": (168, 116, 74, 255), ".": (0, 0, 0, 0)}


def png(a):
    """The smallest PNG of it: with a palette of its own, if it has few enough colours."""
    im = Image.fromarray(a)
    out = io.BytesIO()
    im.save(out, "PNG", optimize=True)
    best = out.getvalue()
    cols, at = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True)
    if len(cols) <= 256:
        order = np.argsort(cols[:, 3], kind="stable")       # the see-through ones first, so there's less to say about them
        cols, rank = cols[order], np.argsort(order)
        p = Image.fromarray(rank[at.ravel()].reshape(a.shape[:2]).astype(np.uint8), "P")
        p.putpalette(cols[:, :3].tobytes())
        out = io.BytesIO()
        p.save(out, "PNG", optimize=True, transparency=bytes(cols[:, 3].tolist()))
        if len(out.getvalue()) < len(best):
            best = out.getvalue()
    assert (np.array(Image.open(io.BytesIO(best)).convert("RGBA")) == a).all()
    return best


def sheet(path):
    with open(os.path.join(ZONE, path + ".json")) as f:
        return np.array(Image.open(os.path.join(ZONE, path + ".png")).convert("RGBA")), json.load(f)


def cut(a, x, y, w, h, k):
    a = a[y:y + h, x:x + w].copy()
    a[a[..., 3] == 0] = 0
    return np.repeat(np.repeat(a, k, 0), k, 1)


def main():
    pics, sizes = {}, {}
    for f in sorted(glob.glob(os.path.join(OUT, "*.png"))):
        n = os.path.basename(f)[:-4]
        if n not in SKIP:
            pics[n] = np.array(Image.open(f).convert("RGBA"))

    def icon(n, a):                                         # four times over, like every other icon
        pics[n] = a
        sizes[n] = [a.shape[1], a.shape[0]]

    a, at = sheet("wild/life")
    for n, r in at.items():
        if n.startswith("b_") and not re.search(r"_\d$|_b$", n):
            icon("bug_" + n[2:], cut(a, *r, 4))
    for n, frm in (("squirrel", "sq_sit0"), ("crab", "crab0"), ("robin", "robin_stand")):
        icon(n, cut(a, *at[frm], 4))
    net = np.array([[NET_PAL[c] for c in row] for row in NET], np.uint8)
    icon("net", np.repeat(np.repeat(net, 4, 0), 4, 1))
    a, at = sheet("wild/gnomes")
    for n, r in at.items():
        if n.startswith("g_") and not n.endswith("_b"):
            icon("gn_" + n[2:], cut(a, *r, 4))
    icon("gnome", cut(a, *at["g_nettle"][:2], 14, 24, 4))
    a, at = sheet("wild/decor")
    for n, r in at.items():                                 # (a moving one's first picture is enough)
        if not (re.search(r"[1-9]$", n) and n[:-1] + "0" in at):
            pics["dc_" + n[2:]] = cut(a, *r, 1)
    a, folk = sheet("people/people")
    for k, one in folk["folk"].items():
        x, y, w, h = one["portrait"]["open"]
        fw, fh = int(w * .62 + .5), int(h * .66 + .5)       # just the face
        icon("face_" + k, cut(a, x + int((w - fw) / 2 + .5), y + (5 if k in ("pearl", "rosie") else 1), fw, fh, 4))
        pics["folk_" + k] = cut(a, *one["portrait"]["joy"], 2)

    with open(os.path.join(OUT, "pics.json"), "w") as f:
        json.dump({n: base64.b64encode(png(pics[n])).decode() for n in sorted(pics)}, f, separators=(",", ":"))
    with open(os.path.join(OUT, "sizes.json")) as f:
        all_sizes = json.load(f)
    all_sizes.update(sizes)
    with open(os.path.join(OUT, "sizes.json"), "w") as f:
        json.dump(all_sizes, f, separators=(",", ":"))
    print(len(pics), "pictures,", os.path.getsize(os.path.join(OUT, "pics.json")) // 1024, "KB")


if __name__ == "__main__":
    main()
