"""Exports Whisperwood (all nine screens of it) for the game page.

    python3 -m world.zone_export OUT_DIR

Writes:
  ground.png   everything that never moves or sorts: grass, paths, the water,
               flowers, prop shadows, paw prints, the far forest
  atlas.png    every sprite the game draws on top (props with their sway
               frames, the fox kit, the frog, items)
  zone.json    sprite rects, props (position, sort line, sway), the walk grid,
               the water, spots to look at, clues, the scent trail, spawn
  icons/*.png  UI icons at 4x
"""
import json
import math
import os
import random
import sys

from pixel import zoom
from world import forest as F, icons
from world import bigwood as B

W, H = B.W, B.H
CELL = 3                       # walk grid cell, in pixels
FEET = 3                       # half width of a walker's feet


def pack(sprites, width=512):
    """Shelf-packs the sprites into one atlas."""
    from PIL import Image
    order = sorted(sprites, key=lambda n: (-sprites[n].height, n))
    x = y = shelf = 0
    rects = {}
    for n in order:
        im = sprites[n]
        if x + im.width + 1 > width:
            x, y, shelf = 0, y + shelf + 1, 0
        rects[n] = [x, y, im.width, im.height]
        x += im.width + 1
        shelf = max(shelf, im.height)
    atlas = Image.new("RGBA", (width, y + shelf), (0, 0, 0, 0))
    for n, (x, y, w, h) in rects.items():
        atlas.alpha_composite(sprites[n], (x, y))
    return atlas, rects


# ------------------------------------------------------------------ walk grid
def walk_grid(blockers, top, bot, pond):
    gw, gh = math.ceil(W / CELL), math.ceil(H / CELL)
    d0, d1, dy0, dy1 = B.DOCK
    rows = []
    for gy in range(gh):
        row = []
        for gx in range(gw):
            x, y = gx * CELL + CELL / 2, gy * CELL + CELL / 2
            xi, yi = min(W - 1, max(0, int(x))), int(y)
            blocked = x < B.WALK_SIDE or x > W - B.WALK_SIDE or y < B.WALK_TOP or y > B.WALK_BOTTOM
            if not blocked and xi < B.STREAM_END and top[xi] - 3 <= y <= bot[xi] + 1:
                on_stones = B.CROSSING[0] <= x <= B.CROSSING[1]
                on_bridge = B.BRIDGE[0] + 3 <= x <= B.BRIDGE[1] - 3
                blocked = not (on_stones or on_bridge)
            if not blocked and any((xi + dx, yi + dy) in pond for dx in (-3, 0, 3) for dy in (-2, 0, 2)):
                blocked = not (d0 + 3 <= x <= d1 - 3 and dy0 + 2 <= y <= dy1 + 4)
            for b in blockers:
                if blocked:
                    break
                if b[0] == "ellipse":
                    _, cx, cy, rx, ry = b
                    blocked = ((x - cx) / (rx + FEET)) ** 2 + ((y - cy) / (ry + 1.5)) ** 2 <= 1
                else:
                    _, x0, y0, x1, y1 = b
                    blocked = x0 - FEET <= x <= x1 + FEET and y0 - 1 <= y <= y1 + 1
            row.append("1" if blocked else "0")
        rows.append("".join(row))
    return rows


# ------------------------------------------------------------------ story data
C = lambda x, y: list(B.C(x, y))
CLUES = [
    {"id": "fur", "spark": C(31, 257), "stand": C(60, 284), "face": "left", "icon": "fur",
     "title": "Orange fur, caught on the thorns",
     "text": "Soft, fluffy and bright orange. Something small squeezed through these brambles not long ago."},
    {"id": "bush", "spark": C(147, 264), "stand": C(150, 304), "face": "up", "icon": "stripped",
     "title": "Berry bushes, eaten bare",
     "text": "Every berry is gone, and the stems are nibbled low. Someone hungry, and not very tall."},
    {"id": "prints", "spark": C(113, 246), "stand": C(112, 262), "face": "up", "icon": "paw",
     "title": "Little paw prints",
     "text": "Tiny prints with two toes showing, heading for the stream."},
]
SCENT = [C(*p) for p in [(118, 256), (114, 248), (108, 241), (101, 236), (96, 231), (93, 225), (92, 219),
                         (94, 212), (99, 205), (106, 198), (112, 190), (117, 183), (122, 177)]]
LOG_MOUTH = C(123, 177)
LOG_STAND = C(108, 186)
EYES = [[B.LOG_AT[0] + 4, B.LOG_AT[1] + 9], [B.LOG_AT[0] + 8, B.LOG_AT[1] + 9]]


