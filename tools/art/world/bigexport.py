"""Pack the close-up care screen's art for the game: every big animal in every coat, grown and
little, as separate layers (so the game can wag a tail and perk an ear), with where its face
goes; the backdrops; the little things. Writes game/zone/wild/big.png + big.json, and the
tool buttons into game/zone/icons.

    python3 -m world.bigexport
"""
import json
import math
import os

from PIL import Image

from world import bigbits, bigpals, bigscenes, eggs
from world.bigrig import CX, FLOOR, H, W, bits

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
ZONE = os.path.join(ROOT, "game", "zone")
SHEET_W = 1024


def trim(im):
    b = im.getbbox()
    return (im.crop(b), b[0], b[1]) if b else (None, 0, 0)


def tangles(kind, baby, n=10):
    """Where a burr could sit: well inside the fur, clear of the face, spread about."""
    im = bigpals.compose(kind, next(iter(bigpals.COATS[kind])), baby)
    a = im.split()[3].load()
    F = bigpals.KINDS[kind](baby)["face"]
    keep = [(CX + x, FLOOR + y, 9 if not F.get("big") else 15) for x, y in F["eyes"]] + [(CX, FLOOR + F["mouth"][1], 10)]
    ok = [(x, y) for y in range(5, FLOOR - 5) for x in range(5, W - 5)
          if all(a[x + dx, y + dy] > 200 for dx, dy in ((0, 0), (4, 0), (-4, 0), (0, 4), (0, -4)))
          and all(math.hypot(x - kx, y - ky) > r for kx, ky, r in keep)]
    pts = [max(ok, key=lambda p: p[0] - p[1])]
    while len(pts) < n:
        pts.append(max(ok, key=lambda p: min(math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.1) for q in pts)))
    return [[x - CX, y - FLOOR] for x, y in pts]


def main():
    sprites, seen, out = [], {}, {"animals": {}, "face": {}, "bits": {}, "scenes": {}}

    def add(im):
        """The picture's place in the list, once for each different picture."""
        key = (im.size, im.tobytes())
        if key not in seen:
            seen[key] = len(sprites)
            sprites.append(im)
        return seen[key]

    for kind, make in bigpals.KINDS.items():
        family = kind in ("fox", "bunny", "hedgehog", "redpanda", "fawn", "owl", "otter")
        for baby in ((False, True) if family else (False,)):
            A = make(baby)
            F = dict(A["face"]); F["spots"] = tangles(kind, baby)
            if family and not baby:
                F["bloom"] = [v - o for v, o in zip(bigpals.bloom_at(F), (CX, FLOOR))]
            elif baby:
                F["bloom"] = [v - o for v, o in zip(bigpals.bloom_at(F), (CX, FLOOR))]
            out["face"][kind + ("/b" if baby else "")] = F
            for coat, pal in bigpals.COATS[kind].items():
                L = {}
                for n, layer in A["layers"].items():
                    im, x, y = trim(layer.image(pal, line=n != "lid"))
                    if im:
                        L[n] = [add(im), x - CX, y - FLOOR]
                out["animals"][f"{kind}/{coat}" + ("/b" if baby else "")] = L
    for n, im in bits().items():
        out["bits"][n] = add(im)
    out["bits"]["flower"] = add(bigpals.flower())
    for n, f in (*bigbits.SPRITES.items(), *eggs.BIG.items()):
        out["bits"][n] = add(f())
    for n, f in bigscenes.SCENES.items():
        out["scenes"][n] = add(f())

    order = sorted(range(len(sprites)), key=lambda i: (-sprites[i].height, -sprites[i].width))       # shelves, tallest first
    rects, x, y, shelf = [None] * len(sprites), 0, 0, 0
    for i in order:
        im = sprites[i]
        if x + im.width > SHEET_W:
            x, y, shelf = 0, y + shelf + 1, 0
        rects[i] = [x, y, im.width, im.height]
        x += im.width + 1; shelf = max(shelf, im.height)
    S = Image.new("RGBA", (SHEET_W, y + shelf))
    for r, im in zip(rects, sprites):
        S.paste(im, (r[0], r[1]))
    out["rects"] = rects
    S.save(os.path.join(ZONE, "wild", "big.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "big.json"), "w") as f:
        json.dump(out, f, separators=(",", ":"))
    for n, f in bigbits.TOOLS.items():
        im = f()
        im.resize((im.width * 4, im.height * 4), 0).save(os.path.join(ZONE, "icons", n + ".png"))
    print(len(sprites), "pictures,", S.size, os.path.getsize(os.path.join(ZONE, "wild", "big.png")) // 1024, "KB,",
          os.path.getsize(os.path.join(ZONE, "wild", "big.json")) // 1024, "KB of places")


if __name__ == "__main__":
    main()
