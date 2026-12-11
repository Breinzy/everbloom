"""Everything around the fish: the rod, coins, the weather icons for the
clock, the dishes she cooks from what she catches, and the bits that go in
the aquarium. Drawn the same way as the hand-drawn fish: the insides only,
outlined by world.fish.outline(); `after` adds what sits outside the
outline (a fishing line, rain, steam).

    python3 -m world.tackle OUT.png [ZOOM]     a contact sheet
"""
import sys

from pixel import render, zoom
from world.fish import outline, K, EYE_W, SPECS, body

W = (255, 255, 255)
GOLD = {"o": (214, 150, 40), "y": (252, 204, 72), "w": (255, 244, 190)}

SPRITES = {
    "rod": (outline([
        "..........w.",
        ".........w..",
        "........w...",
        ".......w....",
        "......w.....",
        ".....w......",
        "....w.......",
        "..rh........",
        "..rh........",
        ".hh.........",
        "hh..........",
    ], after=[(11, 0, "l"), (12, 1, "l"), (12, 2, "l"), (12, 3, "l"), (12, 4, "l"), (12, 5, "l"),
              (11, 6, "b"), (12, 6, "b"), (11, 7, "B"), (12, 7, "B")]),
        {"k": K, "w": (170, 112, 70), "h": (220, 178, 120), "r": (150, 156, 176), "l": (196, 206, 220),
         "b": (232, 72, 84), "B": (255, 250, 244)}),
    "coin": (outline([
        "..ooo..",
        ".oyyyo.",
        "oyywyyo",
        "oywwwyo",
        "oyywyyo",
        ".oyyyo.",
        "..ooo..",
    ]), {"k": K, **GOLD}),
    "w_cloud": (outline([
        "....CCC....",
        "..CCCCCCc..",
        ".CCCCCCCCc.",
        "CCCCCCCCCCc",
        "ccccccccccc",
    ]), {"k": K, "C": (250, 252, 255), "c": (196, 210, 232)}),
    "w_rain": (outline([
        "....CCC....",
        "..CCCCCCc..",
        ".CCCCCCCCc.",
        "CCCCCCCCCCc",
        "ccccccccccc",
    ], after=[(1, 7, "r"), (1, 8, "r"), (4, 8, "r"), (4, 9, "r"), (7, 7, "r"), (7, 8, "r"), (10, 8, "r"), (10, 9, "r")]),
        {"k": K, "C": (226, 234, 246), "c": (170, 186, 214), "r": (92, 164, 236)}),
    "w_storm": (outline([
        "....CCC....",
        "..CCCCCCc..",
        ".CCCCCCCCc.",
        "CCCCCCCCCCc",
        "ccccccccccc",
        ".....yy....",
        "....yy.....",
        "...yyyy....",
        ".....yy....",
        "....y......",
    ]), {"k": K, "C": (150, 160, 190), "c": (110, 118, 150), "y": (255, 214, 70)}),
    "w_fog": (outline([
        ".fffffff...",
        "...........",
        "...fffffff.",
        "...........",
        "ffffffff...",
        "...........",
        "..fffffff..",
    ]), {"k": K, "f": (226, 232, 240)}),
    "w_snow": (outline([
        "....s....",
        ".s..s..s.",
        "..s.s.s..",
        "...sSs...",
        "sssSSSsss",
        "...sSs...",
        "..s.s.s..",
        ".s..s..s.",
        "....s....",
    ]), {"k": K, "s": (210, 232, 255), "S": (255, 255, 255)}),
    # ---- dishes
    "skewer": (outline([
        "...........w",
        "........ooow",
        ".......oOOo.",
        "......rRro..",
        ".....rRRr...",
        "....oooo....",
        "...oOOo.....",
        "..rRro......",
        ".rRRr.......",
        "w...........",
    ]), {"k": K, "w": (190, 140, 90), "o": (220, 150, 96), "O": (250, 196, 140), "r": (226, 72, 110), "R": (255, 170, 196)}),
    "chowder": (outline([
        "ccccccccccc",
        "cCyCCCoCCCc",
        "bcCCCCCCycb",
        ".bbbbbbbbb.",
        "..bBbbbbb..",
        "...bbbbb...",
    ], after=[(3, -2, "s"), (4, -3, "s"), (7, -3, "s"), (6, -2, "s")]),
        {"k": K, "c": (250, 238, 210), "C": (255, 250, 236), "y": (250, 200, 90), "o": (255, 150, 80),
         "b": (120, 150, 200), "B": (176, 200, 236), "s": (255, 255, 255)}),
    "trout_herb": (outline([
        ".ppppppppppppp.",
        "pPPPPPPPPPPPPPp",
        "pPTPP22222PPPPp",
        "pPTT2333322kPPp",
        "pPTPP33333PPPPp",
        "pPPvPvPPPgPgPPp",
        ".ppppppppppppp.",
    ]), {"k": K, "p": (210, 214, 232), "P": (250, 250, 255), "2": (220, 130, 100), "3": (250, 186, 150), "T": (200, 120, 90),
         "v": (170, 130, 230), "g": (110, 180, 100)}),
    "fishpie": (outline([
        "..1...1...1..",
        "..2k..2k..2k.",
        ".cccccccccccc",
        "cCcCcCcCcCcCc",
        "HHHHHHHHHHHHH",
        ".TTTTTTTTTTT.",
    ]), {"k": K, "1": (130, 150, 170), "2": (196, 210, 222), "c": (240, 196, 120), "C": (252, 226, 160), "H": (214, 160, 92),
         "T": (184, 196, 210)}),
    "glazed": (outline([
        ".ppppppppppppp.",
        "pPPPPPPPPPPPPPp",
        "pPTPPgggggPPPPp",
        "pPTTgGGwGGgkPPp",
        "pPTPPgggggPPPPp",
        "pPPPPPPPPPPPPPp",
        ".ppppppppppppp.",
    ]), {"k": K, "p": (210, 214, 232), "P": (250, 250, 255), "g": (226, 140, 50), "G": (255, 196, 80), "w": (255, 240, 190),
         "T": (210, 130, 50)}),
    "stew": (outline([
        "ccccccccccc",
        "cOoOOrOOoOc",
        "bcOOoOOOOcb",
        ".bbbbbbbbb.",
        "..bBbbbbb..",
        "...bbbbb...",
    ], after=[(3, -2, "s"), (4, -3, "s"), (7, -3, "s"), (6, -2, "s")]),
        {"k": K, "c": (230, 140, 80), "O": (246, 170, 96), "o": (255, 200, 130), "r": (226, 72, 110),
         "b": (176, 110, 80), "B": (214, 150, 110), "s": (255, 255, 255)}),
    # ---- for the aquarium
    "castle": (outline([
        "..p......",
        "..pp.....",
        "..s......",
        "s.s.s....",
        "sSsSs.s.s",
        "sSSSs.sSs",
        "sSSSsssSs",
        "sSSSSSSSs",
        "sSSkkSSSs",
        "sSSkkSSSs",
    ]), {"k": K, "s": (150, 150, 176), "S": (196, 196, 216), "p": (246, 120, 160)}),
    "kelp": (outline([
        "...g...",
        "..gG...",
        "..gG.g.",
        ".gG..G.",
        ".gG.gG.",
        "..gGG..",
        "...gG..",
        "..gG...",
        "..gG.g.",
        "...gGG.",
        "...gG..",
    ]), {"k": K, "g": (70, 160, 110), "G": (130, 210, 140)}),
    "shell": (outline([
        "...ppp...",
        ".pPpPpPp.",
        "pPpPpPpPp",
        "pPpPpPpPp",
        ".pPpPpPp.",
        "..ppppp..",
        "...ppp...",
    ]), {"k": K, "p": (240, 150, 170), "P": (255, 210, 220)}),
    "chest": (outline([
        ".wwwwwwww.",
        "wyYyYyYyYw",
        "wwwwwwwwww",
        "wWWWyyWWWw",
        "wWWWkkWWWw",
        "wwwwwwwwww",
    ]), {"k": K, "w": (150, 96, 60), "W": (196, 136, 84), "y": (252, 204, 72), "Y": (255, 244, 190)}),
    "tank": (outline([
        "gggggggggggggg",
        "gwwwwwwwwwwwwg",
        "gWWWWWWWWoWWWg",
        "gWWoOWWWWWWWWg",
        "gWWWWWWWWWWlWg",
        "gWlWWWWWWWlWWg",
        "gssslsssssssss",
        "bbbbbbbbbbbbbb",
        ".b..........b.",
    ]), {"k": K, "g": (196, 230, 240), "w": (180, 224, 246), "W": (120, 190, 230), "o": (255, 160, 70), "O": (255, 214, 150),
         "l": (100, 180, 120), "s": (230, 210, 160), "b": (170, 112, 70)}),
}
ORDER = list(SPRITES)


