"""Download the public reference screenshots and cut the labelled crops used by the board.

    python3 tools/artgen/build_refs.py      (run from the repo root; needs network once)

* Source images are cached in reference/_cache/ (git-ignored, never committed).
* Crops are written to EVERBLOOM_VISUAL_REFERENCE_BOARD/img/ref/ at integer zoom from the
  *native* pixel grid, so the pixel density you see is the reference's real density.
* All crops are third-party material, © their owners, used for internal study only.
  See reference/SOURCES.md. Never trace them, never ship them, never redistribute them.
"""
import os
import sys
import urllib.request
from collections import Counter
import colorsys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
CACHE = os.path.join(ROOT, "reference", "_cache")
OUT = os.path.join(ROOT, "EVERBLOOM_VISUAL_REFERENCE_BOARD", "img", "ref")
os.makedirs(CACHE, exist_ok=True)
os.makedirs(OUT, exist_ok=True)

IZ = "https://img.itch.zone/"
SDV = "https://www.stardewvalley.net/presskit/Stardew%20Valley/images/"
SOURCES = {
    # Bloomseed — Cocophany (itch.io store-page media)
    "bs_tools": IZ + "aW1hZ2UvMzgwNDQwMC8yMzg1OTIxMy5wbmc=/original/k%2BhKZy.png",
    "bs_food": IZ + "aW1hZ2UvMzgwNDQwMC8yMzg1OTIxNC5wbmc=/original/pJ09BD.png",
    "bs_trees": IZ + "aW1hZ2UvMzgwNDQwMC8yMzg1OTk1MS5wbmc=/original/ecZqHu.png",
    "bs_scene": IZ + "aW1hZ2UvMzgwNDQwMC8yMzgxNzM4Ni5naWY=/original/eN3CBL.gif",
    "bs_slime": IZ + "aW1hZ2UvMzgwNDQwMC8yMzgxNzM4OC5naWY=/original/4aJol9.gif",
    "bs_bat": IZ + "aW1hZ2UvMzgwNDQwMC8yMzgxNzM4OS5naWY=/original/Gz3UHs.gif",
    "bs_walk": IZ + "aW1hZ2UvMzgwNDQwMC8yMzgxNzM5Mi5naWY=/original/1XwE3J.gif",
    "bs_cow": IZ + "aW1nLzIzODU4MTQ3LmdpZg==/originalm/AYTdH8.gif",
    "bs_chicken": IZ + "aW1nLzIzODU4MTUyLmdpZg==/originalm/vANf7R.gif",
    "bs_char": IZ + "aW1nLzIzODkxMjkwLmdpZg==/originalm/HkNBFD.gif",
    # Star Realms: Cozy Forest Pack — Kerrie Lake (itch.io store-page media)
    "sr_scene": IZ + "aW1hZ2UvMjA3NzMzOC8xMzEzMTc0My5wbmc=/original/nPRSu0.png",
    "sr_map": IZ + "aW1hZ2UvMjA3NzMzOC8xMjQ2NTkxNi5wbmc=/original/hUwaoi.png",
    "sr_witch": IZ + "aW1hZ2UvMjA3NzMzOC8xMjY1OTkwNi5naWY=/original/nE5zgn.gif",
    "sr_chests": IZ + "aW1hZ2UvMjA3NzMzOC8xMjQ2NTkyNC5wbmc=/original/%2Ft%2FlXY.png",
    # Stardew Valley — ConcernedApe (official press kit / website)
    "sdv_farm": SDV + "farm_day_1920x1080.png",
    "sdv_town": "https://www.stardewvalley.net/wp-content/uploads/2018/12/StardewValley_4.png",
    # Eastward — Pixpil / Chucklefish (official website feature images)
    "ew_town": "https://eastwardgame.com/wp-content/uploads/2023/10/f4-small-town-life.jpg",
    "ew_city": "https://eastwardgame.com/wp-content/uploads/2023/10/f1-travel-the-world.jpg",
}
# native pixel scale of each source (screen px per art px), measured with run-length analysis
SCALE = {"bs_tools": 8, "bs_food": 9, "bs_trees": 5, "bs_scene": 4, "bs_slime": 9, "bs_bat": 9,
         "bs_walk": 7, "bs_cow": 9, "bs_chicken": 9, "bs_char": 9, "sr_scene": 4, "sr_map": 1,
         "sr_witch": 4, "sr_chests": 4, "sdv_farm": 4, "sdv_town": 2, "ew_town": 1, "ew_city": 1}


