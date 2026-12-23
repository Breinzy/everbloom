"""The little props for sitting down with an animal (cuddle.js) and with an egg (eggs.js).
She's close to them there because the camera is, not because they're drawn any bigger: everything's
the size it would be in the world, next to the world's own animals. Toys, what's caught in its fur,
a thought bubble and what's in it, halves of hearts, lanterns, a picnic blanket, petals over an egg
and the cracks in it, and Alec's present as the paper comes off.

    python3 -m world.near            writes game/zone/wild/near.png + near.json
    python3 -m world.near out.png    and a sheet of them, big, to look at
"""
import json
import os
import random
import sys

from PIL import Image, ImageDraw

INK = (58, 34, 50)
PAL = {"k": INK, "w": (255, 255, 255), "W": (255, 246, 232), "c": (244, 226, 206), "C": (214, 188, 172),
       "p": (250, 178, 196), "P": (240, 128, 160), "q": (206, 84, 124), "r": (232, 92, 104), "R": (190, 62, 88),
       "y": (255, 232, 150), "Y": (250, 196, 84), "o": (234, 150, 66), "O": (190, 104, 56),
       "g": (166, 214, 118), "G": (112, 178, 92), "d": (74, 134, 84), "b": (150, 206, 240), "B": (96, 160, 220), "n": (66, 112, 180),
       "t": (222, 170, 116), "T": (184, 126, 84), "u": (138, 88, 68), "s": (238, 242, 250), "S": (206, 218, 240), "v": (196, 160, 232), "V": (150, 112, 200),
       "e": (150, 112, 130)}
ZONE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "game", "zone"))


def rows(rs, pal=None):
    pal = dict(PAL, **(pal or {}))
    im = Image.new("RGBA", (max(map(len, rs)), len(rs)))
    for y, r in enumerate(rs):
        for x, ch in enumerate(r):
            if ch in pal:
                im.putpixel((x, y), pal[ch] + (255,))
    return im


def outline(im, ink=INK):
    o = Image.new("RGBA", (im.width + 2, im.height + 2))
    a = im.load(); b = o.load()
    for y in range(im.height):
        for x in range(im.width):
            if a[x, y][3]:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    b[x + 1 + dx, y + 1 + dy] = ink + (255,)
    o.alpha_composite(im, (1, 1))
    return o


# what it's dreaming of, small enough for a bubble
WISH = {
    "heart": ["pp.pp", "pwppP", "ppPPP", ".PPq.", "..q.."],
    "bone": ["t.....t", "tttttTT", "tTTTTTT", "T.....T"],
    "brush": [".....uT", "....uT.", ".PP.T..", "PppP...", "PppP...", "wPPw...", ".ww...."],
    "ball": [".ppw.", "ppwPP", "pwPPP", "wPPPq", ".Pqq."],
    "fish": [".....bb..", "B..bbbbb.", "BBbbbbkbB", ".BBBwwwB.", "B..wwww.."],
}
HAND = ["..W....", "..W....", "..WWW..", "..WWWWW", "W.WWWWW", "WWWWWWc", ".WWWWWc", "..WWWc."]
TOYS = {
    "ball": [".ppw.", "ppwPP", "pwPPP", "wPPPq", ".Pqq."],
    "yarn": [".bBb..", "bBbBn.", "BbBnB.", "bBnBn.", ".nBn.B", "....B."],
    "acorn": [".uuu.", "uTuTu", "ttTTO", ".tTO.", "..O.."],
    "apple": ["..ug.", ".rrR.", "rwrrR", "rrrRR", ".rRR."],
    "feather": ["...ww", "..wsS", ".wsS.", ".uSS.", "uS..."],
    "snow": [".ww.", "wwsS", "wssS", ".SS."],
    "shell": [".pPp.", "pPpPq", "PpPpq", ".PPq.", "..q.."],
}
MESS = [
    ["..gG", ".gGd", "gGd.", "u..."],                              # a leaf
    [".o.O", "oYoO", ".ooO", ".u.."],                              # an autumn one
    ["u.u", "uTu", "u.u"],                                         # a burr
    ["ssS", "wsS"],                                                # a bit of snow
    [".w.", "wYw", ".w."],                                         # a daisy
    ["T..T", ".TT.", "u..."],                                      # a twig
]
PETALS = [["ppw.", "Pppp", ".Pqp"], ["wpp..", "pPppw", ".qPp."], [".wp.", "pppP", "PpqP"], ["pp..", "wpPp", "Pqpp", ".Pp."]]


