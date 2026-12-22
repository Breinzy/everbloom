"""The seven family kinds out and about in Wanderfield (game/zone/field.js): side on
and on the move, in every coat. The sitting and sleeping ones are coats.py's; these
are the ones that go somewhere. They all face right, and the game turns them round.

  roam_<kind>_<coat>_go0/go1    a trot (fox, red panda, deer, otter), a trundle
                                (hedgehog), a hop (bunny: gathered, stretched),
                                or wings up and down (owl, front on)
  roam_fawn_<coat>_graze        a deer with its head down in the grass
  roam_otter_<coat>_swim0/1     an otter under way: head, back and wake
  roam_otter_<coat>_float0/1    and on its back, toes up, eyes shut

    python3 -m world.roam [--preview out.png]     writes game/zone/wild/roam.png + roam.json
"""
import json
import os
import sys

from PIL import Image

from pixel import check, render, zoom
from world import coats as CO, owl as OW, brookfriends as BF


def legs(body, *feet):
    """The same body over each set of legs."""
    return [body + f for f in feet]


FOX = [check(g, "fox trot") for g in legs([
    "...................k..k...",
    "..................kdkkdk..",
    "..kkk.............kdikdik.",
    ".kccck...........kOiOOiOk.",
    "kcccOOk..........kOOOOOOk.",
    "kccOOOOk........kOOOOOeOOk",
    ".kOOOOOOkkkkkkkkkOOOOOeOck",
    ".krOOOOOOOOOOOOOOkOOOOcccn",
    "..krrOOOOOOOOOOOOOkccccck.",
    "...kkkOOOOOOOOOOOOckkkkk..",
    ".....kOOOOOOOOOOOccck.....",
], [
    ".....krOOOOOOOOOcccck.....",
    "....krOOkrrrrrkOOkOOk.....",
    "...kdOkk......kdOkkdOk....",
    "...kddk........kddkkddk...",
    "....kk..........kk..kk....",
], [
    ".....krOOOOOOOOOccck......",
    "......kOOkrrrkkOOkk.......",
    "......kdOdk..kdOdk........",
    "......kddkdk.kddkdk.......",
    ".......kk.k...kk.k........",
])]

BUNNY = [check([
    "...........kk.kk....",
    "..........kWPkWPk...",
    "..........kWPkWPk...",
    "..........kWPkWPk...",
    "...........kWPkWPk..",
    "...........kWWWWWkk.",
    "..........kWWWWWWWWk",
    "...kkkkkkkkWWWWWeWWk",
    "..kWWWWWWWkWWWWWeWWn",
    ".kWWWWWWWWWkWWWWWpWk",
    "kkWWWWWWWWWWkwWWWWk.",
    "kCkWWkkWWWWWWkkkkk..",
    "kCkWkWWkWWWWWWWk....",
    ".kkwWWWWkWWWWWWk....",
    "..kswWWWkWWkkWWk....",
    "..kssWWWWkWWkWWk....",
    "...kkkkkkkkkkkk.....",
], "bunny gathered"), check([
    "..........kkkk..........",
    ".........kWWWWkk........",
    "..........kPPPWWkkkkk...",
    ".........kkkkkkWWWWWWk..",
    "....kkkkkkk..kkWWWWeWWk.",
    ".kkkWWWWWWWkkkWWWWWeWWn.",
    "kCCkWWWWWWWWWWkWWWWWWpk.",
    "kCCkWWWWWWWWWWWkwWWWWk..",
    ".kkWWWWWWWWWWWWWkkkkk...",
    "..kWWWwWWWWWWWWWWk......",
    ".kWWWskwwwwwwwkWWWk.....",
    "kWWsk.kkkkkkkk.kkWWk....",
    "kkkk.............kkk....",
], "bunny stretched")]

HEDGEHOG = [check(g, "hedgehog trundle") for g in legs([
    ".....k..k..k........",
    "....ktkktkktkk......",
    "...kSStSSsSStSk.....",
    "..ktSSsSStSSsSSk....",
    ".kSsSSSsSSSsSStFkk..",
    ".ktSSsSSStSSSsFFFFk.",
    "kSsSStSSsSSsSSFFeFFk",
    "ktSSSsSSSStSStFFeFFn",
    "kSsStSSsSSsSSFFpFFk.",
    ".ktSsSSstSSsFFFFkk..",
], [
    "..khhkkkkkhhkkkk....",
    "..khhk...khhk.......",
    "...kk.....kk........",
], [
    "...khhkkkkkhhkk.....",
    "...khhk...khhk......",
    "....kk.....kk.......",
])]

