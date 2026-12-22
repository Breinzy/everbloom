"""Exports the zones (Whisperwood, nine screens; Home, with the farm) for
the game page.

    python3 -m world.zone_export OUT_DIR

Writes, for each zone, OUT_DIR/zones/<id>/:
  ground.png   everything that never moves or sorts: grass, paths, the water,
               flowers, prop shadows, paw prints, the far forest
  atlas.png    every sprite the game draws on top (props with their sway
               frames, crops, the fox kit, the frog, items)
  zone.json    sprite rects, props (position, sort line, sway), the walk grid,
               the water, spots to look at, exits, and per zone: the
               scent trail (Whisperwood), the farm beds and cauldron (Home)
and OUT_DIR/icons/*.png, the UI icons at 4x.
"""
import json
import math
import os
import random
import sys

from pixel import zoom
from world import forest as F, icons, crops as K, fish as FI, tackle as TK
from world import bigwood as B, homestead as HS, bramblebrook as BB, lakeside as LS, cove as CV, shore as SH
from world import meadow as MD, ridge as RG, critters as CR, lures as LU, glade as GL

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
def wood_ground(top, bot, pond):
    """Whisperwood's own rules: the edges, the stream (but its stones and
    bridge), the pond (but its dock)."""
    d0, d1, dy0, dy1 = B.DOCK

    def solid(x, y):
        xi, yi = min(W - 1, max(0, int(x))), int(y)
        north = B.TRAIL[0] + 4 <= x <= B.TRAIL[1] - 4 and y > 4      # the North Trail, up to Lakeside
        deer = B.GLADE[0] + 3 <= x <= B.GLADE[1] - 3 and y > 4       # the deer path, up to the Moonlit Glade
        blocked = x < B.WALK_SIDE or x > W - B.WALK_SIDE or (y < B.WALK_TOP and not (north or deer)) or y > B.WALK_BOTTOM
        if not blocked and xi < B.STREAM_END and top[xi] - 3 <= y <= bot[xi] + 1:
            on_stones = B.CROSSING[0] <= x <= B.CROSSING[1]
            on_bridge = B.BRIDGE[0] + 3 <= x <= B.BRIDGE[1] - 3
            blocked = not (on_stones or on_bridge)
        if not blocked and any((xi + dx, yi + dy) in pond for dx in (-3, 0, 3) for dy in (-2, 0, 2)):
            blocked = not (d0 + 3 <= x <= d1 - 3 and dy0 + 2 <= y <= dy1 + 4)
        return blocked
    return solid