def thought():
    """A cloud with room for a wish (up to 9 by 7, at 4,3)."""
    w, h = 15, 11
    im = Image.new("RGBA", (w, h)); px = im.load()
    for y in range(h):
        for x in range(w):
            if any((x - a) ** 2 + (y - b) ** 2 <= r * r for a, b, r in ((3.6, 3.8, 3.6), (7.6, 3.2, 3.5), (11, 4.4, 3.5), (10.6, 7, 3.4), (6.6, 7.4, 3.4), (3.4, 6.6, 3.3))):
                px[x, y] = (255, 253, 248, 255)
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (y + 1 >= h or not px[x, y + 1][3]):
                px[x, y] = (228, 218, 234, 255)
    return outline(im)


# the two halves fit together; "w" is the whole of it
HALF_COL = {"pink": ((255, 196, 214), (244, 128, 164), (212, 88, 134)), "gold": ((255, 240, 176), (252, 206, 98), (226, 160, 62)),
            "blue": ((196, 230, 250), (122, 184, 236), (84, 140, 210)), "mint": ((206, 244, 206), (134, 212, 158), (88, 170, 130)),
            "lilac": ((234, 214, 252), (190, 152, 234), (148, 108, 204))}


def half(side, col):
    c = HALF_COL[col]
    H = [".aa...aa.", "aaaa.aaaa", "aaaaaaaaa", "aaaaaaaaa", ".aaaaaaa.", "..aaaaa..", "...aaa...", "....a...."]
    z = [0, 0, 1, 0, -1, 0, 1, 0]                                   # how far the break wanders from the middle
    im = Image.new("RGBA", (9, 8)); px = im.load()
    for y, row in enumerate(H):
        for x, ch in enumerate(row):
            if ch == "a" and (side == "w" or ((x < 5 + z[y]) if side == "l" else (x >= 5 + z[y]))):
                d = x + y * 1.2
                px[x, y] = (c[0] if d < 4.4 else c[1] if d < 10 else c[2]) + (255,)
    if px[1, 1][3]:
        px[1, 1] = (255, 255, 255, 255)
    return outline(im)


def bulb(on):
    im = rows([".u.", "aab", "abb", ".b."], {"a": (255, 246, 190) if on else (150, 132, 150), "b": (255, 206, 96) if on else (120, 102, 126)})
    return outline(im, (96, 62, 60) if on else (74, 58, 82))


