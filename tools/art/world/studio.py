"""The painted paper that rolls down behind whoever's having their photograph taken. In the
game: game/zone/roomstudio.js.

    python3 -m world.studio                writes wild/studio.png, .json
    python3 -m world.studio --look OUT     only a picture of them all, three times the size
then python3 ink.py

Each is 78 across and 72 down. The bottom of it (from y = 54) is where they sit.
"""
import json
import math
import os
import random
import sys

from PIL import Image, ImageDraw

from world.hearth import ZONE

W, H, FL = 78, 72, 54


def sheet(cs, to=FL):                                     # soft bands of colour, top to bottom, each edge broken up
    im = Image.new("RGB", (W, H), cs[-1]); px = im.load(); n = len(cs); h = to / n
    for y in range(H):
        for x in range(W):
            k = min(n - 1, int(y / h)); f = y / h - k
            if k < n - 1 and f > 1 - 2 / h and (x + y) % 2: k += 1
            px[x, y] = cs[k]
    return im


def disc(d, x, y, r, c): d.ellipse([x - r, y - r, x + r, y + r], fill=c)
def dots(im, r, n, box, cs):
    px = im.load()
    for _ in range(n): px[r.randint(box[0], box[2]), r.randint(box[1], box[3])] = r.choice(cs)


def cloud(d, x, y, k=1.0, c=(255, 255, 255), lo=(222, 236, 250)):
    for dx, dy, r in ((-8, 1, 4), (0, -2, 6), (8, 1, 4)): disc(d, x + dx * k, y + dy * k + 1, r * k, lo)
    for dx, dy, r in ((-8, 0, 4), (0, -3, 6), (8, 0, 4)): disc(d, x + dx * k, y + dy * k - 1, r * k, c)
    d.rectangle([x - 11 * k, y + 3 * k, x + 11 * k, y + 5 * k], fill=lo)


def hill(im, y0, amp, ph, w, c, top=None):
    d = ImageDraw.Draw(im)
    for x in range(W):
        y = y0 + amp * math.sin(x / w + ph)
        d.line([x, y, x, H], fill=c)
        if top: d.line([x, y, x, y + 1], fill=top)


def star5(d, x, y, r, c, a=-math.pi / 2): d.polygon([(x + (r if i % 2 == 0 else r * .45) * math.cos(a + i * math.pi / 5), y + (r if i % 2 == 0 else r * .45) * math.sin(a + i * math.pi / 5)) for i in range(10)], fill=c)
def heart(d, x, y, r, c):
    disc(d, x - r * .5, y - r * .3, r * .56, c); disc(d, x + r * .5, y - r * .3, r * .56, c); d.polygon([(x - r * 1.02, y - r * .1), (x + r * 1.02, y - r * .1), (x, y + r)], fill=c)


def meadow():
    r = random.Random(2); im = sheet([(142, 204, 244), (170, 220, 248), (198, 234, 250), (224, 244, 250)]); d = ImageDraw.Draw(im)
    disc(d, 64, 12, 8, (255, 244, 190)); disc(d, 64, 12, 6, (255, 224, 116))
    cloud(d, 18, 15); cloud(d, 44, 25, .7)
    hill(im, 40, 4, 1, 13, (150, 208, 150), (178, 226, 164)); hill(im, 45, 4, 3.4, 11, (118, 190, 116), (148, 212, 128))
    for x, y, k in ((10, 42, 1), (17, 43, .8), (68, 42, 1.1)):
        d.rectangle([x, y, x + 1, y + 5], fill=(130, 92, 70)); disc(d, x + .5, y - 2 * k, 4.5 * k, (74, 150, 98)); disc(d, x - .5, y - 3 * k, 3 * k, (104, 180, 110))
    hill(im, 53, 1.4, 0, 9, (140, 208, 104), (170, 228, 124))
    dots(im, r, 60, (0, 56, W - 1, H - 1), [(118, 186, 90)])
    for _ in range(22):
        x, y, c = r.randint(1, W - 2), r.randint(56, H - 2), r.choice([(255, 255, 255), (255, 170, 196), (255, 222, 104)])
        d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=c); d.point((x, y), fill=(240, 160, 70))
    return im