REDPANDA = [check(g, "red panda trot") for g in legs([
    "...................kkk.kkk..",
    "..................kWWkkkWWk.",
    "..kkkk............kWIRRRIWk.",
    ".kRRTTk..........kRRRRRRRRk.",
    "kTRRTTRkk........kRRRRWWRRRk",
    "kTTRRTTRRk.......kRRRRRRRRRk",
    ".kTTRRTTRRkkkkkkkkRRRRRReRWk",
    "..kkTTRRRRRRRRRRRkWRRRRReRWk",
    "....kkRRRRRRRRRRRkWWWWRrWWWn",
    "......kRRRRRRRRRRRkWWWWWWWk.",
    "......kRRRRRRRRRRRDkkkkkkk..",
    "......kRRRRRRRRRDDDDk.......",
], [
    ".....kDDDDDDDDDDDDDDk.......",
    "....kDDDkkkkkkkDDDkDDk......",
    "....kDDk......kDDkkDDDk.....",
    ".....kk........kk..kkk......",
], [
    "......kDDDDDDDDDDDDk........",
    ".......kDDkkkkkkDDDk........",
    ".......kDDdk...kDDDdk.......",
    "........kkk.....kkkk........",
])]

FAWN = [check(g, "deer walking") for g in legs([
    "............kk...kk...",
    "...........kPPk.kPPk..",
    "............kPPkPPk...",
    ".............kFFFkk...",
    ".............kFFFFFkk.",
    ".............kFFFeFwwk",
    ".............kFFFeFwwn",
    ".............kfFFFwwk.",
    "..kk........kfFFkkkk..",
    ".kWWkkkkkkkkkFFWk.....",
    "kWWFFFWFFFFFFFFWk.....",
    ".kkFFFFFFWFFFWFWk.....",
    "..kFWFFWFFFWFFFWk.....",
    "..kFFFFFFFFFFFFfk.....",
    "..kfFFfwwwwwffFfk.....",
], [
    "..kfFFkkkkkkkfFFk.....",
    ".kfFkfk.....kfFkfk....",
    ".kfk.kfk...kfFk.kfk...",
    "kfk..kfk...kfk...kfk..",
    "kHk..kHk...kHk...kHk..",
    ".k....k.....k.....k...",
], [
    "..kfFFkkkkkkkfFkk.....",
    "...kfFfk....kfFfk.....",
    "...kfkfk....kfkfk.....",
    "...kfkfk....kfkfk.....",
    "...kHkHk....kHkHk.....",
    "....k.k......k.k......",
])]
FAWN_GRAZE = check([
    "..kk.....................",
    ".kWWkkkkkkkkkkkk.........",
    "kWWFFFWFFFFFFFFFkkk......",
    ".kkFFFFFFWFFFWFFFFFkk....",
    "..kFWFFWFFFWFFFFWFFFFk...",
    "..kFFFFFFFFFFFFffkkFFFkk.",
    "..kfFFfwwwwwffFfk..kFFFkk",
    "..kfFFkkkkkkkfFFk.kkFFPPk",
    "..kfFkfk....kfFfkk.kFFkkk",
    "..kfkkfk....kfkfk.kFFeFk.",
    "..kfkkfk....kfkfk.kFFeFk.",
    "..kHkkHk....kHkHk.kwwFk..",
    "...k..k......k.k..knwk...",
    "...................kk....",
], "deer grazing")

