"""Build the Star Realms-density exploration: a layered player character for a character
creator, and two Shih Tzu starter pets. All sprites are original (see deep.py).

    python3 tools/artgen/explore/build_explore.py          (run from the repo root)

Outputs
  art/explore/star_realms_style/showcase.png         overview sheet
  art/explore/star_realms_style/sprites_1x/*.png     every frame at 1x (default look)
  art/explore/star_realms_style/*.gif                walk / idle loops
  art/explore/star_realms_style/creator_data.json    grids, palettes and keys for the creator
  EVERBLOOM_CHARACTER_CREATOR/index.html             creator page (template + data)
"""
import json
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.dirname(HERE))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))

import deep  # noqa: E402
from deep import rgb, zoom, compose_pet, SKIN, HAIR, EYES, CLOTH, COAT, POINTS  # noqa: E402
import character as C  # noqa: E402
import dogs  # noqa: E402
import cat  # noqa: E402

OUT = os.path.join(ROOT, "art", "explore", "star_realms_style")
ONE = os.path.join(OUT, "sprites_1x")
PAGE = os.path.join(ROOT, "EVERBLOOM_CHARACTER_CREATOR")
for d in (OUT, ONE, PAGE):
    os.makedirs(d, exist_ok=True)

PAPER = (251, 247, 238, 255)
INKTXT = (59, 42, 42, 255)
MUTED = (120, 104, 96, 255)

# placeholder look: the creator's defaults (to be tuned to her real colouring)
DEFAULT = dict(skin="light", hair="brown", style="twintails", eyes="brown", outfit="dress",
               top="rose", bottom="rose", trim="cream", shoes="cocoa", acc="butter", accessory="flower",
               glasses=False, freckles=False)
SAMPLES = [
    ("twin tails, brown", DEFAULT),
    ("long, blonde", dict(DEFAULT, style="long", hair="blonde", top="cream", bottom="sky", acc="rose",
                          accessory="bow", eyes="blue")),
    ("bob, black", dict(DEFAULT, style="bob", hair="black", skin="porcelain", outfit="overalls", top="cream",
                        bottom="denim", acc="rose", accessory="sprout", eyes="grey")),
    ("space buns, pink", dict(DEFAULT, style="buns", hair="pastel pink", skin="brown", top="lavender",
                              bottom="lavender", acc="sky", glasses=True)),
    ("long, auburn", dict(DEFAULT, style="long", hair="auburn", skin="porcelain", outfit="overalls",
                          top="butter", bottom="sage", acc="butter", freckles=True, eyes="green",
                          accessory="none")),
    ("twin tails, dark", dict(DEFAULT, hair="dark brown", skin="deep", top="sage", bottom="cream",
                              acc="lavender", eyes="hazel")),
]
STYLE_NAMES = {"long": "long", "bob": "bob", "twintails": "twin tails", "buns": "space buns"}
PET_NAMES = {"biscuit": "Biscuit", "honey": "Honey", "queso": "Queso"}   # dog names are placeholders

# ---------------------------------------------------------------- ground ----------
GRASS = ["#3b7a5e", "#56a052", "#7cc158", "#a5da6c", "#d4f09a"]   # shade, dark, base, light, hi
SHADOW = "#4f935f"                                                 # opaque, cool, under actors
PETAL = [("#fffbf2", "#f4d670"), ("#ffd6df", "#f4d670"), ("#c4e6f6", "#fff2b0")]


