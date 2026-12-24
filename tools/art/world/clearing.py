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
from world import forest as F, ranch as R, homestead as HS, habitats as HB, everbloom as EB, town as T
from world.paint import rgba, shade, mix, puffs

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
FIELD = (639, 82)                          # the woven gate to Wanderfield, up at the top: its middle, its foot
WOOD = (495, 84)                           # and the two oaks over the road into Whisperwood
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
        if p["sprite"] == "sign_n":                 # the little arrow sign's place is a lantern's now: the oaks have the name on them
            lp = F.lantern_post(1)
            props.append(prop(lp, WOOD[0] + 20, 112 - lp.height + 1, 112, name="lantern", src="ranch"))
            continue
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
    late = wood_gate(ground) + [prop(WF.woven_gate(), gx - 38, gy - 63, gy + 1, name="fieldgate", block="posts"), prop(WF.gate_leaf(), gx - 22, gy - 20, gy + 1, name="fieldshut", gate="field")]
    for i, (dx, by, s) in enumerate(((-60, 63, .95), (63, 64, 1), (92, 56, .9))):         # the woods, close on both sides
        tr = F.tree(970 + i, s, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        late.append(prop(tr, gx + dx - tr.width // 2, by - tr.height, by, name=f"fieldtree{i}"))
    for i, (dx, by) in enumerate(((-51, 78), (50, 79))):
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
    """How far down the woods come at x: they curl round either side of the old
    gate, and of the two oaks over the road."""
    def curl(at, foot, far):
        k = max(0.0, min(1.0, (far - abs(x - at)) / 44))
        return (foot - 47) * k * k * (3 - 2 * k)
    return 47 + max(curl(FIELD[0], FIELD[1] - 8, 88), curl(WOOD[0], WOOD[1] - 12, 88)) + 1.6 * math.sin(x * .31) + 1.1 * math.sin(x * .83 + 2)


def wood_way(ground, was):
    """The road on into Whisperwood: a gap in the trees, and the way through it
    going down into the shade. was: that strip as it was before the woods."""
    gx = WOOD[0]
    for y in range(0, WOOD[1]):
        t = min(1, y / 70)
        dark = .4 + .6 * t * t * (3 - 2 * t)
        for x in range(gx - 32, gx + 33):
            k = abs(x + .5 - gx) - 13.5 - 2 * math.sin(y * .33 + 1) - 1.3 * math.sin(y * .87) - max(0, y - 58) * .5
            if k > 2 or (k > 0 and (x + y) % 2):
                continue
            r, g, b, _ = was.getpixel((x, y))
            deep = F.DEEP[2] if y < 26 else F.DEEP[1]
            f = 1 - dark if (x + y) % 2 or y % 3 else min(1, (1 - dark) * 1.25)
            ground.putpixel((x, y), rgba(mix((r, g, b), deep, max(0, min(1, f)))))


def oak_gate(sign="WHISPERWOOD"):
    """Two old oaks either side of the road, grown together overhead: mossy
    bark, a roof of leaves, a lantern in each, and the wood's name on a board
    hung between them. Its foot is its bottom row but one."""
    WW, HH = 112, 92
    img = Image.new("RGBA", (WW, HH), (0, 0, 0, 0))
    cx, foot = WW // 2, HH - 2
    pix = {}
    for s in (-1, 1):
        for i in range(420):
            f = i / 419
            a = f * math.pi / 2
            x = cx + s * 35 * max(0, math.cos(a)) ** .5 + math.sin(f * 9 + s) * .9
            y = foot - (foot - 27) * math.sin(a) ** .82
            w = 11.5 * (1 - .5 * f) + 5 * max(0, 1 - f * 7) ** 2       # it flares at the foot
            for d in range(-9, 10):
                if abs(d) <= w / 2:
                    q = (d + w / 2) / w
                    c = F.BARK[0] if q < .24 else F.BARK[1] if q < .62 else F.BARK[2] if q < .88 else F.BARK[3]
                    if f < .55:
                        pix[(int(round(x + d)), int(round(y)))] = c
                    else:
                        pix[(int(round(x + d * .6)), int(round(y + d * .7)))] = c
    for (x, y) in list(pix):                                            # grooves in the bark
        if y > 36 and (x * 5 + (y // 5) * 3) % 7 == 0 and y % 5 < 3 and all((x + d, y) in pix for d in (-2, 2)):
            pix[(x, y)] = F.BARK[2] if pix[(x, y)] != F.BARK[2] else F.BARK[3]
    for (x, y) in pix:
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + a, y + b) not in pix and 0 <= x + a < WW and 0 <= y + b < HH:
                img.putpixel((x + a, y + b), rgba(F.BARK_OUT))
    for (x, y), c in pix.items():
        if 0 <= x < WW and 0 <= y < HH:
            img.putpixel((x, y), rgba(c))
    rnd = random.Random(17)
    for s in (-1, 1):                                                   # roots, and moss creeping up from them
        for k in range(7):
            h = (5, 4, 4, 3, 2, 2, 1)[k]
            x = cx + s * (43 + k)
            for j in range(h):
                EB.put(img, x, foot - j, F.BARK[1] if s < 0 else F.BARK[2])
            EB.put(img, x, foot - h, F.BARK_OUT); EB.put(img, x, foot + 1, F.BARK_OUT)
        col = sorted((x, y) for x, y in pix if (x - cx) * s > 20 and y > 40)
        for x, y in col:
            side = (x - cx) * s - 35                                     # the moss likes the outsides
            v = math.sin(y * .23 + s) + .7 * math.sin(y * .61 + 2) + side * .22 + (y - 74) * .05
            if v > .75:
                EB.put(img, x, y, F.MOSS[0] if v > 1.9 and (x + y) % 3 else F.MOSS[1] if v > 1.1 else F.MOSS[2])
    # the leaves: a shady row behind, then the crowns, thickest over each trunk
    back = [(cx + dx, 22 + dy, r) for dx, dy, r in ((-40, 6, 12), (-24, 3, 13), (-8, 1, 13), (8, 1, 13), (24, 3, 13), (40, 6, 12))]
    b, (ox, oy) = puffs(back, F.DEEP, F.LEAF_OUT, seed=41)
    front = [(cx + dx, 16 + dy, r) for dx, dy, r in ((-43, 12, 12), (43, 13, 12), (-31, 2, 14), (-2, -5, 15), (31, 3, 13), (15, -2, 14), (-17, 0, 13),
                                                    (-47, 20, 8), (-36, 14, 12), (39, 17, 11), (26, 13, 9), (-21, 11, 10), (7, 7, 11), (-7, 10, 8))]
    t, (tx, ty) = puffs(front, [mix(F.LEAF[0], F.LEAF[1], .5)] + F.LEAF[1:], F.LEAF_OUT, seed=42, ticks=.08)
    for im, x, y in ((b, ox, oy), (t, tx, ty)):
        im = im.crop((max(0, -x), max(0, -y), im.width, im.height))
        img.alpha_composite(im.crop((0, 0, min(im.width, WW - max(0, x)), min(im.height, HH - max(0, y)))), (max(0, x), max(0, y)))
    for i, (dx, y0, n) in enumerate(((-26, 38, 9), (-22, 37, 5), (25, 38, 6), (21, 36, 10), (-49, 39, 7), (50, 40, 6))):     # ivy trailing out of the leaves
        for k in range(n):
            x = cx + dx + int(round(math.sin(k * .7 + i)))
            EB.put(img, x, y0 + k, F.LEAF[2] if k % 3 else F.LEAF[1])
            if k % 3 == 1:
                EB.put(img, x + (1 if (k + i) % 2 else -1), y0 + k, F.LEAF[1])
    # the board, on two ropes
    tw = R.text_width(sign)
    bx0, by0, by1 = cx - tw // 2 - 4, 46, 56
    bx1 = bx0 + tw + 7
    for x in (bx0 + 6, bx1 - 6):
        for y in range(34, by0):
            EB.put(img, x, y, (226, 200, 150) if y % 2 else (180, 148, 104))
    for y in range(by0, by1 + 1):
        for x in range(bx0, bx1 + 1):
            if x in (bx0, bx1) and y in (by0, by1):
                continue
            edge = x in (bx0, bx1) or y in (by0, by1)
            EB.put(img, x, y, T.PLANK_OUT if edge else T.PLANK[0] if y == by0 + 1 else T.PLANK[2] if y == by1 - 1 else T.PLANK[1])
    x = bx0 + 4
    for ch in sign:
        g = R.FONT[ch]
        for j, row in enumerate(g):
            for i, v in enumerate(row):
                if v == "x":
                    EB.put(img, x + i, by0 + 3 + j, (96, 54, 46))
        x += len(g[0]) + 1
    return img


def wood_gate(ground):
    """The oaks, the trees and bushes close in round them, a lantern by the road,
    and what grows at their feet."""
    from world import wanderfield                                       # (its letters: the W, the I and the D)
    gx, gy = WOOD
    im = oak_gate()
    for x in (gx - 36, gx + 36):
        shade(ground, (x - 12, gy - 3, x + 12, gy + 3))
    out = [prop(im, gx - im.width // 2, gy - im.height + 2, gy + 1, name="woodgate", block="posts")]
    for i, (dx, by, s) in enumerate(((-58, 65, 1), (-86, 57, .92), (58, 65, 1))):
        tr = F.tree(976 + i, s, ramp=F.DEEP[:1] + F.LEAF[1:], out=F.LEAF_OUT)
        out.append(prop(tr, gx + dx - tr.width // 2, by - tr.height, by, name=f"woodtree{i}"))
    for i, (dx, by) in enumerate(((-52, 80), (-72, 75), (53, 80))):
        bs = F.bush(986 + i, bloom=None)
        out.append(prop(bs, gx + dx - bs.width // 2, by - bs.height, by, name=f"woodbush{i}"))
    lp = F.lantern_post(1)
    shade(ground, (gx - 28, 111, gx - 21, 114)); shade(ground, (gx + 20, 111, gx + 27, 114))
    out.append(prop(lp, gx - 28, 112 - lp.height + 1, 112, name="lantern"))
    for i, (kind, dx, by) in enumerate((("pink", -36, 114), ("blue", 47, 92))):
        m = F.mushroom_cluster(i, kind)
        out.append(prop(m, gx + dx - 8, by - m.height + 1, by, name=f"woodshroom{i}"))
    fe = F.big_fern(20)
    out.append(prop(fe, gx - 49 - fe.width // 2, 89 - fe.height + 1, 89, name="woodfern"))
    return out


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
    way = [(494, 124), (524, 121), (560, 114), (598, 111), (626, 101), (gx - 1, 82), (gx + 1, 40), (gx, -6)]
    F.path(ground, rnd, way, 8, box=F.path_box(way, 8))


def edges(ground, props):
    """The deep forest round the outside: along the top (open where the road
    goes north), down both sides, and along the bottom (open for the road)."""
    was = ground.copy()
    for y in range(0, 48):
        for x in range(W):
            ground.putpixel((x, y), rgba(F.DEEP[3] if y < 30 else F.DEEP[2]))
    for x in range(WOOD[0] - 94, FIELD[0] + 107):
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
    wood_way(ground, was)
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
