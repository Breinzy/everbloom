"""The little ones: a young one of each friend who raises a family, drawn
chibi (a big head, a tiny body) with the same colour keys as its parent, so
every coat in coats.py fits it too. A day-old baby peeks out of the nest with
sleepy eyes; a young one is up and toddling about for two days, then grown.

Also the nest (a straw nest bowl, with its front rim drawn separately so the
babies sit inside it) and straw for the bag.
"""
from PIL import Image

from pixel import check, render
from world import critters as CR, owl as OW, coats as CO


def m(rows):
    return check(CR.mirror(rows), "baby")


# ------------------------------------------------------------------ the young ones (left halves with the centre column)
KIT = {
    "fox": (m([
        ".k....",
        ".kk...",
        ".kdk..",
        ".kdikk",
        "kOdiOO",
        "kOOOOO",
        "kOOOOO",
        "kOOOOO",
        "kccOOO",
        "kccccn",
        ".kcccc",
        ".kOccc",
        ".kOOcc",
        ".kdkOO",
        "..kkkk",
    ]), [(3, 6), (7, 6)], "O"),
    "bunny": (m([
        "..kk..",
        ".kWPk.",
        ".kWPk.",
        ".kWPk.",
        ".kWWkk",
        "kWWWWW",
        "kwWWWW",
        "kwWWWW",
        "kwpWWW",
        ".kwWWn",
        "..kwWW",
        ".kswWW",
        ".kswkW",
        "..kkkk",
    ]), [(3, 6), (7, 6)], "W"),
    "hedgehog": (m([
        "...k.k",
        "..ktkt",
        ".ktSsS",
        "ktSsSS",
        "ksSsSF",
        "ktSFFF",
        "ksFFFF",
        "ksFFFF",
        "ktpFFn",
        ".kSFFF",
        ".kkhkk",
        "..kkk.",
    ]), [(3, 6), (7, 6)], "F"),
    "redpanda": (m([
        ".kkk..",
        "kWIWk.",
        "kWIIWk",
        ".kRRRR",
        "kRRRRR",
        "kRRWRR",
        "kRRRRR",
        "kRRRRR",
        "kWWRRR",
        "kWWWWn",
        ".kWWWW",
        ".kRDDD",
        "kRDDDD",
        "kDDkDD",
        ".kkkkk",
    ]), [(3, 6), (7, 6)], "R"),
    "fawn": (m([
        "kkk....",
        "kPPk...",
        "kPPPkkk",
        ".kPPkFF",
        "..kkFFF",
        "..kFFFF",
        "..kFFFF",
        "..kfFww",
        "...kfww",
        "...kwwn",
        "...kkfF",
        "...kfFW",
        "...kfWF",
        "...kfFF",
        "...kfk.",
        "...kHk.",
        "...kkk.",
    ]), [(4, 5), (8, 5)], "F"),
    "owl": (m([
        ".k....",
        ".kk...",
        "kOOkkk",
        "kOOOOO",
        "kOOOOD",
        "kOOOOD",
        "kOOOOb",
        "kOOOOb",
        ".kDooo",
        "kDDooo",
        ".kDooc",
        "..kkTT",
        "...kkk",
    ]), [(2, 4), (7, 4)], "O"),
    "otter": (m([
        "..kkkk",
        ".kBBBB",
        "kPkBBB",
        "kPkBBB",
        ".kBBBB",
        ".kBBBB",
        ".kBBBB",
        ".kBpcc",
        ".kcccn",
        "..kccc",
        ".kBBcc",
        ".kBBcc",
        ".kbBkc",
        "..kkkk",
    ]), [(3, 5), (7, 5)], "B"),
}


def young(kind, mood="open"):
    rows, eyes, fur = KIT[kind]
    if kind == "owl":
        return OW.face(rows, mood, eyes=eyes) if mood != "teary" else OW.face(rows, "open", eyes=eyes)
    return CR.moods(rows, eyes, mood, wet="x", fur=fur)


