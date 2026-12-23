"""Hazel's twelve garden gnomes, who got bored and wandered off (game/zone/gnomes.js).
Packed onto a sheet of their own: game/zone/wild/gnomes.png + gnomes.json.

    python3 -m world.gnomes                  write the sheet
    python3 -m world.gnomes --look out.png   all of them, big, to look at

g_<id> is each as it's found, busy with something; <id>_b, a second picture where it moves.
Light comes from the upper left; the line round each is a dark cousin of its own colour.
"""
import json
import os
import sys

from PIL import Image

from world.decor import LEAF_OUT, pack
from world.hearth import ZONE, new, rgba, rows

# hat, coat and beard: light, base, shade, line
RED = [(244, 138, 140), (222, 88, 104), (182, 62, 92), (108, 38, 70)]
BLUE = [(168, 206, 244), (112, 156, 220), (80, 114, 184), (52, 62, 118)]
GOLD = [(255, 236, 158), (246, 202, 102), (216, 154, 76), (138, 82, 50)]
GREEN = [(186, 226, 146), (122, 184, 106), (84, 140, 92), (42, 82, 66)]
LILAC = [(220, 200, 246), (178, 150, 224), (136, 106, 190), (82, 58, 126)]
PINK = [(255, 212, 224), (244, 162, 186), (212, 114, 152), (128, 56, 96)]
TEAL = [(178, 232, 222), (106, 192, 184), (68, 146, 148), (34, 82, 96)]
PEACH = [(255, 214, 170), (244, 166, 108), (208, 120, 80), (128, 62, 54)]
SNOW = [(255, 255, 252), (238, 232, 238), (208, 198, 214), (130, 114, 138)]
GINGER = [(255, 190, 120), (236, 142, 78), (196, 102, 62), (122, 58, 46)]
GREY = [(226, 222, 230), (190, 182, 198), (154, 144, 168), (98, 86, 112)]
BROWN = [(196, 144, 106), (156, 102, 78), (120, 74, 64), (74, 44, 50)]
SKIN = [(255, 222, 200), (246, 194, 168), (224, 154, 140), (150, 86, 88)]
EYE = (66, 42, 58)
BOOT = [(136, 96, 80), (104, 70, 66), (78, 50, 54), (56, 34, 44)]


def pal(hat, coat, beard):
    P = {}
    for ks, R in (("aAbB", hat), ("cCdD", coat), ("wWvV", beard), ("sSnN", SKIN), ("tTuU", BOOT)):
        for k, c in zip(ks, R):
            P[k] = c
    P["e"] = EYE; P["y"] = GOLD[1]; P["Y"] = GOLD[3]
    return P


# a hat, 14 across, its point leaning a little; a face; a beard; a coat with a belt; two boots
HAT = ["......BB......", ".....BabB.....", ".....BaAB.....", "....BaAAbB....", "....BaAAbB....", "...BaaAAAbB...", "...BaAAAAbB...", "..BaaAAAAAbB..", "..BaAAAAAAbB..", ".BBBBBBBBBBBB."]
FACE = ["..VSssssssSV..", "..VSesssseSV..", "..VnsssSssnV.."]
BEARD = ["..VwwSnnSwvV..", ".DVwwwwwwWvVD.", ".DdVwwwwWvVdD.", ".DCdVwwWvVddD.", "..DCdVWvVddD.."]
COAT = ["..DYYYyyYYYD..", "..DcCCCCCCdD..", "..DcCCCCCddD.."]
BOOTS = ["..UTTTUUTTTU..", "..UtTTUUtTTU..", "...UUU..UUU..."]


def gnome(hat, coat, beard, H=HAT, F=FACE, B=BEARD, C=COAT, L=BOOTS):
    return rows(H + F + B + C + L, pal(hat, coat, beard))


def on(w, h, *parts):
    im = new(w, h)
    for p, x, y in parts:
        im.alpha_composite(p, (x, y))
    return im


ASLEEP = ["..VSssssssSV..", "..VSssssssSV..", "..VNNssSsNNV.."]