OTTER = [check(g, "otter run") for g in legs([
    "...................kkkkk....",
    ".................kkBBBBBkk..",
    ".................kPkBBBBBBk.",
    "kk...............kPkBBBeBBBk",
    "kBk.....kkkkkkkk.kBBBBBeBccn",
    "kBBk..kkBBBBBBBBkkBBBpccccck",
    ".kBBkkBBBBBBBBBBBBkBcccccck.",
    "..kBBBBBBBBBBBBBBBBkkkkkkk..",
    "...kkbBBBBBBBBBBBBBcck......",
    ".....kbBBBBBBBBBcccck.......",
], [
    "....kbbBkkkkkkkkBBkBBk......",
    "....kbbk.......kBBkkBBk.....",
    ".....kk.........kk..kk......",
], [
    ".....kbbBkkkkkkBBBBk........",
    "......kbbbk...kBBkBk........",
    ".......kkk.....kk.k.........",
])]
_SWIM = [
    "...................kkkkk....",
    ".................kkBBBBBkk..",
    ".................kPkBBBBBBk.",
    ".................kPkBBBeBBBk",
    "......kkkkkkkk...kBBBBBeBccn",
    "kk..kkBBBBBBBBkk.kBBBpccccck",
    "kBkkBBBBBBBBBBBBkkBBcccccck.",
]
SWIM = [check(_SWIM + ["RrRRRrRRRRrRRRRrRRRRrRRRrRRR", "..rrrr..rrrrr..rrrrrr.rrr..."], "otter swimming"),
        check(_SWIM + ["RRRrRRRRrRRRRrRRRRrRRRRrRRRr", "...rrrrr..rrrr..rrrr.rrrr..."], "otter swimming")]


def otter_float(i):
    """On its back: the sleepy face she knows at one end, a cream tummy with its paws
    folded on it, toes up at the other."""
    head = BF.otter("closed")[:12]
    w = 30
    g = [["."] * w for _ in range(14)]
    tummy = [
        "..kk.kk..........",
        ".kDDkDDkkkkkkkkkk",
        ".kDDkDDkBBBBBBBBB",
        "kkBBkBBcccccBBcBB",
        "kBBBBcccccckDDkcc",
        ".kBBBcccccckDDkcc",
        "..kBBBccccccccccc",
        "...kkBBBBBBBBBBBB",
    ]
    for y, r in enumerate(tummy):
        for x, ch in enumerate(r):
            if ch != ".":
                g[y + 4][x] = ch
    for y, r in enumerate(head):
        for x, ch in enumerate(r):
            if ch != "." and x + 12 < w:
                g[y][x + 11] = ch
    for x in range(1, w - 1):                                # the water, lapping along its sides
        g[12][x] = "r" if (x + i * 2) % 4 == 0 else "R"
        if 3 < x < w - 3 and (x + i) % 5:
            g[13][x] = "r"
    return check(["".join(r) for r in g], "otter floating")


def grids(kind):
    if kind == "owl":
        return {"go0": OW.fly(True), "go1": OW.fly(False)}
    out = {f"go{i}": g for i, g in enumerate({"fox": FOX, "bunny": BUNNY, "hedgehog": HEDGEHOG, "redpanda": REDPANDA,
                                              "fawn": FAWN, "otter": OTTER}[kind])}
    if kind == "fawn":
        out["graze"] = FAWN_GRAZE
    if kind == "otter":
        for i in (0, 1):
            out[f"swim{i}"], out[f"float{i}"] = SWIM[i], otter_float(i)
    return out


# ------------------------------------------------------------------ the coats' patterns, side on
def body_box(kind, p, g):
    """Where the head starts (x), so a pattern can tell the head from the back."""
    return {"fox": 17, "bunny": 11 if p == "go0" else 14, "hedgehog": 13, "redpanda": 17, "fawn": 13, "otter": 17, "owl": 9}[kind]


