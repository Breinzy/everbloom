"""Little things for the animals to wear: hats and bows, things for round their necks,
and glasses; and where on every picture of every animal they go.

    python3 -m world.wear              wild/wear.png + wild/wear.json
    python3 -m world.wear --look OUT   every one of them, big
    python3 -m world.wear --on OUT     tried on: every animal, every way it sits, walks and sleeps

One picture of each does for everybody: an animal's picture only says where the brim
sits on its head ("at": the head's x, y; the neck's x, y; and its eyes, for glasses),
and dress.js lays the one over the other. Queso, Yuuki and Pika move about more, and
their rig (pets/rig.py) knows exactly where the head is in every frame, so theirs come
from that.
"""
import json
import os
import sys

from PIL import Image, ImageDraw

from pets import rig
from world.hearth import ZONE

K = (62, 38, 56)


def C(*c):
    return dict(zip("abcdefg", c))


# Drawn as grids: a the colour, c its light, b its shade; the rest are BASE's. With each,
# the row that sits level with the top of the head.
HATS = {
 "bow": ("""
.kk.....kk.
kcbk...kcbk
kcaakkkaabk
kaaakckaabk
kaabkakaabk
kabk.k.kabk
.kk.....kk.""", 5),
 "beanie": ("""
.....kkk.....
....kwwwk....
....kwwWk....
...kkkkkkk...
..kccaaaabk..
.kcaabaabaak.
.kaaabaabaabk
kwwWwwWwwWwwk
kWwwWwwWwwWWk
.kkkkkkkkkkk.""", 7),
 "party": ("""
....k....
...kwk...
..kwWwk..
...kkk...
...kak...
..kcabk..
..kwwak..
.kcaawwk.
.kcaaabk.
kcwwaaabk
kaaawwabk
.kkkkkkk.""", 9),
 "straw": ("""
.....kkkkkkk.....
....kccccaabk....
....kcacacabk....
...kcacacacabk...
...krrrrrrrrrk...
.kkkRRRRRRRRRkkk.
kccacacacacacacbk
kacacacacacacacbk
.kkkkkkkkkkkkkkk.""", 6),
 "witch": ("""
.........kkk...
.......kkabk...
......kcabk....
.....kcaabk....
.....kcaabk....
....kcaaabbk...
....krrgrrRk...
...kkkkgkkkkk..
.kkcccaaaaabbkk
kcccaaaaaaabbbk
.kkkkkkkkkkkkk.""", 8),
 "crown": ("""
.k....k....k.
kak..kak..kak
kckkkcakkkkbk
kcaakcaakaabk
kcaaaraaaaabk
kcagarabaeabk
kaaaaaaaaaabk
.kkkkkkkkkkk.""", 6),
 "flowers": ("""
.....kpk.....
.kwk.pypkkyk.
kwywkkpkGyoyk
kgwgGgGgGgyGk
.kGkGkgkGkGk.
..k.k.k.k.k..""", 4),
 "tophat": ("""
..kkkkkkkkk..
.kcccaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.krrrrrrrRRk.
kkkkkkkkkkkkk
kccaaaaaaaabk
.kkkkkkkkkkk.""", 8),
 "chef": ("""
...kkkkkkk...
.kkwwwwwwWkk.
kwwwWwwWwwWWk
kwwwwwwwwwWWk
kwwwWwwwWwWk.
.kwwWwwwWwWk.
..kwwwwwwWk..
..kwWwWwWWk..
..kwwwwwwWk..
...kkkkkkk...""", 8),
 "toadstool": ("""
....kkkkkkk....
..kkcaawwaakk..
.kcaaawwwwaabk.
kcwwaaawwaaabbk
kwwwwaaaaawwabk
kawwaaaaaawwabk
.kaaaaaaaaaabk.
..kkkkkkkkkkk..
...kwwWWWWk....
....kkkkkk.....""", 7),
 "frog": ("""
..kkk...kkk..
.kwwwk.kwwwk.
.kwewkkkwewk.
.kcwakcakwabk
kcaaaaaaaaabk
kcaaaaaaaaabk
kpaaekkkeapbk
kaaaaaaaaaabk
.kkkkkkkkkkk.""", 7),
 "ears": ("""
.kkk...kkk.
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
.kwwk.kwwk.
..krrrrrk..
...kkkkk...""", 7),
 "santa": ("""
........kkk....
.....kkkaaakk..
....kcaaaaaabk.
...kcaaaaakkbk.
..kcaaaaaabkkkk
..kcaaaaaabkwwk
.kcaaaaaaabkwWk
kwwwwwwwwwwwkk.
kwWwwWwwWwwWk..
.kkkkkkkkkkk...""", 7),
 "strawb": ("""
.....kGk.....
..kkkkGkkkk..
.kgGgkgkgGgk.
.kkGgGgGgGkk.
.kckGkaGkakk.
.kcaaayaaabk.
kcayaaaaayabk
kcaaaayaaaabk
kaayaaaaayabk
.kkkkkkkkkkk.""", 8),
 "cowboy": ("""
....kkk.kkk....
...kccakaabk...
...kcaaaaabk...
...kcaaaaabk...
.k.krrryrrRk.k.
kakkkkkkkkkkkak
kccaaaaaaaaaabk
.kkccaaaaabbkk.
...kkkkkkkkk...""", 6),
 "nightcap": ("""
......kkkkk....
....kkcaawwkk..
...kcaawwaaabk.
..kcwwaaaawwkbk
..kwaaaawwaakak
.kaaawwaaaaakkk
kwwwwwwwwwwkwwk
kwWwwWwwWwWkwWk
.kkkkkkkkkk.kk.""", 6),
 "acorn": ("""
.....kk....
.....kbk...
...kkkkkk..
.kkcacacbkk
kcacacacabk
kacacacacbk
kcacacababk
.kkkkkkkkk.""", 6),
 "propeller": ("""
..kkkk.kkkk..
.krrrkkktttk.
..kkkkykkkk..
.....kkk.....
...kkrrykk...
..kcrryyttk..
.kcrrryyyttk.
.krrrryyyttk.
kgggggggggGGk
.kkkkkkkkkkk.""", 8),
 "pirate": ("""
.....kkkkk.....
...kkaaaaakk...
..kcaawwwaabk..
.kcaaawewaaabk.
kcaaaawwwaaaabk
kcaawaakaawaabk
kyaaawwawwaaayk
.kyykkkkkkkyyk.
..kk.......kk..""", 7),
 "tiara": ("""
.....kkk.....
....kgGgk....
.k..kwgwk..k.
kwkkcwkwckkwk
kcwwckpkcwwck
.kccckkkccck.
..kk.....kk..""", 5),
 "rain": ("""
....kkkkkkk....
..kkccaaaaakk..
.kccaaabaaaabk.
.kcaaaabaaaabk.
kcaaaaabaaaaabk
kccaaaabaaaabbk
kkkkkkkkkkkkkkk
kccaaaaaaaaabbk
.kkkkkkkkkkkkk.""", 7),
 "beret": ("""
......k......
..kkkkakkkkk.
.kccaaaaaabbk
kccaaaaaaaabk
kcaaaaaaaaabk
.kaaaaaaaabk.
..kkbbbbbkk..
....kkkkk....""", 6),
 "flowerpot": ("""
....kkk....
...kpppk...
..kppypPk..
...kpPpk...
....kgk....
..kkkgkkk..
.kccaaaabk.
.kkkkkkkkk.
..kcaaabk..
..kcaaabk..
...kkkkk...""", 9),
 "daisy": ("""
..kk.kk..
.kwwkwwk.
.kwwwwwk.
kwwwyywwk
kwwyyYwwk
.kwwYYwk.
.kwwkwwk.
..kk.kk..""", 5),
 "cupcake": ("""
.....kk....
....krRk...
...kkkkkk..
..kcaaaabk.
.kcaayaaabk
.kaaaaaapak
kcatcaaaabk
kkkkkkkkkkk
.kdedededk.
.kdedededk.
..kkkkkkk..""", 9),
 "birdie": ("""
...kkkk.....
..kcaaak....
.kkaeaaak...
kykawaaaakkk
.kkwwaabbbk.
..kwwwabbk..
...kkkkkk...
....o.o.....""", 6),
 "boppers": ("""
.k.......k.
kyk.....kyk
yyYk...kyyY
kYk.....kYk
.k.......k.
..k.....k..
..k.....k..
...k...k...
..krrrrrk..
...kkkkk...""", 8),
 "halo": ("""
..kkkkkkkk..
.kyyyyyyyyk.
kyykkkkkkyyk
kyk......kYk
kyYkkkkkkYYk
.kYYYYYYYYk.
..kkkkkkkk..
............
............""", 8),
 "leaf": ("""
.......kk
.....kkck
...kkcagk
..kcagabk
.kcgaabk.
.kgaabk..
.kkkkk...
.k.......""", 7),
}
NECKS = {
 "bowtie": """
kk.....kk
kckk.kkbk
kcaakaabk
kaakkkabk
kk.....kk""",
 "bandana": """
kkkkkkkkk
kcaacaaak
.kawaabk.
..kacbk..
...kbk...
....k....""",
 "scarf": """
.kkkkkkkk.
kcawwaawwk
kbaWWbbWWk
.kkkkkaawk
.....kwwak
.....kaawk
......kkk.""",
 "bell": """
kkkkkkkkk
kcaaaaabk
.kkkykkk.
..kyyYk..
..kyeYk..
...kkk...""",
 "pearls": """
w.......w
Pw.....wP
.Pw...wP.
..PwPwP..
...P.P...""",
 "medal": """
kr.....rk
.krk.krk.
..krkrk..
...kkk...
..kyyYk..
..kywYk..
...kkk...""",
 "lei": """
p.......w
gyg...gpg
.gpgwgyg.
..gygpg..
...g.g...""",
}
# one lens, and what joins two of them; o is clear
LENS = {
 "round": ("""
.aaa.
a...a
a...a
a...b
.bbb.""", K),
 "shades": ("""
kkkkk
kecek
keeek
keeek
.kkk.""", K),
 "hearts": ("""
kk.kk
kckak
kaaak
.kak.
..k..""", K),
 "stars": ("""
..k..
kkakk
kaaak
.kak.
kk.kk""", K),
 "gold": ("""
.yyy.
y...y
y...y
y...Y
.YYY.""", (214, 150, 40)),
}
ROSE=C((240,104,150),(196,62,112),(255,176,204))
RED=C((226,70,72),(172,40,58),(255,142,124))
SKY=C((104,176,236),(62,122,190),(176,222,255))
LEM=C((252,208,84),(216,156,46),(255,240,164))
MINT=C((120,206,150),(70,150,110),(186,240,196))
LIL=C((178,142,230),(126,92,184),(218,196,255))
INK=C((74,66,92),(48,42,64),(112,104,136))
TEAL=C((70,170,170),(40,118,128),(140,220,212))
MUST=C((226,164,56),(176,114,38),(250,208,116))
CREAM=C((246,232,206),(212,188,158),(255,250,238))
BASE = {"k": K, "w": (255, 251, 242), "W": (222, 212, 222), "r": (230, 82, 92), "R": (180, 50, 76), "y": (255, 210, 84), "Y": (226, 160, 50), "g": (96, 176, 92),
        "G": (58, 126, 78), "p": (255, 152, 184), "P": (220, 100, 146), "e": (48, 34, 50), "o": (240, 150, 70), "t": (84, 168, 226), "T": (52, 116, 184)}