def home_ground(pond):
    def solid(x, y):
        xi, yi = int(x), int(y)
        north = 288 <= x <= 312 and y > 22                   # the road out to Whisperwood
        south = HS.ROAD_X - 12 <= x <= HS.ROAD_X + 12        # and the one down to Bramblebrook
        if x < HS.WALK_SIDE or x > HS.W - HS.WALK_SIDE or (y > HS.WALK_BOTTOM and not south) or (y < HS.WALK_TOP and not north):
            return True
        return any((xi + dx, yi + dy) in pond for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def gate_cells(w, h, blockers, solid, gate_blockers):
    """The walk grid cells that only the gate's blockers block: they open
    when the gate does. Flat indices into the grid."""
    shut = walk_grid(w, h, blockers, solid)
    rest = [b for b in blockers if b not in gate_blockers]
    open_ = walk_grid(w, h, rest, solid)
    gw = len(shut[0])
    return [y * gw + x for y, (a, b) in enumerate(zip(shut, open_)) for x in range(gw) if a[x] == "1" and b[x] == "0"]


def walk_grid(w, h, blockers, solid):
    gw, gh = math.ceil(w / CELL), math.ceil(h / CELL)
    rows = []
    for gy in range(gh):
        row = []
        for gx in range(gw):
            x, y = gx * CELL + CELL / 2, gy * CELL + CELL / 2
            blocked = solid(x, y)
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


def water_grid(w, h, kinds):
    """Which kind of water each walk-grid cell is, for fishing: one string a
    row, '.' for dry land, else the kind's letter (r river, p pond, l lake,
    s sea). kinds: [(letter, set of water pixels)], first match wins."""
    gw, gh = math.ceil(w / CELL), math.ceil(h / CELL)
    rows = []
    for gy in range(gh):
        row = ""
        for gx in range(gw):
            p = (gx * CELL + CELL // 2, gy * CELL + CELL // 2)
            row += next((ch for ch, px in kinds if p in px), ".")
        rows.append(row)
    return rows


def stream_pixels(top, bot, n):
    return {(x, y) for x in range(n) for y in range(top[x], bot[x] + 1)}


# ------------------------------------------------------------------ story data
C = lambda x, y: list(B.C(x, y))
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
         "face": "up", "text": "North: Lakeside. Too overgrown to get through, for now.",
         "open": "North: Lakeside. Bram's cut the brambles back. Good fishing up there!"},
        {"id": "brambles_n", "at": [B.NORTH_BRAMBLES[0][0] + 32, B.NORTH_BRAMBLES[0][1] + 12], "r": 26,
         "stand": [290, 104], "face": "up",
         "text": "Brambles right across the trail. Bram the fisherman goes up this way, he might know how to get through."},
        {"id": "hive", "at": [B.HIVE[0], B.HIVE[1] - 12], "r": 15, "stand": [B.HIVE[0], B.HIVE[1] + 16], "face": "up",
         "give": ["honey", 1], "daily": True, "text": "The bees can spare a little honey.", "after": "The bees are busy. Come back tomorrow."},
        {"id": "pond", "at": [B.POND[0], B.POND[1]], "r": 48, "stand": [504, 674], "face": "up",
         "text": "Plop! A frog dives under a lily pad."},
        {"id": "stump", "at": [B.STUMP[0], B.STUMP[1] - 8], "r": 15, "stand": [B.STUMP[0], B.STUMP[1] + 16],
         "face": "up", "text": "Rings on rings. This tree was very, very old."},
        {"id": "wall", "at": [457, 980], "r": 26, "stand": [457, 1006], "face": "up",
         "text": "Old stones, older moss. Someone lived here once."},
        {"id": "sign_s", "at": [B.SIGN_S[0], B.SIGN_S[1] - 8], "r": 11, "stand": [B.SIGN_S[0] - 14, B.SIGN_S[1] - 6],
         "face": "right", "text": "South: home. The sanctuary's just down the path."},
        {"id": "moonstones", "at": [sum(B.GLADE) // 2, 74], "r": 24, "stand": [sum(B.GLADE) // 2, 96], "face": "up",
         "text": "Two old stones with a star carved on each, either side of a deer path. A cold silver mist hangs in it, thick as a curtain."},
    ]
    # what the fox kit left behind on its way to the log
    signs = [
        {"id": "fur", "at": C(31, 257), "r": 13, "stand": C(60, 284), "face": "left",
         "text": "A tuft of orange fur, caught on the thorns. Soft as anything. A fox kit came this way."},
        {"id": "nibbled", "at": C(147, 264), "r": 13, "stand": C(150, 304), "face": "up",
         "text": "Berry bushes, nibbled bare, but only down low. Somebody was hungry, and not very tall."},
        {"id": "prints", "at": C(113, 246), "r": 12, "stand": C(112, 262), "face": "up",
         "text": "Tiny paw prints, heading for the stream."},
    ]
    for i, (x, y) in enumerate(B.PICK):
        out.append({"id": f"pick{i}", "at": [x + 17, y + 10], "r": 17, "stand": [x + 17, y + 30], "face": "up",
                    "give": ["berries", 3], "daily": True, "prop": f"pick{i}", "text": "A handful of berries for the tart!",
                    "after": "Picked clean. More tomorrow."})
    return out + signs


def glints(ground, water, n, seed=5, cols=(F.WATER[2], F.WATER[3])):
    rnd = random.Random(seed)
    open_water = sorted(p for p in water if ground.getpixel(p)[:3] in cols)
    return rnd.sample(open_water, min(n, len(open_water)))


def write(out, zid, ground, sprites, zone):
    d = os.path.join(out, "zones", zid)
    os.makedirs(d, exist_ok=True)
    atlas, rects = pack(sprites)
    zone["sprites"] = rects
    ground.convert("RGB").save(os.path.join(d, "ground.png"), optimize=True)
    atlas.save(os.path.join(d, "atlas.png"), optimize=True)
    with open(os.path.join(d, "zone.json"), "w") as f:
        json.dump(zone, f, separators=(",", ":"))
    grid = zone["grid"]
    walkable = sum(r.count("0") for r in grid)
    print(f"{zid}: ground {ground.size}, atlas {atlas.size}, {len(rects)} sprites, {len(zone['props'])} props, "
          f"grid {len(grid[0])}x{len(grid)} ({walkable} walkable cells)")

    def free(p):
        return grid[int(p[1] // CELL)][int(p[0] // CELL)] == "0"
    for s in zone["spots"]:
        assert free(s["stand"]), f"{zid}: spot {s['id']} stand {s['stand']} is blocked"
    for name, e in zone["entries"].items():
        assert free(e["witch"]) and free(e["pup"]), f"{zid}: entry {name} is blocked"
        for x in zone["exits"]:
            x0, y0, x1, y1 = x["box"]
            assert not (x0 <= e["witch"][0] <= x1 and y0 <= e["witch"][1] <= y1), f"{zid}: entry {name} is inside an exit"
    return free


BUTTERFLIES_WOOD = [
    [255, 752, 34, 16, .45, 0, "#fff3b0", "#f2c94c"], [345, 542, 30, 18, .38, 2.1, "#ffd6e8", "#e57aa6"],
    [315, 722, 26, 12, .52, 4.2, "#e6f0ff", "#8fb3e8"], [450, 300, 40, 22, .4, 1, "#ffd6e8", "#e57aa6"],
    [520, 220, 34, 18, .5, 3, "#fff3b0", "#f2c94c"], [500, 360, 30, 14, .44, 5, "#ffffff", "#c8d8f0"],
    [120, 330, 30, 16, .36, 1.5, "#e6f0ff", "#8fb3e8"], [470, 590, 36, 12, .48, 2.6, "#fff3b0", "#f2c94c"],
    [300, 1080, 34, 18, .42, .7, "#ffd6e8", "#e57aa6"], [470, 1010, 28, 14, .5, 4, "#ffffff", "#c8d8f0"],
    [90, 1060, 30, 16, .4, 2.2, "#e6f0ff", "#8fb3e8"], [110, 740, 28, 14, .46, 3.3, "#fff3b0", "#f2c94c"],
]
BUTTERFLIES_HOME = [
    [350, 150, 30, 16, .45, 0, "#fff3b0", "#f2c94c"], [100, 320, 40, 14, .38, 2.1, "#ffd6e8", "#e57aa6"],
    [160, 250, 24, 12, .52, 4.2, "#e6f0ff", "#8fb3e8"], [470, 430, 34, 18, .4, 1, "#ffd6e8", "#e57aa6"],
    [80, 500, 30, 14, .5, 3, "#ffffff", "#c8d8f0"], [250, 110, 26, 14, .44, 5, "#fff3b0", "#f2c94c"],
    [480, 280, 40, 18, .42, 1.6, "#fff3b0", "#f2c94c"], [260, 380, 30, 16, .46, 3.6, "#e6f0ff", "#8fb3e8"],
    [370, 180, 22, 12, .5, 2.4, "#ffd6e8", "#e57aa6"],
]


VEIL = ("rect", B.GLADE[0] - 3, 58, B.GLADE[1] + 3, 76)         # the silver mist across the deer path


def whisperwood(out):
    ground, sprites, props, blockers, extra = B.build()
    blockers = blockers + [VEIL]
    grid = walk_grid(W, H, blockers, wood_ground(extra["top"], extra["bot"], extra["pond"]))
    zone = {
        "id": "whisperwood", "name": "Whisperwood", "title": "an old oak, a lily pond<br>and a hollow log",
        "size": [W, H], "screen": [B.SW, B.SH], "areas": B.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "stream": {"top": extra["top"][:B.STREAM_END], "bot": extra["bot"][:B.STREAM_END]},
        "pond": {"glints": glints(ground, extra["pond"], 140), "frog": [B.FROG_PAD[0] + 2, B.FROG_PAD[1] + 4], "centre": B.POND[:2]},
        "water": water_grid(W, H, [("p", extra["pond"]), ("r", stream_pixels(extra["top"], extra["bot"], B.STREAM_END))]),
        "hive": [B.HIVE[0], B.HIVE[1] - 16],
        "spots": spots(),
        "logMouth": LOG_MOUTH, "logStand": LOG_STAND, "eyes": EYES,
        "log": [B.LOG_AT[0], B.LOG_AT[1], 40, 19],
        "clearing": [B.OX, B.OY, B.SW, B.SH],
        "butterflies": BUTTERFLIES_WOOD,
        "glimmer": [[8, 860, 200, 1230, ["#dff2ff", "#a9d6ff"], 16], [390, 140, 585, 420, ["#fff8d0", "#ffe08a"], 12]],
        "exits": [{"box": [262, 1203, 336, 1266], "to": "home", "entry": "north", "name": "Home"},
                  {"box": [B.TRAIL[0], 0, B.TRAIL[1], 40], "to": "lake", "entry": "south", "name": "Lakeside"}],
        "gates": [{"id": "brambles_n", "needs": "rod", "props": ["bramble_n0", "bramble_n1"], "spot": "sign_n",
                   "cells": gate_cells(W, H, blockers, wood_ground(extra["top"], extra["bot"], extra["pond"]), extra["gate"])}],
        # the mist on the deer path: it parts on a clear night once every friend trusts her (stag.js)
        "veil": {"box": [B.GLADE[0] - 6, 4, B.GLADE[1] + 6, 80], "stones": B.MOONSTONES,
                 "cells": gate_cells(W, H, blockers, wood_ground(extra["top"], extra["bot"], extra["pond"]), [VEIL]),
                 "exit": {"box": [B.GLADE[0] + 2, 0, B.GLADE[1] - 2, 22], "to": "moonglade", "entry": "south", "name": "Moonlit Glade"}},
        "entries": {"south": {"witch": [298, 1192], "pup": [280, 1196], "dir": "up"},
                    "north": {"witch": [290, 104], "pup": [302, 100], "dir": "down"},
                    "glade": {"witch": [sum(B.GLADE) // 2, 94], "pup": [sum(B.GLADE) // 2 + 12, 100], "dir": "down"},
                    "start": {"witch": [298, 1192], "pup": [280, 1196], "dir": "up"}},
    }
    free = write(out, "whisperwood", ground, sprites, zone)
    for p in [LOG_MOUTH, LOG_STAND]:
        assert free(p), f"{p} is blocked"


def home(out, layers=True):
    """Everbloom Ranch in its clearing, and a layer for every habitat (ranch_zone.py)."""
    from world import ranch_zone as RZ
    bf = [[x + RZ.OX] + rest for x, *rest in BUTTERFLIES_HOME] + [
        [430, 460, 40, 16, .42, 1.2, "#ffd6e8", "#e57aa6"], [560, 520, 34, 14, .46, 3.1, "#fff3b0", "#f2c94c"]]
    RZ.export(out, write, pack, glints, water_grid, bf, layers)


def old_home(out):
    ground, sprites, props, blockers, extra = HS.build()
    grid = walk_grid(HS.W, HS.H, blockers, home_ground(extra["pond"]))
    kx, ky = HS.CAULDRON
    beds = [{"at": [x, y], "stand": [x + K.PW // 2, y + K.PH + 5]} for x, y in HS.BEDS]
    hx, hb = HS.HIVE
    bx, by = HS.BERRY
    X, Y = HS.ROAD_X, HS.H

    def home_spot(sid, at, size, stand, friend, text, home):
        """A little home in the sanctuary: what it says before its friend
        comes, and after."""
        x, y = at
        w, h = size
        return {"id": sid, "at": [x + w // 2, y + h // 2], "r": max(14, min(24, max(w, h) // 2)), "stand": list(stand),
                "face": "up", "friend": friend, "text": text, "home": home}
    D, Hh, Hu, O, P = HS.DEN, HS.HEDGEHOG, HS.HUTCH, HS.OWL, HS.PANDA
    zone = {
        "id": "home", "name": "Everbloom Ranch", "title": "your farmhouse, the barn,<br>and a home for every friend",
        "size": [HS.W, HS.H], "screen": [HS.SW, HS.SH_], "areas": HS.AREAS, "areaBoxes": HS.AREA_BOXES,
        "cell": CELL, "grid": grid, "props": props,
        "pond": {"glints": glints(ground, extra["pond"], 70, 9), "centre": HS.POND[:2]},
        "water": water_grid(HS.W, HS.H, [("p", extra["pond"])]),
        "hive": [hx, hb - 16],
        "farm": {"beds": beds, "open": HS.OPEN, "order": HS.ORDER, "size": [K.PW, K.PH], "plant": list(K.PLANT_AT),
                 "field": list(HS.FIELD)},
        "cauldron": {"at": [kx + 10, ky + 6], "r": 16, "stand": [kx + 9, ky + 30], "bubble": [kx + 10, ky + 3]},
        "basket": list(HS.BASKET),
        "aquarium": {"at": [HS.TANK[0] + 17, HS.TANK[1] + 12], "r": 18, "stand": [HS.TANK[0] + 17, HS.TANK[1] + 42],
                     "water": [HS.TANK[0] + HS.TANK_WATER[0], HS.TANK[1] + HS.TANK_WATER[1], HS.TANK_WATER[2], HS.TANK_WATER[3]]},
        "spots": [
            {"id": "door", "at": [HS.DOOR_X, HS.GROUND_Y - 24], "r": 18, "stand": list(HS.DOOR_STAND), "face": "up",
             "text": "Home sweet home. Someone plumped the cushion on the porch bench."},
            {"id": "hive", "at": [hx, hb - 12], "r": 15, "stand": [hx, hb + 14], "face": "up", "daily": True,
             "give": ["honey", 1], "text": "Your own bees, humming away. A little honey for you.",
             "after": "The bees are busy. Come back tomorrow."},
            {"id": "berrybush", "at": [bx + 17, by + 10], "r": 17, "stand": [bx + 17, by + 30], "face": "up", "daily": True,
             "give": ["berries", 2], "prop": "berrybush", "text": "Two handfuls of berries.",
             "after": "Picked clean. More tomorrow."},
            {"id": "petbed", "at": [HS.PET_BED[0] + 12, HS.PET_BED[1] + 4], "r": 14, "stand": [HS.PET_BED[0] + 12, HS.PET_BED[1] + 18],
             "face": "up", "text": "Your pup's favourite bed. Still warm."},
            {"id": "barn", "at": [HS.BARN_DOOR[0], HS.BARN_Y - 26], "r": 26, "stand": [HS.BARN_DOOR[0], HS.BARN_Y + 12], "face": "up",
             "text": "The big red barn. Sweet hay up in the loft, and room for every friend who needs one."},
            {"id": "haystack", "at": [HS.HAY[0] + 20, HS.HAY[1] + 12], "r": 18, "stand": [HS.HAY[0] + 20, HS.HAY[1] + 36],
             "face": "up", "text": "Fresh hay, stacked and ready. It smells like summer."},
            {"id": "trough", "at": [HS.TROUGH[0] + 14, HS.TROUGH[1] + 6], "r": 15, "stand": [HS.TROUGH[0] + 14, HS.TROUGH[1] + 24],
             "face": "up", "text": "Cool clean water in the trough, for whoever comes to stay."},
            home_spot("shelter", HS.SHELTER, (46, 36), (HS.SHELTER[0] + 23, HS.SHELTER[1] + 46), "fawn",
                      "A snug shelter with fresh straw. Just right for a fawn who needs somewhere safe.",
                      "The fawn's favourite place to curl up, out of the wind."),
            {"id": "sanct_sign", "at": [HS.SANCT_SIGN[0] + 25, HS.SANCT_SIGN[1] + 10], "r": 16,
             "stand": [HS.SANCT_SIGN[0] + 25, HS.SANCT_SIGN[1] + 44], "face": "up",
             "text": "The sanctuary. Every friend you rescue gets a home here, made just for them."},
            home_spot("den", D, (44, 28), (D[0] + 22, D[1] + 46), "fox",
                      "A cosy den, dug just the right size for a little fox. Nobody lives here yet.",
                      "The fox kit's den. Its basket is right outside, for sunny naps."),
            home_spot("hutch", Hu, (40, 34), (Hu[0] + 18, Hu[1] + 44), "bunny",
                      "A hutch with soft hay and a little ramp. Waiting for a bunny to call it home.",
                      "The bunny's hutch. It thumps a hello."),
            home_spot("hedgehog_house", Hh, (32, 24), (Hh[0] + 15, Hh[1] + 34), "hedgehog",
                      "A heap of autumn leaves with a tiny door. Perfect for a hedgehog.",
                      "Snuffles and snores from inside the leaves."),
            home_spot("owlbox", O, (20, 26), (O[0] + 10, O[1] + 66), "owl",
                      "A nest box up high, somewhere quiet for an owl to sleep the day away.",
                      "Two round eyes blink at you from the nest box."),
            home_spot("perch", P, (40, 50), (P[0] + 20, P[1] + 68), "redpanda",
                      "A lookout with a hammock. A red panda would love it up here.",
                      "The red panda is fast asleep in the hammock."),
            {"id": "arch", "at": [HS.ARCH[0] + 46, HS.ARCH[1] + 30], "r": 22, "stand": [X, HS.ARCH[1] + 78], "face": "up",
             "text": "Everbloom Ranch. Home."},
            {"id": "pond", "at": list(HS.POND[:2]), "r": 40, "stand": [HS.POND[0] - 24, HS.POND[1] + 38], "face": "up",
             "text": "Lily pads and tiny fish. Very peaceful."},
            {"id": "sign_n", "at": [HS.SIGN_N[0], HS.SIGN_N[1] - 8], "r": 11, "stand": [HS.SIGN_N[0] - 18, HS.SIGN_N[1] + 4],
             "face": "right", "text": "North: Whisperwood."},
            {"id": "sign_s", "at": [HS.SIGN_S[0], HS.SIGN_S[1] - 8], "r": 11, "stand": [HS.SIGN_S[0] - 22, HS.SIGN_S[1] - 6],
             "face": "right", "text": "South: Bramblebrook. Brambles block the way, for now.",
             "open": "South: Bramblebrook, the little town by the brook."},
            {"id": "brambles_s", "at": [X, HS.BRAMBLE_Y + 12], "r": 24, "stand": [X, HS.BRAMBLE_Y - 10], "face": "up",
             "text": "Thorny brambles, far too thick to push through. Something small might find a way…"},
        ],
        "butterflies": BUTTERFLIES_HOME,
        "glimmer": [[300, 60, 410, 250, ["#fff8d0", "#ffe08a"], 10]],
        "exits": [{"box": [276, 0, 324, 52], "to": "whisperwood", "entry": "south", "name": "Whisperwood"},
                  {"box": [X - 18, Y - 5, X + 18, Y], "to": "town", "entry": "north", "name": "Bramblebrook"}],
        "gates": [{"id": "brambles_s", "needs": "fox", "props": ["bramble_s0", "bramble_s1"], "spot": "sign_s",
                   "cells": gate_cells(HS.W, HS.H, blockers, home_ground(extra["pond"]), extra["gate"])}],
        "entries": {"north": {"witch": [300, 76], "pup": [286, 72], "dir": "down"},
                    "south": {"witch": [X, Y - 20], "pup": [X + 8, Y - 26], "dir": "up"},
                    "start": {"witch": list(HS.DOOR_STAND), "pup": [HS.DOOR_X + 22, HS.DOOR_STAND[1] + 2], "dir": "down"}},
    }
    sprites.update(critter_sprites("bunny", "hedgehog", "redpanda"))
    zone["homes"] = {"bunny": [Hu[0] + 32, Hu[1] + 40], "hedgehog": [Hh[0] + 30, Hh[1] + 27],
                     "redpanda": [P[0] + 20, P[1] + 16]}
    free = write(out, "home", ground, sprites, zone)
    for b in beds:
        assert free(b["stand"]), f"bed stand {b['stand']} is blocked"
    assert free(zone["cauldron"]["stand"]), "cauldron stand is blocked"
    assert free(zone["aquarium"]["stand"]), "aquarium stand is blocked"


def town_ground(extra):
    """What she can't walk on in Bramblebrook: the woods round the edge (open
    where the lanes go on north and south), the brook and the pond (but the
    bridges and the jetty), and the stone wall round Clinic Hill (but its steps)."""
    water, wall = extra["water"], set(extra["face"]) | set(extra["side"])
    decks = [(x0 + 4, x1 - 4, y0 - 2, y1 + 2) for x0, x1, y0, y1 in extra["bridges"][:2]]
    j0, j1, jy0, jy1 = extra["bridges"][2]
    decks.append((j0 + 3, j1 - 3, jy0, jy1 + 2))

    def solid(x, y):
        xi, yi = int(x), int(y)
        north = 282 <= x <= 302                              # the lane home
        south = 316 <= x <= 336                              # and the road on to Clover Meadow
        if x < 12 or x > BB.W - 12 or (y < 54 and not north) or (y > BB.H - 26 and not south):
            return True
        for x0, x1, y0, y1 in decks:
            if x0 <= x <= x1 and y0 <= y <= y1:
                return False
        if any((xi + dx, yi + dy) in wall for dx in (-2, 0, 2) for dy in (-1, 0, 1)):
            return True
        return any((xi + dx, yi + dy) in water for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


BUTTERFLIES_TOWN = [
    [520, 540, 40, 16, .42, 0, "#fff3b0", "#f2c94c"], [260, 660, 30, 14, .5, 2.1, "#ffd6e8", "#e57aa6"],
    [110, 300, 34, 16, .4, 4.2, "#e6f0ff", "#8fb3e8"], [460, 220, 30, 14, .46, 1, "#ffd6e8", "#e57aa6"],
    [130, 770, 36, 12, .44, 3, "#ffffff", "#c8d8f0"], [180, 120, 30, 14, .5, 5, "#fff3b0", "#f2c94c"],
    [380, 670, 26, 12, .48, 1.6, "#fff3b0", "#f2c94c"],
]

TOWN_SPOTS = [  # id, at, r, stand, face, text
    ("fountain", (268, 224), 22, (268, 250), "up", "A penny's glinting at the bottom. Someone made a wish."),
    ("board", (323, 166), 16, (323, 196), "up",
     "BAKE SALE Saturday at the Honey Bun! FOUND: one glove (left). Paintings for sale, ask at Lark Cottage."),
    ("paddock", (544, 140), 32, (542, 204), "up",
     "Nora's paddock: fresh hay, a full trough, and room for somebody small to kick up their heels."),
    ("boat", (230, 692), 14, (204, 696), "down", "Bram's rowing boat, the Dumpling. It's seen better days, and so has Bram."),
    ("sign_s", (346, 798), 11, (362, 804), "left", "South: Clover Meadow. Wildflowers, a windmill, and somebody's bees."),
    ("wheel", (132, 448), 18, (160, 436), "left", "The old mill wheel creaks round and round. Ada says it still turns her lathe."),
    ("stall", (345, 248), 18, (345, 276), "up", "An honesty box under the awning: apples, plums, a jar of honey. "
     "'Take what you need, leave what you can.'"),
    ("oak", (150, 270), 24, (176, 318), "left", "The old oak. Every child in Bramblebrook has carved their initials in it. "
     "Down by the roots: a little 'H' in a heart."),
    ("hens", (548, 650), 20, (548, 690), "up", "Theo's hens: Pancake, Waffle and Mrs Beaks. Mrs Beaks is in charge."),
    ("cat", (451, 537), 10, (452, 560), "up", "A ginger cat asleep on the crates. One ear twitches at you. Felix calls him Postie."),
    ("scarecrow", (254, 656), 12, (254, 690), "up", "The scarecrow is wearing what is definitely one of Bram's old hats."),
    ("hives", (380, 660), 16, (384, 686), "up", "Bram's bees. He says they're better company than people. He says that about most things."),
    ("washing", (532, 750), 20, (532, 778), "up", "Washing on the line, flapping in the breeze. Including a very small pair of dinosaur socks."),
    ("cafe", (178, 156), 22, (178, 182), "up", "The Honey Bun's terrace. Somebody's left half a cinnamon bun. It would be wrong to... no."),
    ("easel", (121, 762), 10, (121, 790), "up", "A painting of the mill pond, still wet. The ducks are three dabs of white."),
]

TOWN_STANDS = {  # where villagers stand: feet, facing
    "bakery_front": (52, 186, "down"), "bakery_door": (97, 186, "down"),
    "cafe_l": (150, 172, "right"), "cafe_r": (182, 174, "left"), "cafe_seat": (176, 168, "down"),
    "clinic_door": (456, 184, "down"), "paddock": (542, 204, "up"), "orchard": (486, 236, "down"),
    "counter": (366, 556, "down"), "store_door": (413, 558, "down"),
    "glasshouse": (526, 504, "down"), "garden": (520, 566, "up"),
    "porch": (508, 718, "down"), "rocker": (457, 717, "down"), "hens": (548, 690, "up"), "yard": (500, 772, "down"),
    "cart": (204, 282, "down"), "board": (323, 196, "up"), "stall": (331, 272, "down"),
    "bench_w": (234, 290, "down"), "bench_e": (320, 290, "down"),
    "fountain_s": (296, 260, "down"), "fountain_e": (302, 228, "left"),
    "square_n": (250, 206, "down"), "square_w": (216, 236, "right"),
    "bridge": (296, 398, "down"), "bridge_n": (292, 352, "down"), "jetty": (204, 696, "down"),
    "oak": (150, 318, "down"), "oak_e": (176, 318, "left"),
    "easel": (140, 782, "left"), "pond_s": (160, 770, "up"),
    "workbench": (178, 380, "left"), "sawhorse": (168, 414, "up"), "mill_door": (78, 468, "down"),
    "allotment": (254, 692, "up"), "hives": (384, 688, "up"), "south_road": (326, 760, "down"),
}


def town(out):
    ground, sprites, props, blockers, extra = BB.build()
    grid = walk_grid(BB.W, BB.H, blockers, town_ground(extra))
    d = extra["doors"]
    stands = {k: {"at": [x, y], "face": f} for k, (x, y, f) in TOWN_STANDS.items()}
    for k, (x, y) in d.items():
        stands[k + "_in"] = {"at": [x, y - 2], "face": "up", "inside": True}
    brook = [[round(x, 1), round(y, 1)] for x, y in extra["curve"][::2]]
    river = set(extra["water"]) - extra["pond"]
    zone = {
        "id": "town", "name": "Bramblebrook", "title": "a little town by the brook<br>and the folk who live there",
        "size": [BB.W, BB.H], "screen": [BB.SW, BB.SH], "areas": BB.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "brook": {"line": brook, "glints": glints(ground, river, 140, 17)},
        "pond": {"glints": glints(ground, extra["pond"], 90, 13), "centre": BB.POND[:2]},
        "water": water_grid(BB.W, BB.H, [("p", extra["pond"]), ("r", river)]),
        "fountain": extra["fountain"], "hive": extra["hive"], "smoke": extra["smoke"],
        "doors": d, "stands": stands,
        "spots": [{"id": i, "at": list(at), "r": r, "stand": list(st), "face": f, "text": t} for i, at, r, st, f, t in TOWN_SPOTS],
        "butterflies": BUTTERFLIES_TOWN,
        "glimmer": [[470, 500, 580, 570, ["#fff8d0", "#ffe08a"], 10], [40, 740, 300, 810, ["#fff8d0", "#ffe08a"], 8]],
        "exits": [{"box": [276, 0, 308, 46], "to": "home", "entry": "south", "name": "Home"},
                  {"box": [314, BB.H - 5, 338, BB.H], "to": "meadow", "entry": "north", "name": "Clover Meadow"}],
        "entries": {"north": {"witch": [292, 70], "pup": [304, 66], "dir": "down"},
                    "south": {"witch": [326, BB.H - 24], "pup": [336, BB.H - 30], "dir": "up"},
                    "boat": {"witch": [204, 692], "pup": [204, 676], "dir": "down"},
                    "start": {"witch": [292, 70], "pup": [304, 66], "dir": "down"}},
    }
    sprites.update(critter_sprites("goat"))
    x0, y0, x1, y1 = BB.PADDOCK
    zone["goatPen"] = [x0 + 14, y0 + 22, x1 - 14, y1 - 10]
    free = write(out, "town", ground, sprites, zone)
    for k, s_ in stands.items():
        assert free(s_["at"]), f"town: stand {k} {s_['at']} is blocked"


def lake_ground(water, dock):
    d0, d1, dy0, dy1 = dock

    def solid(x, y):
        xi, yi = int(x), int(y)
        south = 282 <= x <= 304 and y > LS.WALK_BOTTOM - 6            # the trail back to Whisperwood
        east = LS.EAST[0] <= y <= LS.EAST[1] and x > LS.W // 2          # and the one up to Mistpine Ridge
        if (x < LS.WALK_SIDE or (x > LS.W - LS.WALK_SIDE and not east) or y < LS.WALK_TOP
                or (y > LS.WALK_BOTTOM and not south)):
            return True
        if d0 + 3 <= x <= d1 - 3 and dy0 <= y <= dy1 + 4:
            return False
        return any((xi + dx, yi + dy) in water for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


BUTTERFLIES_LAKE = [
    [120, 440, 30, 14, .45, 0, "#fff3b0", "#f2c94c"], [250, 410, 34, 16, .4, 2.1, "#e6f0ff", "#8fb3e8"],
    [80, 540, 26, 12, .5, 4.2, "#ffd6e8", "#e57aa6"], [330, 380, 30, 14, .46, 1, "#ffffff", "#c8d8f0"],
]


def lake(out):
    ground, sprites, props, blockers, extra = LS.build()
    water = extra["lake"] | extra["pools"]
    grid = walk_grid(LS.W, LS.H, blockers, lake_ground(water, LS.DOCK))
    bx, by = LS.BOAT
    fx, fy = LS.FIRE
    px, py = LS.PRINTS[2]
    zone = {
        "id": "lake", "name": "Lakeside", "title": "a deep lake, an old dock<br>and the misty reeds",
        "size": [LS.W, LS.H], "screen": [LS.SW, LS.SH_], "areas": LS.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "pond": {"glints": glints(ground, water, 170, 17), "centre": [LS.LAKE[0], LS.LAKE[1]]},
        "water": water_grid(LS.W, LS.H, [("l", water)]),
        "spots": [
            {"id": "sign_s", "at": [LS.SIGN_S[0], LS.SIGN_S[1] - 8], "r": 11, "stand": [LS.SIGN_S[0] - 16, LS.SIGN_S[1] - 2],
             "face": "right", "text": "South: Whisperwood, and home."},
            {"id": "rowboat", "at": [bx + 17, by + 7], "r": 16, "stand": [bx + 17, by + 24], "face": "up",
             "text": "An old rowing boat, pulled up on the shingle. It's full of rainwater and one very content frog."},
            {"id": "bench", "at": [LS.BENCH[0] + 8, LS.BENCH[1] + 2], "r": 12, "stand": [LS.BENCH[0] + 8, LS.BENCH[1] + 15],
             "face": "up", "text": "A bench with the whole lake in front of it. Someone's carved a tiny fish into the arm."},
            {"id": "firepit", "at": [fx, fy], "r": 14, "stand": [fx, fy + 16], "face": "up",
             "text": "Cold ashes and two log seats. Someone camps here on clear nights."},
            {"id": "prints", "at": [px, py], "r": 18, "stand": [px - 4, py + 18], "face": "up",
             "text": "Small, neat hoofprints in the mud, going into the reeds. Something shy lives here."},
            {"id": "willow", "at": [136, 404], "r": 22, "stand": [136, 446], "face": "up",
             "text": "A weeping willow. It's cool and green underneath, like a little room."},
            {"id": "sign_e", "at": [LS.SIGN_E[0], LS.SIGN_E[1] - 8], "r": 11, "stand": [LS.SIGN_E[0] - 16, LS.SIGN_E[1] + 6],
             "face": "right", "text": "East: Mistpine Ridge. Mind the mist, and the goats."},
        ],
        "butterflies": BUTTERFLIES_LAKE,
        "glimmer": [[290, 130, 388, 320, ["#eef6ff", "#cfe3f4"], 10], [20, 360, 200, 560, ["#fff8d0", "#ffe08a"], 8]],
        "exits": [{"box": [280, 592, 306, 600], "to": "whisperwood", "entry": "north", "name": "Whisperwood"},
                  {"box": [LS.W - 5, LS.EAST[0], LS.W, LS.EAST[1]], "to": "ridge", "entry": "west", "name": "Mistpine Ridge"}],
        "entries": {"south": {"witch": [292, 568], "pup": [280, 572], "dir": "up"},
                    "east": {"witch": [LS.W - 26, 422], "pup": [LS.W - 38, 428], "dir": "side"},
                    "start": {"witch": [156, 322], "pup": [170, 338], "dir": "up"}},
    }
    write(out, "lake", ground, sprites, zone)


def glade_ground(pool):
    def solid(x, y):
        xi, yi = int(x), int(y)
        south = GL.PATH[0][0] - 10 <= x <= GL.PATH[0][0] + 10 and y > GL.WALK_BOTTOM - 6     # back down to Whisperwood
        if x < GL.WALK_SIDE or x > GL.W - GL.WALK_SIDE or y < GL.WALK_TOP or (y > GL.WALK_BOTTOM and not south):
            return True
        return any((xi + dx, yi + dy) in pool for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def moonglade(out):
    """The Moonlit Glade, where the white stag lives (glade.py)."""
    from world import stag as ST
    ground, sprites, props, blockers, extra = GL.build()
    pool = extra["pool"]
    grid = walk_grid(GL.W, GL.H, blockers, glade_ground(pool))
    sx, sb = GL.SEAT
    zone = {
        "id": "moonglade", "name": "Moonlit Glade", "title": "a moon pool, a ring of star stones<br>and silver birches",
        "size": [GL.W, GL.H], "screen": [GL.SW, GL.SH_], "areas": GL.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "pond": {"glints": glints(ground, pool, 60, 23, cols=(GL.MOON[2], GL.MOON[3])), "centre": GL.POOL[:2]},
        "water": water_grid(GL.W, GL.H, [("m", pool)]),
        "stones": [[x, y] for x, y in GL.STONES], "pool": list(GL.POOL), "bed": list(GL.BED[:2]), "stand": list(GL.STAND),
        "spots": [
            {"id": "moonpool", "at": [GL.POOL[0], GL.POOL[1]], "r": 40, "stand": list(GL.STAND), "face": "up",
             "text": "A still pool with the moon in it. The water's so clear the moon looks close enough to touch."},
            {"id": "stagbed", "at": [GL.BED[0], GL.BED[1]], "r": 18, "stand": [GL.BED[0], GL.BED[1] + 20], "face": "up",
             "text": "A bed of moss, pressed flat, and white hairs caught in the ferns. Something large sleeps here, and has for a long time."},
            {"id": "seat", "at": [sx + 11, sb - 6], "r": 14, "stand": [sx + 11, sb + 12], "face": "up",
             "text": "A flat stone seat. Someone has scratched an H and a little heart into it. Hazel sat here."},
        ],
        "butterflies": [],
        "glimmer": [[0, 0, GL.W, GL.H, ["#fffbd0", "#d8ffa8"], 22]],
        "exits": [{"box": [GL.PATH[0][0] - 10, GL.H - 6, GL.PATH[0][0] + 10, GL.H], "to": "whisperwood", "entry": "glade",
                   "name": "Whisperwood"}],
        "entries": {"south": {"witch": [GL.PATH[0][0], GL.H - 26], "pup": [GL.PATH[0][0] + 12, GL.H - 22], "dir": "up"},
                    "start": {"witch": list(GL.STAND), "pup": [GL.STAND[0] + 14, GL.STAND[1] + 6], "dir": "up"}},
    }
    free = write(out, "moonglade", ground, sprites, zone)
    for p in GL.STONES:
        assert not free(p), f"stone {p} should block"
    assert free(GL.STAND), "her place by the stones is blocked"


def field_ground(water):
    from world import wanderfield as WF

    def solid(x, y):
        if abs(x - WF.GATE[0]) < 12 and y > WF.H - 74:           # the way home
            return False
        if WF.edge(x, y) < 5 or y > WF.GATE[1] - 2:
            return True
        xi, yi = int(x), int(y)
        return any((xi + dx, yi + dy) in water for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def wanderfield(out):
    """Wanderfield (wanderfield.py): the map as she first finds it, and grow.json with
    what's different once ten, twenty-five and fifty of them live there (field.js)."""
    from multiprocessing import Pool
    from world import wanderfield as WF
    with Pool(4) as pool:
        built = pool.map(WF.build, range(4))
    sheet, views = {}, []
    for ground, sprites, props, blockers, x in built:
        names = {}
        for n, im in sprites.items():
            m = n
            while m in sheet and sheet[m].tobytes() != im.tobytes():        # the same thing, grown or lit
                m += "+"
            sheet[m] = im
            names[n] = m
        px, py, rx, ry = x["pond"]
        views.append({
            "props": [{**p, "sprite": names[p["sprite"]], **({"anim": [names[a] for a in p["anim"]]} if p.get("anim") else {}),
                       **({"basket": [names[f"basket{i}"] for i in range(3)]} if p.get("basket") else {})} for p in props],
            "grid": walk_grid(WF.W, WF.H, blockers, field_ground(x["water"])),
            "water": water_grid(WF.W, WF.H, [("p", x["water"])]),
            "pond": {"glints": glints(ground, x["water"], 60 if rx < 90 else 90, 37), "centre": [px, py]},
            "places": {"pond": [px, py, rx, ry], **{k: x[k] for k in ("perch", "hole", "beds", "burrows", "rocks", "slide", "sunstone")}},
        })
    gx, gy = WF.GATE
    ox, oy = WF.OAK
    zone = {
        "id": "wanderfield", "name": "Wanderfield", "title": "where the little ones go<br>when they’re not so little",
        "size": [WF.W, WF.H], "screen": [WF.SW, WF.SH_], "areas": WF.AREAS, "cell": CELL, **views[0],
        "book": [WF.BOOK[0], WF.BOOK[1], WF.BOOK[0], WF.BOOK[1] + 9], "basket": [WF.BASKET[0], WF.BASKET[1], WF.BASKET[0], WF.BASKET[1] + 9],
        "spots": [
            {"id": "greatoak", "at": [ox, oy - 34], "r": 16, "stand": [ox, oy + 12], "face": "up",
             "text": "The great oak. Somebody carved an H in it, a long time ago, and the tree has healed round it like a picture frame.",
             "night": "The great oak’s awake: soft hoots, and a lot of round eyes looking down at you."},
            {"id": "climbtree", "at": [WF.CLIMB[0] - 22, WF.CLIMB[1] - 14], "r": 14, "stand": [WF.CLIMB[0] - 18, WF.CLIMB[1] + 12], "face": "up",
             "text": "This tree fell over once, changed its mind, and carried on growing. The red pandas say it’s the best one."},
            {"id": "hollowlog", "at": [96, 346], "r": 16, "stand": [98, 366], "face": "up", "daily": True, "give": ["acorn", 1],
             "text": "Somebody’s been keeping acorns in here, and says you can have one.", "after": "Three acorns and a very round leaf. All spoken for."},
            {"id": "warmrocks", "at": [WF.ROCKS[0] - 34, WF.ROCKS[1] - 16], "r": 16, "stand": [WF.ROCKS[0] - 60, WF.ROCKS[1] + 26], "face": "right",
             "text": "Flat rocks, warm right through from the sun. You could lie down here for just a minute.",
             "night": "The rocks are still warm, even now. No wonder there’s never any room."},
            {"id": "mudslide", "at": [WF.SLIDE[0] + 6, WF.SLIDE[1] + 14], "r": 12, "stand": [WF.SLIDE[0] - 22, WF.SLIDE[1] + 6], "face": "right",
             "text": "A mud slide, worn smooth by a great many otters. The queue starts here."},
            {"id": "fieldbook", "at": [WF.BOOK[0], WF.BOOK[1] - 12], "r": 16, "stand": [WF.BOOK[0], WF.BOOK[1] + 9], "face": "up", "text": "The book by the gate."},
            {"id": "fieldbasket", "at": [WF.BASKET[0], WF.BASKET[1] - 10], "r": 16, "stand": [WF.BASKET[0], WF.BASKET[1] + 9], "face": "up", "text": "A basket, with a ribbon on it."},
        ],
        "butterflies": [[x, y, rx, ry, sp, ph, a, b] for x, y, rx, ry, sp, ph, a, b in (
            (140, 170, 40, 20, .42, 0, "#ffd6e8", "#e57aa6"), (420, 230, 44, 18, .4, 1.4, "#fff3b0", "#f2c94c"), (230, 440, 30, 24, .46, 2.6, "#e6f0ff", "#8fb3e8"),
            (110, 470, 40, 16, .44, 3.7, "#ffffff", "#c8d8f0"), (340, 500, 40, 18, .5, 4.6, "#ffd6e8", "#e57aa6"), (190, 620, 34, 12, .41, 5.4, "#fff3b0", "#f2c94c"),
            (450, 520, 30, 14, .47, .8, "#e6f0ff", "#8fb3e8"))],
        "glimmer": [[40, 90, WF.W - 40, WF.H - 60, ["#fff8d0", "#ffe08a"], 16]],
        "exits": [{"box": [gx - 14, WF.H - 8, gx + 14, WF.H], "to": "home", "entry": "field", "name": "Everbloom Ranch"}],
        "entries": {"gate": {"witch": [gx, gy - 70], "pup": [gx - 14, gy - 62], "dir": "up"},
                    "start": {"witch": [gx, gy - 70], "pup": [gx - 14, gy - 62], "dir": "up"}},
    }
    free = write(out, "wanderfield", built[0][0], sheet, zone)
    d = os.path.join(out, "zones", "wanderfield")
    for i in (1, 2):
        built[i][0].convert("RGB").save(os.path.join(d, f"ground{i}.png"), optimize=True)
    print("lit ground same as the third's:", built[2][0].tobytes() == built[3][0].tobytes())
    grow = [{**v, "ground": f"ground{min(i + 1, 2)}.png"} for i, v in enumerate(views[1:])]
    with open(os.path.join(d, "grow.json"), "w") as f:
        json.dump(grow, f, separators=(",", ":"))
    for v in views:                                                # everything stays reachable however big the pond gets
        seen, todo = set(), [(int(gx // CELL), int((gy - 26) // CELL))]
        while todo:
            c = todo.pop()
            if c in seen or not (0 <= c[0] < len(v["grid"][0]) and 0 <= c[1] < len(v["grid"])) or v["grid"][c[1]][c[0]] == "1":
                continue
            seen.add(c)
            todo += [(c[0] + a, c[1] + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        for s in zone["spots"] + [{"id": k, "stand": zone[k][2:]} for k in ("book", "basket")]:
            assert (int(s["stand"][0] // CELL), int(s["stand"][1] // CELL)) in seen, f"wanderfield: {s['id']} can't be reached"
    return free


def cove_ground(water, pier):
    x0, x1, y0, y1 = pier

    def solid(x, y):
        xi, yi = int(x), int(y)
        if x < CV.WALK_SIDE or x > CV.W - CV.WALK_SIDE or y < CV.WALK_TOP or y > CV.WALK_BOTTOM:
            return True
        if x0 + 3 <= x <= x1 - 3 and y0 <= y <= y1 + 2:
            return False
        return any((xi + dx, yi + dy) in water for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def cove(out):
    ground, sprites, props, blockers, extra = CV.build()
    water = extra["sea"] | extra["pools"]
    grid = walk_grid(CV.W, CV.H, blockers, cove_ground(water, extra["pier"]))
    x0, x1, y0, y1 = extra["pier"]
    bx, by = CV.BOAT
    lx, ly = CV.LIGHT
    hx, hy = CV.HUT
    cx, cy = CV.CASTLE
    ox, oy = CV.POTS
    on_pier = [(x0 + x1) // 2, by + 10]
    zone = {
        "id": "cove", "name": "Gull Cove", "title": "the sea, a little pier<br>and a lighthouse on the point",
        "size": [CV.W, CV.H], "screen": [CV.SW, CV.SH_], "areas": CV.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "pond": {"glints": glints(ground, water, 200, 21, (SH.SEA[3], SH.SEA[4], SH.SEA[5])), "centre": [190, 120]},
        "surf": extra["surf"],
        "water": water_grid(CV.W, CV.H, [("s", water)]),
        "spots": [
            {"id": "dumpling", "at": [bx + 17, by + 7], "r": 18, "stand": on_pier, "face": "right",
             "text": "The Dumpling, bobbing at the pier."},
            {"id": "lighthouse", "at": [lx, ly - 30], "r": 18, "stand": [lx, ly + 12], "face": "up",
             "text": "Nobody's kept the lighthouse in years, but the lamp still lights itself at dusk. Odd."},
            {"id": "sandcastle", "at": [cx + 13, cy + 12], "r": 14, "stand": [cx + 13, cy + 32], "face": "up",
             "text": "A sandcastle with a pink flag on top. Whoever built it was very proud, and quite small."},
            {"id": "hut", "at": [hx + 15, hy + 20], "r": 16, "stand": [hx + 15, hy + 46], "face": "up",
             "text": "A mint beach hut, locked tight. A note on the door says: Gone fishing."},
            {"id": "pots", "at": [ox + 12, oy + 10], "r": 14, "stand": [ox + 12, oy + 30], "face": "up",
             "text": "Crab pots, stacked up to dry. They smell very strongly of crab."},
            {"id": "sign", "at": [CV.SIGN[0], CV.SIGN[1] - 8], "r": 11, "stand": [CV.SIGN[0] + 16, CV.SIGN[1] + 2], "face": "left",
             "text": "Gull Cove. Please don't feed the gulls. (They will not listen.)"},
            {"id": "bench", "at": [CV.BENCH[0] + 8, CV.BENCH[1] + 2], "r": 12, "stand": [CV.BENCH[0] + 8, CV.BENCH[1] + 15],
             "face": "up", "text": "A salt-bleached bench on the point. You can see right out to sea."},
        ],
        "butterflies": [[200, 470, 30, 14, .45, 0, "#fff3b0", "#f2c94c"], [320, 500, 26, 12, .5, 2, "#ffffff", "#c8d8f0"]],
        "glimmer": [[20, 240, 380, 360, ["#ffffff", "#fff4c4"], 8]],
        "exits": [],
        "entries": {"boat": {"witch": on_pier, "pup": [on_pier[0], on_pier[1] + 14], "dir": "down"},
                    "start": {"witch": on_pier, "pup": [on_pier[0], on_pier[1] + 14], "dir": "down"}},
    }
    write(out, "cove", ground, sprites, zone)


# ------------------------------------------------------------------ the wild friends
def critter_sprites(*kinds):
    """The rescue animals, every pose a sprite: bunny_*, hog_*, goat_*,
    panda_*, and the little things she leaves out for them."""
    from pixel import render
    out = {}
    if "bunny" in kinds:
        for m in ("open", "teary", "joy", "closed"):
            out["bunny_" + m] = render(CR.bunny(m), CR.BUNNY_PAL)
        out["bunny_tangled"] = render(CR.bunny_tangled(), CR.BUNNY_PAL | CR.NET_PAL)
        out["bunny_loaf"] = render(CR.BUNNY_LOAF, CR.BUNNY_PAL)
    if "hedgehog" in kinds:
        for m in ("open", "teary", "joy", "closed"):
            out["hog_" + m] = render(CR.hedgehog(m), CR.HEDGE_PAL)
        out["hog_ball"] = render(CR.HEDGE_BALL, CR.HEDGE_PAL)
    if "goat" in kinds:
        for m in ("open", "teary", "joy", "closed"):
            out["goat_" + m] = render(CR.goat(m), CR.GOAT_PAL)
        out["goat_bleat"] = render(CR.goat_bleat(), CR.GOAT_PAL)
    if "redpanda" in kinds:
        for m in ("open", "teary", "joy", "closed"):
            out["panda_" + m] = CR.redpanda_img(m)
        out["panda_curl"] = render(CR.redpanda_curl(), CR.PANDA_PAL)
    if "treats" in kinds:
        out.update(CR.treats())
    return out


def stands(at, dx=0, dy=16):
    return [at[0] + dx, at[1] + dy]


BUTTERFLIES_MEADOW = [
    [120, 180, 40, 18, .45, 0, "#fff3b0", "#f2c94c"], [300, 150, 34, 16, .4, 2.1, "#ffd6e8", "#e57aa6"],
    [480, 280, 36, 16, .46, 1, "#ffffff", "#c8d8f0"], [210, 420, 30, 14, .5, 4.2, "#e6f0ff", "#8fb3e8"],
    [470, 560, 30, 14, .42, 3, "#fff3b0", "#f2c94c"], [120, 520, 28, 14, .5, 5, "#ffd6e8", "#e57aa6"],
    [330, 600, 30, 12, .44, 1.6, "#fff3b0", "#f2c94c"], [60, 240, 26, 12, .48, 3.6, "#e6f0ff", "#8fb3e8"],
    [520, 700, 30, 14, .45, 2.6, "#ffffff", "#c8d8f0"], [240, 720, 28, 12, .43, .8, "#ffd6e8", "#e57aa6"],
    [470, 120, 30, 14, .47, 4.6, "#fff3b0", "#f2c94c"],
]


def meadow_ground(pond):
    jx0, jx1, jy0, jy1 = MD.JETTY

    def solid(x, y):
        north = MD.ROAD_X - 12 <= x <= MD.ROAD_X + 12        # the road back to town
        if x < MD.WALK_SIDE or x > MD.W - MD.WALK_SIDE or y > MD.WALK_BOTTOM or (y < MD.WALK_TOP and not north):
            return True
        if jx0 + 3 <= x <= jx1 - 3 and jy0 <= y <= jy1 + 4:  # out along the jetty
            return False
        xi, yi = int(x), int(y)
        return any((xi + dx, yi + dy) in pond for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def meadow(out):
    ground, sprites, props, blockers, extra = MD.build()
    sprites.update(critter_sprites("bunny", "hedgehog", "treats"))
    pond = extra["pond"]
    grid = walk_grid(MD.W, MD.H, blockers, meadow_ground(pond))
    bx, by = MD.BUNNY
    nx, ny = MD.NET
    hx, hy = MD.HOG
    kx, ky = extra["hive"]
    mx, my = MD.MILL
    wx, wy = MD.WELL
    jx = (MD.JETTY[0] + MD.JETTY[1]) // 2
    cx, cy = MD.CART
    k0, k1, k2, k3 = MD.CARROTS
    rx, ry = MD.RING[:2]
    tx, ty = MD.TOADHOUSE
    sx, sy = MD.STUMP
    ox, ob = MD.OAK
    rd = MD.ROAD_X
    zone = {
        "id": "meadow", "name": "Clover Meadow", "title": "wildflowers, a windmill on the hill<br>and an old hawthorn hedge",
        "size": [MD.W, MD.H], "screen": [MD.SW, MD.SH_], "areas": MD.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "hive": [kx, ky],
        "pond": {"glints": glints(ground, pond, 70, 31), "centre": list(MD.POND[:2]), "frog": list(extra["frog"])},
        "water": water_grid(MD.W, MD.H, [("p", pond)]),
        "ring": list(MD.RING),
        "rescues": {
            # caught in the old berry cage's four ties (rescues.js): a knot on each
            # post for each tie, 11 px apart so each is a fingertip's width (44 CSS px)
            # once the camera leans in; she stands back by the right-hand post. The
            # posts stand taller and further apart than the net's (rescues.berry_posts)
            "bunny": {"at": [bx, by], "stand": [bx + 50, by + 13], "face": "left", "r": 18,
                      "knots": [[[nx - 4 + round((32 - ky) * .12) + .5, ny + ky] for ky in (-1, 10, 21, 32)],
                                [[nx + 59 - round((32 - ky) * .12) + .5, ny + ky] for ky in (-1, 10, 21, 32)]]},
            "hedgehog": {"at": [hx, hy], "stand": [hx - 22, hy + 6], "face": "right", "r": 18},
        },
        "spots": [
            {"id": "sign_n", "at": [MD.SIGN_N[0], MD.SIGN_N[1] - 8], "r": 11, "stand": [MD.SIGN_N[0] - 14, MD.SIGN_N[1] + 6],
             "face": "right", "text": "North: Bramblebrook."},
            {"id": "windmill", "at": [mx + 40, my + 70], "r": 30, "stand": [mx + 40, my + 150], "face": "up",
             "text": "The old windmill, creaking round and round. It smells of flour and sunshine."},
            {"id": "skeps", "at": [MD.SKEPS[0] + 32, MD.SKEPS[1] + 8], "r": 24, "stand": [MD.SKEPS[0] + 32, MD.SKEPS[1] + 40],
             "face": "up", "daily": True, "give": ["honey", 1],
             "text": "The meadow bees can spare a little honey.", "after": "The bees are busy. Come back tomorrow."},
            {"id": "picnic", "at": [MD.PICNIC[0] + 15, MD.PICNIC[1] + 8], "r": 16, "stand": [MD.PICNIC[0] + 15, MD.PICNIC[1] + 26],
             "face": "up", "daily": True, "give": ["berries", 2],
             "text": "A basket of wild berries, left out on the blanket. A note says: Help yourself!",
             "after": "Just crumbs. Someone will fill it up again tomorrow."},
            {"id": "well", "at": [wx + 16, wy + 24], "r": 16, "stand": [wx + 16, wy + 58], "face": "up",
             "text": "A wishing well. You make a wish and drop in a pebble. A long while later: plink.",
             "night": "Down in the well, the stars are floating. You make a wish on one of them."},
            {"id": "wall", "at": [100, MD.WALL_Y - 8], "r": 22, "stand": [100, MD.WALL_Y + 12], "face": "up",
             "text": "An old dry-stone wall, older than the town. A lizard is sunbathing on top.",
             "night": "An old dry-stone wall, still warm from the sun. A glow-worm is resting on top."},
            {"id": "ducks", "at": [76, 386], "r": 20, "stand": [jx, MD.JETTY[2] + 8], "face": "left",
             "text": "A mother duck and her ducklings, paddling in a wobbly little line. Quack!",
             "night": "The ducks are asleep on the water, heads tucked under their wings."},
            {"id": "pond", "at": [MD.POND[0] + 30, MD.POND[1] - 10], "r": 40, "stand": [jx, MD.JETTY[2] + 8], "face": "up",
             "text": "Plop! A frog dives under a lily pad."},
            {"id": "bench", "at": [MD.BENCH[0] + 8, MD.BENCH[1] + 2], "r": 12, "stand": [MD.BENCH[0] + 8, MD.BENCH[1] + 15],
             "face": "up", "text": "A bench looking out over the duck pond. Somebody carved two hearts in the back."},
            {"id": "scarecrow", "at": [MD.CROW[0], MD.CROW[1] - 18], "r": 14, "stand": [MD.CROW[0] + 18, MD.CROW[1] + 4],
             "face": "left", "text": "A scarecrow in a straw hat. Its button eyes look a little lonely. A crow is sitting on its arm."},
            {"id": "haycart", "at": [cx + 24, cy + 12], "r": 18, "stand": [cx + 24, cy + 40], "face": "up",
             "text": "A hay cart, half loaded. It smells like the end of summer."},
            {"id": "carrots", "at": [(k0 + k2) // 2, (k1 + k3) // 2], "r": 22, "stand": [(k0 + k2) // 2, k3 + 12], "face": "up",
             "daily": True, "give": ["carrot", 2],
             "text": "Wild carrots, gone feathery at the edge of the field. You pull up a couple.",
             "after": "You leave the rest to grow. More tomorrow."},
            {"id": "warren", "at": [92, 708], "r": 26, "stand": [120, 716], "face": "left",
             "text": "Rabbit holes. A nose twitches in one, then vanishes.",
             "night": "Rabbit holes, very quiet. Everyone is tucked up asleep."},
            {"id": "ring", "at": [rx, ry], "r": 26, "stand": [rx, ry + 22], "face": "up",
             "text": "A fairy ring of white flowers. Best not to step inside. You make a wish from the edge, just in case.",
             "night": "The fairy ring is glowing! Tiny lights dance round and round, then wink out the moment you look."},
            {"id": "toadhouse", "at": [tx + 10, ty + 12], "r": 13, "stand": [tx + 10, ty + 40], "face": "up",
             "text": "A toadstool with a round door and a window. Someone very small has hung up a curtain.",
             "night": "A light is on in the toadstool house. You hear the tiniest kettle whistle."},
            {"id": "fairystump", "at": [sx + 11, sy + 10], "r": 13, "stand": [sx + 11, sy + 34], "face": "up",
             "text": "An old stump with a fairy door. You knock, very gently. No answer, but the doormat is new."},
            {"id": "hedge", "at": [440, MD.HEDGE[1] - 16], "r": 24, "stand": [430, MD.HEDGE[1] + 14], "face": "up",
             "text": "A hawthorn hedge, frothy with blossom. Blackbirds are nesting in it."},
            {"id": "swing", "at": [ox + 17, ob - 12], "r": 13, "stand": [ox + 17, ob + 8], "face": "up",
             "text": "A rope swing on the big oak. You have a go. Wheee!"},
        ],
        "butterflies": BUTTERFLIES_MEADOW,
        "glimmer": [[20, 60, 570, 290, ["#fff8d0", "#ffe08a"], 16], [400, 320, 570, 520, ["#fff4c4", "#ffe08a"], 10],
                    [rx - 40, ry - 30, rx + 40, ry + 20, ["#f4e6ff", "#ffffff"], 8], [20, 560, 570, 780, ["#ffffff", "#fff4c4"], 10]],
        "exits": [{"box": [rd - 12, 0, rd + 12, 30], "to": "town", "entry": "south", "name": "Bramblebrook"}],
        "entries": {"north": {"witch": [rd, 56], "pup": [rd + 12, 52], "dir": "down"},
                    "start": {"witch": [rd, 56], "pup": [rd + 12, 52], "dir": "down"}},
    }
    free = write(out, "meadow", ground, sprites, zone)
    for k, r in zone["rescues"].items():
        assert free(r["stand"]), f"meadow: {k} stand {r['stand']} is blocked"


def ridge_ground(water, spring):
    wet = water | spring

    def solid(x, y):
        xi, yi = int(x), int(y)
        west = RG.ENTRY_Y - 14 <= y <= RG.ENTRY_Y + 14       # the trail back down to Lakeside
        if (x < RG.WALK_SIDE and not west) or x > RG.W - RG.WALK_SIDE or y > RG.WALK_BOTTOM:
            return True
        if y < RG.cliff_foot(xi) + 6 or x > RG.drop_edge(yi) - 4:
            return True
        return any((xi + dx, yi + dy) in wet for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


BUTTERFLIES_RIDGE = [
    [200, 300, 30, 14, .4, 0, "#e6f0ff", "#8fb3e8"], [120, 470, 26, 12, .45, 2, "#ffffff", "#c8d8f0"],
    [300, 300, 30, 14, .42, 4, "#fff3b0", "#f2c94c"], [420, 420, 30, 14, .44, 1.2, "#e6f0ff", "#8fb3e8"],
    [140, 680, 26, 12, .46, 3.1, "#ffffff", "#c8d8f0"], [330, 600, 30, 14, .42, 5.2, "#fff3b0", "#f2c94c"],
    [480, 720, 28, 12, .4, 2.4, "#e6f0ff", "#8fb3e8"],
]


def ridge(out):
    ground, sprites, props, blockers, extra = RG.build()
    sprites.update(critter_sprites("goat", "redpanda", "treats"))
    tarn = extra["tarn"]
    grid = walk_grid(RG.W, RG.H, blockers, ridge_ground(extra["water"] | tarn, extra["spring"]))
    bx, by = extra["bough"]
    px, pb = RG.PINE
    ledges = [list(p) for p in extra["ledges"]]
    gx, gy = ledges[-1]
    sx, sy, srx, sry = RG.SPRING
    fx0, fx1, ftop, ffoot = RG.FALLS
    cx, cy = RG.CAIRN
    tx, ty, trx, try_ = RG.TARN
    smx, smb = RG.SNOWMAN
    tlx, tlb = RG.TELESCOPE
    hx, hy = RG.HUT
    hut_door = [hx + 49, hy + 74]
    kx, ky = RG.CAVE
    mouth = [kx + 44, ky + 61]
    dx_, dy_ = RG.DEWBERRY
    mx, my = RG.TRAILMAP
    ice = (236, 244, 252)
    zone = {
        "id": "ridge", "name": "Mistpine Ridge", "title": "granite cliffs, a waterfall<br>and pines up in the mist",
        "size": [RG.W, RG.H], "screen": [RG.SW, RG.SH_], "areas": RG.AREAS,
        "cell": CELL, "grid": grid, "props": props,
        "pond": {"glints": glints(ground, extra["water"], 90, 23) + glints(ground, tarn, 60, 25)
                 + glints(ground, extra["spring"], 20, 24, (RG.HOT[2], RG.HOT[3])),
                 "centre": [RG.POOL[0], RG.POOL[1]]},
        "water": water_grid(RG.W, RG.H, [("r", extra["water"]), ("l", tarn)]),
        "falls": [fx0, fx1, ftop, ffoot],
        "steam": extra["steam"],
        "mist": True,
        "rescues": {
            "goat": {"ledges": ledges, "at": [ledges[0][0], ledges[0][1] - 10], "stand": [gx + 14, gy + 4], "face": "up", "r": 24},
            # (steps: where it sits on each lower bough, coming down: rescues.js)
            "redpanda": {"bough": [bx, by], "steps": [list(p) for p in extra["steps"]], "foot": [px - 8, pb + 4], "trunk": [px, pb], "at": [bx, by - 10],
                         "stand": [px - 10, pb + 50], "face": "up", "r": 22},
        },
        "spots": [
            {"id": "sign_w", "at": [RG.SIGN_W[0], RG.SIGN_W[1] - 8], "r": 11, "stand": [RG.SIGN_W[0] + 16, RG.SIGN_W[1] + 6],
             "face": "left", "text": "West: Lakeside, and the way home."},
            {"id": "trailmap", "at": [mx + 17, my + 18], "r": 18, "stand": [mx + 17, my + 50], "face": "up",
             "text": "A trail map, hand-drawn. Falls to the north, a tarn up in the snow, the lookout east, and the ranger's hut down south. Someone has drawn a tiny goat on the rocks."},
            {"id": "falls", "at": [(fx0 + fx1) // 2, ftop + 40], "r": 26, "stand": [128, 200], "face": "up",
             "text": "The falls roar, cold and silver. The spray hangs little rainbows in the air.",
             "night": "The falls are silver in the moonlight. You can hear them long before you see them."},
            {"id": "bench", "at": [RG.BENCH[0] + 8, RG.BENCH[1] + 2], "r": 12, "stand": [RG.BENCH[0] + 8, RG.BENCH[1] + 15],
             "face": "up", "text": "A bench facing the falls. Very good for sitting and doing nothing at all."},
            {"id": "cairn", "at": [cx, cy - 10], "r": 12, "stand": [cx, cy + 14], "face": "up",
             "text": "A cairn. Every walker adds a stone. You find a little flat one and add it to the top."},
            {"id": "tarn", "at": [tx, ty], "r": 40, "stand": [tx - 40, ty + try_ + 14], "face": "up",
             "text": "Snowcap Tarn, so clear you can see the pebbles on the bottom. Ice tinkles round the edges.",
             "night": "The tarn is perfectly still. There's a whole second sky of stars in it."},
            {"id": "snowman", "at": [smx, smb - 14], "r": 12, "stand": [smx + 18, smb + 4], "face": "left",
             "text": "Someone built a snowman up here, with a carrot nose and a red scarf. You straighten the scarf for it."},
            {"id": "telescope", "at": [tlx, tlb - 14], "r": 12, "stand": [tlx - 16, tlb + 6], "face": "right",
             "text": "You peek through the telescope. Way down in the valley, a river, and treetops, and a hawk circling. Is that the windmill, far off?",
             "night": "The telescope is full of stars. You find the little one that always comes out first."},
            {"id": "lookout", "at": [RG.DROP[2] + 24, (RG.DROP[0] + RG.DROP[1]) // 2 - 30], "r": 30, "stand": [tlx - 16, tlb + 26],
             "face": "right", "text": "Lookout Point. The whole valley spread out below, soft with mist. You stay a while."},
            {"id": "hut", "at": [hx + 34, hy + 50], "r": 24, "stand": [hut_door[0], hut_door[1] + 10], "face": "up",
             "text": "The ranger's hut. A note on the door: Out on the trails, back by supper. Kettle's on the stove.",
             "night": "Lamplight in the ranger's window. Someone inside is humming."},
            {"id": "honey", "at": [hx + 36, hy + 64], "r": 8, "stand": [hx + 36, hy + 84], "face": "up", "daily": True,
             "give": ["honey", 1], "text": "Jars of mountain honey on the step, with a note: For walkers. Take one!",
             "after": "Just one jar a day, the note says. Fair's fair."},
            {"id": "firepit", "at": [hx + 17, hy + 76 + 26 + 6], "r": 12, "stand": [hx + 17, hy + 76 + 26 + 22], "face": "up",
             "text": "A ring of stones round last night's fire. The logs are still a little warm."},
            {"id": "spring", "at": [sx, sy], "r": 26, "stand": [sx, sy + sry + 14], "face": "up",
             "text": "A hot spring, steaming in the cold air. You dip your fingers in. Bliss."},
            {"id": "cave", "at": [mouth[0], mouth[1] - 14], "r": 18, "stand": [mouth[0] + 2, mouth[1] + 12], "face": "up",
             "text": "A little cave, cool and dripping. Someone has left a neat pile of pinecones just inside.",
             "night": "Tiny blue mushrooms glow all over the cave walls, like a sky full of stars."},
            {"id": "dewberry", "at": [dx_ + 17, dy_ + 10], "r": 16, "stand": [dx_ + 17, dy_ + 34], "face": "up", "daily": True,
             "give": ["dewberry", 2], "text": "Wild dewberries, dusty blue and sweet. You pick a couple.",
             "after": "You've had the ripe ones. More tomorrow."},
        ],
        "butterflies": BUTTERFLIES_RIDGE,
        "glimmer": [[20, 120, 380, 580, ["#eef6ff", "#cfe3f4"], 14], [380, 110, 570, 300, ["#ffffff", "#e6f2ff"], 16],
                    [20, 600, 200, 760, ["#bfe8ff", "#e6f8ff"], 8]],
        "exits": [{"box": [0, RG.ENTRY_Y - 14, 5, RG.ENTRY_Y + 14], "to": "lake", "entry": "east", "name": "Lakeside"}],
        "entries": {"west": {"witch": [22, RG.ENTRY_Y - 2], "pup": [14, RG.ENTRY_Y + 6], "dir": "side"},
                    "start": {"witch": [60, RG.ENTRY_Y - 4], "pup": [48, RG.ENTRY_Y + 2], "dir": "side"}},
    }
    zone["entries"]["west"]["flip"] = True
    zone["entries"]["start"]["flip"] = True
    cave = next(s for s in zone["spots"] if s["id"] == "cave")            # out of the mine, at the cave mouth (game/zone/mine.js)
    zone["entries"]["cave"] = {"witch": [cave["stand"][0], cave["stand"][1] + 5], "pup": [cave["stand"][0] - 12, cave["stand"][1] + 9], "dir": "down"}
    free = write(out, "ridge", ground, sprites, zone)
    for k, r in zone["rescues"].items():
        assert free(r["stand"]), f"ridge: {k} stand {r['stand']} is blocked"
    assert free(zone["rescues"]["redpanda"]["foot"]), "ridge: the pine's foot is blocked"


# ------------------------------------------------------------------ inside the farmhouse
def cabin(out):
    from world import cabin as CB
    ground, sprites, props, blockers, extra = CB.build()

    def solid(x, y):
        if x < CB.SIDE + 3 or x > CB.W - CB.SIDE - 3 or y < CB.FLOOR0 + 4:
            return True
        if CB.DIV - 3 <= y <= CB.FLOOR1 + 3:
            return not (CB.GAP[0] + 6 <= x <= CB.GAP[1] - 6)
        if y > CB.FRONT - 3:
            return not (CB.DOOR[0] + 5 <= x <= CB.DOOR[1] - 5) or y > CB.FRONT + 5
        return False
    grid = walk_grid(CB.W, CB.H, blockers, solid)
    door_x = (CB.DOOR[0] + CB.DOOR[1]) // 2
    by = CB.FLOOR0
    sp = lambda sid, at, r, stand, text, face="up", **kw: {"id": sid, "at": at, "r": r, "stand": stand, "face": face, "text": text, **kw}
    zone = {
        "id": "cabin", "name": "Home", "title": "your little farmhouse,<br>warm and quiet", "indoor": True,
        "size": [CB.W, CB.H], "screen": [CB.W, CB.H], "areas": [["Home"]],
        "areaBoxes": [[0, 0, CB.W, CB.DIV + 30, "The Back Room"], [0, CB.DIV + 30, CB.W, CB.H, "The Kitchen"]],
        "cell": CELL, "grid": grid, "props": props, "water": water_grid(CB.W, CB.H, []),
        "steam": extra["steam"],
        "spots": [
            sp("bed", [27, by + 8], 20, [50, by + 36], "Your bed, with the patchwork quilt. The pups think it's theirs.",
               night="Your bed, with the patchwork quilt. It's late; it looks very inviting."),
            sp("window", [81, CB.TOP + 20], 16, [81, by + 14], "The woods, the garden, and the sky.",
               night="Stars over the woods. Somewhere out there, an owl."),
            sp("books", [111, by - 14], 13, [111, by + 16], "Books about plants, books about animals, and one very well-read mystery."),
            sp("fire", [CB.W - CB.SIDE - 24, by - 8], 22, [CB.W - CB.SIDE - 24, by + 20], "The fire crackles. Warm toes, warm heart.", face="up"),
            sp("chair", [131, by + 18], 12, [131, by + 38], "The comfiest chair in the house. It has a you-shaped dip."),
            sp("chest", [27, by + 44], 13, [27, by + 62], "A chest of blankets that smell of lavender."),
            sp("photo", [129, CB.TOP + 15], 11, [115, by + 16], "The three of them, squished into one photo. Nobody was sitting still."),
            sp("clock", [108, CB.TOP + 12], 8, [108, by + 16], "Tick, tock. The clock keeps the same time as you do."),
            sp("painting", [55, CB.TOP + 14], 9, [56, by + 16], "A little painting of a great pink tree. There's no name on it."),
            sp("counter", [30, CB.FLOOR1 - 6], 18, [30, CB.FLOOR1 + 20], "A sink, a bread board, a bowl of lemons. Everything a kitchen needs."),
            sp("stove", [74, CB.FLOOR1 - 8], 14, [74, CB.FLOOR1 + 20], "The kettle's always warm.", face="up"),
            sp("dresser", [105, CB.FLOOR1 - 20], 14, [105, CB.FLOOR1 + 18], "Odd plates, all different, all lovely."),
            sp("bowls", [132, CB.FLOOR1 + 8], 11, [132, CB.FLOOR1 + 22], "The pups' bowls. Full, for now."),
            sp("table", [63, CB.FLOOR1 + 54], 16, [63, CB.FLOOR1 + 78], "A table for two, and a jug of wildflowers."),
            sp("coats", [72, CB.FRONT - 24], 10, [86, CB.FRONT - 12], "Your cardigan, a scarf, a sun hat, and your wellies."),
        ],
        "exits": [{"box": [CB.DOOR[0] + 4, CB.FRONT + 1, CB.DOOR[1] - 4, CB.FRONT + 8], "to": "home", "entry": "door", "name": "Outside"}],
        "entries": {"door": {"witch": [door_x, CB.FRONT - 9], "pup": [door_x + 14, CB.FRONT - 14], "dir": "up"},
                    "start": {"witch": [60, by + 30], "pup": [76, by + 34], "dir": "down"}},
        "beds": {"grey": [157, by + 41], "blonde": [175, by + 37], "cat": [80, by - 1]},
        "aquarium": {"at": [CB.TANK[0] + 17, CB.TANK[1] + 12], "r": 18, "stand": [CB.TANK[0] + 17, CB.TANK[1] + 42],
                     "water": [CB.TANK[0] + HS.TANK_WATER[0], CB.TANK[1] + HS.TANK_WATER[1], HS.TANK_WATER[2], HS.TANK_WATER[3]]},
        "pane": [74, CB.TOP + 9, 87, CB.TOP + 31, 80, CB.TOP + 20],       # the window's middle panes, where the rain runs
        # the walk cells each moving box takes up, freed once she unpacks it
        "boxes": {str(n): gate_cells(CB.W, CB.H, blockers, solid, [b]) for n, b in extra["boxes"].items()},
    }
    write(out, "cabin", ground, sprites, zone)


def flat(out):
    """Her flat in the city, where the story starts: no spots, no exits (the
    story moves her on)."""
    from world import flat as FL
    ground, sprites, props, blockers, extra = FL.build()

    def solid(x, y):
        if x < FL.SIDE + 3 or x > FL.W - FL.SIDE - 3 or y < FL.FLOOR0 + 4:
            return True
        if y > FL.FRONT - 3:
            return not (FL.DOOR[0] + 5 <= x <= FL.DOOR[1] - 5) or y > FL.FRONT + 3
        return False
    grid = walk_grid(FL.W, FL.H, blockers, solid)
    by = FL.FLOOR0
    zone = {
        "id": "flat", "name": "The City", "title": "", "indoor": True,
        "size": [FL.W, FL.H], "screen": [FL.W, FL.H], "areas": [["The City"]],
        "cell": CELL, "grid": grid, "props": props, "water": water_grid(FL.W, FL.H, []), "spots": [], "exits": [],
        "entries": {"start": {"witch": [88, by + 10], "pup": [127, by + 93], "dir": "up"}},     # the pups start in their basket (intro.js)
        "beds": {"cat": [70, extra["sill"][1] - 2], "grey": [127, by + 80], "blonde": [140, by + 82]},
        "pane": extra["pane"], "door": extra["door"], "kitchen": [143, by + 14],
    }
    write(out, "flat", ground, sprites, zone)


def intro(out):
    """The drive north for the story (its layers and her car), and the flat."""
    from world import drive as DR
    os.makedirs(os.path.join(out, "intro"), exist_ok=True)
    imgs, info = DR.build()
    for n in ("sky", "far", "mid", "road", "fore"):
        imgs[n].save(os.path.join(out, "intro", n + ".png"), optimize=True)
    atlas, rects = pack({n: imgs[n] for n in ("car0", "car1", "car_parked")}, 256)
    atlas.save(os.path.join(out, "intro", "car.png"), optimize=True)
    info.update({"cars": rects, "midW": imgs["mid"].width, "farW": imgs["far"].width, "roadW": imgs["road"].width,
                 "farH": imgs["far"].height, "midH": imgs["mid"].height, "roadH": imgs["road"].height})
    with open(os.path.join(out, "intro", "intro.json"), "w") as f:
        json.dump(info, f, separators=(",", ":"))
    print("intro:", {n: im.size for n, im in imgs.items()})
    flat(out)


def main(out):
    os.makedirs(os.path.join(out, "icons"), exist_ok=True)
    sizes = {}

    def save_icon(name, im, k=4):
        zoom(im, k).save(os.path.join(out, "icons", name + ".png"))
        sizes[name] = [im.width * k, im.height * k]
    for n in icons.NAMES:
        save_icon(n, icons.icon(n))
    for crop in K.CROPS:
        save_icon(crop, K.produce(crop))
        save_icon("seed_" + crop, K.seed_icon(crop))
    for n in FI.ORDER:
        save_icon("f_" + n, FI.sprite(n))
    for n in TK.NAMES:
        save_icon(n, TK.sprite(n))
    for n in LU.NAMES:
        save_icon(n, LU.sprite(n))
    from world import ranch_zone as RZ
    for who in RZ.NEWCOMERS:                                       # the friends a habitat calls, for the journal and the picker
        im = RZ.HB.animal(who) if who != "duckling" else RZ.HB.animal(who).crop((2, 0, 13, 8))
        save_icon("a_" + who, im, 3)
    for kind, im in RZ.thumbs().items():                           # each habitat, for the picker
        save_icon("hab_" + kind, im, 2)
    from world import minefriends as MF
    for n, im in MF.icons().items():                               # the friends from the mine, for the journal
        save_icon(n, im, 3)
    from world import everbloom as EB
    for n in range(6):                                             # the Everbloom at every stage, for its story
        save_icon(f"eb_{n}", EB.stage(n), 2)
    save_icon("eb_letter", EB.letter_tin(), 3)                    # the letter in its hollow
    from world import dormouse as DM
    for m in DM.MOODS:                                             # the dormouse's face, for his chats
        save_icon("dm_" + m, DM.sit(m), 4)
    save_icon("dm_curl", DM.curl(True), 3)                         # asleep in the roots, for the first morning's marker
    for n in DM.KEEPSAKES:                                         # Hazel's keepsakes, from his stash
        save_icon("ks_" + n, DM.keepsake(n))
    from world import gifts as GF
    for n, f in {**GF.ICONS, **GF.WORLD}.items():                 # the ranch friends' gifts, the fox's hole, the way-arrow
        save_icon(n, f())
    from world import bigbits as BB
    for n, f in BB.TOOLS.items():                                  # the close-up care screen's tools (its animals: bigexport.py)
        save_icon(n, f())
    from world import lostdogs as LD
    for n, f in {**LD.ICONS, **LD.WORLD}.items():                 # the neighbours' dogs, and what the pups dig and sniff out
        save_icon(n, f())
    from world import keepsakes as KS
    from world import brookfriends as BF
    for n, f in BF.ICONS.items():                                  # the otter pup's and the bridge pup's faces
        save_icon(n, f())
    from world import owl as OW
    for n, f in OW.ICONS.items():                                  # Nora's wing salve, for the owl
        save_icon(n, f())
    for n, f in KS.ICONS.items():                                  # what the neighbours give when their favours are done
        save_icon(n, f())
    from world import sprites as SP
    save_icon('bundle', SP.ICONS['bundle']())                     # the Everbloom's bundles (the sprites in that file aren't in the game)
    from world import mine as MI
    for n, f in MI.ICONS.items():                                  # ore and gems from the mine
        save_icon(n, f())
    from world import families as FM
    FM.export(out, save_icon)                                      # coats, the little ones, straw and the nest
    # the fish at 1x too, for the aquarium and the catch, drawn in the canvas
    atlas, rects = pack({n: FI.sprite(n) for n in FI.ORDER} | {n: TK.sprite(n) for n in ["castle", "kelp", "shell", "chest"]}, 256)
    atlas.save(os.path.join(out, "icons", "fish.png"), optimize=True)
    with open(os.path.join(out, "icons", "fish.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    with open(os.path.join(out, "icons", "sizes.json"), "w") as f:
        json.dump(sizes, f, separators=(",", ":"))
    whisperwood(out)
    home(out)
    town(out)
    lake(out)
    cove(out)
    meadow(out)
    ridge(out)
    cabin(out)
    intro(out)
    moonglade(out)


if __name__ == "__main__":
    main(sys.argv[1])
