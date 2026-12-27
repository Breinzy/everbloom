"""The workshop's pictures, made from the game's own: game/coop/art.js.

  python3 tools/coop/art.py            (needs Pillow; only run when the pictures change)

Juniper's glasshouse from Bramblebrook, taken apart: its frame, its glass (see-through here, so
what's growing shows), and a floor for it. The aquarium from the farmhouse kitchen, as just a
stand, then empty, then filled. And a workbench and some timber from the town.
"""
import base64
import io
import json
import os

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")


def sprite(zone, name):
    at = os.path.join(ROOT, "game/zone/zones", zone)
    x, y, w, h = json.load(open(os.path.join(at, "zone.json")))["sprites"][name]
    return Image.open(os.path.join(at, "atlas.png")).convert("RGBA").crop((x, y, x + w, y + h))


rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
FRAME = {rgb(c) for c in ("f7f8f8", "dce5f1", "7b849d", "f898c6")}
SHINE = {rgb(c) for c in ("c7f0f5", "e7f8f8")}
SILL = rgb("d4c6c8")
EAVES, FOOT, DOOR = 54, 94, (40, 56)                                          # rows of the glasshouse: where the roof ends, and its foot; and its door, across

house = sprite("town", "glasshouse").crop((0, 0, 96, FOOT + 1))
frame, glass = Image.new("RGBA", house.size), Image.new("RGBA", house.size)
for y in range(house.height):
    for x in range(house.width):
        r, g, b, a = house.getpixel((x, y))
        c = (r, g, b)
        if not a:
            continue
        inside = DOOR[0] < x < DOOR[1] - 1 and y > 66
        if inside:                                                            # the doors stand open
            continue
        if c in FRAME and not (y > EAVES and c == rgb("f898c6")):
            frame.putpixel((x, y), (r, g, b, 255))
        elif c == SILL:
            frame.putpixel((x, y), (r, g, b, 255))
        elif c in SHINE:
            glass.putpixel((x, y), (*rgb("e7f8f8"), 120))
        else:
            glass.putpixel((x, y), (*(rgb("a5dae5") if y <= EAVES else rgb("b1e4e6") if x < 60 else rgb("96cbd5")), 84))

# its floor: pale slabs with a step at the door, as wide as the walls
floor = Image.new("RGBA", (80, 57))
SLAB, LIGHT, JOINT, EDGE = rgb("d6c3a4"), rgb("dccbb0"), rgb("c3ad8d"), rgb("a58f74")
for y in range(57):
    for x in range(80):
        u, v = (x + 6) % 23, (y + 6) % 17                                     # square slabs, laid straight, with the odd one paler
        joint = u == 22 or v == 16
        pale = ((x + 6) // 23 + (y + 6) // 17) % 2
        edge = x in (0, 79) or y in (0, 56)
        door = y == 56 and 32 < x < 47
        c = SLAB if door else EDGE if edge else JOINT if joint else LIGHT if pale or (u + v * 3) % 29 == 5 else SLAB
        floor.putpixel((x, y), (*c, 255))

tank = sprite("cabin", "tank_home")
stand = Image.new("RGBA", tank.size)
stand.paste(tank.crop((0, 20, 34, 30)), (0, 20))
WATER = lambda c: c[2] > 200 and c[2] > c[0] + 20
dry, wet = tank.copy(), tank.copy()
for y in range(4, 19):
    row = [tank.getpixel((x, y)) for x in range(3, 31)]
    for x in range(3, 31):
        c = tank.getpixel((x, y))
        sand = y >= 16
        if sand:
            wet.putpixel((x, y), (*(rgb("f8e9b4") if (x + y) % 3 else rgb("ecce94")), 255))
        elif not WATER(c) and c[:3] != rgb("e7f8f8"):                         # its weed and shells: what's in it is theirs to choose
            wet.putpixel((x, y), next(p for p in row if WATER(p)))
        if y > 3:
            dry.putpixel((x, y), (*(rgb("f6f8f8") if (x + y) in (14, 15, 19) and y < 15 else rgb("dde9ec") if y < 17 else rgb("c9d8de")), 255))

# a hollow log, out of solo's glade
glade = os.path.join(ROOT, "game/zone/zones/home/hab_glade")
lx, ly, lw, lh = json.load(open(glade + ".json"))["sprites"]["hcbf7046049"]
log = Image.open(glade + ".png").convert("RGBA").crop((lx, ly, lx + lw, ly + lh))

sheets = {"frame": frame, "glass": glass, "floor": floor, "stand": stand, "dry": dry, "wet": wet, "timber": sprite("town", "timber"), "bench": sprite("town", "workbench"), "log": log}
W = max(i.width for i in sheets.values()) * 2
at, x, y, tall = {}, 0, 0, 0
for name, i in sheets.items():
    if x + i.width > W:
        x, y, tall = 0, y + tall, 0
    at[name] = [x, y, i.width, i.height]
    x, tall = x + i.width, max(tall, i.height)
sheet = Image.new("RGBA", (W, y + tall))
for name, i in sheets.items():
    sheet.paste(i, tuple(at[name][:2]))
buf = io.BytesIO()
sheet.save(buf, "PNG", optimize=True)
out = os.path.join(ROOT, "game/coop/art.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("// Made by tools/coop/art.py from the game's own pictures. Change that, not this.\n")
    f.write(f"window.EBArt = {{at: {json.dumps(at)}, src: 'data:image/png;base64,{base64.b64encode(buf.getvalue()).decode()}'}};\n")
print(out, sheet.size, len(buf.getvalue()), "bytes")
if os.environ.get("LOOK"):
    big = Image.new("RGBA", sheet.size, (120, 180, 80, 255))
    big.alpha_composite(sheet)
    big.resize((sheet.width * 6, sheet.height * 6), 0).save(os.environ["LOOK"])