def nettle(f=0):
    """Fishing, in no water at all."""
    g = gnome(RED, TEAL, SNOW)
    rod = rows([
        "...........kk", ".........kk.l", ".......kk...l", ".....kkh....l", "....khh.....l", "...khh......l", "..khh.......l", ".khh........l", ".kh.........l", "............l", "............l",
        "...........rl" if not f else "............l", "...........ww" if not f else "...........rl", "............." if not f else "...........ww"],
        {"k": BROWN[3], "h": BROWN[0], "l": (214, 220, 236), "r": RED[1], "w": SNOW[0]})
    return on(26, 24, (g, 0, 0), (rod, 12, 6))


def dock():
    """Fast asleep against nothing in particular."""
    hat = ["....BB........", "...BabBB......", "...BaAAbB.....", "...BBaAAbB....", ".....BaAAbB...", "....BaaAAAbB..", "...BaAAAAAAbB.", "..BaaAAAAAAbB.", "..BaAAAAAAAbB.", ".BBBBBBBBBBBB."]
    g = gnome(BLUE, PEACH, GINGER, H=hat, F=ASLEEP, C=["..DYYYyyYYYD..", ".DcCCCCCCCCdD."], L=[".UUTTTTTTTTUU.", ".UtTU....UtTU.", "..UU......UU.."])
    z = rows(["zzz", "..z", ".z.", "z..", "zzz"], {"z": (150, 132, 190)})
    return on(20, 23, (g, 0, 0), (z, 14, 1))


def bramble(f=0):
    """Out with a lantern, in broad daylight."""
    g = gnome(GOLD, LILAC, GREY)
    a, b = ((255, 250, 206), (255, 220, 118)) if not f else ((255, 238, 170), (250, 202, 100))
    lamp = rows(["..kk..", ".k..k.", ".kkkk.", "kaaabk", "kawabk", "kaabbk", ".kkkk."], {"k": BOOT[3], "a": b, "b": GOLD[2], "w": a})
    arm = rows(["DDDD", "DcCC", "DDDS"], pal(GOLD, LILAC, GREY))
    return on(21, 22, (g, 0, 0), (arm, 11, 12), (lamp, 14, 13))


def tansy():
    """Watering a daisy she's very proud of."""
    braid = ["..VSssssssSV..", "..VSesssseSV..", "..VnsRssRsnV.."]
    P = pal(GREEN, PINK, PEACH); P["R"] = (250, 160, 150)
    body = [".VwVNnssnNVwV.", ".VwVDccCcDVwV.", ".VvVDcCCdDVvV.", ".VwVDcCCdDVwV.", ".VrVDcCCdDVrV."]
    P["r"] = RED[1]
    g = rows(HAT + braid + body + ["..DcCCCCCCdD..", ".DcCCCCCCCCdD.", ".DDDDDDDDDDDD."] + ["...UTTUUTTU...", "...UUU..UUU..."], P)
    can = rows(["..kkkk....", ".k....k..k", "kkkkkkk.kb", "kabbbbkkb.", "kabbbbbk..", "kabbbbk...", ".kkkkk...."], {"k": BLUE[3], "a": BLUE[0], "b": BLUE[1]})
    fl = rows([".ww.", "wyyw", ".ww.", "..g.", ".gg.", "..g."], {"w": SNOW[0], "y": GOLD[1], "g": GREEN[2]})
    dr = rows(["d", ".", "d"], {"d": BLUE[0]})
    return on(28, 24, (g, 0, 0), (can, 12, 13), (dr, 23, 14), (fl, 24, 18))


