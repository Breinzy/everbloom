"""The home zone for the game: Everbloom Ranch in its clearing (clearing.py),
woods all round, and a layer for every habitat in every patch she can clear.

    export(out, write)     writes zones/home/{ground,atlas}.png and zone.json,
                           and zones/home/hab_<kind>.png + .json, one a habitat

The game starts from the base map: every patch is woods. When she clears a
patch and picks what it becomes, the game loads that kind's layer and, for
that patch: draws its overlay onto the ground, takes the woods' props away,
adds the habitat's, and opens (or closes) the walk grid's cells. The friends
a habitat is for aren't painted in: each layer has slots where they live,
and the game draws a friend in its slot once it has come.

A layer is the difference between the base map and the map with that one
patch cleared, so it holds exactly what clearing changes and nothing else.
"""
import hashlib
import json
import math
import os
import random
from multiprocessing import Pool

import numpy as np
from PIL import Image

from pixel import render, zoom
from world import everbloom as EB, clearing as CL, habitats as HB, homestead as HS, crops as K, meadow as M
from world import newfriends as NF, critters as CR

W, H = CL.W, CL.H
OX = CL.OX
CELL, FEET = 3, 3
GW, GH = math.ceil(W / CELL), math.ceil(H / CELL)

# the friends a habitat calls, in the order they come
CALLS = {"glade": ["cottontail", "hoglet"], "pond": ["duckling", "capybara"], "pups": ["corgi", "dalmatian", "beagle", "husky", "shiba", "golden"],
         "paddock": ["alpaca", "kid"], "frost": ["seal", "penguin"], "sunny": ["sloth"], "grotto": []}
NEWCOMERS = [w for k in HB.KINDS for w in CALLS[k]]
MOODS = ("open", "closed", "teary", "joy")


# ------------------------------------------------------------------ props: names, sway, blockers
def digest(img):
    return hashlib.md5(img.tobytes() + bytes(str(img.size), "ascii")).hexdigest()[:10]


def name_of(p):
    return p.get("name") or "x" + digest(p["img"])


def runs(cols, gap=3):
    """Runs of True in cols, bridging gaps narrower than gap."""
    out, start, last = [], None, None
    for i, c in enumerate(cols):
        if not c:
            continue
        if start is None:
            start = i
        elif i - last > gap:
            out.append((start, last))
            start = i
        last = i
    if start is not None:
        out.append((start, last))
    return out


def blockers_of(p):
    """Where a prop stops her feet: its foot, read off its bottom rows (a
    tree's trunk, a fence's run, a kennel's front). Flat little things
    (flowers, toys, pebbles) don't stop her. Fences say what they want."""
    img, mode = p["img"], p.get("block")
    a = np.array(img)[..., 3] > 0
    h, w = a.shape
    if mode == "side":                                  # a fence's side: all the way down
        cols = a.any(axis=0)
        r = runs(cols)
        return [("rect", p["x"] + c0, p["base"] - (h - 6), p["x"] + c1, p["base"]) for c0, c1 in r]
    if mode is None and h < 12:
        return []
    out = []
    for c0, c1 in runs(a[max(0, h - 3):].any(axis=0)):
        x0, x1 = p["x"] + c0, p["x"] + c1
        if mode == "rect" or x1 - x0 > 28:
            out.append(("rect", x0, p["base"] - 3, x1, p["base"]))
        elif x1 - x0 >= 1:
            out.append(("ellipse", (x0 + x1) / 2, p["base"] - 1, max(1.5, (x1 - x0) / 2 - 1), 2))
    return out


def barn_back(b):
    """The barn stops her as far up as its roof does, and no further: there's
    grass behind it, and Wanderfield's gate is just off its left shoulder."""
    _, x0, _, x1, y1 = b
    line = [(641, 125), (660, 101), (695, 88), (731, 101), (749, 125)]
    out = []
    for x in range(int(x0), int(x1) + 1, 6):
        m = min(max(x + 3, line[0][0]), line[-1][0])
        top = next(ya + (yb - ya) * (m - xa) / (xb - xa) for (xa, ya), (xb, yb) in zip(line, line[1:]) if xa <= m <= xb)
        out.append(("rect", x, top + 4, min(x + 5, x1), y1))
    return out


def sway(p):
    """Trees, palms and pines sway and fade when she's behind them."""
    if p.get("block") or p.get("src") == "ranch":
        return
    img = p["img"]
    a = np.array(img)[..., 3] > 0
    h, w = a.shape
    if h < 30:
        return
    top = a[: int(h * .45)].any(axis=0).sum()
    bot = a[h - 3:].any(axis=0).sum()
    if top >= max(14, bot * 2.2):
        p.setdefault("wind", [h - 12, .9, 3.6])
        p["fade"] = True


