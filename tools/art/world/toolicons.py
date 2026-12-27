"""The little lessons' own icons (game/zone/lessons.js): her pickaxe, Hazel's broom,
a door, a pair of boots, a fingertip. Drawn at 1x, saved at 4x like every other icon.
    python3 toolicons.py [preview.png]
"""
import json, pathlib, sys
from PIL import Image

INK = "281c24"
PAL = {
    "k": INK, "w": "aa7046", "W": "dcb278", "d": "74482c",              # wood
    "s": "969cb0", "S": "c4cedc", "h": "f4f8fc", "g": "6c7088",        # steel
    "y": "e4b04c", "Y": "f8d888", "o": "b47c34", "r": "e84854",        # straw, and its red twine
    "m": "c4622f", "L": "ef9440", "M": "ffc25a", "e": "fff0b0",       # the leaf post: an autumn leaf, so it shows on the grass
    "b": "8a5a3a", "B": "b98052", "D": "5e3a28", "l": "fcc848",         # boot leather, door boards, brass
    "p": "f2b8a0", "P": "ffd8c4", "q": "d98d7c", "f": "fff6e8", "v": "6b4a8c", "V": "8e68b4", "c": "f6a0c0",
}
ART = {
    "pickaxe": """
.....kkkkk....
...kkhSSSskk..
..khSkkkkkWkk.
.kSkk...kWwkk.
.kk....kWwkgsk
......kWwkkksk
.....kWwk..ksk
....kWwk...ksk
...kWwk....kgk
..kWwk......k.
.kWwk.........
kdwk..........
kddk..........
.kk...........
""",
    "broom": """
....kkk....
....kWk....
....kWk....
....kWk....
....kwk....
....kWk....
...kkkkk...
..krrrrrk..
..kYyYyok..
.kYYyYyook.
.kYyYyoyok.
kYYyYyoyook
kYyYyyoyook
kYkYkyokook
.k.k.kk.kk.
""",
    "door": """
..kkkkkkk..
.kVVVVVVVk.
kVBBBBBBBVk
kVBffkffBVk
kVBffkffBVk
kVBkkkkkBVk
kVBffkffBVk
kVBffkffBVk
kVBBBBBBBVk
kVBBBBBlBVk
kVBBBBBBBVk
kVBbbbbbBVk
kVBBBBBBBVk
kkkkkkkkkkk
""",
    "boots": """
.kkkk..kkkk...
.kBBbk.kBBbk..
.kccck.kccck..
.kBBbk.kBBbk..
.kBBbk.kBBbk..
.kBBbkkkBBbkk.
.kBBBBbkBBBBbk
kBBBBBbkBBBBBk
kbBBBbbkbBBBbk
kDDDDDDkDDDDDk
.kkkkkkkkkkkk.
""",
    "leaf": """
..........kkkk.
.......kkkMMMLk
.....kkMMMMMeLk
....kMMMMMMeLLk
...kMMMMMMeLLLk
..kMMrrMrrLLLmk
..kMrcrrrrrLLmk
.kMMrrrrrrrLmk.
.kMMMrrrrrLLmk.
.kMMMMrrrLLmk..
.kLMMeLrLLmk...
.kLMeLLLmkk....
..kekkkkk......
.kek...........
kbk............
.k.............
""",
    "leaf_f0": """
.......kkkkkk
.....kkMMMeek
...kkMMMMMmek
..kMMMmMMmMMk
..kMMMMmmMMLk
.kLMmMmmMLLk.
.kLLMmmLLLk..
.kLLmmLLLk...
..kmmLLkk....
.kbkkkk......
kbk..........
.k...........
""",
    "leaf_f1": """
....kkkkkk....
..kkMMMMMMkk..
kkMMMmMMmMMekk
kbmmmmmmmmmmek
kkLLLmLLmLLLkk
..kkLLLLLLkk..
....kkkkkk....
""",
    "leaf_f2": """
.k...........
kbk..........
.kbkkkk......
..kmmLLkk....
.kLLmmLLMk...
.kLLLmmLMMk..
.kLLmLmmMMMk.
..kLLLLmmMMk.
..kLLLmLLmMMk
...kkLLLLLmek
.....kkLLLeek
.......kkkkkk
""",
    "finger": """
....kk......
...kPPk.....
...kPpk.....
...kPpk.....
...kPpkk....
...kPpkPkk..
...kPpkPkPk.
.kkkPppppPpk
kPpkPppppppk
kPppPppppppk
.kPppppppppk
..kPpppppqk.
...kppppqk..
...kvvvvvk..
...kkkkkkk..
""",
}


# the better pickaxes (game/zone/picks.js): the same one, its head in another metal
METAL = {
    "pick_copper": {"s": "d9844a", "S": "f6b67c", "h": "ffe4c8", "g": "a45a32"},
    "pick_iron": {"s": "6478a4", "S": "93a8d2", "h": "dfe9ff", "g": "465478"},
    "pick_silver": {"s": "cfdae6", "S": "eef4fa", "h": "ffffff", "g": "9dacc2"},
    "pick_gold": {"s": "eebc3c", "S": "ffe07a", "h": "fffbdc", "g": "b88424"},
}


def draw(rows, metal={}):
    rows = [r for r in rows.strip("\n").split("\n")]
    w, h = max(map(len, rows)), len(rows)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".":
                v = metal.get(c) or PAL[c]
                im.putpixel((x, y), (int(v[:2], 16), int(v[2:4], 16), int(v[4:], 16), 255))
    return im


if __name__ == "__main__":
    out = pathlib.Path(__file__).resolve().parents[3] / "game/zone/icons"
    ims = {n: draw(a) for n, a in ART.items()}
    ims.update({n: draw(ART["pickaxe"], m) for n, m in METAL.items()})
    if len(sys.argv) > 1:
        W = Image.new("RGB", (sum(i.width * 12 + 20 for i in ims.values()), 220), (255, 246, 232))
        x = 10
        for i in ims.values():
            b = i.resize((i.width * 12, i.height * 12), 0)
            W.paste(b, (x, 15), b)
            x += b.width + 20
        W.save(sys.argv[1])
    sizes = json.loads((out / "sizes.json").read_text())
    for n, i in ims.items():
        i.resize((i.width * 4, i.height * 4), 0).save(out / f"{n}.png", optimize=True)
        sizes[n] = [i.width * 4, i.height * 4]
    (out / "sizes.json").write_text(json.dumps(sizes, separators=(",", ":")))
