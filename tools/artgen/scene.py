"""Compose the EverBloom style-target mockup (one 384x216 game screen, 16px tiles)."""
from PIL import Image
from ebart import rgb, paste, shadow_ellipse, zoom, mirror
from env import (render_terrain, tree, bush, rock, small_rock, cottage, prop)
from actors import player, chicken, cow, sheep

LAYOUT = [
    "........................",
    "........................",
    "........................",
    "........................",
    "........................",
    "....###.................",
    "....###...ttttttt.......",
    "....###...tttwwww.......",
    "....##################..",
    "....##################..",
    "....##..................",
    "....##.........~~~~~....",
    "....##........~~~~~~~...",
    "....##........~~~~~~~...",
]


def mockup(player_sprite=None, player_xy=(148, 124)):
    W, H = 384, 216
    im = render_terrain(24, 14, LAYOUT).crop((0, 0, W, H))
    put = lambda s, x, y: paste(im, s, x, y)

    def actor(s, x, y, sw=None):
        sw = sw or max(8, s.width - 4)
        put(shadow_ellipse(sw, 4), x + (s.width - sw) // 2, y + s.height - 3)
        put(s, x, y)

    # back row of trees (behind house)
    put(tree("oak"), -18, -26)
    put(mirror(tree("oak")), 150, -30)
    put(tree("blossom"), 196, -18)
    put(tree("oak"), 300, -24)
    put(mirror(tree("oak")), 346, -6)
    put(cottage(), 40, 6)
    put(prop("barrel"), 124, 68)
    put(prop("crate"), 22, 72)
    put(prop("crate"), 26, 62)
    # fence around the field
    for i in range(8):
        put(prop("fence"), 158 + i * 16, 86)
    # crops
    for i in range(7):
        for j in range(2):
            x, y = 162 + i * 16, 98 + j * 16
            s = prop("turnip_ready") if (i + j) % 3 == 0 else prop("turnip_growing") if (i + j) % 3 == 1 else prop("sprout")
            put(s, x + (16 - s.width) // 2, y + 14 - s.height)
    put(bush(), 132, 150)
    put(bush(berries=True), 360, 126)
    put(tree("oak"), -14, 150)
    put(rock(28, 18, seed=2), 300, 172)
    put(small_rock(), 120, 196)
    put(prop("sign"), 100, 118)
    for (x, y, n) in ((22, 108, "flower_pink"), (60, 160, "flower_yellow"), (250, 120, "flower_pink"),
                      (84, 192, "flower_pink"), (210, 206, "flower_yellow"), (372, 104, "flower_yellow"),
                      (150, 186, "flower_pink")):
        put(prop(n), x, y)
    put(prop("mushroom"), 34, 196)
    # actors
    actor(cow(0), 300, 96, 26)
    actor(mirror(sheep(0)), 268, 108, 18)
    actor(chicken(0), 108, 88, 10)
    actor(mirror(chicken(1)), 136, 98, 10)
    actor(player_sprite or player("down"), player_xy[0], player_xy[1], 10)
    return im


if __name__ == "__main__":
    import sys
    m = mockup()
    m.save(sys.argv[1] if len(sys.argv) > 1 else "mockup.png")
    zoom(m, 4).save((sys.argv[1] if len(sys.argv) > 1 else "mockup.png").replace(".png", "@4x.png"))
