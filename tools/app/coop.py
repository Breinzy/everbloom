"""Our Ranch, the shared one, as a page to look at in private. Not the game: that's build.py.

  EB_COOP_PREVIEW=1 python3 tools/app/coop.py <folder> [--fake]

Makes the plain page (build.py --page), then puts our-ranch.html beside it, with the shared
ranch's own scripts (game/coop) and the few of the solo game's that it needs. Solo's files
are copied and never changed.

Without EB_COOP_PREVIEW=1 it does nothing. On a production build it stops, whatever's set.
Where the ranch is comes from the environment (both are public by design, neither's a secret):
  EB_COOP_URL   the development project's address
  EB_COOP_KEY   its publishable key
--fake, or EB_COOP_PRETEND=1: no server, a pretend ranch in the page (for tests, and to look
round alone). With a real one, the pretend one's a page of its own, practice-ranch.html: the two
never share a page.
"""
import json
import os
import re
import shutil
import subprocess
import sys

import build as solo

HERE = os.path.dirname(os.path.abspath(__file__))
COOP = os.path.join(HERE, "..", "..", "game", "coop")
# what the shared ranch needs of the solo game, in the order index.html has them
SOLO = ["game", "audio", "farm", "weather", "fish", "ball", "stick", "sfx", "ambience", "music"]
OURS = ["world", "stage", "people", "dogs", "garden", "book", "pond", "fishing", "cabin", "art", "workshop", "mailbox", "album", "carrot", "habits", "nook", "meter"]
# the one change to a solo script, made in a copy: only home and the farmhouse are loaded
PATCH = [("const ZONE_IDS = ['home', 'whisperwood', 'town', 'lake', 'cove', 'meadow', 'ridge', 'cabin', 'flat', 'moonglade', 'wanderfield'];", "const ZONE_IDS = ['home', 'cabin'];")]


def once(text, old, new, what):
    if text.count(old) != 1:
        sys.exit(f"{what} has changed: expected once, found {text.count(old)}: {old[:70]}")
    return text.replace(old, new, 1)


def page(index, config):
    """our-ranch.html: index.html's own look and body, with these scripts in place of its own."""
    index = re.sub(r'<script src="\w+\.js"></script>\n?', "", index)
    if "<script" in index.split("<body")[1]:
        sys.exit("index.html has a script in its body that this doesn't know about")
    index = re.sub(r"<title>.*?</title>", "<title>Our Ranch</title>", index, count=1, flags=re.S)
    index = once(index, "</style>", open(os.path.join(COOP, "coop.css"), encoding="utf-8").read() + "</style>\n<meta name=\"robots\" content=\"noindex, nofollow\">", "index.html")
    scripts = f'<script>window.EB_COOP = {json.dumps(config)};</script>\n'
    scripts += "".join(f'<script src="coop/{f}.js"></script>\n' for f in config["front"])
    return once(index, "</body>", '<div id="door" class="hide" role="dialog" aria-live="polite"></div>\n' + scripts + "</body>", "index.html")


def build(out, fake=False):
    if os.environ.get("VERCEL_ENV") == "production" or os.environ.get("VERCEL_TARGET_ENV") == "production":
        sys.exit("The shared ranch is a preview. It never goes in a production build.")
    url, key = os.environ.get("EB_COOP_URL", ""), os.environ.get("EB_COOP_KEY", "")
    if key and not key.startswith("sb_publishable_"):
        sys.exit("EB_COOP_KEY isn't a publishable key, and nothing else belongs in a page")
    if fake and (url or key) and not local(url):
        sys.exit("A pretend ranch or a real one: take EB_COOP_PRETEND away, or EB_COOP_URL and EB_COOP_KEY")
    solo.build(out, page=True)
    to = os.path.join(out, "coop")
    os.makedirs(to)
    index = open(os.path.join(out, "index.html"), encoding="utf-8").read()
    have = re.findall(r'<script src="(\w+)\.js"></script>', index)
    order = [f for f in have if f in SOLO]
    if sorted(order) != sorted(SOLO):
        sys.exit("index.html no longer loads: " + ", ".join(sorted(set(SOLO) - set(order))))
    for f in os.listdir(COOP):
        if f.endswith((".js", ".json")) and (f != "fake.js" or fake or (url and key)) and (f != "real.js" or not fake):
            shutil.copy(os.path.join(COOP, f), to)
    game = open(os.path.join(out, "game.js"), encoding="utf-8").read()
    for old, new in PATCH:
        game = once(game, old, new, "game.js")
    open(os.path.join(to, "game.js"), "w", encoding="utf-8").write(game)

    config = {"build": commit(), "scripts": ["coop/game.js" if f == "game" else f + ".js" for f in order] + [f"coop/{f}.js" for f in OURS]}
    front = ["boot", "rooms", "fits", "plans"]
    if fake:
        config["fake"] = True
        front.append("fake")
    elif url and key:
        client(to)
        config.update(url=url, key=key, practice=True)
        front += ["vendor", "real"]
        practice = page(index, {"build": config["build"], "scripts": config["scripts"], "fake": True, "front": ["boot", "rooms", "fits", "plans", "fake"]})
        open(os.path.join(out, "practice-ranch.html"), "w", encoding="utf-8").write(once(practice, "<title>Our Ranch</title>", "<title>Practice Ranch</title>", "our-ranch.html"))
    config["front"] = front
    open(os.path.join(out, "our-ranch.html"), "w", encoding="utf-8").write(page(index, config))
    # the way in from her own ranch, on this copy of its page: a button, and a word if her story isn't kept at this address
    css = open(os.path.join(COOP, "coop.css"), encoding="utf-8").read()
    solo_page = once(index, "</style>", css + "</style>\n<meta name=\"robots\" content=\"noindex, nofollow\">", "index.html")
    solo_page = once(solo_page, '<script src="game.js"></script>', '<script src="coop/door.js"></script>\n<script src="game.js"></script>', "index.html")
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(solo_page)
    print(f"{out}: Our Ranch, " + ("pretend" if fake else "for " + url if url and key else "not set up: it'll say it's unavailable"))


def local(url):
    return re.match(r"https?://(127\.0\.0\.1|localhost)\b", url) is not None


def commit():
    """Which commit this was made from, for the speed meter: seven letters, with a + if anything's been changed since."""
    sha = os.environ.get("VERCEL_GIT_COMMIT_SHA", "")
    if sha:
        return sha[:7]
    git = lambda *a: subprocess.run(["git", "-C", HERE, *a], capture_output=True, text=True).stdout.strip()
    return git("rev-parse", "HEAD")[:7] + ("+" if git("status", "--porcelain") else "")


def client(to):
    """supabase-js, at the version tools/coop/package-lock.json says, in one file. (Needs npm; nothing global.)"""
    where = os.path.join(HERE, "..", "coop")
    lock = os.path.join(where, "node_modules", ".package-lock.json")
    if not os.path.exists(lock) or os.path.getmtime(lock) < os.path.getmtime(os.path.join(where, "package-lock.json")):
        subprocess.run(["npm", "ci", "--no-audit", "--no-fund"], cwd=where, check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["node", "bundle.mjs", os.path.join(to, "vendor.js")], cwd=where, check=True)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if os.environ.get("EB_COOP_PREVIEW") != "1":
        print("EB_COOP_PREVIEW isn't 1: no shared ranch made")
        sys.exit(0)
    if not args:
        sys.exit("which folder?")
    build(os.path.abspath(args[0]), "--fake" in sys.argv or os.environ.get("EB_COOP_PRETEND") == "1")
