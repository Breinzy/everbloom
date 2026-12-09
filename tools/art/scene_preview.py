"""Animated preview: the witch skips around a little grass patch.

    python3 scene_preview.py OUT.gif [skin=.. hair=.. ...]
"""
import random
import sys

from PIL import Image

import palette
import rig
from pixel import render

W, H, SCALE = 150, 120, 4
GRASS, GRASS_D, GRASS_L = (124, 178, 96), (104, 156, 82), (150, 200, 112)
PETALS = [(241, 118, 153), (255, 230, 242), (170, 230, 240), (255, 214, 120)]


def ground(seed=3):
    rnd = random.Random(seed)
    img = Image.new("RGBA", (W, H), GRASS + (255,))
    for _ in range(140):  # grass tufts
        x, y = rnd.randrange(W), rnd.randrange(H)
        c = GRASS_D if rnd.random() < 0.6 else GRASS_L
        img.putpixel((x, y), c + (255,))
        if x + 1 < W and y > 0:
            img.putpixel((x + 1, y - 1), c + (255,))
    for _ in range(10):  # small flowers
        x, y = rnd.randrange(2, W - 2), rnd.randrange(2, H - 2)
        col = rnd.choice(PETALS)
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            img.putpixel((x + dx, y + dy), col + (255,))
        img.putpixel((x, y), (255, 236, 150, 255))
    return img


def shadow(img, cx, cy, w=12):
    for x in range(cx - w // 2, cx + w // 2):
        for y in (cy, cy + 1):
            if 0 <= x < W and 0 <= y < H and abs(x - cx) < w // 2 - (y - cy):
                r, g, b, a = img.getpixel((x, y))
                img.putpixel((x, y), (int(r * .78), int(g * .8), int(b * .82), a))


def particle(img, x, y, age, col):
    """Flower that pops at a footfall, then drifts up as a sparkle."""
    pts = {0: [(0, 0)], 1: [(0, -1), (-1, 0), (1, 0), (0, 1)], 2: [(0, -2), (-1, -1), (1, -1), (0, 0)],
           3: [(0, -3)], 4: [(0, -5)]}[age]
    for dx, dy in pts:
        if 0 <= x + dx < W and 0 <= y + dy < H:
            img.putpixel((x + dx, y + dy), col + (255,))
    if age in (1, 2):
        img.putpixel((x, y - (age - 1)), (255, 244, 180, 255))


def timeline():
    """(view, frame dict, flip, dx, dy) per tick: a loop around the patch."""
    steps = []
    idle = [(rig.front, p, False, 0, 0) for p in rig.IDLE_FRONT for _ in range(2)]
    steps += idle
    for view, cyc, flip, dx, dy in [(rig.front, rig.WALK_FRONT, False, 0, 2),
                                    (rig.side, rig.WALK_SIDE, True, 3, 0),
                                    (rig.back, rig.WALK_FRONT, False, 0, -2),
                                    (rig.side, rig.WALK_SIDE, False, -3, 0)]:
        for _ in range(2):
            steps += [(view, p, flip, dx, dy) for p in cyc]
    return steps


def frames(choice=None, look=None):
    pal = palette.build(choice)
    bg = ground()
    x, y = 46, 30          # cell top-left
    parts = []              # live particles [x, y, age, colour]
    out = []
    rnd = random.Random(7)
    for i, (view, p, flip, dx, dy) in enumerate(timeline()):
        x, y = x + dx, y + dy
        img = bg.copy()
        feet_x, feet_y = x + 20, y + rig.FEET_Y
        shadow(img, feet_x, feet_y)
        sprite = render(view(p, look), pal)
        if flip:
            sprite = sprite.transpose(Image.FLIP_LEFT_RIGHT)
        if p.get("bob", 0) == 0 and (dx or dy):   # landing: pop flowers
            for k in range(2):
                parts.append([feet_x + rnd.randint(-7, 7), feet_y + rnd.randint(-1, 1), 0, rnd.choice(PETALS)])
        for q in parts:
            if q[1] <= feet_y:
                particle(img, q[0], q[1], q[2], q[3])
        img.alpha_composite(sprite, (x, y))
        for q in parts:
            if q[1] > feet_y:
                particle(img, q[0], q[1], q[2], q[3])
        parts = [[q[0], q[1], q[2] + 1, q[3]] for q in parts if q[2] < 4]
        out.append(img.resize((W * SCALE, H * SCALE), Image.NEAREST))
    return out


if __name__ == "__main__":
    args = dict(a.split("=") for a in sys.argv[2:])
    look = {k: (v if k == "hair" else v == "1") for k, v in args.items() if k in rig.DEFAULT_LOOK}
    choice = {k: v for k, v in args.items() if k not in rig.DEFAULT_LOOK}
    imgs = frames(choice, look)
    imgs = [i.convert("RGB").quantize(colors=96) for i in imgs]
    imgs[0].save(sys.argv[1], save_all=True, append_images=imgs[1:], duration=95, loop=0)