VAR = {"bow":[("rose",ROSE),("red",RED),("sky",SKY),("lemon",LEM),("mint",MINT),("lilac",LIL)],
 "beanie":[("red",RED),("teal",TEAL),("mustard",MUST),("lilac",LIL)],"party":[("pink",ROSE),("blue",SKY),("green",MINT)],
 "straw":[("",dict(C((240,204,120),(204,154,80),(255,234,170))))],"witch":[("",dict(C((84,68,150),(56,44,108),(124,108,196)),r=(240,150,70),R=(200,104,50),g=(255,220,100)))],
 "crown":[("",dict(C((255,206,72),(214,146,40),(255,240,160)),g=(90,190,230),e=(120,210,130),r=(230,70,90)))],"flowers":[("",{})],
 "tophat":[("",INK)],"chef":[("",{})],"toadstool":[("",RED)],"frog":[("",dict(C((132,200,96),(86,150,74),(184,232,136))))],"ears":[("",{})],
 "santa":[("",RED)],"strawb":[("",dict(RED,y=(255,224,130)))],"cowboy":[("",dict(C((178,118,74),(132,80,54),(216,162,108)),r=(110,60,46),R=(86,44,38)))],
 "nightcap":[("",SKY)],"acorn":[("",C((160,108,66),(116,74,50),(202,152,96)))],"propeller": [("", {"c": (255, 142, 124)})],"pirate":[("",dict(INK,y=(240,190,80)))],
 "tiara":[("",dict(C((230,230,246),(180,180,210),(255,255,255)),c=(206,208,232),g=(130,200,250),G=(80,150,220)))],"rain":[("",LEM)],"beret":[("",RED),("ink",INK)],
 "flowerpot":[("",C((222,130,84),(176,90,62),(246,174,122)))],"daisy":[("",{}),("pink",{"w":(255,176,204)}),("sun",{"w":(255,210,84),"y":(150,92,54),"Y":(116,68,44)})],
 "cupcake":[("",dict(C((255,182,208),(226,134,170),(255,220,232)),d=(250,222,150),e=(226,180,104),y=(120,200,240),t=(255,220,90),p=(130,210,140)))],
 "birdie":[("",dict(C((96,160,232),(60,112,186),(160,206,255)),w=(255,250,236)))],"boppers":[("",{})],"halo":[("",dict(y=(255,236,140),Y=(246,200,90)))],"leaf":[("",dict(C((130,196,92),(84,150,74),(186,230,130)),g=(222,240,170)))],
 "bowtie": [("red", RED), ("sky", SKY), ("lemon", LEM), ("ink", INK)], "bandana": [("red", RED), ("sky", SKY), ("mint", MINT), ("mustard", MUST)],
 "scarf": [("red", RED), ("teal", TEAL), ("rose", ROSE)], "bell": [("red", RED), ("sky", SKY)], "pearls": [("", {"w": (255, 248, 252), "P": (196, 172, 222)})], "medal": [("", {})], "lei": [("", {})],
 "round": [("red", RED), ("teal", TEAL)], "shades": [("", dict(INK, c=(150, 150, 190)))], "hearts": [("", ROSE)], "stars": [("", LEM)], "gold": [("", {})]}