def fetch(key):
    url = SOURCES[key]
    ext = os.path.splitext(url.split("/")[-1])[1] or ".png"
    p = os.path.join(CACHE, key + ext)
    if not os.path.exists(p):
        print("download", key)
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (reference-board builder)"})
        with urllib.request.urlopen(req, timeout=60) as r, open(p, "wb") as f:
            f.write(r.read())
    return p


def native(key, frame=0):
    im = Image.open(fetch(key))
    if getattr(im, "n_frames", 1) > 1:
        im.seek(frame)
    im = im.convert("RGBA")
    s = SCALE[key]
    if s > 1:
        im = im.resize((im.width // s, im.height // s), Image.NEAREST)
    return im


def crop(key, box, zoom=4, frame=0):
    x, y, w, h = box
    c = native(key, frame).crop((x, y, x + w, y + h))
    if key.startswith("ew_"):  # lossy JPEG: show at source resolution, never re-pixelate
        return c
    return c.resize((w * zoom, h * zoom), Image.NEAREST)


def strip(parts, gap=24, bg=(250, 246, 236, 255), pad=16):
    h = max(p.height for p in parts) + pad * 2
    w = sum(p.width for p in parts) + gap * (len(parts) - 1) + pad * 2
    s = Image.new("RGBA", (w, h), bg)
    x = pad
    for p in parts:
        s.alpha_composite(p, (x, pad + (h - pad * 2 - p.height) // 2))
        x += p.width + gap
    return s


def save(im, name):
    im.save(os.path.join(OUT, name))
    print("  ", name, im.size)


def gif(key, box, zoom, name, frames=None, every=1, ms=None):
    src = Image.open(fetch(key))
    n = getattr(src, "n_frames", 1)
    idx = list(range(0, n, every))[: frames or n]
    out = []
    for i in idx:
        out.append(crop(key, box, zoom, frame=i).convert("RGB").convert("P", palette=Image.ADAPTIVE, colors=64))
    dur = ms or src.info.get("duration", 100) * every
    out[0].save(os.path.join(OUT, name), save_all=True, append_images=out[1:], duration=dur, loop=0)
    print("  ", name, out[0].size, len(out), "frames @", dur, "ms")


def palette_strip(key, box=None, n=24, sw=28):
    im = native(key)
    if box:
        x, y, w, h = box
        im = im.crop((x, y, x + w, y + h))
    if key.startswith("ew_"):
        im = im.convert("RGB").resize((240, 135), Image.BOX).quantize(24).convert("RGBA")
    c = Counter(p[:3] for p in im.getdata() if p[3] == 255)
    top = [col for col, _ in c.most_common(n)]
    top.sort(key=lambda col: (round(colorsys.rgb_to_hls(*[v / 255 for v in col])[0] * 12) % 12,
                              colorsys.rgb_to_hls(*[v / 255 for v in col])[1]))
    s = Image.new("RGBA", (sw * len(top), sw), (0, 0, 0, 0))
    d = ImageDraw.Draw(s)
    for i, col in enumerate(top):
        d.rectangle((i * sw, 0, i * sw + sw - 1, sw - 1), fill=col + (255,))
    return s, len(c)


def main():
    print("1 environment")
    save(crop("bs_scene", (0, 0, 320, 180), 2), "env_bloomseed.png")
    save(crop("sr_scene", (0, 0, 384, 288), 2), "env_starrealms.png")
    save(crop("sdv_farm", (0, 0, 480, 270), 2), "env_stardew.png")
    save(native("ew_town").resize((960, 540), Image.LANCZOS), "env_eastward.png")

    print("2 terrain")
    save(crop("bs_scene", (76, 52, 120, 90), 4), "ter_bloomseed.png")
    save(crop("sr_map", (96, 180, 150, 84), 4), "ter_starrealms_path.png")
    save(crop("sr_map", (186, 254, 138, 96), 4), "ter_starrealms_water.png")
    save(crop("sdv_farm", (330, 20, 150, 90), 4), "ter_stardew_edge.png")
    save(crop("sdv_farm", (200, 104, 130, 124), 3), "ter_stardew_soil.png")
    save(crop("ew_town", (100, 500, 640, 400)), "ter_eastward.png")

    print("3 trees")
    save(crop("bs_trees", (18, 12, 196, 64), 3), "tree_bloomseed.png")
    save(crop("bs_trees", (98, 82, 102, 30), 4), "tree_bloomseed_bushes.png")
    save(crop("sr_scene", (262, 128, 80, 112), 4), "tree_starrealms.png")
    save(crop("sr_scene", (0, 0, 130, 120), 3), "tree_starrealms_forest.png")
    save(crop("sdv_farm", (0, 160, 60, 110), 3), "tree_stardew.png")
    save(crop("sdv_town", (296, 0, 96, 92), 3), "tree_stardew_blossom.png")

    print("4 buildings")
    save(crop("sr_scene", (112, 8, 136, 166), 3), "bld_starrealms.png")
    save(crop("sdv_farm", (140, 0, 152, 100), 3), "bld_stardew.png")
    save(crop("ew_town", (580, 0, 760, 500)), "bld_eastward.png")

    print("5 player")
    save(crop("bs_char", (0, 36, 112, 40), 4), "chr_bloomseed.png")
    save(crop("sr_map", (190, 194, 30, 52), 6), "chr_starrealms.png")
    save(crop("sr_witch", (20, 14, 112, 52), 4), "chr_starrealms_variants.png")
    save(strip([crop("sdv_farm", (318, 112, 26, 40), 6), crop("sdv_town", (254, 112, 30, 46), 5),
                crop("sdv_town", (376, 126, 30, 36), 5)]), "chr_stardew.png")
    save(strip([crop("ew_town", (800, 600, 230, 250)), crop("ew_town", (1380, 470, 260, 220))]), "chr_eastward.png")

    print("6 animals")
    save(strip([crop("bs_cow", (36, 36, 40, 40), 6), crop("bs_chicken", (40, 40, 32, 32), 6)]), "ani_bloomseed.png")
    save(crop("bs_scene", (16, 42, 62, 38), 5), "ani_bloomseed_scene.png")
    save(crop("sdv_town", (284, 40, 30, 34), 6), "ani_stardew.png")

    print("7 animation")
    gif("bs_walk", (0, 0, 144, 144), 3, "anim_bloomseed_walk.gif")
    gif("bs_slime", (36, 36, 40, 40), 6, "anim_bloomseed_slime.gif", frames=60)
    gif("bs_bat", (28, 30, 56, 44), 5, "anim_bloomseed_bat.gif", frames=40)
    gif("sr_witch", (20, 14, 112, 80), 4, "anim_starrealms_witch.gif")

    print("8 palettes")
    rows = []
    for key, box, label in (("bs_scene", None, "Bloomseed"), ("sr_scene", None, "Star Realms"),
                            ("sdv_farm", None, "Stardew Valley"), ("ew_town", None, "Eastward")):
        s, n = palette_strip(key, box)
        save(s, f"pal_{key}.png")
        rows.append((label, n))
    with open(os.path.join(CACHE, "palette_counts.txt"), "w") as f:
        for label, n in rows:
            f.write(f"{label}\t{n}\n")

    print("9 small objects")
    save(crop("bs_trees", (28, 82, 156, 90), 3), "obj_bloomseed_rocks.png")
    save(crop("bs_food", (14, 14, 86, 70), 3), "obj_bloomseed_food.png")
    save(crop("bs_tools", (16, 14, 100, 52), 3), "obj_bloomseed_tools.png")
    save(strip([crop("sr_scene", (0, 186, 50, 44), 4), crop("sr_scene", (138, 150, 26, 34), 4),
                crop("sr_scene", (194, 228, 28, 28), 4), crop("sr_scene", (98, 168, 22, 16), 4),
                crop("sr_scene", (356, 192, 28, 24), 4)]), "obj_starrealms.png")
    save(crop("sr_chests", (22, 24, 160, 24), 3), "obj_starrealms_chests.png")
    save(strip([crop("sdv_farm", (50, 54, 96, 46), 3), crop("sdv_farm", (288, 62, 20, 38), 3),
                crop("sdv_farm", (318, 34, 52, 32), 3), crop("sdv_farm", (364, 224, 44, 46), 3)]),
         "obj_stardew.png")
    save(crop("ew_town", (930, 520, 440, 160)), "obj_eastward.png")


if __name__ == "__main__":
    main()