def side_pattern(kind, coat, p, g):
    hx, h = body_box(kind, p, g), len(g)
    fur, W = CO.FUR[kind], len(g[0])
    at = lambda test, to: CO.paint_where(g, test, to)
    if kind == "owl":
        if coat == "speckled":
            at(lambda x, y, ch: ch in "OD" and y % 2 == 1 and (x + (y // 2) * 2) % 4 == 0, "x")
        elif coat == "snowy":
            at(lambda x, y, ch: ch in "OD" and CO.speck(x, y, 3, 6), "c")
    elif kind == "fox" and coat == "cross":
        at(lambda x, y, ch: ch in "cC" and y >= 9, "X")
        at(lambda x, y, ch: ch in "Or" and y >= 12, "Y")
        at(lambda x, y, ch: ch == "O" and 13 <= x <= 15 and 7 <= y <= 10, "Y")
    elif kind == "fox" and coat == "marble":
        at(lambda x, y, ch: ch == "O" and x >= hx and (x, y) in {(20, 5), (21, 5), (20, 6), (21, 6), (23, 5)}, "M")
        at(lambda x, y, ch: ch == "O" and 6 <= x < hx and CO.speck(x, y, 3, 4), "M")
    elif kind == "fox" and coat == "silver":
        at(lambda x, y, ch: ch == "O" and x < hx and CO.speck(x, y, 5, 5), "S")
    elif kind == "bunny" and coat == "dutch":
        at(lambda x, y, ch: ch in "Wws" and x < 7, "X")                                   # haunches
        ears = 5 if p == "go0" else 3
        at(lambda x, y, ch: ch in "WwsP" and y < ears and x >= 9, "X")
        at(lambda x, y, ch: ch in "Wws" and hx <= x <= hx + 5 and ears <= y <= ears + 5, "X")
    elif kind == "bunny" and coat == "speckled":
        ears = 5 if p == "go0" else 3
        at(lambda x, y, ch: ch in "Wws" and y < ears and x >= 9, "X")
        at(lambda x, y, ch: ch in "Wws" and x < hx and CO.speck(x, y, 4, 5), "X")
    elif kind == "hedgehog" and coat == "pinto":
        at(lambda x, y, ch: ch in "Sst" and any((x - bx) ** 2 + (y - by) ** 2 <= r * r for bx, by, r in ((4, 4, 1.6), (9, 7, 1.7), (11, 2, 1.5), (3, 8, 1.2))), "Q")
    elif kind == "fawn" and coat == "menil":
        at(lambda x, y, ch: ch == "F" and x < hx + 1 and CO.speck(x, y, 6, 5), "W")
    elif kind == "fawn" and coat == "piebald":
        at(lambda x, y, ch: ch in "Ff" and (4 <= x <= 8), "W")
        at(lambda x, y, ch: ch in "Ff" and y >= h - 4, "W")
    elif kind == "fawn" and coat == "moonlit":
        at(lambda x, y, ch: ch == "W" and x >= 3, "G")
    elif coat == "bloom":
        flowers = {"fox": (18, 4), "bunny": (13, 6) if p == "go0" else (15, 4), "hedgehog": (10, 2), "redpanda": (19, 3), "fawn": (14, 4), "otter": (20, 1)}
        x, y = (15, 3) if p == "graze" else (13, 1) if p.startswith("float") else flowers[kind]
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            if 0 <= x + dx < W and 0 <= y + dy < h:
                g[y + dy][x + dx] = "Q"
        g[y][x] = "y"
        at(lambda x, y, ch: ch in fur and x < hx - 2 and CO.speck(x, y, 1, 13), "Q")


def img(kind, coat, p):
    co = CO.BY_ID[kind][coat]
    g = CO.grid(grids(kind)[p])
    if co["pattern"]:
        side_pattern(kind, coat, p, g)
    pal = {**CO.BASE[kind], "k": (0, 0, 0), "e": (0, 0, 0), **co["pal"]}
    return render(CO.rows_of(g), pal)


def sprites():
    return {f"roam_{kind}_{co['id']}_{p}": img(kind, co["id"], p) for kind, cs in CO.COATS.items() for co in cs for p in grids(kind)}


def preview(path, scale=5):
    rows = []
    for kind, cs in CO.COATS.items():
        rows.append([img(kind, cs[0]["id"], p) for p in grids(kind)] + [img(kind, co["id"], "go0") for co in cs[1:]])
    w = max(sum(i.width + 3 for i in r) for r in rows) + 3
    h = sum(max(i.height for i in r) + 4 for r in rows) + 4
    im = Image.new("RGBA", (w, h), (150, 198, 100, 255))
    y = 4
    for r in rows:
        x, hh = 3, max(i.height for i in r)
        for i in r:
            im.alpha_composite(i, (x, y + hh - i.height))
            x += i.width + 3
        y += hh + 4
    zoom(im, scale).save(path)


def main():
    from world.zone_export import pack
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "game", "zone", "wild")
    sheet, rects = pack(sprites())
    sheet.save(os.path.join(out, "roam.png"), optimize=True)
    with open(os.path.join(out, "roam.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    print(len(rects), "pictures", sheet.size)


if __name__ == "__main__":
    if "--preview" in sys.argv:
        preview(sys.argv[sys.argv.index("--preview") + 1])
    else:
        main()