VAR["beret"][0] = ("red", RED)
VAR["daisy"][0] = ("white", {})


def grid(text):
    g = text.strip("\n").split("\n")
    w = max(map(len, g))
    return [r.ljust(w, ".") for r in g]


def draw(text, colours):
    pal = dict(BASE, **colours)
    g = grid(text)
    im = Image.new("RGBA", (len(g[0]), len(g)))
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if ch != ".":
                im.putpixel((x, y), tuple(pal[ch]) + (255,))
    return im


def things():
    """id -> (slot, picture, the row that sits level with its anchor)"""
    out = {}
    for slot, table in (("head", HATS), ("neck", NECKS), ("eyes", LENS)):
        for n, d in table.items():
            text, row = d if slot != "neck" else (d, 0)
            for v, c in VAR[n]:
                out[n + ("_" + v if v else "")] = (slot, draw(text, c), row if slot == "head" else 0 if slot == "neck" else row)
    return out


# ------------------------------------------------------------------ where on each animal
# the head: [x, the row its brim sits on]; the neck: [x, the row it's tied at]
FRONT = {
    "coat_fox": (9, 5, 9, 14), "coat_bunny": (7, 6, 7, 13), "coat_hedgehog": (8, 2, 8, 11), "coat_redpanda": (9, 3, 9, 14), "coat_fawn": (8, 3, 8, 12),
    "coat_owl": (7, 2, 7, 12), "coat_otter": (9, 1, 9, 13),
    "kit_fox": (5, 4, 5, 11), "kit_bunny": (5, 5, 5, 10), "kit_hedgehog": (5, 1, 5, 9), "kit_redpanda": (5, 3, 5, 11), "kit_fawn": (6, 2, 6, 10),
    "kit_owl": (5, 1, 5, 8), "kit_otter": (5, 1, 5, 10),
    "nf_alpaca": (8, 2, 8, 14), "nf_capybara": (8, 4, 8, 16), "nf_capybara_bath": (8, 4), "nf_kid": (8, 2, 8, 12), "nf_corgi": (9, 4, 9, 14), "nf_husky": (9, 4, 9, 14),
    "nf_shiba": (9, 4, 9, 14), "nf_cottontail": (7, 6, 7, 13), "nf_sloth": (8, 1, 8, 12), "nf_beagle": (9, 1, 9, 13), "nf_dalmatian": (9, 1, 9, 13), "nf_golden": (9, 1, 9, 13),
    "nf_penguin": (8, 1, 8, 10), "nf_hoglet": (8, 2, 8, 11), "nf_seal": (9, 1, 9, 9), "nf_duckling": (5, 1),
    "fox": (9, 5, 9, 14), "bunny": (7, 6, 7, 13), "hog": (8, 2, 8, 11), "panda": (9, 3, 9, 14), "fawn": (8, 3, 8, 12), "owl_band": (7, 2, 7, 12), "owl": (7, 2, 7, 12), "otter": (9, 1, 9, 13),
    "bat": (8, 4, 8, 14), "mole": (10, 1, 10, 11), "axo": (13, 1, 13, 10), "axo_float": (13, 1), "tort": (10, 9, 10, 14), "leo": (8, 3, 8, 12),
}
MOODS = ("open", "joy", "closed", "teary", "hoot")
# everything else they do, one picture at a time (lying down, there's no seeing its neck)
OTHER = {
    "coat_fox_sleep": (6, 3), "coat_bunny_sleep": (5, 3), "coat_hedgehog_sleep": (8, 2), "coat_redpanda_sleep": (6, 3), "coat_fawn_sleep": (8, 3), "coat_owl_sleep": (7, 1), "coat_otter_sleep": (6, 3),
    "roam_fawn_go0": (16, 4, 15, 10), "roam_fawn_go1": (16, 4, 15, 10), "roam_fawn_graze": (20, 6), "roam_owl_go0": (16, 3, 16, 13), "roam_owl_go1": (16, 3, 16, 13),
    "roam_bunny_go0": (14, 6, 13, 12), "roam_bunny_go1": (19, 3, 15, 8), "roam_fox_go0": (22, 3, 20, 10), "roam_fox_go1": (22, 3, 20, 10),
    "roam_redpanda_go0": (22, 2, 20, 10), "roam_redpanda_go1": (22, 2, 20, 10), "roam_hedgehog_go0": (14, 2), "roam_hedgehog_go1": (14, 2),
    "roam_otter_go0": (21, 1, 18, 8), "roam_otter_go1": (21, 1, 18, 8), "roam_otter_swim0": (21, 1), "roam_otter_swim1": (21, 1), "roam_otter_float0": (20, 1), "roam_otter_float1": (20, 1),
    "fox_curl": (6, 3), "bunny_loaf": (5, 3), "bunny_ribbon": (7, 6), "bunny_ribbon_w": (7, 6), "hog_ball": (8, 2), "panda_curl": (6, 3), "panda_look_l": (9, 3, 9, 14), "panda_look_r": (9, 3, 9, 14),
    "panda_flick_l": (9, 3, 9, 14), "panda_flick_r": (9, 3, 9, 14), "fawn_lie": (8, 3), "owl_sleep": (7, 1), "owl_fly0": (16, 3, 16, 13), "owl_fly1": (16, 3, 16, 13), "owl_band_tilt": (8, 2, 7, 12),
    "otter_swim0": (10, 1), "otter_swim1": (10, 1), "otter_shell": (9, 1), "otter_eat0": (9, 1), "otter_eat1": (9, 1), "otter_curl": (6, 3),
    "tort_walk_0": (22, 4), "tort_walk_1": (22, 4), "tort_walk_joy": (22, 4), "leo_run_0": (19, 3, 17, 10), "leo_run_1": (19, 3, 17, 10), "leo_run_joy": (20, 3, 17, 10),
    "leo_crouch_0": (21, 7), "leo_crouch_1": (21, 7), "leo_leap": (21, 3, 17, 9), "leo_curl": (7, 4),
}
UPSIDE = {"bat_hang": (8, 18, 8, 8)}                                   # hanging by its feet: its hat stays on, all the same