def game_prop(p, name):
    g = {"sprite": name, "x": p["x"], "y": p["y"], "base": p["base"]}
    for k in ("wind", "fade", "petals"):
        if p.get(k):
            g[k] = p[k]
    if name == "house":
        g["night"] = "house_glow"
        g["glow"] = [[x + OX, y, r, a] for x, y, r, a in HS.HOUSE_GLOW]
    return g


# ------------------------------------------------------------------ the walk grid
def solid_fn(cleared, water):
    woods = [(b, CL.ORDER.index(k)) for k, b in CL.PATCHES.items() if k not in cleared]
    road_n = (OX + 288, OX + 312)
    lane = (CL.ROAD_X - 12, CL.ROAD_X + 12)
    field = (CL.FIELD[0] - 10, CL.FIELD[0] + 10)

    def solid(x, y):
        if x < 22 or x > W - 22:
            return True
        if y < max(60, CL.field_edge(x) + 5 if CL.WOOD[0] - 94 < x < CL.FIELD[0] + 106 else 0) and not ((road_n[0] <= x <= road_n[1] and y > 22) or (field[0] <= x <= field[1] and y > 22)):
            return True
        if y > CL.EDGE - 8 and not (lane[0] <= x <= lane[1]):
            return True
        for (x0, y0, x1, y1), s in woods:
            if x0 - 16 <= x <= x1 + 16 and y0 - 16 <= y <= y1 + 30 and CL.in_woods((x0, y0, x1, y1 + 14), s, x, y) > 3:
                return True
        xi, yi = int(x), int(y)
        return any((xi + dx, yi + dy) in water for dx in (-3, 0, 3) for dy in (-2, 0, 2))
    return solid


