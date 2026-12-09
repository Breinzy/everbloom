"""Animated preview: the witch walks a loop and the pets follow her.

    python3 -m pets.preview OUT.gif
"""
import random
import sys

from PIL import Image

import palette
import rig as witch
import scene_preview as scene
from pixel import render
from pets import rig

# pet, how many ticks behind her on the trail, spot relative to her feet
FOLLOW = [("grey", 6, (-26, 2)), ("cat", 10, (22, 4)), ("blonde", 14, (-12, 16))]
END_IDLE = 40
SPEED = (3, 2)          # px per tick, like her walk


def witch_timeline():
    steps = scene.timeline()
    rest = [(witch.front, p, False, 0, 0) for p in witch.IDLE_FRONT for _ in range(2)]
    while len(rest) < END_IDLE:
        rest += rest
    return steps + rest[:END_IDLE]


def pet_view(dx, dy):
    if dx > 0:
        return "side", True
    if dx < 0:
        return "side", False
    if dy < 0:
        return "up", False
    return "down", False


def frames():
    scene.W, scene.H = 200, 150
    pal = palette.build()
    bg = scene.ground()
    x, y = 70, 40
    trail = []
    steps = witch_timeline()
    out = []
    start = (x + 20, y + witch.FEET_Y)
    pos = {name: [start[0] + o[0], start[1] + o[1]] for name, _, o in FOLLOW}
    tick = {name: 0 for name, _, _ in FOLLOW}
    still = {name: 0 for name, _, _ in FOLLOW}
    for i, (view, p, flip, dx, dy) in enumerate(steps):
        x, y = x + dx, y + dy
        feet = (x + 20, y + witch.FEET_Y)
        trail.append(feet)
        img = bg.copy()
        actors = [(feet[1], "witch", view, p, flip, x, y)]
        for name, lag, (ox, oy) in FOLLOW:
            tx, ty = trail[max(0, i - lag)]
            tx, ty = tx + ox, ty + oy
            px, py = pos[name]
            vx, vy = tx - px, ty - py
            mdx = mdy = 0
            if abs(vx) >= SPEED[0] or (abs(vx) > 1 and abs(vx) >= abs(vy)):
                mdx = max(-SPEED[0], min(SPEED[0], vx))
            elif abs(vy) > 1:
                mdy = max(-SPEED[1], min(SPEED[1], vy))
            pos[name] = [px + mdx, py + mdy]
            tick[name] += 1
            if mdx or mdy:
                pv, pflip = pet_view(mdx, mdy)
                anim = "walk"
                still[name] = 0
            else:
                pv, pflip = "down", False
                still[name] += 1
                anim = "idle"
                if i > len(steps) - END_IDLE and still[name] > 10:
                    anim = "sleep" if name == "cat" else "happy"
            cyc = rig.CYCLES[(pv, anim)]
            f = cyc[(tick[name] // (1 if anim in ("walk", "happy") else 3)) % len(cyc)]
            fx, fy = pos[name]
            actors.append((fy, name, pv, f, pflip, fx - rig.CX, fy - rig.FEET_Y))
        for fy, name, v, f, fl, ax, ay in sorted(actors, key=lambda a: a[0]):
            if name == "witch":
                scene.shadow(img, ax + 20, ay + witch.FEET_Y)
                sprite = render(v(f), pal)
            else:
                scene.shadow(img, ax + rig.CX, ay + rig.FEET_Y + 1, w=12)
                sprite = render(rig.frame(name, v, f), rig.PETS[name]["palette"])
            if fl:
                sprite = sprite.transpose(Image.FLIP_LEFT_RIGHT)
                if name != "witch":
                    ax -= rig.CELL_W - 1 - 2 * rig.CX   # keep the body centre on the trail
            img.alpha_composite(sprite, (ax, ay))
        out.append(img.resize((scene.W * scene.SCALE, scene.H * scene.SCALE), Image.NEAREST))
    return out


if __name__ == "__main__":
    imgs = [i.convert("RGB").quantize(colors=128) for i in frames()]
    imgs[0].save(sys.argv[1], save_all=True, append_images=imgs[1:], duration=95, loop=0)