def sheets():
    """every picture of an animal there is: name -> image (one coat of each does)"""
    at = json.load(open(os.path.join(ZONE, "zones", "home", "zone.json")))["sprites"]
    out = {n: (at[n][:4], "home") for n in at}
    imgs = {"home": Image.open(os.path.join(ZONE, "zones", "home", "atlas.png")).convert("RGBA")}
    for f in ("fam", "roam", "minefriends", "brook", "fawn", "owl", "rescue"):
        imgs[f] = Image.open(os.path.join(ZONE, "wild", f + ".png")).convert("RGBA")
        for n, r in json.load(open(os.path.join(ZONE, "wild", f + ".json"))).items():
            if isinstance(r, list) and len(r) >= 4:
                out.setdefault(n, (r[:4], f))
    return {n: imgs[f].crop((r[0], r[1], r[0] + r[2], r[1] + r[3])) for n, (r, f) in out.items()}


FIRST = dict(fox="red", bunny="snowdrop", hedgehog="cinnamon", redpanda="classic", fawn="spotted", owl="tawny", otter="brown")


def coated(n):
    """a picture's own name, from its name here, which has no coat in it"""
    p = n.split("_")
    return "_".join([p[0], p[1], FIRST[p[1]]] + p[2:]) if p[0] in ("coat", "kit", "roam") else n