def sea():
    r = random.Random(4); im = sheet([(126, 200, 240), (158, 218, 246), (196, 234, 248)], 34); d = ImageDraw.Draw(im)
    cloud(d, 22, 12, .9); cloud(d, 60, 19, .7)
    d.rectangle([0, 32, W, 54], fill=(70, 164, 206)); d.rectangle([0, 38, W, 54], fill=(92, 188, 214)); d.rectangle([0, 45, W, 54], fill=(134, 212, 220))
    for _ in range(34): x, y = r.randint(0, W - 5), r.randint(33, 47); d.line([x, y, x + r.randint(1, 4), y], fill=(190, 238, 242))
    d.polygon([(10, 33), (24, 33), (21, 37), (13, 37)], fill=(178, 90, 70)); d.line([17, 17, 17, 33], fill=(110, 70, 60)); d.polygon([(18, 18), (18, 31), (27, 31)], fill=(255, 250, 236)); d.polygon([(16, 21), (16, 31), (10, 31)], fill=(244, 124, 124))
    d.polygon([(61, 33), (63, 15), (67, 15), (69, 33)], fill=(250, 246, 240)); d.rectangle([62, 20, 68, 23], fill=(230, 92, 92)); d.rectangle([61, 27, 69, 30], fill=(230, 92, 92)); d.rectangle([62, 11, 68, 15], fill=(255, 226, 120)); d.polygon([(61, 11), (69, 11), (65, 7)], fill=(200, 72, 80)); d.polygon([(54, 36), (58, 32), (72, 32), (78, 36)], fill=(140, 132, 140))
    for x in range(W): y = 51 + 1.4 * math.sin(x / 5); d.line([x, y, x, y + 2], fill=(255, 255, 255)); d.line([x, y + 2, x, H], fill=(246, 218, 160))
    dots(im, r, 70, (0, 57, W - 1, H - 1), [(226, 190, 128), (255, 238, 196)])
    for x, y in ((8, 66), (70, 63)): star5(d, x, y, 3.4, (240, 130, 96))
    for x, y in ((24, 68), (56, 69)): d.pieslice([x - 3, y - 3, x + 3, y + 3], 180, 360, fill=(255, 200, 206)); d.point([(x, y - 2), (x - 1, y - 1), (x + 1, y - 1)], fill=(226, 140, 156))
    return im


def night():
    r = random.Random(9); im = sheet([(38, 36, 92), (50, 50, 118), (70, 70, 146), (104, 94, 170)]); d = ImageDraw.Draw(im)
    dots(im, r, 46, (0, 0, W - 1, 40), [(255, 250, 220), (198, 204, 255), (150, 156, 224)])
    for x, y in ((14, 12), (34, 7), (30, 27), (70, 30)): d.line([x - 1, y, x + 1, y], fill=(255, 250, 220)); d.line([x, y - 1, x, y + 1], fill=(255, 250, 220))
    for y in range(H):
        for x in range(W):
            if math.hypot(x - 58, y - 16) <= 10 and math.hypot(x - 53.5, y - 13) > 9: d.point((x, y), fill=(255, 240, 178))
    hill(im, 43, 4, 2, 12, (52, 60, 116), (72, 84, 146)); hill(im, 48, 3, 5, 10, (40, 50, 92), (58, 76, 122))
    d.rectangle([13, 38, 23, 46], fill=(74, 58, 92)); d.polygon([(11, 39), (25, 39), (18, 32)], fill=(116, 66, 96)); d.rectangle([15, 41, 17, 44], fill=(255, 214, 110)); d.rectangle([20, 41, 21, 43], fill=(255, 214, 110))
    hill(im, 54, 1.2, 0, 10, (62, 92, 112), (86, 124, 130))
    dots(im, r, 44, (0, 57, W - 1, H - 1), [(50, 76, 100), (84, 120, 130)])
    for _ in range(9): x, y = r.randint(3, W - 4), r.randint(34, 62); d.point((x, y), fill=(236, 255, 150)); d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=(150, 180, 120))
    return im