# ------------------------------------------------------------------ their coats: the palette, and a simple pattern each
def kit_pattern(kind, coat):
    P = CO.paint_where

    def f(g, mood):
        H, W = len(g), len(g[0])
        mid = W // 2
        if coat == "bloom":
            # a flower on its head, gold heart and white petals
            top = next(y for y, r in enumerate(g) if any(ch not in ".k" for ch in r))
            x, y = (2, top + 1) if kind not in ("hedgehog", "otter") else (3, top)
            for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
                if 0 <= x + dx < W and 0 <= y + dy < H:
                    g[y + dy][x + dx] = "Q"
            g[y][x] = "y"
        elif coat == "cross":
            P(g, lambda x, y, ch: ch in "cC" and y >= 10, "X")
            P(g, lambda x, y, ch: ch == "O" and y >= H - 3, "Y")
        elif coat == "marble":
            P(g, lambda x, y, ch: ch == "O" and ((x in (2, 3, 7, 8) and y in (5, 6)) or (y >= 11 and CO.speck(x, y, 2, 3))), "M")
        elif coat == "silver":
            P(g, lambda x, y, ch: ch == "O" and y >= 10 and CO.speck(x, y, 5, 4), "S")
        elif coat == "dutch":
            P(g, lambda x, y, ch: ch in "WwsP" and y <= 4, "X")
            P(g, lambda x, y, ch: ch in "Wws" and 5 <= y <= 8 and abs(x - mid) >= 2, "X")
            P(g, lambda x, y, ch: ch in "Wws" and y >= 11 and abs(x - mid) >= 3, "X")
        elif coat == "speckled" and kind == "bunny":
            P(g, lambda x, y, ch: ch in "WwsP" and y <= 3, "X")
            P(g, lambda x, y, ch: ch in "Wws" and y >= 9 and abs(x - mid) >= 2 and CO.speck(x, y, 4, 3), "X")
        elif coat == "speckled" and kind == "owl":
            P(g, lambda x, y, ch: ch in "OD" and y % 2 == 1 and (x + (y // 2) * 2) % 4 == 0, "x")
        elif coat == "pinto":
            P(g, lambda x, y, ch: ch in "Sst" and ((x - 3) ** 2 + (y - 2) ** 2 <= 2 or (x - 8) ** 2 + (y - 4) ** 2 <= 2), "Q")
        elif coat == "menil":
            P(g, lambda x, y, ch: ch == "F" and y >= 10 and CO.speck(x, y, 6, 3), "W")
        elif coat == "piebald":
            P(g, lambda x, y, ch: ch in "Ff" and ((x == mid and y <= 7) or (y >= 10 and x < mid)), "W")
        elif coat == "moonlit":
            P(g, lambda x, y, ch: ch == "W" and y >= 9, "G")
        elif coat == "snowy":
            P(g, lambda x, y, ch: ch in "OD" and CO.speck(x, y, 3, 5), "c")
    return f


def kit_img(kind, coat, mood="open"):
    co = CO.BY_ID[kind][coat]
    pal = {**CO.BASE[kind], **co["pal"]}
    g = [list(r) for r in young(kind, mood)]
    kit_pattern(kind, coat)(g, mood)
    return render(["".join(r) for r in g], pal)


# ------------------------------------------------------------------ the nest, and straw
# a round bowl of straw: the back (with the hollow), and the front rim drawn over whoever is in it
NEST_BACK = check([
    "......kkkkkkkkkk......",
    "...kkkSsSSsSSsSSkkk...",
    ".kkSSsdddddddddddsSkk.",
    "kSSsddDDDDDDDDDDDddsSk",
    "kSsdDDDDDDDDDDDDDDDdsk",
], "nest back")
NEST_FRONT = check([
    "kSsdDDDDDDDDDDDDDDDdsk",
    "kSSsSSsSSsSSsSSsSSsSSk",
    "ksSSsSSsSStSsSSsSSsSsk",
    ".kssSSsSSsSSsSSsSSssk.",
    "..kkssssssssssssssk...",
    "....kkkkkkkkkkkkkkk...",
], "nest front")
NEST_PAL = {"k": (92, 60, 40), "S": (238, 200, 112), "s": (206, 160, 82), "t": (255, 232, 160), "d": (150, 108, 60),
            "D": (112, 78, 46)}

STRAW = check([
    "....k..k.k..",
    "..k.kk.kk.k.",
    ".kSkSskSsSk.",
    ".kSsSSsSSsk.",
    "kRRRRRRRRRRk",
    "kSSsSSsSSsSk",
    ".kSsSsSSsSk.",
    ".kSsSSsSsSk.",
    "..kkkkkkkk..",
], "straw")
STRAW_PAL = {"k": (110, 72, 44), "S": (240, 204, 116), "s": (204, 158, 80), "R": (214, 104, 110)}

NEST_ICON = check([
    "...kkkkkkkkkk...",
    ".kkSsSSsSSsSSkk.",
    "kSsdDDDDDDDDdsSk",
    "kSsdDDDDDDDDdsSk",
    "kSSsSSsSSsSSsSSk",
    "ksSSsSSsStSSsSsk",
    ".kssSSsSSsSSssk.",
    "..kkkkkkkkkkkk..",
], "nest icon")


def sprites():
    out = {}
    for kind in KIT:
        for co in CO.COATS[kind]:
            for mood in ("open", "joy", "closed"):
                out[f"kit_{kind}_{co['id']}_{mood}"] = kit_img(kind, co["id"], mood)
    out["nest_back"] = render(NEST_BACK, NEST_PAL)
    out["nest_front"] = render(NEST_FRONT, NEST_PAL)
    return out


ICONS = {"straw": lambda: render(STRAW, STRAW_PAL), "nest": lambda: render(NEST_ICON, NEST_PAL)}


def preview(path, scale=8):
    kinds = list(KIT)
    rowh = 20
    cols = max(len(CO.COATS[k]) for k in kinds)
    sheet = Image.new("RGBA", (cols * 44 + 4, len(kinds) * rowh + 4), (118, 168, 104, 255))
    for r, kind in enumerate(kinds):
        for i, co in enumerate(CO.COATS[kind]):
            x = 3 + i * 44
            for mood in ("open", "joy", "closed"):
                im = kit_img(kind, co["id"], mood)
                sheet.alpha_composite(im, (x, 2 + r * rowh + (rowh - 2 - im.height)))
                x += im.width + 1
    sheet.resize((sheet.width * scale, sheet.height * scale), Image.NEAREST).save(path)