def rug():
    """A picnic blanket, gingham, seen from a little above: soft corners, a fringe."""
    w, h = 40, 15
    im = Image.new("RGBA", (w, h)); px = im.load()
    A, B, C = (255, 246, 238), (250, 190, 202), (238, 138, 162)
    for y in range(h):
        in_ = {0: 5, 1: 3, 2: 2, 3: 1}.get(min(y, h - 1 - y), 0)
        for x in range(in_, w - in_):
            n = ((x // 4) % 2) + ((y // 3) % 2)
            px[x, y] = (A, B, C)[n] + (255,)
    for x in range(2, w - 2):                                        # the near edge, turned down in shade
        for y in range(h - 1, 0, -1):
            if px[x, y][3]:
                px[x, y] = tuple(int(v * .86) for v in px[x, y][:3]) + (255,)
                break
    return outline(im, (150, 78, 104))


def crack(n):
    """How far a 14 by 16 egg is cracked: 1, 2, 3 (right round, light showing through)."""
    im = Image.new("RGBA", (14, 16))
    ys = [8, 8, 7, 8, 9, 8, 7, 7, 8, 9, 8, 7, 8, 8]
    a, b = {1: (5, 9), 2: (3, 11), 3: (1, 13)}[n]
    for x in range(a, b):
        im.putpixel((x, ys[x]), INK + (255,))
        if n > 1 and x % 4 != 1:
            im.putpixel((x, ys[x] + 1), (255, 238, 160, 255))
    for x, y in {1: [(6, 9)], 2: [(6, 9), (4, 7), (9, 10)], 3: [(6, 9), (6, 10), (4, 7), (4, 6), (9, 10), (10, 6)]}[n]:
        im.putpixel((x, y), INK + (255,))
    return im


def unwrap(n):
    """Alec's present (hearth.her_gift, 20 by 21), a step at a time: 1 the bow's gone, 2 half the paper, 3 a plain box with a smile on it."""
    from world import hearth as X
    if n == 1:
        im = X.her_gift()
        for y in range(7):
            for x in range(20):
                im.putpixel((x, y), (0, 0, 0, 0))
        for x in range(1, 19):                                       # the lid's edge, where the bow was
            im.putpixel((x, 7), (140, 96, 112, 255)); im.putpixel((x, 8), X.CREAM[0] + (255,))
        for y in range(8, 20):                                       # and no ribbon
            for x in (9, 10):
                im.putpixel((x, y), (X.CREAM[0] if y < 11 else X.CREAM[1]) + (255,))
        for x in range(1, 19):
            im.putpixel((x, 11), X.CREAM[2] + (255,))
        for x, y in ((9, 15), (10, 15), (9, 16)):
            im.putpixel((x, y), X.PINK[1] + (255,))
        return im
    s = X.Sprite(20, 21)
    s.box(0, 7, 19, 20, lambda x, y: X.CARD[0] if y < 11 else X.CARD[1] if x < 16 else X.CARD[2], X.CARD_OUT)
    for x in range(1, 19):
        s.put(x, 11, X.CARD[2])
    for x, y in ((8, 14), (11, 14), (7, 16), (12, 16), (8, 17), (9, 17), (10, 17), (11, 17)):          # somebody's drawn a face on it
        s.put(x, y, X.CARD_OUT)
    im = s.img
    if n == 2:                                                       # paper still on one half, torn down the middle
        g = unwrap(1); r = random.Random(3)
        for y in range(7, 21):
            e = 11 + (y * 5 % 4) - 1
            for x in range(e, 20):
                im.putpixel((x, y), g.getpixel((x, y)))
            im.putpixel((e, y), (255, 253, 246, 255))
    return im


def sprites():
    out = {"think": thought(), "hand": outline(rows(HAND)), "rug": rug(), "bulb": bulb(False), "bulb_on": bulb(True)}
    out.update({f"w_{k}": outline(rows(v)) if k != "fish" else rows(v) for k, v in WISH.items()})
    out.update({f"toy_{k}": outline(rows(v)) for k, v in TOYS.items()})
    out.update({f"mess{i}": outline(rows(v)) for i, v in enumerate(MESS)})
    out.update({f"petals{i}": outline(rows(v), (168, 84, 120)) for i, v in enumerate(PETALS)})
    out.update({f"h_{s}_{c}": half(s, c) for s in "lrw" for c in HALF_COL})
    out.update({f"crack{n}": crack(n) for n in (1, 2, 3)})
    out.update({f"unwrap{n}": unwrap(n) for n in (1, 2, 3)})
    return {"nb_" + k: v for k, v in out.items()}


def main():
    sp = sprites(); W = 128; x = y = rh = 0; at = {}
    for k, im in sorted(sp.items(), key=lambda q: -q[1].height):
        if x + im.width > W:
            x, y, rh = 0, y + rh + 1, 0
        at[k] = [x, y, im.width, im.height]; x += im.width + 1; rh = max(rh, im.height)
    sheet = Image.new("RGBA", (W, y + rh))
    for k, im in sp.items():
        sheet.alpha_composite(im, tuple(at[k][:2]))
    sheet.save(os.path.join(ZONE, "wild", "near.png"), optimize=True)
    with open(os.path.join(ZONE, "wild", "near.json"), "w") as f:
        json.dump(at, f, separators=(",", ":"))
    print(len(sp), "props,", sheet.size)
    if len(sys.argv) > 1:
        Z = 8; out = Image.new("RGB", (1500, 1200), (140, 200, 90)); d = ImageDraw.Draw(out); x = y = 4; rh = 0
        for k, im in sp.items():
            w, h = max(im.width * Z, 74), im.height * Z + 14
            if x + w > 1490:
                x, y, rh = 4, y + rh + 8, 0
            d.text((x, y), k[3:], fill=(0, 0, 0)); b = im.resize((im.width * Z, im.height * Z), 0); out.paste(b, (x, y + 12), b); x += w + 14; rh = max(rh, h)
        out.crop((0, 0, 1500, y + rh + 6)).save(sys.argv[1])


if __name__ == "__main__":
    main()
