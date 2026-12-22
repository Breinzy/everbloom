"""Draft: Everbloom Ranch in a clearing that grows. The farmhouse, garden,
bee meadow and barn on top, and below them one sanctuary meadow round a
loop path, with the friends' homes along it. Woods close in all round. Each
patch of woods can be cleared, in whatever order she likes, as long as it
touches open ground, so the clearing spreads out as one place and she
chooses which way it grows. She turns each cleared patch into the habitat
she picks (habitats.py): a woodland glade, a lily pond, a pup yard, a
paddock, a frost pool or a sunny grove, with a footpath from the green.

Five screens wide, about two tall (975 x 880). The old ranch map is the
middle three screens; the road south runs down a lane through the woods to
the ranch arch and on to Bramblebrook.

    build(habitats, homes) -> ground, props        (draft: no blockers yet)
    compose(habitats, homes) -> the whole map as one image

python3 -m world.clearing out.png [patch=kind,patch=kind,...]
"""
import math
import random

from PIL import Image

from pixel import render
from world import forest as F, ranch as R, homestead as HS, habitats as HB, everbloom as EB
from world.paint import rgba, shade, mix

W, H = 975, 880
OX = 195                                   # the old ranch map's left edge, in this map
ROAD_X = OX + HS.ROAD_X                    # 489
EDGE = 836                                 # the forest along the bottom starts here

# the woods she can clear: x0, y0, x1, y1
PATCHES = {
    "w1": (10, 48, 200, 300), "w2": (10, 300, 214, 560), "w3": (10, 560, 300, EDGE),
    "e1": (780, 48, 965, 300), "e2": (780, 300, 965, 560), "e3": (676, 560, 965, EDGE),
    "s1": (300, 600, ROAD_X - 44, EDGE), "s2": (ROAD_X + 44, 600, 676, EDGE),
}
ORDER = ["w1", "w2", "w3", "s1", "s2", "e3", "e2", "e1"]
# which patches touch which: a patch can be cleared once one of these (or the start) is open
TOUCH = {"w1": ["start", "w2"], "w2": ["start", "w1", "w3"], "w3": ["w2", "s1"], "s1": ["start", "w3"],
         "s2": ["start", "e3"], "e3": ["s2", "e2"], "e2": ["start", "e1", "e3"], "e1": ["start", "e2"]}

# the sanctuary's loop path, round the middle of the meadow
LOOP = (ROAD_X, 452, 128, 60)              # centre x, centre y, rx, ry: the road meets it at the top and leaves at the bottom
GREEN_TREE = (ROAD_X, 470)                 # a big blossom tree in the middle of the green
SANCT_SIGN = (ROAD_X + 14, 290)          # north of the green, clear of the Everbloom when it's grown
ARCH = (ROAD_X - 46, 548)
FIELD = (586, 82)                          # the woven gate to Wanderfield, up at the top: its middle, its foot
BRAMBLE_Y = 806
SIGN_S = (ROAD_X + 42, 800)

# home spots on the green: where the woodland friends' homes go on day one
SPOTS = {"start": [(432, 474), (548, 474), (330, 470), (640, 424), (372, 560), (606, 560)]}

# which way each patch's way in faces: +1 east, -1 west
FACE = {"w1": 1, "w2": 1, "w3": 1, "s1": 1, "s2": -1, "e1": -1, "e2": -1, "e3": -1}

# a footpath from the green (or the lane) to each habitat's way in
TRAILS = {
    "w1": [(300, 214), (246, 204), (188, 190)],
    "w2": [(362, 458), (300, 450), (250, 438), (202, 430)],
    "w3": [(489, 606), (420, 604), (340, 600), (304, 624), (298, 664), (290, 690)],
    "s1": [(489, 709), (432, 709)],
    "s2": [(489, 709), (545, 709)],
    "e1": [(650, 418), (724, 408), (770, 372), (778, 300), (786, 230), (792, 190)],
    "e2": [(617, 446), (650, 418), (724, 408), (792, 430)],
    "e3": [(489, 606), (560, 604), (640, 600), (674, 624), (680, 664), (686, 690)],
}


def region(k):
    return HB.Region(PATCHES[k], FACE[k], ORDER.index(k) * 3 + 1, W, EDGE)