def eyes(a, b, row):
    """where its eyes are: whatever's different when they're shut"""
    pts = [(x, y) for y in range(min(a.height, b.height)) for x in range(min(a.width, b.width)) if a.getpixel((x, y)) != b.getpixel((x, y))]
    if not pts:
        return []
    mid = (min(x for x, _ in pts) + max(x for x, _ in pts)) / 2
    out = []
    for side in ([p for p in pts if p[0] < mid], [p for p in pts if p[0] > mid]):
        xs, ys = [x for x, _ in side], [y for _, y in side]
        out.append([round((min(xs) + max(xs)) / 2 - (0.01 if side[0][0] < mid else -0.01)), min(ys) + (max(ys) - min(ys)) // 2])
    return out


def spots():
    S = sheets()
    at = {}
    for k, p in list(FRONT.items()) + list(UPSIDE.items()):
        ims = {m: S[coated(f"{k}_{m}")] for m in MOODS if coated(f"{k}_{m}") in S}
        e = eyes(ims["open"], ims["closed"], 0) if "closed" in ims and "open" in ims and k not in UPSIDE else []
        for m in ims:
            at[f"{k}_{m}"] = {"h": p[:2]}
            if len(p) > 2:
                at[f"{k}_{m}"]["n"] = p[2:]
            if e:
                at[f"{k}_{m}"]["e"] = e
            if k in UPSIDE:
                at[f"{k}_{m}"]["v"] = 1
    for n, p in OTHER.items():
        assert coated(n) in S, n
        at[n] = {"h": p[:2]}
        if len(p) > 2:
            at[n]["n"] = p[2:]
    return at


# Queso, Yuuki and Pika: where their heads are, from the same numbers that move them
PET_FRONT = {"cat": (9, 4), "grey": (10, 4), "blonde": (10, 4)}
PET_SIDE = {"cat": (7, 4), "grey": (8, 4), "blonde": (8, 4)}


def pet_spots():
    out = {}
    for key in rig.PETS:
        p = rig.PETS[key]
        out[key] = {}
        for (view, anim), cycle in rig.CYCLES.items():
            if key not in rig.ONLY.get(anim, (key,)):
                continue
            fr = []
            for f in cycle:
                g = lambda k, d=0: f.get(k, d) or 0
                if view == "side":
                    bottom = p["leg_y"] + len(p["leg"]) - 1
                    ox, oy = rig.CX - p["side_cx"], rig.FEET_Y - bottom + g("bob") - g("stiff")
                    dy = -g("chin") + g("rub") + g("dig") + g("nose")
                    hx, hy = PET_SIDE[key]
                    fr.append({"h": [ox + hx, oy + dy + hy], "n": [ox + hx + 1, oy + dy + p["neck"]]} if not (g("rub") or g("dig")) else {"h": [ox + hx, oy + dy + hy]})
                    continue
                if f.get("roll") is not None:                             # on her back: it's come off
                    fr.append({})
                    continue
                rows = p["back"] if view == "up" else p["front"]
                ox, oy = rig.CX - p["front_cx"], rig.FEET_Y - rig._bottom(rows)
                dx, dy = g("shake"), g("sink") - g("hop") - g("chin") + g("duck")
                hx, hy = PET_FRONT[key]
                o = {"h": [ox + hx + dx, oy + dy + hy]}
                if not g("sink") and view != "up":
                    o["n"] = [ox + hx, oy + p["neck"] - g("hop")]
                if view == "down":
                    o["e"] = [[ox + x + dx, oy + dy + y] for x, y in p["eyes"]]
                fr.append(o)
            out[key][f"{view}_{anim}"] = fr
    return out


# ------------------------------------------------------------------ out
def pack(sp, W=160):
    x = y = rh = 0
    at = {}
    for k, im in sorted(sp.items(), key=lambda q: (-q[1].height, q[0])):
        if x + im.width > W:
            x, y, rh = 0, y + rh + 1, 0
        at[k] = [x, y, im.width, im.height]
        x += im.width + 1
        rh = max(rh, im.height)
    sheet = Image.new("RGBA", (W, y + rh))
    for k, im in sp.items():
        sheet.alpha_composite(im, tuple(at[k][:2]))
    return sheet, at


def dress(im, a, th, *ids, pad=16):
    """an animal's picture with those on it, and room above it"""
    out = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2))
    out.alpha_composite(im, (pad, pad))
    for i in sorted(ids, key=lambda i: ("neck", "eyes", "head").index(th[i][0])):
        slot, pic, row = th[i]
        if slot == "eyes" and "e" in a:
            for x, y in a["e"]:
                out.alpha_composite(pic, (pad + x - 2, pad + y - 1))
            (x0, y0), (x1, _) = a["e"]
            for x in range(x0 + 3, x1 - 2):
                out.putpixel((pad + x, pad + y0), pic.getpixel((2, 0)) if pic.getpixel((2, 0))[3] else K + (255,))
        elif slot == "neck" and "n" in a:
            x, y = a["n"]
            out.alpha_composite(pic, (pad + x - pic.width // 2, pad + y))
        elif slot == "head" and "h" in a:
            x, y = a["h"]
            if a.get("v"):
                out.alpha_composite(pic.transpose(Image.FLIP_TOP_BOTTOM), (pad + x - pic.width // 2, pad + y - (pic.height - 1 - row)))
            else:
                out.alpha_composite(pic, (pad + x - pic.width // 2, pad + y - row))
    return out


def board(cells, path, Z=5, W=1560):
    x = y = 4
    sh, put = 0, []
    for n, im in cells:
        b = im.getbbox()
        im = im.crop(b)
        w, h = im.width * Z + 10, im.height * Z + 16
        if x + w > W:
            x, y, sh = 4, y + sh, 0
        put.append((n, im, x, y))
        x += max(w, 64)
        sh = max(sh, h)
    T = Image.new("RGB", (W, y + sh + 4), (150, 196, 122))
    d = ImageDraw.Draw(T)
    for n, im, x, y in put:
        big = im.resize((im.width * Z, im.height * Z), 0)
        T.paste(big, (x, y + 11), big)
        d.text((x, y), n, fill=(0, 0, 0))
    T.save(path)
    print(path, T.size)


def tried_on(path):
    th, S, at, ps = things(), sheets(), spots(), pet_spots()
    hs, ns, es = ([i for i in th if th[i][0] == s] for s in ("head", "neck", "eyes"))
    cells = []
    for i, (n, a) in enumerate(sorted(at.items(), key=lambda q: (q[0] in OTHER, 0))):
        if n.rsplit("_", 1)[-1] in ("joy", "closed", "teary", "hoot"):
            continue
        cells.append((n.replace("coat_", ""), dress(S[coated(n)], a, th, hs[i * 7 % len(hs)], ns[i * 5 % len(ns)], es[i % len(es)] if i % 2 else hs[i * 7 % len(hs)])))
    board(cells, path)
    from pixel import render
    pets = []
    for key in rig.PETS:
        for (view, anim), cycle in rig.CYCLES.items():
            if f"{view}_{anim}" not in ps[key]:
                continue
            for i, f in enumerate(cycle[:2]):
                im = render(rig.frame(key, view, f), {k: tuple(v) for k, v in rig.PETS[key]["palette"].items()})
                j = len(pets)
                pets.append((f"{anim}{i}", dress(im, ps[key][f"{view}_{anim}"][i], th, hs[j // 4 % len(hs)], ns[j // 2 % len(ns)], *([es[j // 2 % len(es)]] if j % 4 > 1 else []))))
    board(pets, path.replace(".png", "-pets.png"))


def main():
    th = things()
    sheet, at = pack({"w_" + k: im for k, (_, im, _) in th.items()})
    sheet.save(os.path.join(ZONE, "wild", "wear.png"), optimize=True)
    data = {"pics": at, "row": {k: r for k, (s, _, r) in th.items() if s == "head"}, "at": spots(), "pets": pet_spots()}
    with open(os.path.join(ZONE, "wild", "wear.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print(len(th), "things,", sheet.size, len(data["at"]), "pictures,", len(json.dumps(data, separators=(",", ":"))), "bytes")


if __name__ == "__main__":
    if "--look" in sys.argv:
        board([(k, im) for k, (_, im, _) in things().items()], sys.argv[sys.argv.index("--look") + 1], 6)
    elif "--on" in sys.argv:
        tried_on(sys.argv[sys.argv.index("--on") + 1])
    else:
        main()