def moss():
    """Pretending, very hard, to be a toadstool."""
    P = pal(RED, SNOW, SNOW)
    P["o"] = (255, 252, 246); P["q"] = (232, 220, 230)
    cap = [
        "......BBBBBB......",
        "....BBaaAAAABB....",
        "...BaaAAoooAAbB...",
        "..BaaAAAoooqAAbB..",
        "..BaooAAAqqAAAbB..",
        ".BaaooqAAAAAAooBB.",
        ".BaAAqAAAAAAAooqB.",
        "BaAAAAAAooAAAAqAbB",
        "BaoAAAAoooqAAAAbbB",
        "BbqAAAAAqqAAAAAbbB",
        ".BBbbbbbbbbbbbbBB.",
        "...BBBBBBBBBBBB..."]
    stalk = ["....VssssssssV....", "....VsesssseSV....", "....VSssNNssSV....", "....VwwwwwwWvV....", "....VwwwwwwWvV....", "....VwwwwWWvvV....", "....VvwwWWvvvV....", ".....VVVVVVVV....."]
    return rows(cap + stalk, P)


def burdock():
    """Reading the paper. It's yesterday's."""
    g = gnome(PEACH, BLUE, GREY)
    p = rows(["kkkkkkkkkkkkkk", "kwwwwwkkwwwwwk", "kwllwwkkwlllwk", "kwwwwwkkwwwwwk", "kwlllwkkwllwwk", "kwllwwkkwlllwk", "kwwwwwkkwwwwwk", ".kkkkkkkkkkkk."], {"k": SNOW[3], "w": SNOW[0], "l": GREY[1]})
    h = rows(["DS", "SN"], {"D": BLUE[3], "S": SKIN[0], "N": SKIN[2]})
    return on(16, 24, (g, 1, 0), (p, 1, 13), (h, 0, 16), (h, 14, 16))


def sorrel():
    """On holiday."""
    shades = ["..VSssssssSV..", "..VkkkkkkkkV..", "..VnkksskksV.."]
    P = pal(PINK, GOLD, SNOW); P["k"] = (62, 48, 78)
    g = rows(HAT + shades + BEARD + COAT + BOOTS, P)
    U = {"k": (96, 66, 88), "r": RED[1], "R": RED[0], "w": SNOW[0], "W": SNOW[1], "h": BROWN[1]}
    para = rows([".......kk.......", ".....kkRwkk.....", "...kkRRwwrrkk...", "..kRRRwwwWrrrk..", ".kRRrwwwwWWrrrk.", "kRRrrwwwwWWWrrrk", "kkkkkkkkkkkkkkkk", ".......hk.......", ".......hk......."], U)
    pole = rows(["hk"] * 15, U)
    return on(25, 30, (g, 0, 8), (pole, 16, 14), (para, 9, 6))


def thistle(f=0):
    """Picked every flower in the meadow, and can't see over them."""
    g = gnome(LILAC, GREEN, SNOW)
    fl = {"p": PINK[1], "P": PINK[2], "y": GOLD[1], "w": SNOW[0], "b": BLUE[1], "r": RED[1], "g": GREEN[1], "G": GREEN[2], "k": LEAF_OUT, "s": SKIN[0], "N": SKIN[3]}
    b = rows([
        "..rr..ww.bb..",
        ".rryrwyywbyb.",
        ".pprr.wwwybb.",
        "ppypgwGbbrrpp",
        ".pp.ggGg.ryp.",
        "...kgGGgkrr..",
        "...skgGkGks..",
        "....NkkkkN...",
        ".....gGg....."], fl)
    return on(16, 24, (g, 1, 0), (b, 1, 11 - f))


def teasel():
    """Standing on his head. It's a good way to see beetles."""
    g = gnome(TEAL, RED, GINGER).transpose(Image.ROTATE_180).transpose(Image.FLIP_LEFT_RIGHT)
    return g


def fern():
    """Taking the snail for a walk."""
    P = pal(GREEN, PEACH, SNOW)
    g = gnome(GREEN, PEACH, SNOW)
    s = rows([
        ".......k.k", "..kkk..s.s", ".kaabk.kkk", "kabbabksSk", "kabkbbksSk", "kbbbbksSSk", "ksssssSSk.", ".kkkkkkk.."],
        {"k": BROWN[3], "a": PINK[0], "b": PINK[1], "s": (250, 222, 176), "S": (226, 184, 142)})
    im = on(29, 24, (g, 0, 0), (s, 19, 14))
    for x, y in ((12, 15), (13, 16), (14, 17), (15, 17), (16, 17), (17, 16), (18, 16)):
        im.putpixel((x, y), rgba(RED[2]))
    return im


