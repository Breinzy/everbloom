"""Everbloom, ready to put on a web address: one folder, with everything in it.

  python3 tools/app/build.py [folder]          the app: installs to a Home Screen, plays without signal (dist/)
  python3 tools/app/build.py [folder] --page   the plain page, for places that can't do either

The game's files are copied as they are (paths that go up a folder are put right), so
what's played is what's in game/. Needs only Python.
"""
import hashlib
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, "..", "..", "game")
# every iPhone there's a launch picture for: points across and down, and pixels to a point
PHONES = [(375, 667, 2), (414, 736, 3), (375, 812, 3), (414, 896, 2), (414, 896, 3), (390, 844, 3), (393, 852, 3), (402, 874, 3),
          (420, 912, 3), (428, 926, 3), (430, 932, 3), (440, 956, 3)]


def head(version):
    out = ['<link rel="manifest" href="manifest.webmanifest">',
           '<link rel="icon" href="app/home-192.png" sizes="192x192" type="image/png">',
           '<link rel="apple-touch-icon" href="app/home-180.png">',
           '<meta name="mobile-web-app-capable" content="yes">',
           '<meta name="apple-mobile-web-app-title" content="Everbloom">',
           '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">']
    for w, h, k in PHONES:
        out.append(f'<link rel="apple-touch-startup-image" href="app/launch-{w * k}x{h * k}.png" media="(device-width: {w}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {k}) and (orientation: portrait)">')
    out.append(f'<script>window.EB_APP = "{version}";</script>')
    return "\n".join(out)


def build(out, page=False):
    zone = os.path.join(GAME, "zone")
    index = open(os.path.join(zone, "index.html"), encoding="utf-8").read()
    if os.path.exists(out):
        if not os.path.exists(os.path.join(out, "store.js")) and os.listdir(out):
            sys.exit(f"{out} has something else in it, so it's been left alone")
        shutil.rmtree(out)
    shutil.copytree(zone, out, ignore=shutil.ignore_patterns("__pycache__", ".*"))
    keep = set(re.findall(r"icons/(\w+)\.png", index)) | {"fish"}                         # the rest are all in icons/pics.json
    for f in os.listdir(os.path.join(out, "icons")):
        if f.endswith(".png") and f[:-4] not in keep:
            os.remove(os.path.join(out, "icons", f))
    for d, files in (("creator", ["pets.json", "witch.json"]), ("fonts", ["nunito-latin.woff2", "pixelify-sans-latin.woff2", "pixelify-digits.woff2"])):
        os.makedirs(os.path.join(out, d))
        for f in files:
            shutil.copy(os.path.join(GAME, d, f), os.path.join(out, d, f))
    for f in os.listdir(out):
        if f.endswith((".js", ".html")):
            p = os.path.join(out, f)
            t = open(p, encoding="utf-8").read()
            t2 = t.replace("../creator/", "creator/").replace("../fonts/", "fonts/")
            if t2 != t:
                open(p, "w", encoding="utf-8").write(t2)
    if not page:
        shutil.copytree(os.path.join(GAME, "app"), os.path.join(out, "app"), ignore=shutil.ignore_patterns("sw.js", "manifest.webmanifest"))
        shutil.copy(os.path.join(GAME, "app", "manifest.webmanifest"), out)

    def everything():
        for root, _, names in os.walk(out):
            for n in names:
                p = os.path.join(root, n)
                yield os.path.relpath(p, out).replace(os.sep, "/"), p
    size = lambda l: sum(os.path.getsize(p) for _, p in l) // 1024
    if page:
        l = list(everything())
        print(f"{out}: the plain page, {len(l)} files, {size(l)} KB")
        return
    # what's kept on the phone: everything the game asks for (the launch pictures and the
    # big icons are only for the phone itself, when it's put on the Home Screen)
    mine = sorted((r, p) for r, p in everything() if not re.match(r"(app/(launch|shot|home-(512|1024|maskable))|manifest)", r))
    prints = {r: hashlib.sha256(open(p, "rb").read()).hexdigest()[:16] for r, p in mine}
    version = hashlib.sha256(json.dumps(prints, sort_keys=True).encode()).hexdigest()[:10]
    p = os.path.join(out, "index.html")
    t = open(p, encoding="utf-8").read()
    if t.count("<style>") != 1:
        sys.exit("index.html has changed: nowhere to put the app's own lines")
    t = t.replace("<style>", head(version) + "\n<style>", 1)
    open(p, "w", encoding="utf-8").write(t)
    prints["index.html"] = hashlib.sha256(t.encode()).hexdigest()[:16]
    sw = open(os.path.join(GAME, "app", "sw.js"), encoding="utf-8").read()
    sw = sw.replace("__VERSION__", version, 1).replace("{/*FILES*/}", json.dumps(prints, indent=0), 1)
    open(os.path.join(out, "sw.js"), "w", encoding="utf-8").write(sw)
    print(f"{out}: the app, version {version}, {len(prints)} files kept on the phone, {size(mine)} KB")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    build(os.path.abspath(args[0] if args else os.path.join(HERE, "..", "..", "dist")), "--page" in sys.argv)