def autumn():
    r = random.Random(5); im = sheet([(255, 226, 170), (255, 212, 148), (250, 194, 132)]); d = ImageDraw.Draw(im)
    for x in (4, 22, 39, 57, 74): d.rectangle([x, 8, x + 2, 54], fill=(204, 138, 100))
    for _ in range(90): x, y = r.randint(-2, W), int(abs(r.gauss(0, 9))); disc(d, x, y, r.choice([2, 3, 4]), r.choice([(240, 156, 74), (250, 186, 92), (226, 124, 66)]))
    for x, w in ((12, 5), (64, 6)):
        d.rectangle([x, 0, x + w, 56], fill=(134, 88, 74)); d.rectangle([x, 0, x + 1, 56], fill=(164, 112, 88)); d.polygon([(x - 2, 57), (x + w + 2, 57), (x + w, 50), (x, 50)], fill=(134, 88, 74))
    for _ in range(120):
        x, y = r.randint(-2, W), int(abs(r.gauss(0, 6))); disc(d, x, y, r.choice([1.5, 2.5, 3.5]), r.choice([(214, 88, 62), (236, 128, 60), (250, 176, 72), (190, 68, 66)]))
    d.rectangle([0, 55, W, H], fill=(206, 134, 80)); d.line([0, 54, W, 54], fill=(224, 156, 92))
    for _ in range(130): x, y = r.randint(0, W - 1), r.randint(54, H - 1); d.line([x, y, x + r.randint(0, 2), y], fill=r.choice([(236, 128, 60), (250, 176, 72), (214, 88, 62), (180, 104, 70)]))
    for _ in range(13): x, y = r.randint(2, W - 3), r.randint(16, 50); d.line([x, y, x + 1, y], fill=r.choice([(214, 88, 62), (236, 128, 60)])); d.point((x + 1, y + 1), fill=(190, 68, 66))
    return im


def snow():
    r = random.Random(6); im = sheet([(164, 196, 236), (188, 214, 244), (212, 230, 250), (232, 242, 252)]); d = ImageDraw.Draw(im)
    hill(im, 38, 5, .6, 10, (206, 220, 242), (240, 246, 255))
    for x, y, s in ((8, 52, 1), (23, 50, .74), (56, 50, .8), (70, 53, 1.1)):
        d.rectangle([x - 1, y - 2, x + 1, y + 3], fill=(116, 84, 80))
        for i in range(3):
            t = y - 4 - i * 8 * s; h = 11 * s; w = (11 - i * 2.6) * s
            d.polygon([(x - w, t), (x + w, t), (x, t - h)], fill=(74, 138, 130)); d.polygon([(x - w * .6, t - h * .4), (x + w * .6, t - h * .4), (x, t - h)], fill=(250, 253, 255))
            d.line([x - w, t, x - w + 3, t], fill=(250, 253, 255))
    hill(im, 53, 1.8, 2, 10, (240, 246, 255), (255, 255, 255))
    dots(im, r, 60, (0, 57, W - 1, H - 1), [(214, 226, 246)])
    for _ in range(42): x, y = r.randint(0, W - 1), r.randint(0, 52); d.point((x, y), fill=(255, 255, 255))
    for _ in range(12): x, y = r.randint(1, W - 2), r.randint(2, 50); d.point([(x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)], fill=(255, 255, 255))
    return im