def yarrow():
    """Dressed for the weather. One snowball ready."""
    bob = [".....wwww.....", "....wwwWWv....", "....vWWWvv....", "...BBvvvvBB...", "..BaaAAAAAbB..", ".BaaAAAAAAAbB.", ".BoAAoAAoAAoB.", ".BaoAoAoAoAoB.", ".BwwwwwwwwWWB.", ".BWwWWwWWwWvB."]
    P = pal(BLUE, LILAC, GINGER); P["o"] = SNOW[0]; P["w"] = SNOW[0]; P["W"] = SNOW[1]; P["v"] = SNOW[2]
    P["g"], P["G"], P["q"], P["Q"] = GINGER
    P["r"], P["R"], P["x"], P["X"] = RED
    face = ["..QSssssssSQ..", "..QSesssseSQ..", "..QnsssSssnQ.."]
    sc = ["..QggSnnSgqQ..", ".XrrrrrrrRRRX.", ".DXXRRRRXXXdD.", ".DCdDXrRxXddD.", "..DCcXrRxXdD.."]
    g = rows(bob + face + sc + ["..DcCXrRxXdD..", "..DcCCXXXCdD..", "..DcCCCCCddD.."] + BOOTS, P)
    ball = rows([".kkk.", "kwwWk", "kwWWk", "kWWvk", ".kkk."], {"k": BLUE[2], "w": SNOW[0], "W": SNOW[1], "v": (204, 216, 240)})
    arm = rows(["DDD", "DcS", "DDD"], P)
    return on(19, 24, (g, 0, 0), (arm, 11, 13), (ball, 14, 11))


def clover():
    """Building a sandcastle, with a flag."""
    g = gnome(GOLD, RED, BROWN)
    S = {"k": (150, 104, 72), "a": (255, 234, 184), "b": (242, 208, 150), "c": (216, 172, 116), "f": RED[1], "p": BROWN[3], "d": (122, 82, 64)}
    c = rows(["......pff....", "......pfff...", "......p......", "....k.k.k....", "...kakakbk...", "...kabbbck...", ".k.kabddck.k.", "kakkabddckkbk", "kabbabbbbccck", "kabbbbddbbcck", "kabbbbddbbcck", ".kkkkkkkkkkk."], S)
    return on(28, 24, (g, 0, 0), (c, 14, 12))


ALL = {"nettle": (nettle, 2), "dock": dock, "bramble": (bramble, 2), "tansy": tansy, "moss": moss, "burdock": burdock, "sorrel": sorrel, "thistle": (thistle, 2), "teasel": teasel, "fern": fern, "yarrow": yarrow, "clover": clover}


def sprites():
    out = {}
    for k, v in ALL.items():
        if isinstance(v, tuple):
            out["g_" + k] = v[0](0); out["g_" + k + "_b"] = v[0](1)
        else:
            out["g_" + k] = v()
    return out


def main():
    sp = sprites()
    if "--look" in sys.argv:
        z, W = 9, 1500
        x = y = 10
        sh, at = 0, []
        for n, im in sp.items():
            if n.endswith("_b"):
                continue
            if x + im.width * z > W:
                x, y, sh = 10, y + sh + 18, 0
            at.append((n, x, y)); x += im.width * z + 24; sh = max(sh, im.height * z)
        S = Image.new("RGBA", (W, y + sh + 10), (134, 186, 104, 255))
        for n, x, y in at:
            S.alpha_composite(sp[n].resize((sp[n].width * z, sp[n].height * z), 0), (x, y))
        S.convert("RGB").save(sys.argv[sys.argv.index("--look") + 1])
        return
    S, rects = pack(sp, 160)
    S.save(os.path.join(ZONE, "wild", "gnomes.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "gnomes.json"), "w") as f:
        json.dump(rects, f, separators=(",", ":"))
    print(len(rects), "pictures,", S.size)


if __name__ == "__main__":
    main()