def walk_grid(blockers, solid):
    g = np.zeros((GH, GW), bool)
    for gy in range(GH):
        y = gy * CELL + CELL / 2
        for gx in range(GW):
            g[gy, gx] = solid(gx * CELL + CELL / 2, y)
    xs = np.arange(GW) * CELL + CELL / 2
    ys = np.arange(GH) * CELL + CELL / 2
    for b in blockers:
        if b[0] == "ellipse":
            _, cx, cy, rx, ry = b
            ax, ay = rx + FEET, ry + 1.5
            x0, x1, y0, y1 = cx - ax, cx + ax, cy - ay, cy + ay
        else:
            _, bx0, by0, bx1, by1 = b
            x0, x1, y0, y1 = bx0 - FEET, bx1 + FEET, by0 - 1, by1 + 1
        i0, i1 = max(0, int((x0 - CELL / 2) // CELL)), min(GW - 1, int((x1 - CELL / 2) // CELL) + 1)
        j0, j1 = max(0, int((y0 - CELL / 2) // CELL)), min(GH - 1, int((y1 - CELL / 2) // CELL) + 1)
        if i1 < i0 or j1 < j0:
            continue
        X, Y = np.meshgrid(xs[i0:i1 + 1], ys[j0:j1 + 1])
        if b[0] == "ellipse":
            m = ((X - cx) / ax) ** 2 + ((Y - cy) / ay) ** 2 <= 1
        else:
            m = (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
        g[j0:j1 + 1, i0:i1 + 1] |= m
    return g


def rows(g):
    return ["".join("1" if c else "0" for c in r) for r in g]


def reachable(g, start):
    """Cells she can walk to from start (BFS on the grid, 8 ways)."""
    seen = np.zeros_like(g)
    sx, sy = int(start[0] // CELL), int(start[1] // CELL)
    todo = [(sx, sy)]
    seen[sy, sx] = True
    while todo:
        x, y = todo.pop()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                nx, ny = x + dx, y + dy
                if 0 <= nx < GW and 0 <= ny < GH and not seen[ny, nx] and not g[ny, nx]:
                    seen[ny, nx] = True
                    todo.append((nx, ny))
    return seen


def free_near(g, x, y, r=10, seen=None):
    """The nearest walkable point to (x, y), within r cells (and one she can
    get to from the house, if seen is given)."""
    gx, gy = int(x // CELL), int(y // CELL)
    best = None
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            nx, ny = gx + dx, gy + dy
            if 0 <= nx < GW and 0 <= ny < GH and not g[ny, nx] and (seen is None or seen[ny, nx]):
                d = dx * dx + dy * dy * 1.6 - (dy > 0) * 2      # rather in front than behind
                if best is None or d < best[0]:
                    best = (d, nx, ny)
    return [best[1] * CELL + 1, best[2] * CELL + 1] if best else None


# ------------------------------------------------------------------ the base map
BASE = {}


def build(habitats):
    ground, props, old, water, placed = CL.layers(habitats, CL.GREEN_HOMES)
    for p in props:
        sway(p)
    blockers = [q for b in old for q in (barn_back(b) if b[:1] == ("rect",) and b[1] == HS.BARN[0] + 14 + OX else [b])]
    gate = {"brambles_s": [], "field": []}
    for p in props:
        if p.get("src") == "ranch":
            continue
        b = blockers_of(p)
        (gate[p["gate"]] if p.get("gate") else blockers).extend(b)
    return ground, props, blockers, gate, water, placed


def key(p):
    return (digest(p["img"]), p["x"], p["y"], p["base"])


def base():
    ground, props, blockers, gate, water, placed = build({})
    solid = solid_fn(set(), water)
    shut = walk_grid(blockers + gate["brambles_s"] + gate["field"], solid)
    ways = {g: [int(i) for i in np.flatnonzero(shut & ~walk_grid(blockers + [b for k, bs in gate.items() if k != g for b in bs], solid))] for g in gate}
    BASE.update(ground=np.array(ground), props=props, keys=[key(p) for p in props], grid=shut, water=water,
                placed=placed, img=ground, gate_cells=ways)
    return BASE


# ------------------------------------------------------------------ one habitat in one patch
def variant(job):
    k, kind = job
    ground, props, blockers, gate, water, _ = build({k: kind})
    g = np.array(ground)
    diff = (g != BASE["ground"]).any(axis=2)
    ys, xs = np.nonzero(diff)
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    ov = g[y0:y1, x0:x1].copy()
    ov[..., 3] = np.where(diff[y0:y1, x0:x1], 255, 0)
    overlay = Image.fromarray(ov, "RGBA")

    have = {}
    for i, kk in enumerate(BASE["keys"]):
        have.setdefault(kk, []).append(i)
    vkeys = {}
    for p in props:
        vkeys.setdefault(key(p), []).append(p)
    drop = [i for kk, idx in have.items() for i in idx[len(vkeys.get(kk, [])):]]
    added = []
    for kk, ps in vkeys.items():
        added += ps[len(have.get(kk, [])):]
    stray = [BASE["props"][i].get("patch") for i in drop if BASE["props"][i].get("patch") != k]
    assert not stray, f"{k}/{kind}: clearing it took away props it shouldn't: {stray[:5]}"

    grid = walk_grid(blockers + gate["brambles_s"] + gate["field"], solid_fn({k}, water))
    ch = grid != BASE["grid"]
    gys, gxs = np.nonzero(ch)
    gx0, gy0, gx1, gy1 = int(gxs.min()), int(gys.min()), int(gxs.max()) + 1, int(gys.max()) + 1
    cells = ["".join("." if not ch[y, x] else ("1" if grid[y, x] else "0") for x in range(gx0, gx1)) for y in range(gy0, gy1)]

    slots, keep = [], []
    for p in added:
        if p.get("who"):
            w, h = p["img"].size
            slots.append({"who": p["who"], "x": p["x"] + w // 2, "base": p["base"], "flip": bool(p.get("flipped")),
                          "pose": p.get("pose") or ("hammock" if p["who"] == "sloth" else None)})
        else:
            keep.append(p)
    reg = CL.region(k)
    seen = reachable(grid, START)
    for s in slots:
        st = free_near(grid, s["x"], s["base"] + 8, 18, seen)          # a friend in the water: the nearest bank
        assert st, f"{k}/{kind}: can't reach {s['who']} at {s['x']},{s['base']}"
        s["stand"] = st
    centre = [int(reg.cx), int(reg.cy)]
    assert seen[int(reg.cy // CELL), int(reg.cx // CELL)] or free_near(grid, *centre, 12), f"{k}/{kind}: can't reach the middle"
    # where tracks show, before a newcomer comes: on open ground in the habitat, by each slot
    return {"patch": k, "kind": kind, "overlay": overlay, "at": [x0, y0], "drop": sorted(drop), "props": keep,
            "grid": {"x": gx0, "y": gy0, "rows": cells}, "slots": slots, "centre": centre}


START = None


# ------------------------------------------------------------------ friends' sprites
def friend_sprites():
    """Every newcomer in every mood, facing right as drawn; the game flips
    them for a patch whose way in faces west."""
    out = {}
    for who in NEWCOMERS:
        for m in MOODS:
            if who == "duckling":
                out[f"nf_{who}_{m}"] = M.duck("duckling", MOODS.index(m) % 2)
            else:
                out[f"nf_{who}_{m}"] = HB.animal(who, m)
        if who == "capybara":
            for m in MOODS:
                img = HB.animal(who, m)
                img = img.crop((0, 0, img.width, img.height - 6))
                for x in range(img.width):
                    if img.getpixel((x, img.height - 1))[3]:
                        img.putpixel((x, img.height - 1), (214, 246, 240, 255) if x % 3 else (170, 226, 222, 255))
                out[f"nf_{who}_bath_{m}"] = img
    # paw prints and the like, for the signs before a newcomer comes
    out["tracks_paw"] = render(TRACKS["paw"], TRACK_PAL)
    out["tracks_hoof"] = render(TRACKS["hoof"], TRACK_PAL)
    out["tracks_flipper"] = render(TRACKS["flipper"], TRACK_PAL)
    out["tracks_webbed"] = render(TRACKS["webbed"], TRACK_PAL)
    out["tracks_claw"] = render(TRACKS["claw"], TRACK_PAL)
    out["tag"] = render(TAG, TAG_PAL)
    out["tag_night"] = render(TAG_NIGHT, TAG_PAL)
    # Hazel's dormouse, who lives in the Everbloom: every mood sitting up, asleep, scurrying, his nest and his door
    from world import dormouse as DM
    for m in DM.MOODS:
        out[f"dm_{m}"] = DM.sit(m)
    out["dm_curl"], out["dm_curl_out"] = DM.curl(), DM.curl(True)
    out["dm_run0"], out["dm_run1"] = DM.run(0), DM.run(1)
    out["dm_nest"], out["dm_door"], out["dm_z"] = DM.nest(), DM.door(), DM.zed()
    return out


TRACK_PAL = {"x": (92, 64, 52), "s": (226, 236, 244)}
TRACKS = {   # a few prints in a little wandering line, painted over whatever ground is there
    "paw": ["x.x.........", ".xx.....x.x.", "........xx..", "...x.x......", "....xx......"],
    "hoof": ["x.x.........", "x.x....x.x..", ".......x.x..", "..x.x.......", "..x.x.......", ],
    "flipper": ["xx.xx.......", ".xxx...xx.xx", "........xxx.", "..xx.xx.....", "...xxx......"],
    "webbed": ["x.x.x.......", ".xxx....x.x.x", "..x......xxx.", "..........x..", ],
    "claw": ["x.x.x.......", ".xxx...x.x.x", "........xxx.", "...x.x.x....", "....xxx....."],
}
for _k, _r in TRACKS.items():
    _w = max(len(r) for r in _r)
    TRACKS[_k] = [r.ljust(_w, ".") for r in _r]

# a "ready to clear" tag: a pink ribbon on a stake with a little hanging card
TAG = [
    "..pp.....",
    ".pPPp....",
    "..pPPp...",
    "..kpppkk.",
    "..k..kWWk",
    "..k..kWck",
    "..k..kWWk",
    "..k...kk.",
    "..k......",
    "..k......",
    ".kkk.....",
]
TAG_NIGHT = [   # the same, with a lantern glow on the card (clearing tonight)
    "..pp.....",
    ".pPPp....",
    "..pPPp...",
    "..kpppkk.",
    "..k..kYYk",
    "..k..kYyk",
    "..k..kYYk",
    "..k...kk.",
    "..k......",
    "..k......",
    ".kkk.....",
]
TAG_PAL = {"k": (92, 62, 50), "p": (214, 90, 140), "P": (255, 170, 205), "W": (255, 248, 236), "c": (214, 90, 140),
           "Y": (255, 226, 140), "y": (240, 160, 70)}


# ------------------------------------------------------------------ the zone
def spots(placed, gate_open_text):
    X = CL.ROAD_X
    hx, hb = HS.HIVE
    bx, by = HS.BERRY
    o = lambda p: [p[0] + OX, p[1]]

    def home_spot(sid, name, dx, dy, friend, text, home):
        x, y, w, h = placed[name]
        return {"id": sid, "at": [x + w // 2, y + h // 2], "r": max(14, min(24, max(w, h) // 2)),
                "stand": [x + w // 2 + dx, y + h + dy], "face": "up", "friend": friend, "text": text, "home": home}
    ss = (CL.SANCT_SIGN[0], CL.SANCT_SIGN[1])
    return [
        {"id": "door", "at": [HS.DOOR_X + OX, HS.GROUND_Y - 24], "r": 18, "stand": o(HS.DOOR_STAND), "face": "up",
         "go": {"to": "cabin", "entry": "door"}, "text": "Home sweet home."},
        {"id": "hive", "at": [hx + OX, hb - 12], "r": 15, "stand": [hx + OX, hb + 14], "face": "up", "daily": True,
         "give": ["honey", 1], "text": "Your own bees, humming away. A little honey for you.",
         "after": "The bees are busy. Come back tomorrow."},
        {"id": "berrybush", "at": [bx + 17 + OX, by + 10], "r": 17, "stand": [bx + 17 + OX, by + 30], "face": "up", "daily": True,
         "give": ["berries", 2], "prop": "berrybush", "text": "Two handfuls of berries.", "after": "Picked clean. More tomorrow."},
        {"id": "petbed", "at": [HS.PET_BED[0] + 12 + OX, HS.PET_BED[1] + 4], "r": 14, "stand": [HS.PET_BED[0] + 12 + OX, HS.PET_BED[1] + 18],
         "face": "up", "text": "Your pup's favourite bed. Still warm."},
        {"id": "barn", "at": [HS.BARN_DOOR[0] + OX, HS.BARN_Y - 26], "r": 26, "stand": [HS.BARN_DOOR[0] + OX, HS.BARN_Y + 12], "face": "up",
         "text": "The big red barn. Sweet hay up in the loft, and room for every friend who needs one."},
        {"id": "haystack", "at": [HS.HAY[0] + 20 + OX, HS.HAY[1] + 12], "r": 18, "stand": [HS.HAY[0] + 20 + OX, HS.HAY[1] + 36],
         "face": "up", "text": "Fresh hay, stacked and ready. It smells like summer."},
        {"id": "trough", "at": [HS.TROUGH[0] + 14 + OX, HS.TROUGH[1] + 6], "r": 15, "stand": [HS.TROUGH[0] + 14 + OX, HS.TROUGH[1] + 24],
         "face": "up", "text": "Cool clean water in the trough, for whoever comes to stay."},
        {"id": "shelter", "at": [HS.SHELTER[0] + 23 + OX, HS.SHELTER[1] + 18], "r": 22,
         "stand": [HS.SHELTER[0] + 23 + OX, HS.SHELTER[1] + 46], "face": "up", "friend": "fawn",
         "text": "A snug shelter with fresh straw. Just right for a fawn who needs somewhere safe.",
         "home": "The fawn's favourite place to curl up, out of the wind."},
        {"id": "sanct_sign", "at": [ss[0] + 25, ss[1] + 10], "r": 18, "stand": [ss[0] + 25, ss[1] + 44], "face": "up",
         "text": "The sanctuary. Every friend you rescue gets a home here, made just for them."},
        {"id": "green_tree", "at": [CL.GREEN_TREE[0], CL.GREEN_TREE[1] - 30], "r": 22, "stand": [CL.GREEN_TREE[0] + 2, CL.GREEN_TREE[1] + 18],
         "face": "up", "text": "An old stump, wider than a cartwheel, with a faded ribbon tied round it. One tiny green shoot pokes out of the middle."},
        home_spot("den", "den", 0, 18, "fox", "A cosy den, dug just the right size for a little fox. Nobody lives here yet.",
                  "The fox kit's den. Its basket is right outside, for sunny naps."),
        home_spot("hutch", "hutch", -4, 10, "bunny", "A hutch with soft hay and a little ramp. Waiting for a bunny to call it home.",
                  "The bunny's hutch. It thumps a hello."),
        home_spot("hedgehog_house", "hedgehog", 0, 10, "hedgehog", "A heap of autumn leaves with a tiny door. Perfect for a hedgehog.",
                  "Snuffles and snores from inside the leaves."),
        home_spot("owlbox", "owl", 0, 10, "owl", "A nest box up high, somewhere quiet for an owl to sleep the day away.",
                  "Two round eyes blink at you from the nest box."),
        home_spot("perch", "perch", 0, 10, "redpanda", "A lookout with a hammock. A red panda would love it up here.",
                  "The red panda is fast asleep in the hammock."),
        {"id": "arch", "at": [CL.ARCH[0] + 46, CL.ARCH[1] + 30], "r": 22, "stand": [X, CL.ARCH[1] + 78], "face": "up",
         "text": "Everbloom Ranch. Home."},
        {"id": "pond", "at": o(HS.POND[:2]), "r": 40, "stand": [HS.POND[0] - 24 + OX, HS.POND[1] + 38], "face": "up",
         "text": "Lily pads and tiny fish. Very peaceful."},
        {"id": "sign_s", "at": [CL.SIGN_S[0], CL.SIGN_S[1] - 8], "r": 11, "stand": [CL.SIGN_S[0] - 22, CL.SIGN_S[1] - 6],
         "face": "right", "text": "South: Bramblebrook. Brambles block the way, for now.", "open": gate_open_text},
        {"id": "brambles_s", "at": [X, CL.BRAMBLE_Y + 12], "r": 24, "stand": [X, CL.BRAMBLE_Y - 10], "face": "up",
         "text": "Thorny brambles, far too thick to push through. Something small might find a way…"},
    ]


def patch_meta(k, g, props=(), water=frozenset()):
    """What the game needs to know about a patch before it's cleared: its
    box, who it touches, which way it faces, where its tag stands and where
    she stands to read it."""
    reg = CL.region(k)
    pts = CL.TRAILS[k][:-1] + [reg.at(1.1, 0)]
    (ax, ay), (bx, by) = pts[-2], pts[-1]
    L = math.hypot(bx - ax, by - ay)
    pts.append((bx + (bx - ax) / L * 40, by + (by - ay) / L * 40))     # on into the trees, if the trail stops short
    # the trail in from the green, every 2 px, until the woods stop her
    walk = []
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(bx - ax, by - ay) // 2))
        walk += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n) for i in range(n)]
    end = next(i for i, (x, y) in enumerate(walk) if g[int(y // CELL), int(x // CELL)])
    # the tag goes just past that, unless a tree in front would hide it: then back along the trail till it shows
    j = min(end + 3, len(walk) - 1)
    while j > 8 and hidden(walk[j], props):
        j -= 1
    tag = [int(walk[j][0]), int(walk[j][1])]
    i = min(j - 6, end - 1)                                             # she stands a little short of it
    while i > 0 and g[int(walk[i][1] // CELL), int(walk[i][0] // CELL)]:
        i -= 1
    stand = [int(walk[i][0]), int(walk[i][1])]
    return {"box": list(CL.PATCHES[k]), "touch": CL.TOUCH[k], "face": CL.FACE[k], "tag": tag, "stand": stand,
            "centre": [int(reg.cx), int(reg.cy)], "order": CL.ORDER.index(k), "peek": peek_of(k, walk, end, props, water)}


def coverage(x, y, props, woods):
    """How much of a little friend standing at x, y (foot) is hidden by the
    woods in front of it (woods=True), or overlaps anything that isn't woods,
    in front or behind (woods=False): a fence post, a lamp, a treehouse. 0 to 1."""
    pts = [(px, py) for py in range(int(y) - 13, int(y) + 1, 2) for px in range(int(x) - 7, int(x) + 8, 2)]
    hit = set()
    for p in props:
        tree = bool(p.get("patch") or p.get("src") == "edge")
        if woods and (not tree or p["base"] <= y) or not woods and tree:
            continue
        im, px0, py0 = p["img"], p["x"], p["y"]
        if px0 > x + 8 or px0 + im.width < x - 8 or py0 > y or py0 + im.height < y - 14:
            continue
        a = im.getchannel("A")
        for i, (u, v) in enumerate(pts):
            if i not in hit and 0 <= u - px0 < im.width and 0 <= v - py0 < im.height and a.getpixel((u - px0, v - py0)) > 100:
                hit.add(i)
    return len(hit) / len(pts)


def peek_of(k, walk, end, props, water):
    """Where a visitor peeks out of the woods by this trail: a step to one
    side, partly hidden by the trees in front, clear of anything else."""
    (ax, ay), (bx, by) = walk[max(0, end - 6)], walk[end]
    L = math.hypot(bx - ax, by - ay) or 1
    ux, uy = (bx - ax) / L, (by - ay) / L
    best = None
    for i in range(max(0, end - 16), min(len(walk), end + 40), 2):
        for d in list(range(10, 52, 3)) + list(range(-10, -52, -3)):
            x, y = walk[i][0] - uy * d, walk[i][1] + ux * d
            if any((int(x) + dx, int(y) + dy) in water for dx in (-6, 0, 6) for dy in (-3, 0, 3)):
                continue
            if coverage(x, y, props, False) > 0:
                continue
            f = coverage(x, y, props, True)
            if not .08 <= f <= .5:
                continue
            score = abs(f - .3) + abs(d) / 120 + abs(i - end) / 90
            if best is None or score < best[0]:
                best = (score, [int(x), int(y)])
    if best is None:                                    # nothing beside the trail (a den in the way): by the patch's nearest trees
        tx, ty = walk[end]
        trees = [p for p in props if p.get("patch") == k]
        t = min(trees, key=lambda p: math.hypot(p["x"] + p["img"].width / 2 - tx, p["base"] - ty))
        ex, ey = t["x"] + t["img"].width / 2, t["base"]
        for dx in range(-60, 61, 3):
            for dy in range(-45, 46, 3):
                x, y = ex + dx, ey + dy
                if any((int(x) + a, int(y) + b) in water for a in (-6, 0, 6) for b in (-3, 0, 3)):
                    continue
                if coverage(x, y, props, False) > 0:
                    continue
                f = coverage(x, y, props, True)
                if not .08 <= f <= .5:
                    continue
                score = abs(f - .3) + math.hypot(dx, dy) / 90
                if best is None or score < best[0]:
                    best = (score, [int(x), int(y)])
    return best[1] if best else None


def hidden(at, props):
    """Would a prop drawn in front cover the tag (9 by 11, foot at at) here?"""
    tx, ty = int(at[0]), int(at[1])
    for p in props:
        if p["base"] <= ty:
            continue
        im, px, py = p["img"], p["x"], p["y"]
        if px > tx + 4 or px + im.width <= tx - 4 or py > ty or py + im.height <= ty - 10:
            continue
        a = im.getchannel("A")
        for y in range(ty - 10, ty + 1, 2):
            for x in range(tx - 3, tx + 4, 2):
                if 0 <= x - px < im.width and 0 <= y - py < im.height and a.getpixel((x - px, y - py)) > 100:
                    return True
    return False


def export(out, write, pack, glints, water_grid, butterflies, layers=True):
    global START
    d = os.path.join(out, "zones", "home")
    os.makedirs(d, exist_ok=True)
    b = base()
    ground, props, grid = b["img"], b["props"], b["grid"]
    START = [HS.DOOR_STAND[0] + OX, HS.DOOR_STAND[1]]
    sprites, names = {}, []
    for p in props:
        n = name_of(p)
        if n in sprites and sprites[n].tobytes() != p["img"].tobytes():
            n = n + "_" + digest(p["img"])[:4]
        sprites.setdefault(n, p["img"])
        names.append(n)
    # what the old ranch map draws besides its props: beds, crops, the fox kit and its basket, the house's glow…
    _, hs_sprites, _, _, _ = HS.build()
    for n, im in hs_sprites.items():
        sprites.setdefault(n, im)
    # the base map's friends, as before (the bunny, hedgehog, red panda at their homes)
    from world.zone_export import critter_sprites
    sprites.update(critter_sprites("bunny", "hedgehog", "redpanda"))
    sprites.update(friend_sprites())
    pl = b["placed"]
    kx, ky = HS.CAULDRON
    beds = [{"at": [x + OX, y], "stand": [x + OX + K.PW // 2, y + K.PH + 5]} for x, y in HS.BEDS]
    hx, hb = HS.HIVE
    X = CL.ROAD_X
    gmeta = {k: patch_meta(k, grid, props, b["water"]) for k in CL.ORDER}
    zone = {
        "id": "home", "name": "Everbloom Ranch", "title": "your farmhouse, the barn,<br>and a home for every friend",
        "size": [W, H], "screen": [HS.SW, HS.SH_],
        "areas": [["The Woods", "The Ranch House", "Bee Meadow", "The Barn", "The Woods"],
                  ["The Woods", "The Garden", "The Sanctuary", "Lily Pond", "The Woods"]],
        "areaBoxes": [[OX, 0, OX + 280, 245, "The Ranch House"], [OX, 245, OX + 190, 600, "The Garden"],
                      [OX + 280, 0, OX + 394, 262, "Bee Meadow"], [OX + 394, 0, 800, 380, "The Barn"],
                      [620, 380, 800, 600, "Lily Pond"], [300, 262, 620, 600, "The Sanctuary"],
                      [CL.ROAD_X - 60, 600, CL.ROAD_X + 60, H, "The Lane"]],
        "cell": CELL, "grid": rows(grid), "props": [game_prop(p, n) for p, n in zip(props, names)],
        "pond": {"glints": glints(ground, b["water"], 70, 9), "centre": [HS.POND[0] + OX, HS.POND[1]]},
        "water": water_grid(W, H, [("p", b["water"])]),
        "hive": [hx + OX, hb - 16],
        "farm": {"beds": beds, "open": HS.OPEN, "order": HS.ORDER, "size": [K.PW, K.PH], "plant": list(K.PLANT_AT),
                 "field": [HS.FIELD[0] + OX, HS.FIELD[1], HS.FIELD[2] + OX, HS.FIELD[3]]},
        "cauldron": {"at": [kx + 10 + OX, ky + 6], "r": 16, "stand": [kx + 9 + OX, ky + 30], "bubble": [kx + 10 + OX, ky + 3]},
        "basket": [pl["den"][0] + 13, pl["den"][1] + 31],
        "spots": spots(pl, "South: Bramblebrook, the little town by the brook."),
        "butterflies": butterflies,
        "glimmer": [[300 + OX, 60, 410 + OX, 250, ["#fff8d0", "#ffe08a"], 10], [360, 400, 620, 540, ["#fff8d0", "#ffd6e8"], 8]],
        "exits": [{"box": [276 + OX, 0, 324 + OX, 52], "to": "whisperwood", "entry": "south", "name": "Whisperwood"},
                  {"box": [X - 18, H - 5, X + 18, H], "to": "town", "entry": "north", "name": "Bramblebrook"},
                  {"box": [CL.FIELD[0] - 14, 0, CL.FIELD[0] + 14, 44], "to": "wanderfield", "entry": "gate", "name": "Wanderfield"}],
        "gates": [{"id": "brambles_s", "needs": "fox", "props": ["bramble_s0", "bramble_s1"], "spot": "sign_s",
                   "cells": b["gate_cells"]["brambles_s"]},
                  {"id": "field_gate", "needs": "field", "props": ["fieldshut"], "cells": b["gate_cells"]["field"]}],
        "entries": {"north": {"witch": [CL.WOOD[0], CL.WOOD[1] + 16], "pup": [CL.WOOD[0] - 14, CL.WOOD[1] + 12], "dir": "down"},
                    "field": {"witch": [CL.FIELD[0], CL.FIELD[1] + 16], "pup": [CL.FIELD[0] - 14, CL.FIELD[1] + 12], "dir": "down"},
                    "south": {"witch": [X, H - 20], "pup": [X + 8, H - 26], "dir": "up"},
                    "start": {"witch": START, "pup": [HS.DOOR_X + 22 + OX, HS.DOOR_STAND[1] + 2], "dir": "down"},
                    "door": {"witch": START, "pup": [HS.DOOR_X + 22 + OX, HS.DOOR_STAND[1] + 2], "dir": "down"}},
        "homes": {"bunny": [pl["hutch"][0] + 32, pl["hutch"][1] + 40], "hedgehog": [pl["hedgehog"][0] + 30, pl["hedgehog"][1] + 27],
                  "redpanda": [pl["perch"][0] + 20, pl["perch"][1] + 6]},
        "patches": gmeta,
        "edge": CL.EDGE,
    }
    # the Everbloom: the game swaps the green's tree for the stage she has grown it to
    gi = next(i for i, p in enumerate(props) if p.get("name") == "green_tree")
    gx, gb = CL.GREEN_TREE
    stages = []
    for n in range(6):
        im = EB.stage(n)
        x, y = gx - im.width // 2, gb - im.height + 1
        sprites[f"everbloom_{n}"] = im
        cells = walk_grid(blockers_of({"img": im, "x": x, "base": gb}), lambda x, y: False)
        st = {"sprite": f"everbloom_{n}", "x": x, "y": y, "base": gb,
              "cells": [[int(i), int(j)] for j, i in zip(*np.nonzero(cells))]}
        bend = {1: 24, 2: 36, 3: im.height - 38, 4: im.height - 36, 5: im.height - 46}.get(n)
        if bend:
            st["wind"] = [bend, .5 if n < 4 else .6, 3.8 if n < 4 else 4.6]
        if n >= 2:
            st["fade"] = True
        if n >= 3:
            st["petals"] = ["#%02x%02x%02x" % c for c in (EB.PINK[0], EB.PINK[1], (255, 250, 252))]
        if hasattr(im, "lanterns"):
            st["lanterns"] = [[x + a, y + c] for a, c in im.lanterns]
        if hasattr(im, "hollow"):
            st["hollow"] = [x + im.hollow[0], y + im.hollow[1]]
        stages.append(st)
    zone["everbloom"] = {"prop": gi, "stages": stages}
    free = write(out, "home", ground, sprites, zone)
    for bd in beds:
        assert free(bd["stand"]), f"bed stand {bd['stand']} is blocked"
    assert free(zone["cauldron"]["stand"])
    for k, m in gmeta.items():
        assert m["stand"] and m["tag"] and free(m["stand"]), f"patch {k}: no way to its tag {m}"
    seen = reachable(grid, START)
    for s in zone["spots"]:
        if s["id"] != "brambles_s":
            st = s["stand"]
            assert seen[int(st[1] // CELL), int(st[0] // CELL)], f"spot {s['id']} can't be reached"

    if not layers:                               # only the base map: nothing in the woods has changed
        return zone
    # ---------------------------------------------------------------- the habitat layers
    jobs = [(k, kind) for kind in HB.KINDS for k in CL.ORDER]
    with Pool(4) as pool:
        res = pool.map(variant, jobs)
    for kind in HB.KINDS:
        mine = [r for r in res if r["kind"] == kind]
        sheet = {}
        layer = {"kind": kind, "patches": {}}
        for r in mine:
            sheet["ov_" + r["patch"]] = r["overlay"]
            ps = []
            for p in r["props"]:
                n = "h" + digest(p["img"])
                sheet.setdefault(n, p["img"])
                ps.append(game_prop(p, n))
            layer["patches"][r["patch"]] = {"at": r["at"], "drop": r["drop"], "props": ps, "grid": r["grid"],
                                            "slots": r["slots"], "centre": r["centre"]}
        atlas, rects = pack(sheet, 1024)
        for r in mine:
            layer["patches"][r["patch"]]["overlay"] = rects.pop("ov_" + r["patch"])
        layer["sprites"] = rects
        atlas.save(os.path.join(d, f"hab_{kind}.png"), optimize=True)
        with open(os.path.join(d, f"hab_{kind}.json"), "w") as f:
            json.dump(layer, f, separators=(",", ":"))
        print(f"  hab_{kind}: sheet {atlas.size}, {len(rects)} sprites, "
              f"{sum(len(p['slots']) for p in layer['patches'].values())} slots")
    from world import islanders                  # and somewhere in them for the four from Coconut Island
    islanders.slots(d)
    return zone


def thumbs():
    """A picture of each habitat for the picker: the middle of one painted
    into the west woods, at 1x, with nobody in it yet."""
    out = {}
    k = "w2"
    reg = CL.region(k)
    for kind in HB.KINDS:
        ground, props, _, _, _ = CL.layers({k: kind}, CL.GREEN_HOMES)
        img = ground.copy()
        for p in sorted(props, key=lambda p: p["base"]):
            if not p.get("who") and p["x"] >= 0 and p["y"] >= 0:     # the place, not who'll live there
                img.alpha_composite(p["img"], (p["x"], p["y"]))
        cx, cy = int(reg.cx), int(reg.cy)
        out[kind] = img.crop((cx - 56, cy - 46, cx + 56, cy + 46))
    return out