def party():
    r = random.Random(7); im = Image.new("RGB", (W, H), (255, 218, 230)); d = ImageDraw.Draw(im)
    for x in range(0, W, 12): d.rectangle([x, 0, x + 5, FL], fill=(255, 202, 220))
    cs = [(244, 110, 120), (255, 208, 92), (112, 184, 236), (130, 206, 138), (178, 150, 230)]
    for row, y0 in ((0, 5), (1, 17)):
        ys = [y0 + 6 * math.sin(math.pi * ((x + row * 20) % 39) / 39) for x in range(W)]
        for x in range(W): d.point((x, ys[x]), fill=(150, 100, 120))
        for i, x in enumerate(range(2, W - 5, 8)): y = ys[x + 3]; d.polygon([(x, y + 1), (x + 6, y + 1), (x + 3, y + 7)], fill=cs[(i + row * 2) % 5])
    for x, y, c in ((7, 36, 0), (14, 30, 1), (68, 31, 2), (73, 38, 4), (62, 38, 3)):
        d.line([x, y + 5, x + (2 if x < 40 else -2), 54], fill=(230, 180, 200)); disc(d, x, y, 5, cs[c]); d.point([(x - 2, y - 2), (x - 1, y - 3)], fill=(255, 255, 255))
    d.rectangle([0, FL, W, H], fill=(250, 236, 214)); d.line([0, FL, W, FL], fill=(222, 172, 170)); d.line([0, FL + 1, W, FL + 1], fill=(255, 250, 236))
    for _ in range(90): x, y = r.randint(0, W - 2), r.randint(FL + 2, H - 1); d.line([x, y, x + r.randint(0, 1), y], fill=r.choice(cs))
    for _ in range(26): x, y = r.randint(0, W - 2), r.randint(24, 50); d.point((x, y), fill=r.choice(cs))
    return im


def deep():
    r = random.Random(8); im = sheet([(112, 206, 222), (78, 180, 212), (56, 148, 196), (46, 120, 176)]); d = ImageDraw.Draw(im, "RGBA")
    for x in (6, 26, 48, 66): d.polygon([(x, 0), (x + 7, 0), (x - 6, 54), (x - 18, 54)], fill=(255, 255, 255, 34))
    d = ImageDraw.Draw(im)
    hill(im, 46, 4, 4, 9, (52, 108, 156))
    for x, h, c in ((5, 30, (70, 168, 120)), (10, 20, (96, 192, 130)), (71, 34, (70, 168, 120)), (66, 18, (96, 192, 130))):
        for i in range(h): d.line([x + 2 * math.sin(i / 3.4), 56 - i, x + 2 + 2 * math.sin(i / 3.4), 56 - i], fill=c)
    for x, y, c, lo in ((19, 55, (244, 126, 140), (206, 84, 112)), (57, 55, (250, 178, 96), (214, 130, 70))):
        for a in (-1.1, -.55, 0, .55, 1.1):
            for i in range(11): disc(d, x + math.sin(a) * i, y - math.cos(a) * i, 1.5, lo if i < 3 else c)
    for x, y, c, f in ((28, 16, (255, 190, 84), 1), (50, 27, (250, 130, 130), -1), (40, 38, (255, 236, 140), 1)):
        d.ellipse([x - 4, y - 2, x + 4, y + 2], fill=c); d.polygon([(x - 3 * f, y), (x - 7 * f, y - 3), (x - 7 * f, y + 3)], fill=c); d.point((x + 2 * f, y - 1), fill=(40, 40, 70))
    d.rectangle([0, 55, W, H], fill=(236, 214, 160)); d.line([0, 54, W, 54], fill=(250, 234, 190))
    dots(im, r, 60, (0, 57, W - 1, H - 1), [(214, 184, 126), (255, 242, 206)])
    for _ in range(14): x, y = r.randint(2, W - 3), r.randint(3, 48); d.ellipse([x - 1, y - 1, x + 1, y + 1], outline=(196, 240, 248))
    return im


def hearts():
    r = random.Random(3); im = Image.new("RGB", (W, H), (255, 226, 226)); d = ImageDraw.Draw(im)
    for j in range(5):
        for i in range(8): heart(d, 4 + i * 11 + (j % 2) * 5.5, 6 + j * 11, 2.6, (255, 204, 210))
    for t in range(0, 181, 5):                             # an arch of roses
        a = math.radians(t); x, y = 39 + math.cos(a) * 32, 40 - math.sin(a) * 33
        disc(d, x + r.uniform(-1, 1), y + r.uniform(-1, 1), 4, r.choice([(110, 176, 112), (84, 152, 100)]))
    for y in range(40, 56, 3):
        for x in (7, 71): disc(d, x + r.uniform(-1, 1), y, 4, r.choice([(110, 176, 112), (84, 152, 100)]))
    for t in range(4, 180, 13):
        a = math.radians(t); x, y = 39 + math.cos(a) * 32, 40 - math.sin(a) * 33; c = r.choice([(240, 112, 140), (255, 160, 178), (255, 246, 240)]); disc(d, x, y, 2.6, c); d.point((x, y), fill=(200, 70, 104) if c[1] < 200 else (240, 190, 170))
    for y in (43, 51):
        for x in (7, 71): disc(d, x, y, 2.6, (255, 160, 178)); d.point((x, y), fill=(200, 70, 104))
    d.rectangle([0, FL, W, H], fill=(250, 206, 206)); d.line([0, FL, W, FL], fill=(226, 160, 172)); d.line([0, FL + 1, W, FL + 1], fill=(255, 230, 226))
    for _ in range(50): x, y = r.randint(0, W - 3), r.randint(FL + 3, H - 2); d.line([x, y, x + 1, y], fill=r.choice([(240, 130, 150), (255, 240, 236), (236, 160, 174)]))
    return im