def sprite(name):
    if name == "anyfish":                      # 'any fish' in a recipe: a plain blue-grey fish
        s = dict(SPECS["sardine"])
        s["marks"] = []
        s["pal"] = dict(s["pal"], **{"1": (110, 130, 160), "2": (170, 186, 210), "3": (220, 228, 240), "f": (140, 156, 186)})
        return render(body(s), s["pal"])
    rows, p = SPRITES[name]
    return render(rows, p)


NAMES = ORDER + ["anyfish"]


def sheet(names, k=6):
    from PIL import Image, ImageDraw
    cells = [(n, zoom(sprite(n), k)) for n in names]
    cw = max(im.width for _, im in cells) + 20
    ch = max(im.height for _, im in cells) + 30
    cols = 6
    out = Image.new("RGBA", (cw * cols, ch * ((len(cells) + cols - 1) // cols)), (250, 244, 236, 255))
    d = ImageDraw.Draw(out)
    for i, (n, im) in enumerate(cells):
        x, y = (i % cols) * cw, (i // cols) * ch
        out.alpha_composite(im, (x + 10, y + 22 + (ch - 30 - im.height) // 2))
        d.text((x + 10, y + 4), n, fill=(60, 40, 60, 255))
    return out


if __name__ == "__main__":
    sheet(NAMES, int(sys.argv[2]) if len(sys.argv) > 2 else 6).save(sys.argv[1])