def grass(w, h, seed=3, period=None):
    """Star Realms-like lawn: flat base, small two-blade tufts, sparse specks, a few flowers.
    With period, decoration repeats every `period` px horizontally (for scrolling loops)."""
    im = Image.new("RGBA", (w, h), rgb(GRASS[2]))
    px = im.load()
    rnd = random.Random(seed)
    span = period or w

    def put(x, y, c):
        for xx in range(x % span, w, span) if period else [x]:
            if 0 <= xx < w and 0 <= y < h:
                px[xx, y] = rgb(c)

    for _ in range(span * h // 70):                       # tufts
        x, y = rnd.randrange(span), rnd.randrange(h)
        put(x, y, GRASS[3]); put(x + 2, y - 1, GRASS[3]); put(x + 1, y + 1, GRASS[1])
        put(x + 3, y, GRASS[1])
        if rnd.random() < .3:
            put(x + 1, y - 2, GRASS[4])
    for _ in range(span * h // 110):                       # specks
        x, y = rnd.randrange(span), rnd.randrange(h)
        put(x, y, GRASS[1]); put(x + 1, y, GRASS[1])
    for _ in range(max(1, span * h // 1100)):              # flowers
        x, y = rnd.randrange(2, span - 2), rnd.randrange(2, h - 2)
        p, c = rnd.choice(PETAL)
        for dx, dy in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            put(x + dx, y + dy, p)
        put(x, y, c); put(x, y + 2, GRASS[1])
    return im


def shadow(im, cx, y, w):
    """Flat opaque oval: rows y..y+3, widest in the middle."""
    d = ImageDraw.Draw(im)
    for i, ww in enumerate((w - 6, w, w, w - 6)):
        d.line([(cx - ww // 2, y + i), (cx + ww // 2 - 1, y + i)], fill=rgb(SHADOW))


def girl_on(im, look, view, frame, x, y):
    """Pivot is the 32x40 frame's bottom centre; shadow sits under the shoes."""
    shadow(im, x + 16, y + 36, 16)
    im.alpha_composite(C.sprite(look, view, frame), (x, y))


def dog_on(im, name, frame, x, y, flip=False, **kw):
    spr = dogs.pet(name, frame, **kw)
    if flip:
        spr = ImageOps.mirror(spr)
    shadow(im, x + 17, y + 26, 24)
    im.alpha_composite(spr, (x, y))


def cat_on(im, frame, x, y, left=False, **kw):
    shadow(im, x + 16, y + 26, 22)
    im.alpha_composite(cat.pet(frame, left=left, **kw), (x, y))


def scene_idle(t=0, w=160):
    """Her between the dogs (both turned toward her), Queso in front. t = animation tick."""
    sc = grass(w, 64, seed=11)
    wag = lambda n: "wag" if t % 2 else ("blink" if t == n else "idle")
    dog_on(sc, "biscuit", wag(5), 4, 22)
    dog_on(sc, "honey", wag(7), 112, 22, flip=True)
    girl_on(sc, DEFAULT, "down", "blink" if t == 9 else "idle", 64, 12)
    cat_on(sc, "swish" if t % 4 in (1, 2) else ("blink" if t == 3 else "idle"), 36, 33)
    return sc


# ---------------------------------------------------------------- layout helpers ---
def font(size, weight="Regular"):
    for p in (f"/usr/share/fonts/opentype/inter/Inter-{weight}.otf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def label(s, size=15, weight="Regular", fill=INKTXT, width=None):
    f = font(size, weight)
    l, t, r, b = f.getbbox(s)
    im = Image.new("RGBA", (max(width or 0, r + 2), size + 8), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((0, 2), s, font=f, fill=fill)
    return im


def hstack(ims, gap=12, align="top"):
    w = sum(i.width for i in ims) + gap * (len(ims) - 1)
    h = max(i.height for i in ims)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    x = 0
    for i in ims:
        out.alpha_composite(i, (x, 0 if align == "top" else h - i.height))
        x += i.width + gap
    return out


def vstack(ims, gap=8):
    w = max(i.width for i in ims)
    h = sum(i.height for i in ims) + gap * (len(ims) - 1)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    y = 0
    for i in ims:
        out.alpha_composite(i, (0, y))
        y += i.height + gap
    return out


def tile(spr, k, cap=None, ground=True, pad=2, seed=1):
    """Sprite on a small lawn patch, zoomed, optional caption underneath."""
    bg = grass(spr.width + pad * 2, spr.height + pad * 2, seed=seed) if ground else \
        Image.new("RGBA", (spr.width + pad * 2, spr.height + pad * 2), (0, 0, 0, 0))
    bg.alpha_composite(spr, (pad, pad))
    z = zoom(bg, k)
    if cap is None:
        return z
    return vstack([z, label(cap, 14, fill=MUTED, width=z.width)], gap=2)


def section(title, sub, body):
    head = vstack([label(title, 22, "SemiBold"), label(sub, 15, fill=MUTED)], gap=0)
    return vstack([head, body], gap=10)


def head_crop(look, view="down"):
    return C.sprite(look, view).crop((0, 0, 32, 25))


# ---------------------------------------------------------------- showcase --------
def hero():
    return scene_idle(0)


def showcase():
    k = 4
    turn = hstack([tile(C.sprite(DEFAULT, v), 3, v) for v in ("down", "right", "up", "left")], 10)
    blink = hstack([tile(C.sprite(DEFAULT, "down", f), 3, f) for f in ("idle", "blink")], 10)
    walk_d = hstack([tile(f, 3, f"walk {i}") for i, f in enumerate(C.walk(DEFAULT, "down"))], 10)
    walk_r = hstack([tile(f, 3, f"walk {i}") for i, f in enumerate(C.walk(DEFAULT, "right"))], 10)
    right_col = vstack([
        hstack([vstack([label("Turnaround (left = mirrored right)", 15, "SemiBold"), turn], 6),
                vstack([label("Idle blink", 15, "SemiBold"), blink], 6)], 28),
        label("Walk, front and side (4 frames, 125 ms)", 15, "SemiBold"),
        hstack([walk_d, walk_r], 24)], 6)
    top = section("EverBloom: her character, her two Shih Tzus and Queso, at Star Realms-like density",
                  "Original sprites. Chibi player (big head, puff sleeves, petal skirt) in a 32 x 40 frame, pets "
                  "34 x 30, 4-5 hue-shifted tones per material, outlines in each material's own darkest tone. "
                  "Placeholder look: tune it to her.",
                  hstack([zoom(hero(), 6), right_col], 28))

    def opt_row(name, looks, k=3):
        return vstack([label(name, 15, "SemiBold"),
                       hstack([tile(C.sprite(lk), k, cap, seed=i + 2) for i, (cap, lk) in enumerate(looks)], 8)], 4)

    skin = opt_row("Skin tone", [(s, dict(DEFAULT, skin=s)) for s in SKIN])
    hair = opt_row("Hair colour", [(h, dict(DEFAULT, hair=h)) for h in HAIR])
    style = opt_row("Hair style", [(STYLE_NAMES[s], dict(DEFAULT, style=s)) for s in C.STYLES])
    outfit = opt_row("Outfit", [("petal dress", DEFAULT),
                                ("overalls", dict(DEFAULT, outfit="overalls", top="cream", bottom="denim"))])
    acc = opt_row("Hair accessory", [(a, dict(DEFAULT, accessory=a)) for a in C.ACCESSORIES])
    extra = opt_row("Extras", [("glasses", dict(DEFAULT, glasses=True)),
                               ("freckles", dict(DEFAULT, freckles=True)),
                               ("both", dict(DEFAULT, glasses=True, freckles=True))])
    eyes = vstack([label("Eye colour (face at 5x)", 15, "SemiBold"),
                   hstack([tile(head_crop(dict(DEFAULT, eyes=e)), 5, e, ground=False, pad=0)
                           for e in EYES], 8)], 4)
    cloth = vstack([label("Clothes colours (top, skirt and accent pick from the same 8)", 15, "SemiBold"),
                    hstack([tile(C.sprite(dict(DEFAULT, top=c, bottom="cream" if c != "cream" else "denim")),
                                 3, c, seed=i) for i, c in enumerate(CLOTH)], 8)], 4)
    options = section("The creator's options", "Every part is a recolourable layer: hair back, body, "
                      "outfit, face extras, hair front, hair accessory, glasses.",
                      vstack([hstack([skin, hair], 28), hstack([style, outfit], 28), hstack([acc, extra], 28),
                              eyes, cloth], 14))

    looks = section("Six looks from the same parts", "4 styles x 2 outfits x 4 accessories x 6 hair x 5 skin "
                    "x 5 eyes x 8 colours per garment, plus glasses and freckles.",
                    hstack([tile(C.sprite(lk), 4, cap, seed=i + 7) for i, (cap, lk) in enumerate(SAMPLES)], 10))

    def dog_row(name):
        d = dogs.DOGS[name]
        frames = [("idle", "idle"), ("wag", "tail wag"), ("blink", "blink")] + \
                 [(f"walk{i}", f"walk {i}") for i in range(4)]
        return vstack([label(f"{PET_NAMES[name]}: {d['note']} ({d['coat']} coat, {d['bow']} bow)", 15, "SemiBold"),
                       hstack([tile(dogs.pet(name, f), k, cap, seed=j) for j, (f, cap) in enumerate(frames)], 8)], 4)

    cat_frames = [(cat.pet(f), c) for f, c in (("idle", "idle"), ("swish", "tail swish"), ("blink", "blink"))] + \
                 [(cat.pet(f"walk{i}"), f"walk {i}") for i in range(4)] + [(cat.pet("idle", left=True), "facing left")]
    cat_row = vstack([label("Queso: fluffy flame point Siamese. White ruff and cheek tufts, soft orange mask "
                            "strongest around his right eye, ringed plume tail, blue eyes (sky collar)", 15, "SemiBold"),
                      hstack([tile(f, k, c, seed=j + 3) for j, (f, c) in enumerate(cat_frames)], 8)], 4)
    pets = section("Starter pets: two Shih Tzus and Queso", "Body side-on, head turned 3/4 to camera. Dogs: round "
                   "face, white blaze and beard, long ears, topknot bow, plumed tail (names are placeholders). "
                   "Queso's markings aren't symmetric, so facing left keeps the orange on his right eye.",
                   vstack([dog_row("biscuit"), dog_row("honey"), cat_row], 12))

    sys.path.insert(0, os.path.dirname(HERE))
    import actors
    old = actors.player("down")
    cmp = section("Density check: same 4x zoom", "Left: v0.2 player (Concept A, 16 x 24). Right: this "
                  "style (32 x 40). Adopting it means a ~24 px tile grid, not 16.",
                  hstack([tile(old, 4, "v0.2  16 x 24"), tile(C.sprite(DEFAULT), 4, "this  32 x 40")], 16,
                         align="bottom"))
    ramp_rows = []
    for nm, ramp in (("skin: light", SKIN["light"]), ("hair: brown", HAIR["brown"]),
                     ("cloth: rose", CLOTH["rose"]), ("coat: slate grey", COAT["slate grey"]),
                     ("coat: blonde", COAT["blonde"]), ("points: flame", POINTS["flame"])):
        sw = Image.new("RGBA", (len(ramp) * 30, 30))
        d = ImageDraw.Draw(sw)
        for i, c in enumerate(ramp):
            d.rectangle([i * 30, 0, i * 30 + 29, 29], fill=rgb(c))
        ramp_rows.append(hstack([sw, label(nm, 14, fill=MUTED)], 10))
    construct = section("Construction", "Face at 8x and the ramps behind it: darkest tone doubles as "
                        "the outline, shades lean violet, lights lean yellow.",
                        hstack([tile(head_crop(DEFAULT), 8, ground=False, pad=0), vstack(ramp_rows, 6)], 20))

    body = vstack([top, options, looks, pets, hstack([cmp, construct], 48)], 40)
    sheet = Image.new("RGBA", (body.width + 96, body.height + 96), PAPER)
    sheet.alpha_composite(body, (48, 48))
    return sheet


# ---------------------------------------------------------------- gifs ------------
def save_gif(frames, ms, name, k=4):
    out = [zoom(f.convert("RGBA"), k).convert("RGB").quantize(colors=96, dither=Image.Dither.NONE)
           for f in frames]
    out[0].save(os.path.join(OUT, name), save_all=True, append_images=out[1:], duration=ms, loop=0,
                disposal=2, optimize=False)


def one_gif(make, n, w, h, ms, name, k=5):
    frames = []
    for i in range(n):
        im = grass(w, h, seed=5)
        make(im, i)
        frames.append(im)
    save_gif(frames, ms, name, k)


def walk_together():
    """Walking right with both dogs following; the lawn scrolls 2 px a frame."""
    w, h, period = 160, 64, 64
    base = grass(w + period, h, seed=21, period=period)
    frames = []
    for i in range(32):   # same spots as the creator's walking stage; Queso trots in front
        im = base.crop(((i * 2) % period, 0, (i * 2) % period + w, h))
        dog_on(im, "biscuit", f"walk{i % 4}", 2, 14)
        dog_on(im, "honey", f"walk{(i + 2) % 4}", 42, 14)
        girl_on(im, DEFAULT, "right", f"walk{i % 4}", 100, 12)
        cat_on(im, f"walk{(i + 1) % 4}", 60, 34)
        frames.append(im)
    save_gif(frames, 125, "walk_together.gif", 4)


def gifs():
    for v in ("down", "right", "up"):
        one_gif(lambda im, i, v=v: girl_on(im, DEFAULT, v, f"walk{i % 4}", 2, 1), 8, 36, 42, 125,
                f"girl_walk_{v}.gif")
    one_gif(lambda im, i: girl_on(im, DEFAULT, "down", ("idle",) * 11 + ("blink",)
                                  [i] if False else ("blink" if i == 11 else "idle"), 2, 1),
            12, 36, 42, 150, "girl_idle_blink.gif")
    for n in dogs.DOGS:
        one_gif(lambda im, i, n=n: dog_on(im, n, ("idle", "wag", "idle", "wag", "idle", "blink")[i], 1, 1),
                6, 36, 31, 220, f"{n}_idle.gif")
        one_gif(lambda im, i, n=n: dog_on(im, n, f"walk{i % 4}", 1, 1), 8, 36, 31, 125, f"{n}_walk.gif")
    one_gif(lambda im, i: cat_on(im, ("idle", "swish", "swish", "idle", "idle", "blink")[i], 1, 1),
            6, 36, 31, 220, "queso_idle.gif")
    one_gif(lambda im, i: cat_on(im, f"walk{i % 4}", 1, 1), 8, 36, 31, 125, "queso_walk.gif")
    save_gif([scene_idle(t) for t in range(12)], 200, "hero_idle.gif", 4)
    walk_together()


# ---------------------------------------------------------------- 1x frames -------
def frames_1x():
    for v in ("down", "right", "up", "left"):
        for f in ("idle", "blink", "walk0", "walk1", "walk2", "walk3"):
            if v == "up" and f == "blink":
                continue
            C.sprite(DEFAULT, v, f).save(os.path.join(ONE, f"girl_{v}_{f}.png"))
    for n in dogs.DOGS:
        for f in ("idle", "wag", "blink", "walk0", "walk1", "walk2", "walk3"):
            dogs.pet(n, f).save(os.path.join(ONE, f"{n}_{f}.png"))
            ImageOps.mirror(dogs.pet(n, f)).save(os.path.join(ONE, f"{n}_left_{f}.png"))
    for f in ("idle", "swish", "blink", "walk0", "walk1", "walk2", "walk3"):
        cat.pet(f).save(os.path.join(ONE, f"queso_{f}.png"))
        cat.pet(f, left=True).save(os.path.join(ONE, f"queso_left_{f}.png"))


# ---------------------------------------------------------------- creator data ----
def _grid40(rows):
    rows = C._shift(rows, C.OFF)
    rows = (rows + ["." * C.W] * C.HH)[:C.HH]
    return [r.rstrip(".") for r in rows]


DOG_FRAMES = ("idle", "wag", "blink", "walk0", "walk1", "walk2", "walk3")
CAT_FRAMES = ("idle", "swish", "blink", "walk0", "walk1", "walk2", "walk3")


def _phase(frame):
    return [2, 1, 0, 1][int(frame[-1])] if frame.startswith("walk") else 0


def _dog_layers(name, frame):
    return dogs._parts(dogs.DOGS[name]["build"], _phase(frame), -1 if frame == "wag" else 0, frame == "blink")


def _cat_layers(frame, left=False):
    parts = cat._parts(_phase(frame), int(frame == "swish"), frame == "blink", left)
    return [[r[::-1] for r in g] for g in parts] if left else parts


def _flatten(layers, want, coat, bow, coats):
    """One grid per pet frame, bottom-aligned like pet(); must reproduce `want` pixel for pixel."""
    W, H = dogs.W, dogs.H
    g = [["."] * W for _ in range(H)]
    for rows in layers:
        for y, r in enumerate(rows):
            for x, ch in enumerate(r):
                if ch != "." and x < W and y < H:
                    g[y][x] = ch
    low = max(y for y in range(H) if any(c != "." for c in g[y]))
    dy = 28 - (low + 1)
    out = [["."] * W for _ in range(H)]
    for y in range(H):
        if 0 <= y + dy < H:
            out[y + dy] = g[y]
    rows = ["".join(r) for r in out]
    assert compose_pet([rows], coat, bow, (W, H), coats=coats).tobytes() == want.tobytes()
    return [r.rstrip(".") for r in rows]


def creator_data():
    views = {}
    for v, spec in C.VIEWS.items():
        views[v] = dict(body=_grid40(spec["body"]),
                        outfits={k: _grid40(g) for k, g in spec["outfits"].items()},
                        hair={k: [_grid40(b) if b else None, _grid40(f)] for k, (b, f) in spec["hair"].items()})
    data = dict(
        W=C.W, H=C.HH, LEG=C.LEG, eyeRows={v: [r + C.OFF for r in rs] for v, rs in C.EYE_ROWS.items()},
        eyeClose=C.EYE_CLOSE + C.OFF,
        views=views, freckles=_grid40(C.FRECKLES), glasses={v: _grid40(g) for v, g in C.GLASSES.items()},
        stride={o: _grid40(g) for o, g in C.STRIDE.items()},
        accessory={a: {v: _grid40(g) for v, g in views.items()} for a, views in C.ACCESSORY.items()},
        pal=dict(skin=SKIN, hair=HAIR, eyes=EYES, cloth=CLOTH, ink=deep.INK, white=deep.WHITE,
                 blush=deep.BLUSH, mouth=deep.MOUTH, coat=COAT, points=POINTS, fur=deep.WHITE_FUR,
                 tongue="#ec8a92", catEyes=deep.CAT_EYES, bell=deep.BELL, leaf=deep.LEAF, pollen=deep.POLLEN,
                 grass=GRASS, shadow=SHADOW),
        keys={k: list(v) for k, v in deep.KEYS.items()},
        petKeys={k: list(v) for k, v in deep.PET_KEYS.items()},
        pets=dict(
            **{n: dict(kind="dog", palette="coat", alt="wag", note=d["note"], coat=d["coat"], bow=d["bow"],
                       name=PET_NAMES[n],
                       frames={f: _flatten(_dog_layers(n, f), dogs.pet(n, f), d["coat"], d["bow"], COAT)
                               for f in DOG_FRAMES})
               for n, d in dogs.DOGS.items()},
            queso=dict(kind="cat", palette="points", alt="swish", note=cat.QUESO["note"],
                       coat=cat.QUESO["points"], bow=cat.QUESO["collar"], name=PET_NAMES["queso"],
                       **{key: {f: _flatten(_cat_layers(f, left), cat.pet(f, left=left), cat.QUESO["points"],
                                            cat.QUESO["collar"], POINTS) for f in CAT_FRAMES}
                          for key, left in (("frames", False), ("framesLeft", True))})),
        styles=C.STYLES, outfits=C.OUTFITS, accessories=C.ACCESSORIES,
        petW=dogs.W, petH=dogs.H, default=DEFAULT,
    )
    with open(os.path.join(OUT, "creator_data.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"))
    return data


def creator_page(data):
    tpl = open(os.path.join(HERE, "creator_template.html")).read()
    blob = json.dumps(data, separators=(",", ":")).replace("</", "<\\/")
    with open(os.path.join(PAGE, "index.html"), "w") as f:
        f.write(tpl.replace("/*DATA*/{}", blob))


if __name__ == "__main__":
    frames_1x()
    showcase().save(os.path.join(OUT, "showcase.png"))
    gifs()
    data = creator_data()
    if os.path.exists(os.path.join(HERE, "creator_template.html")):
        creator_page(data)
    print("ok", OUT)
