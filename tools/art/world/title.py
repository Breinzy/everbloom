"""The picture on the loading screen: a little island of grass at night with
the ranch arch over the road, her two pups and Queso sitting under it, and a
fox kit peeking out of a bush (the first friend who needs her).

    python3 -m world.title      (from tools/art) -> game/zone/title.png
"""
import random
import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pixel import render, zoom                       # noqa: E402
from world import forest as F, ranch as R, fox       # noqa: E402
from world.paint import rgba                         # noqa: E402
from pets import dog, cat                            # noqa: E402

OUT = Path(__file__).resolve().parents[3] / "game" / "zone" / "title.png"
W, H = 150, 104
EDGE = (30, 62, 54)                                  # the island's outline
SOIL = [(150, 112, 84), (118, 84, 66), (86, 60, 52)]


def with_tail(body, tail, at):
    im = Image.new("RGBA", (max(body.width, at[0] + tail.width), body.height), (0, 0, 0, 0))
    im.alpha_composite(tail, at)
    im.alpha_composite(body, (0, 0))
    return im


def island():
    """An oval of grass with an earthy lip underneath, a road up the middle."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    cx, cy, rx, ry = W / 2, 80, 72, 19
    lip = 7                                          # how deep the earth shows below the grass
    rnd = random.Random(5)
    top = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    F.grass(top, rnd, 0, H)
    F.path(top, rnd, [(W / 2, 50), (W / 2, H)], 16, box=(0, 0, W, H))
    for y in range(H):
        for x in range(W):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            # earth under the grass: the oval pushed down by `lip`
            de = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy - lip) / ry) ** 2
            if d <= 1:
                img.putpixel((x, y), top.getpixel((x, y)))
            elif de <= 1 and y > cy:
                k = (y - cy) / (ry + lip)
                c = SOIL[0] if k < .55 else SOIL[1] if k < .8 else SOIL[2]
                if (x * 7 + y * 3) % 11 == 0:
                    c = SOIL[2]
                img.putpixel((x, y), rgba(c))
    # outline, and a darker grass rim where the grass meets the earth
    a = img.split()[3]
    out = img.copy()
    for y in range(H):
        for x in range(W):
            if a.getpixel((x, y)):
                continue
            if any(0 <= x + dx < W and 0 <= y + dy < H and a.getpixel((x + dx, y + dy)) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), rgba(EDGE))
    for y in range(H):
        for x in range(W):
            d = ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2
            if .86 < d <= 1 and y > cy:
                out.putpixel((x, y), rgba(F.GRASS[3]))
    return out


def picture():
    img = island()
    rnd = random.Random(9)
    arch = R.arch().img
    ax, ay = (W - arch.width) // 2, 80 - 17 - arch.height + 12
    # bushes behind the posts, one with a fox kit peeking out
    lb = F.bush(4, berries=3, size=.9, bloom=((246, 150, 180), (214, 96, 140), (255, 214, 226)))
    rb = F.bush(7, berries=2, size=.9)
    F.blit(img, lb, ax - lb.width + 12, ay + arch.height - lb.height - 4)
    # just the fox kit's head (its chin closed off), peeking over the bush
    head = [list(r) for r in fox.sit()[:13]] + [list("...kkkkkkkkkkkkk...")]
    kit = render(["".join(r) for r in head], fox.PALETTE)
    bx, by = ax + arch.width - 12, ay + arch.height - rb.height - 4
    F.blit(img, kit, bx + 7, by - 10)
    F.blit(img, rb, bx, by)
    F.blit(img, arch, ax, ay)
    # tufts and flowers on the grass, away from the road
    for x, y in ((22, 84), (40, 92), (112, 92), (130, 82)):
        F.blit(img, F.tall_grass(x + y, 9), x - 4, y - 7)
    for x0, x1 in ((14, 60), (90, 136)):
        F.flowers(img, rnd, (x0, 68, x1, 93), 10)
    # the three of them, sitting on the road under the arch
    grey = with_tail(render(dog.GREY_BODY, dog.GREY), render(dog.TAIL, dog.GREY), (dog.YUUKI["front_tail_at"][0] - 3, 10))
    blonde = with_tail(render(dog.BLONDE_BODY, dog.BLONDE), render(dog.TAIL, dog.BLONDE), (dog.PIKA["front_tail_at"][0] - 3, 10))
    queso = with_tail(render(cat.BODY, cat.PALETTE), render(cat.TAIL, cat.PALETTE), (13, 5))
    gy = 86
    gx, bx = W // 2 - 34, W // 2 + 15                # Yuuki is the broad one, Pika the slim one
    for x0, x1 in ((gx, gx + 21), (W // 2 - 6, W // 2 + 11), (bx + 1, bx + 18)):
        for x in range(x0, x1):
            for y in (gy - 1, gy, gy + 1):
                c = img.getpixel((x, y))
                if c[3] and (y == gy or x0 + 2 <= x < x1 - 2):
                    img.putpixel((x, y), (int(c[0] * .78), int(c[1] * .8), int(c[2] * .86), 255))
    F.blit(img, grey, gx, gy - grey.height)
    F.blit(img, blonde.transpose(Image.FLIP_LEFT_RIGHT), bx, gy - blonde.height)
    F.blit(img, queso, W // 2 - 8, gy + 2 - queso.height)
    return img


if __name__ == "__main__":
    im = picture()
    im.save(OUT)
    print(OUT, im.size)