def space():
    r = random.Random(11); im = sheet([(30, 24, 62), (42, 32, 84), (60, 42, 108), (84, 54, 128)]); d = ImageDraw.Draw(im)
    dots(im, r, 80, (0, 0, W - 1, 52), [(255, 255, 255), (190, 180, 255), (255, 214, 160), (130, 120, 200)])
    disc(d, 20, 18, 9, (240, 160, 110)); disc(d, 18, 16, 6.5, (255, 192, 136)); d.line([12, 20, 27, 20], fill=(214, 124, 100)); d.line([12, 15, 26, 15], fill=(255, 216, 170))
    for i in range(120): a = i / 120 * 2 * math.pi; x, y = 20 + 15 * math.cos(a), 18 + 4 * math.sin(a) - 4 * math.cos(a) * .5; (d.point((x, y), fill=(255, 232, 180)) if not (math.sin(a) < 0 and abs(math.cos(a)) < .62) else None)
    disc(d, 62, 13, 6, (104, 180, 230)); d.polygon([(58, 11), (63, 8), (65, 12), (61, 14)], fill=(124, 206, 130)); d.polygon([(62, 16), (66, 14), (66, 17)], fill=(124, 206, 130))
    d.polygon([(44, 40), (48, 28), (52, 40)], fill=(246, 246, 250)); d.polygon([(46, 32), (48, 26), (50, 32)], fill=(236, 92, 100)); disc(d, 48, 35, 1.6, (104, 180, 230)); d.polygon([(43, 42), (45, 37), (45, 41)], fill=(236, 92, 100)); d.polygon([(53, 42), (51, 37), (51, 41)], fill=(236, 92, 100)); d.polygon([(46, 41), (50, 41), (48, 47)], fill=(255, 208, 92))
    hill(im, 53, 1.6, 1, 8, (176, 170, 198), (208, 204, 224))
    for x, y, w in ((10, 61, 6), (34, 66, 5), (60, 60, 7), (72, 68, 4), (22, 69, 4)): d.ellipse([x - w, y - w * .4, x + w, y + w * .4], fill=(146, 138, 174)); d.arc([x - w, y - w * .4, x + w, y + w * .4], 10, 170, fill=(222, 218, 234))
    return im


ALL = dict(meadow=meadow, sea=sea, night=night, hearts=hearts, autumn=autumn, snow=snow, party=party, deep=deep, space=space)


def main():
    ims = {k: f() for k, f in ALL.items()}
    if "--look" in sys.argv:
        s = Image.new("RGB", (W * 3 + 8, H * 3 + 8), (30, 24, 34))
        for i, m in enumerate(ims.values()): s.paste(m, (i % 3 * (W + 4), i // 3 * (H + 4)))
        s.resize((s.width * 4, s.height * 4), 0).save(sys.argv[sys.argv.index("--look") + 1]); return
    s = Image.new("RGBA", (W * 3, H * 3)); rects = {}
    for i, (k, m) in enumerate(ims.items()): s.paste(m, (i % 3 * W, i // 3 * H)); rects[k] = [i % 3 * W, i // 3 * H, W, H]
    s.save(os.path.join(ZONE, "wild", "studio.png"), optimize=True)
    json.dump(rects, open(os.path.join(ZONE, "wild", "studio.json"), "w"), separators=(",", ":"))
    print(s.size, len(rects))


if __name__ == "__main__":
    main()
