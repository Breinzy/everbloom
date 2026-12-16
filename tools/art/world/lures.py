"""The lures she brews at the cauldron, as bag icons: one for each friend.
Drawn like the dishes (world.tackle): the insides only, outlined by
world.fish.outline(); `after` adds what floats outside (steam, sparkles).

    python3 -m world.lures OUT.png [ZOOM]     a contact sheet
"""
import sys

from pixel import render, zoom
from world.fish import outline, K

LURES = {
    # a blue bowl heaped with carrot sticks and radish coins
    "crunch": (outline([
        "...g...g.....",
        "..gO..gO.g...",
        "...O..O.gO...",
        "...Oo.O..Or..",
        "rR.OoOo.oOrR.",
        "rRrOoOoooOrRr",
        "bBBBBBBBBBBBb",
        ".bBBBBBBBBBb.",
        "..bbbbbbbbb..",
    ]), {"k": K, "g": (110, 180, 90), "O": (246, 140, 60), "o": (255, 190, 110), "r": (226, 72, 110),
         "R": (255, 236, 240), "b": (110, 160, 210), "B": (160, 204, 236)}),
    # a pumpkin pie in its tin, a slice gone
    "pie": (outline([
        "....cCcCc....",
        "..cCPcPPcCc..",
        ".cPPcPPcPPpc.",
        "cCPcPPcPPcPCc",
        "HcCcCcCcCcCcH",
        ".HHHHHHHHHHH.",
        "..TTTTTTTTT..",
    ], after=[(4, -2, "s"), (5, -3, "s"), (8, -3, "s"), (7, -2, "s")]),
        {"k": K, "c": (226, 170, 100), "C": (246, 212, 150), "P": (246, 150, 70), "p": (255, 196, 120),
         "H": (214, 160, 92), "T": (184, 196, 210), "s": (255, 255, 255)}),
    # lavender and sunflowers, tied with a pink bow
    "posy": (outline([
        ".v.......v.",
        ".V..yYy..V.",
        ".v.YOoOY.v.",
        ".VyYoOoYyV.",
        "..lyYyYyl..",
        "..lglglgl..",
        "...lgggl...",
        "...pPpPp...",
        "....ggg....",
        "....glg....",
        "....ggg....",
    ]), {"k": K, "v": (150, 112, 214), "V": (196, 164, 246), "y": (240, 180, 40), "Y": (255, 220, 90),
         "O": (150, 96, 50), "o": (190, 130, 70), "l": (90, 160, 90), "g": (120, 190, 100),
         "p": (232, 110, 160), "P": (255, 180, 210)}),
    # a teacup of pale moon tea on its saucer, a crescent on the cup
    "moontea": (outline([
        ".wwwwwwwww....",
        ".wTTTTTTTw....",
        ".wWWWWWWWwww..",
        ".wWWmWWWWw.w..",
        ".wWmmWWWWw.w..",
        "..wWmWWWwww...",
        "...wwwwww.....",
        "SSSSSSSSSSSS..",
        ".ssssssssss...",
    ], after=[(4, -2, "e"), (5, -3, "e"), (6, -2, "e"), (7, -3, "e")]),
        {"k": K, "w": (196, 186, 230), "W": (246, 242, 255), "T": (214, 196, 255), "m": (255, 214, 90),
         "S": (236, 230, 250), "s": (190, 180, 220), "e": (240, 236, 255)}),
    # a tall glass: melon, cream and melon again, dewberries on top
    "parfait": (outline([
        "..b.Bb...",
        ".bBbbBb..",
        "gWWWWWWWg",
        "gWWWWWWWg",
        "gGGGGGGGg",
        "gGMGGMGGg",
        ".gWWWWWg.",
        ".gGGMGGg.",
        "..gGGGg..",
        "...ggg...",
        "....g....",
        "....g....",
        "..ggggg..",
    ]), {"k": K, "b": (90, 120, 200), "B": (150, 180, 240), "W": (255, 250, 240), "G": (176, 226, 140),
         "M": (130, 200, 110), "g": (200, 230, 240)}),
    # a ring of leaves woven with star lilies, two little gold stars
    "wreath": (outline([
        "....lLlLl....",
        "..lLwlLlWlL..",
        ".lWYw...lLlL.",
        ".lw.......lL.",
        "lL.........Ll",
        "Ll.........wW",
        "lL.........YW",
        ".lL.......lL.",
        ".LlWl...lLlL.",
        "..lWYwLlLl...",
        "....lpPpl....",
        ".....p.p.....",
    ], after=[(12, -1, "y"), (13, 0, "y"), (11, 0, "y"), (12, 1, "y"), (12, 0, "Y"),
              (-1, 9, "y"), (0, 10, "Y"), (-2, 10, "y"), (-1, 11, "y"), (-1, 10, "y")]),
        {"k": K, "l": (80, 150, 90), "L": (120, 190, 110), "w": (230, 236, 255), "W": (255, 255, 255),
         "Y": (255, 236, 150), "y": (246, 200, 70), "p": (232, 110, 160), "P": (255, 180, 210)}),
}
NAMES = list(LURES)


def sprite(name):
    rows, pal = LURES[name]
    return render(rows, pal)


def sheet(k=6):
    from PIL import Image
    from world import forest as F
    ims = [zoom(sprite(n), k) for n in NAMES]
    w = sum(i.width for i in ims) + 20 * (len(ims) + 1)
    h = max(i.height for i in ims) + 40
    out = Image.new("RGBA", (w, h), (255, 248, 236, 255))
    x = 20
    for i in ims:
        out.alpha_composite(i, (x, (h - i.height) // 2))
        x += i.width + 20
    return out


if __name__ == "__main__":
    sheet(int(sys.argv[2]) if len(sys.argv) > 2 else 6).save(sys.argv[1] if len(sys.argv) > 1 else "/tmp/lures.png")