def wiggle(pts, seed, amp=5):
    """A footpath that wanders a little between its points, the way feet make them."""
    out = [pts[0]]
    for i, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
        L = math.hypot(bx - ax, by - ay)
        nx, ny = -(by - ay) / L, (bx - ax) / L
        n = max(2, int(L // 18))
        for k in range(1, n + 1):
            t = k / n
            o = amp * math.sin(t * math.pi) * math.sin(seed + i * 1.7 + t * 2.3) if k < n else 0
            out.append((ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o))
    return out


HOMES = {   # name -> (sprite function, footprint width) for the homes there is art for
    "den": R.fox_den, "hutch": R.hutch, "hedgehog": R.hedgehog_house, "owl": R.owl_box, "perch": R.panda_perch,
    "shelter": R.fawn_shelter,
}

STAKE = [
    ".pp..",
    "pPPp.",
    ".pPPp",
    ".k.pp",
    ".kw..",
    ".kw..",
    ".kw..",
    ".kw..",
    "kkkk.",
]
STAKE_PAL = {"k": F.BARK_OUT, "w": F.WOOD[1], "p": (214, 90, 140), "P": (255, 170, 205)}


def loop_points(n=64, grow=0):
    """The loop path, a little wobbly so it looks walked rather than drawn."""
    cx, cy, rx, ry = LOOP
    pts = []
    for i in range(n + 1):
        a = i / n * math.tau
        k = 1 + .05 * math.sin(3 * a + .7) + .03 * math.cos(5 * a)
        pts.append((cx + math.cos(a) * (rx * k + grow), cy + math.sin(a) * (ry * k + grow)))
    return pts


def inside(x, y, pts):
    """Is (x, y) inside the polygon pts?"""
    c = False
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        if (ay > y) != (by > y) and x < ax + (y - ay) * (bx - ax) / (by - ay):
            c = not c
    return c


def wob(t, seed, amp=12):
    """How far a wood's edge wanders in from its straight line, at t along it."""
    return amp * (.55 + .3 * math.sin(t * .045 + seed) + .15 * math.sin(t * .13 + seed * 2.1))


def in_woods(box, seed, x, y):
    """How deep (x, y) is inside a patch of woods with wandering edges: <= 0 outside."""
    x0, y0, x1, y1 = box
    far = 999                                       # along the map's own edge the woods run right up to the deep forest
    return min(x - x0 - wob(y, seed) if x0 > 12 else far, x1 - x - wob(y, seed + 3) if x1 < W - 12 else far,
               y - y0 - wob(x, seed + 5) if y0 > 50 else far, y1 - y - wob(x, seed + 7) if y1 < EDGE else far)


def woods_floor(img, box, seed):
    """Shade the ground under a patch of woods, fading in at its wandering edge."""
    x0, y0, x1, y1 = box
    for y in range(y0, y1):
        for x in range(x0, x1):
            d = in_woods(box, seed, x, y)
            if d <= 0:
                continue
            r, g, b, _ = img.getpixel((x, y))
            k = min(1, d / 10) * (.55 if (x + y) % 9 else .5)
            if d < 10 and (x * 3 + y * 5) % 4 == 0:
                k *= .6
            img.putpixel((x, y), rgba(mix((r, g, b), F.DEEP[1], k)))


def woods(box, seed, out):
    """A patch of woods: trees packed close, rows staggered, a few in
    blossom, every one on its own base so the witch can walk behind them
    (once it's cleared she won't need to). Its edges wander, so a cleared
    patch next door leaves a ragged woodland edge, not a hedge. The trees
    come from a small pool of shapes, so the game's atlas stays small."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    row = 0
    for base in range(y0 + 30, y1 + 22, 24):
        for x in range(x0 + (14 if row % 2 else 0), x1 + 10, 30):
            if rnd.random() < .1:
                continue
            sx = x + rnd.randint(-6, 6)
            b = base + rnd.randint(-4, 4)
            d = in_woods((x0, y0 - 24, x1, y1 + 18), seed, sx, b)
            if d < -4 or (d < 10 and rnd.random() < .45):
                continue
            pick = rnd.random()
            if pick < .025:
                t = F.blossom_tree(rnd.choice((11, 12, 13)), F.PINK if rnd.random() < .5 else F.LILAC,
                                   F.PINK_OUT if rnd.random() < .5 else F.LILAC_OUT, rnd.choice((.9, 1.0)))
            elif pick < .25:
                t = F.round_tree(rnd.choice((21, 22, 23, 24)), r=rnd.choice((12, 13, 14)))
            else:
                t = F.tree(rnd.choice((31, 32, 33, 34, 35, 36)), size=rnd.choice((.92, 1.0, 1.08)),
                           ramp=F.LEAF if rnd.random() < .7 else F.DEEP[:1] + F.LEAF[1:])
            out.append((t, sx - t.width // 2, b - t.height + 1, b, {"wind": [t.height - 12, .9, 3.6]}))
        row += 1


def margins(box, reg, seed, out, ground):
    """The cleared ground round a habitat: flowers coming up where the shade
    was, and a few trees left standing along the outer edge."""
    rnd = random.Random(seed)
    x0, y0, x1, y1 = box
    F.flowers(ground, rnd, (x0 + 6, y0 + 6, x1 - 6, y1 - 6), int((x1 - x0) * (y1 - y0) / 700))
    for i in range(14):
        x, y = rnd.randint(x0 + 10, x1 - 10), rnd.randint(y0 + 14, y1 - 6)
        if reg.depth(x, y) > -6 or not (24 < x < W - 24) or y > EDGE - 6 or y < 60:
            continue
        f = F.flower_patch(rnd.randint(0, 99), w=15, n=6)
        out.append((f, x - 7, y - f.height + 1, y))
    for i in range(10):
        x, y = rnd.randint(x0 + 14, x1 - 14), rnd.randint(y0 + 30, y1 - 4)
        if reg.depth(x, y) > -14 or not (30 < x < W - 30) or y > EDGE - 4 or y < 70:
            continue
        t = F.round_tree(seed * 3 + i, r=rnd.choice((9, 10, 11)), trunk_h=11) if rnd.random() < .5 else \
            F.tree(seed * 11 + i, size=rnd.choice((.9, .96)))
        shade(ground, (x - 12, y - 3, x + 12, y + 2))
        out.append((t, x - t.width // 2, y - t.height + 1, y))


def prop(img, x, y, base, **meta):
    """A prop as the game wants it: its image, where, its sort line, and
    whatever else (name, wind, fade, petals, who, pose, block, patch, gate)."""
    img = getattr(img, "img", img)
    p = {"img": img, "x": int(x), "y": int(y), "base": int(base)}
    for k in ("who", "pose", "flipped"):
        if hasattr(img, k):
            p[k] = getattr(img, k)
    p.update({k: v for k, v in meta.items() if v is not None})
    return p


def adopt(tuples, out, **meta):
    """Painters hand back (img, x, y, base[, meta]): make them props."""
    for t in tuples:
        out.append(prop(*t[:4], **dict(t[4] if len(t) > 4 else {}, **meta)))


GREEN_HOMES = {(330, 470): "den", (372, 560): "hutch", (606, 560): "hedgehog", (640, 424): "perch", (548, 474): "owl"}


def layers(habitats=None, homes=None, stakes=True, decor=()):
    """The whole map, for the game: ground, props (dicts, see prop), the old
    map's blockers that still stand, the water, and the ranch's own spots.
    habitats: {patch: kind} for the patches she's cleared and what she made
    of each. homes: {spot (x, y): home name} on the green.
    decor: (kind, x, y) for things she's put out: bench, lantern, flowers."""
    habitats = habitats or {}
    cleared = set(habitats)
    keep = HS.forest_edges
    HS.forest_edges = lambda img: None          # the old map's own edges: this map has its own
    try:
        core, sprites, core_props, core_blockers, extra = HS.build()
    finally:
        HS.forest_edges = keep
    rnd = random.Random(52)
    ground = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(ground, rnd)
    for c in range(5):
        F.flowers(ground, rnd, (c * 195 + 6, 60, (c + 1) * 195 - 6, EDGE - 20), 50)
    ground.alpha_composite(core.crop((0, 0, HS.W, 600)), (OX, 0))
    # the road south, on down the lane; the sanctuary's loop path
    # the old road ran straight through here: grass it over inside the loop, so the middle is a green
    turf = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    F.grass(turf, random.Random(53), 300, 560)
    F.flowers(turf, random.Random(54), (360, 380, 620, 530), 40)
    ring = loop_points(grow=-7)
    for y in range(380, 530):
        for x in range(350, 630):
            if inside(x, y, ring):
                ground.putpixel((x, y), turf.getpixel((x, y)))
    lane = [(ROAD_X, 500), (ROAD_X - 2, 640), (ROAD_X + 2, 720), (ROAD_X, 800), (ROAD_X, H + 6)]
    F.path(ground, rnd, lane, 14, box=F.path_box(lane, 14))
    F.path(ground, rnd, loop_points(), 9, box=F.path_box(loop_points(), 9))
    props = []
    drop = {"arch", "bramble_s0", "bramble_s1", "sign_s", "den", "hutch", "hedgehog_house", "owlbox", "perch", "sanct_sign",
            "lantern"}
    gone = []
    for p in core_props:
        im = sprites[p["sprite"]]
        x = p["x"] + OX + im.width // 2
        if (p["sprite"] in drop or p["x"] + OX > 800 or p["y"] > 600 or
                (300 < x < 640 and 376 < p["base"] < 610 and not p["sprite"].startswith(("reeds", "bench", "willow", "fence", "gatepost")))):
            gone.append(p)                          # the old map's trees and bits where the sanctuary green is now
            continue
        props.append(prop(im, p["x"] + OX, p["y"], p["base"], name=p["sprite"], wind=p.get("wind"),
                          fade=p.get("fade"), petals=p.get("petals"), src="ranch"))
    blockers = old_blockers(core_blockers, core_props, gone, sprites)
    water = {(x + OX, y) for x, y in extra["pond"]}

    # the woods, and what's left where she's cleared them
    for k, box in PATCHES.items():
        if k not in cleared:
            woods_floor(ground, box, ORDER.index(k))
            t = []
            woods(box, ORDER.index(k), t)
            adopt(t, props, patch=k)
    for k in ORDER:
        if k in cleared:
            w = wiggle(TRAILS[k][:-1] + [region(k).at(1.1, 0)], ORDER.index(k) * 2.9, 5)
            F.path(ground, random.Random(700 + ORDER.index(k)), w, 8, box=F.path_box(w, 8))
    for k in ORDER:
        if k in cleared:
            reg = region(k)
            t = []
            margins(PATCHES[k], reg, 300 + ORDER.index(k), t, ground)
            wet = HB.paint(habitats[k], ground, t, reg, seed=ORDER.index(k))
            if wet:
                water |= wet
            adopt(t, props, patch=k, kind=habitats[k])
    t = []
    edges(ground, t)
    adopt(t, props, src="edge")

    from world import wanderfield as WF
    gx, gy = FIELD                           # (props the game takes by number: these go on the end)
    for x in (gx - 28, gx + 28):
        shade(ground, (x - 8, gy - 3, x + 8, gy + 3))
    late = [prop(WF.woven_gate(), gx - 38, gy - 63, gy + 1, name="fieldgate", block="posts"), prop(WF.gate_leaf(), gx - 22, gy - 20, gy + 1, name="fieldshut", gate="field")]
    for i, (dx, by, s) in enumerate(((-62, 66, 1), (66, 65, 1), (95, 56, .9))):         # the woods, close on both sides
        tr = F.tree(970 + i, s, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        late.append(prop(tr, gx + dx - tr.width // 2, by - tr.height, by, name=f"fieldtree{i}"))
    for i, (dx, by) in enumerate(((-49, 80), (50, 79), (-67, 77), (72, 76))):
        bs = F.bush(980 + i, bloom=None)
        late.append(prop(bs, gx + dx - bs.width // 2, by - bs.height, by, name=f"fieldbush{i}"))

    t = EB.stage(0)                          # the Everbloom: the old stump to begin with (the game grows it)
    gx, gb = GREEN_TREE
    shade(ground, (gx - 20, gb - 5, gx + 20, gb + 3))
    props.append(prop(t, gx - t.width // 2, gb - t.height + 1, gb, name="green_tree"))
    bench = render(HS.BENCH, {"k": F.BARK_OUT, "W": F.WOOD[0], "w": F.BARK[1]})
    for bx, by in ((gx - 40, gb + 8), (gx + 24, gb + 8)):
        props.append(prop(bench, bx, by, by + 6, name="bench"))
    # the sanctuary: its sign, the homes she's placed, the spots still free (with a stake)
    ss = R.sanctuary_sign().img
    props.append(prop(ss, SANCT_SIGN[0], SANCT_SIGN[1], SANCT_SIGN[1] + ss.height - 1, name="sanct_sign"))
    homes = homes or {}
    stake = render(STAKE, STAKE_PAL)
    placed = {}
    for (x, y) in SPOTS["start"]:
        name = homes.get((x, y))
        HS.worn(ground, x, y + 2, 22, 9, seed=x + y)
        if name:
            img = HOMES[name]()
            img = getattr(img, "img", img)
            shade(ground, (x - img.width // 2 + 2, y - 2, x + img.width // 2 - 2, y + 3))
            props.append(prop(img, x - img.width // 2, y - img.height + 1, y, name="home_" + name))
            placed[name] = (x - img.width // 2, y - img.height + 1, img.width, img.height)
        elif stakes:
            props.append(prop(stake, x - 2, y - stake.height + 1, y, name="stake"))
    lp = F.lantern_post(1)
    for kind, x, y in decor:
        if kind == "bench":
            props.append(prop(bench, x - 8, y - 6, y, name="bench"))
        elif kind == "lantern":
            props.append(prop(lp, x - 3, y - lp.height + 1, y, name="lantern"))
        elif kind == "flowers":
            for i in range(3):
                f = F.flower_patch(x + y + i, w=15, n=7)
                props.append(prop(f, x - 22 + i * 15, y - f.height + 1 + (i % 2) * 2, y + (i % 2) * 2))
    # the arch at the end of the lane, and the brambles across the way to Bramblebrook
    ar = R.arch()
    props.append(prop(ar.img, ARCH[0], ARCH[1], ARCH[1] + ar.img.height - 1, name="arch"))
    for i, x in enumerate((ROAD_X - 34, ROAD_X - 4)):
        b = F.bramble(60 + i)
        props.append(prop(b, x, BRAMBLE_Y, BRAMBLE_Y + b.height - 1, name=f"bramble_s{i}", gate="brambles_s"))
    sg = F.sign("down")
    props.append(prop(sg, SIGN_S[0] - sg.width // 2, SIGN_S[1] - sg.height + 1, SIGN_S[1], name="sign_s"))
    for lx, lb in LANTERNS:
        shade(ground, (lx - 3, lb - 1, lx + 4, lb + 2))
        props.append(prop(lp, lx - 3, lb - lp.height + 1, lb, name="lantern"))
    return ground, props + late, blockers, water, placed


LANTERNS = ((ROAD_X - 16, 230), (ROAD_X + 18, 250), (ROAD_X - 18, 700), (ROAD_X + 18, 700), (ROAD_X - 18, 326),
            (LOOP[0] - LOOP[2] - 10, LOOP[1] + 4), (LOOP[0] + LOOP[2] + 12, LOOP[1] + 4))


def old_blockers(blockers, core_props, gone, sprites):
    """The old map's blockers, moved over, without the ones under things
    this map leaves out: a blocker goes if it sits under something gone and
    under nothing kept."""
    def under(b, p):
        cx, cy = (b[1], b[2]) if b[0] == "ellipse" else ((b[1] + b[3]) / 2, (b[2] + b[4]) / 2)
        w = sprites[p["sprite"]].width
        return p["x"] - 2 <= cx <= p["x"] + w + 2 and p["base"] - 16 <= cy <= p["base"] + 3
    gone_ids = {id(p) for p in gone}
    out = []
    for b in blockers:
        hits = [p for p in core_props if under(b, p)]
        if hits and all(id(p) in gone_ids for p in hits):
            continue
        cy = b[2] if b[0] == "ellipse" else b[4]
        if cy > 600:
            continue
        out.append((b[0], b[1] + OX, b[2], b[3] + (OX if b[0] == "rect" else 0), b[4]))
    return out


def build(habitats=None, homes=None, stakes=True, decor=()):
    """For drafts: the ground and the props as (img, x, y, base)."""
    ground, props, _, _, _ = layers(habitats, homes, stakes, decor)
    return ground, [(p["img"], p["x"], p["y"], p["base"]) for p in props]


def field_edge(x):
    """How far down the woods come at x: they curl round either side of the old gate."""
    d = abs(x - FIELD[0])
    k = max(0.0, min(1.0, (104 - d) / 44))
    return 47 + (FIELD[1] - 8 - 47) * k * k * (3 - 2 * k) + 1.6 * math.sin(x * .31) + 1.1 * math.sin(x * .83 + 2)


def field_way(ground):
    """Up through the woods to Wanderfield: a gap in the trees, the sunlit field
    beyond it, and a narrow path winding over from the road."""
    gx, gy = FIELD
    rnd = random.Random(586)
    for y in range(0, gy - 6):
        for x in range(gx - 24, gx + 25):
            k = abs(x - gx) - 13 - 2.2 * math.sin(y * .37) - 1.3 * math.sin(y * .9 + 1) + max(0, 10 - y) * -.5
            if k < 0:
                c = F.GRASS[0] if y < 9 or (y < 14 and (x + y) % 2) else F.GRASS[1] if k < -2 or (x + y) % 2 else F.GRASS[2]
                if (x * 7 + y * 5) % 29 == 0:
                    c = F.GRASS[2]
                ground.putpixel((x, y), rgba(c))
            elif k < 3 and (x + y) % 2:
                ground.putpixel((x, y), rgba(F.GRASS[3]))
    way = [(494, 124), (522, 122), (550, 115), (573, 101), (585, 82), (587, 40), (586, -6)]
    F.path(ground, rnd, way, 8, box=F.path_box(way, 8))


def edges(ground, props):
    """The deep forest round the outside: along the top (open where the road
    goes north), down both sides, and along the bottom (open for the road)."""
    for y in range(0, 48):
        for x in range(W):
            ground.putpixel((x, y), rgba(F.DEEP[3] if y < 30 else F.DEEP[2]))
    for x in range(FIELD[0] - 106, FIELD[0] + 107):
        for y in range(48, int(field_edge(x)) + 1):
            if y < field_edge(x) - 2 or (x + y) % 2:
                ground.putpixel((x, y), rgba(F.DEEP[2]))
    for i, x in enumerate(range(-24, W + 20, 30)):
        if abs(x - FIELD[0]) < 24:
            continue
        t = F.tree(900 + i, ramp=F.DEEP, out=(20, 40, 38))
        ground.alpha_composite(t, (x - t.width // 2, -30 + (i % 2) * 7))
    for i, x in enumerate(range(-10, W + 20, 36)):
        if ROAD_X - 24 < x < ROAD_X + 40 or abs(x - FIELD[0]) < 24:
            continue
        t = F.tree(930 + i, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        ground.alpha_composite(t, (x - t.width // 2, -14 + (i % 3) * 4))
    field_way(ground)
    for y in range(H):
        for x in list(range(0, 18)) + list(range(W - 18, W)):
            ground.putpixel((x, y), rgba(F.DEEP[2]))
    for i, y in enumerate(range(66, EDGE + 20, 26)):        # a line of trees down each side
        for k, x in enumerate((2 + (i % 2) * 6, W - 2 - (i % 2) * 6)):
            t = F.tree(960 + (i * 2 + k) % 8, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
            props.append((t, x - t.width // 2, y - t.height, y))
    for y in range(EDGE, H):
        for x in range(W):
            if not (ROAD_X - 22 < x < ROAD_X + 22):
                ground.putpixel((x, y), rgba(F.DEEP[2] if y < EDGE + 20 else F.DEEP[3]))
    for i, x in enumerate(range(-10, W + 20, 30)):
        if ROAD_X - 34 < x < ROAD_X + 34:
            continue
        t = F.tree(990 + i % 6, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        props.append((t, x - t.width // 2, H + 8 - t.height + (i % 2) * 4, H + 8))


def compose(habitats=None, homes=None, stakes=True, decor=()):
    ground, props = build(habitats, homes, stakes, decor)
    img = ground.copy()
    for im, x, y, b in sorted(props, key=lambda p: p[3]):
        img.alpha_composite(im, (x, y))
    return img


if __name__ == "__main__":
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else "/tmp/clearing.png"
    hab = dict(kv.split("=") for kv in sys.argv[2].split(",")) if len(sys.argv) > 2 and sys.argv[2] else {}
    compose(hab).save(out)