def spots():
    """Things she can walk up to and look at. at/r: where a tap counts;
    stand: where she stands; face: which way she looks."""
    out = [
        {"id": "oak", "at": [B.OAK[0], B.OAK[1] - 14], "r": 24, "stand": [B.OAK[0], B.OAK[1] + 14], "face": "up",
         "text": "A hollow big enough to nap in. Someone's been hiding acorns."},
        {"id": "ring", "at": [B.RING[0], B.RING[1]], "r": 22, "stand": [B.RING[0], B.RING[1] + 20], "face": "up",
         "text": "A perfect ring of mushrooms. Best not to step inside."},
        {"id": "sign_n", "at": [B.SIGN_N[0], B.SIGN_N[1] - 8], "r": 13, "stand": [B.SIGN_N[0], B.SIGN_N[1] + 14],
         "face": "up", "text": "North: Lakeside. Too overgrown to get through, for now."},
        {"id": "hive", "at": [B.HIVE[0], B.HIVE[1] - 12], "r": 15, "stand": [B.HIVE[0], B.HIVE[1] + 16], "face": "up",
         "give": ["honey", 1], "text": "The bees can spare a little honey.", "after": "The bees are busy. Come back tomorrow."},
        {"id": "pond", "at": [B.POND[0], B.POND[1]], "r": 48, "stand": [504, 674], "face": "up",
         "text": "Plop! A frog dives under a lily pad."},
        {"id": "stump", "at": [B.STUMP[0], B.STUMP[1] - 8], "r": 15, "stand": [B.STUMP[0], B.STUMP[1] + 16],
         "face": "up", "text": "Rings on rings. This tree was very, very old."},
        {"id": "wall", "at": [457, 980], "r": 26, "stand": [457, 1006], "face": "up",
         "text": "Old stones, older moss. Someone lived here once."},
        {"id": "sign_s", "at": [B.SIGN_S[0], B.SIGN_S[1] - 8], "r": 11, "stand": [B.SIGN_S[0] - 14, B.SIGN_S[1] - 6],
         "face": "right", "text": "South: home. The sanctuary's just down the path."},
    ]
    for i, (x, y) in enumerate(B.PICK):
        out.append({"id": f"pick{i}", "at": [x + 17, y + 10], "r": 17, "stand": [x + 17, y + 30], "face": "up",
                    "give": ["berries", 3], "prop": f"pick{i}", "text": "A handful of berries for the tart!",
                    "after": "Picked clean. More tomorrow."})
    return out


def main(out):
    os.makedirs(os.path.join(out, "icons"), exist_ok=True)
    ground, sprites, props, blockers, extra = B.build()
    atlas, rects = pack(sprites)
    grid = walk_grid(blockers, extra["top"], extra["bot"], extra["pond"])
    ground.convert("RGB").save(os.path.join(out, "ground.png"), optimize=True)
    atlas.save(os.path.join(out, "atlas.png"), optimize=True)
    for n in icons.NAMES:
        zoom(icons.icon(n), 4).save(os.path.join(out, "icons", n + ".png"))
    zoom(F.stripped_bush(8), 3).save(os.path.join(out, "icons", "stripped.png"))
    # water the game animates: the stream's banks, and points on the open pond for glints
    rnd = random.Random(5)
    open_water = sorted(p for p in extra["pond"] if ground.getpixel(p)[:3] in (F.WATER[2], F.WATER[3]))
    glints = rnd.sample(open_water, 140)
    zone = {
        "name": "Whisperwood", "size": [W, H], "screen": [B.SW, B.SH], "areas": B.AREAS,
        "cell": CELL, "grid": grid, "sprites": rects, "props": props,
        "stream": {"top": extra["top"][:B.STREAM_END], "bot": extra["bot"][:B.STREAM_END]},
        "pond": {"glints": glints, "frog": [B.FROG_PAD[0] + 2, B.FROG_PAD[1] + 4], "centre": B.POND[:2]},
        "hive": [B.HIVE[0], B.HIVE[1] - 16],
        "spots": spots(),
        "clues": CLUES, "scent": SCENT, "logMouth": LOG_MOUTH, "logStand": LOG_STAND, "eyes": EYES,
        "log": [B.LOG_AT[0], B.LOG_AT[1], 40, 19],
        "clearing": [B.OX, B.OY, B.SW, B.SH],
        "spawn": {"witch": [298, 1200], "pup": [278, 1204]},
    }
    with open(os.path.join(out, "zone.json"), "w") as f:
        json.dump(zone, f, separators=(",", ":"))
    walkable = sum(r.count("0") for r in grid)
    print(f"ground {ground.size}, atlas {atlas.size}, {len(rects)} sprites, {len(props)} props, "
          f"grid {len(grid[0])}x{len(grid)} ({walkable} walkable cells)")

    def free(p):
        return grid[int(p[1] // CELL)][int(p[0] // CELL)] == "0"
    for c in CLUES:
        assert free(c["stand"]), f"clue {c['id']} stand spot is blocked"
    for s in zone["spots"]:
        assert free(s["stand"]), f"spot {s['id']} stand {s['stand']} is blocked"
    for p in [LOG_MOUTH, LOG_STAND, zone["spawn"]["witch"], zone["spawn"]["pup"]] + SCENT:
        assert free(p), f"{p} is blocked"


if __name__ == "__main__":
    main(sys.argv[1])
