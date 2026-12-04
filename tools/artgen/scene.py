"""Compose the EverBloom style-target mockup: one 384x216 game screen on the 16 px grid,
built only from Concept A masters + new sprites drawn to Concept A's rules."""
from ebart import zoom, mirror, place
from env import render_terrain, tree, bush, rock, cottage, bridge, prop
from actors import player, chicken, cow, sheep, rabbit

LAYOUT = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    ".........##.............",
    ".........##############.",
    ".........##.....tttt....",
    "~~~~.....##.....wwww....",
    "~~~~~~~~~~~~~........~~~",
    "~~~~~~~~~~~~~~~~~~~~~~~~",
    "~~~~.....##..~~~~~~~~...",
    ".........##.............",
]

# shadow (w, h, dx, dy) relative to the sprite's bottom centre
SH = {"tree_l": (26, 9, 3, -2), "tree_m": (22, 8, 2, -2), "bush": (20, 5, 1, 0),
      "rock": (20, 5, 1, 0), "rock_s": (12, 4, 1, 0), "house": (84, 10, 3, 2),
      "player": (12, 4, 0, 0), "rabbit": (14, 4, 0, 0), "chicken": (10, 3, 0, 0),
      "sheep": (18, 4, 0, 0), "cow": (26, 5, 0, 0), "stump": (14, 4, 1, 0), "lamp": (8, 3, 0, 0),
      "small": (10, 3, 0, 0)}


def mockup(player_sprite=None, player_xy=(150, 104)):
    W, H = 384, 216
    im = render_terrain(24, 14, LAYOUT, seed=5).crop((0, 0, W, H))
    items = []

    def put(s, x, y, sh=None):
        items.append((y + s.height, x, s, SH.get(sh) if sh else None))

    # decals first (no depth sort needed, they lie on the ground)
    for s, x, y in ((prop("flowers_pink"), 58, 98), (prop("flowers_violet"), 206, 136),
                    (prop("flowers_pink"), 352, 196), (prop("flowers_violet"), 22, 104),
                    (prop("lily_pad"), 18, 166), (prop("lily_pad"), 44, 178),
                    (prop("cattails"), 64, 136), (prop("cattails"), 2, 132)):
        im.alpha_composite(s, (x, y))
    # world
    put(tree("large"), -8, -16, "tree_l")
    put(tree("medium"), 56, -14, "tree_m")
    put(tree("large"), 222, -22, "tree_l")
    put(mirror(tree("medium")), 300, -10, "tree_m")
    put(tree("large"), 340, 28, "tree_l")
    put(tree("medium"), 4, 40, "tree_m")
    put(mirror(tree("medium")), 326, 158, "tree_m")
    put(cottage(), 119, 11, "house")
    put(prop("fence"), 92, 84)
    put(prop("fence"), 204, 84)
    put(prop("lamp"), 184, 76, "lamp")
    put(prop("stump"), 238, 90, "stump")
    put(bush(berries=True), 70, 104, "bush")
    put(bush(), 288, 92, "bush")
    put(bush(), 186, 196, "bush")
    put(rock("large"), 92, 194, "rock")
    put(rock("small"), 196, 156, "rock_s")
    put(rock("small"), 364, 132, "rock_s")
    put(prop("mushroom"), 48, 92)
    put(prop("barrel"), 226, 128, "small")
    put(prop("sign"), 194, 106, "small")
    for i in range(4):
        for j in range(2):
            s = (prop("turnip_ready") if (i + j) % 3 == 0 else prop("turnip_growing") if (i + j) % 3 == 1
                 else prop("sprout"))
            put(s, 256 + i * 16 + (16 - s.width) // 2, 128 + j * 16 + 13 - s.height)
    # bridge over the stream (lies on the water, no shadow)
    im.alpha_composite(bridge(), (148, 146))
    # actors
    put(rabbit("sit"), 92, 112, "rabbit")
    put(chicken(0), 330, 134, "chicken")
    put(mirror(chicken(1)), 312, 146, "chicken")
    put(mirror(sheep(0)), 330, 98, "sheep")
    put(cow(0), 262, 52, "cow")
    put(player_sprite or player("down"), player_xy[0], player_xy[1], "player")
    for _, x, s, sh in sorted(items, key=lambda t: t[0]):
        place(im, s, x, _ - s.height, sh)
    return im


if __name__ == "__main__":
    import sys
    m = mockup()
    out = sys.argv[1] if len(sys.argv) > 1 else "mockup.png"
    m.save(out)
    zoom(m, 4).save(out.replace(".png", "@4x.png"))
