"""Renders the storyboard frames and icons for the gameplay mockup.

    python3 -m world.mockups OUT_DIR
"""
import os
import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
from PIL import Image
import rig
from pixel import zoom
from world import whisperwood as Z, sanctuary as S, icons, forest as F

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
CLUES = {"fur": (31, 256), "bush": (148, 262), "prints": (112, 244)}
FIREFLIES = [(30, 120), (60, 172), (150, 120), (176, 200), (20, 330), (170, 310), (120, 96), (84, 150), (140, 236)]


def save(img, name, scale=2):
    zoom(img, scale).convert("RGB").save(os.path.join(OUT, name + ".png"))


# 1. exploring: three clues sparkle
save(Z.scene(witch=(98, 362, rig.back, rig.IDLE_FRONT[0], False),
             dog=("grey", 74, 366, "down", {"eyes": "open"}, False),
             sparkles=list(CLUES.values())), "s1_explore")
# 2. first clue: she inspects the brambles
save(Z.scene(witch=(66, 288, rig.side, rig.IDLE_SIDE[0], False),
             dog=("grey", 92, 300, "down", {}, False),
             sparkles=[CLUES["bush"], CLUES["prints"]]), "s2_clue")
# 3. the pup follows the scent to the hollow log; eyes in the dark
trail = [(118, 240), (110, 232), (104, 226), (100, 219), (98, 212), (101, 205), (107, 199), (113, 192),
         (118, 186), (123, 180), (127, 174), (131, 168)]
save(Z.scene(witch=(92, 300, rig.back, rig.IDLE_FRONT[0], False),
             dog=("grey", 120, 250, "up", {}, False),
             eyes=True, scent=trail), "s3_trail")
# 4. journal (same scene under the journal)
save(Z.scene(witch=(92, 300, rig.back, rig.IDLE_FRONT[0], False),
             dog=("grey", 120, 250, "up", {}, False), eyes=True), "s4_journal_bg")
# 5. brewing at home
save(S.scene(witch=(52, 252, rig.side, rig.IDLE_SIDE[0], False),
             cat=("cat", 53, 186, "down", {"eyes": "closed", "sink": 2}, False),
             dog=("blonde", 128, 270, "down", {}, False),
             dog2=("grey", 70, 286, "down", {"eyes": "joy"}, False),
             sparkles=[(25, 228)]), "s5_brew")
# 6. dusk: set the lure and leave
save(Z.scene(tod="dusk", lure="tart", eyes=True,
             witch=(98, 300, rig.front, rig.WALK_FRONT[1], False),
             dog=("grey", 76, 306, "down", {"hop": 1, "plant": 0}, False),
             glows=FIREFLIES), "s6_dusk")
# 7. morning: the kit is on the blanket. Close up (3x) on the log.
m = Z.scene(tod="morning", lure="crumbs", fox=("teary", 113, 179),
            witch=(82, 205, rig.back, rig.IDLE_FRONT[0], False),
            dog=("grey", 61, 206, "down", {"eyes": "open"}, False))
save(m.crop((51, 64, 181, 345)), "s7_calm", scale=3)
c = Z.scene(tod="morning", lure="crumbs", fox=("curl", 114, 179),
            witch=(92, 300, rig.back, rig.IDLE_FRONT[0], False),
            dog=("grey", 70, 304, "up", {}, False))
save(c.crop((51, 64, 181, 345)), "s7_asleep", scale=3)
m2 = Z.scene(tod="morning", lure="crumbs", fox=("joy", 113, 179),
             witch=(82, 205, rig.back, rig.IDLE_FRONT[0], False),
             dog=("grey", 61, 206, "down", {"eyes": "joy"}, False))
save(m2.crop((51, 64, 181, 345)), "s7_calm_joy", scale=3)
# 8. home: the kit's new basket
save(S.scene(witch=(118, 300, rig.front, rig.IDLE_FRONT[0], False),
             cat=("cat", 53, 186, "down", {"eyes": "closed", "sink": 2}, False),
             dog=("blonde", 84, 290, "down", {"eyes": "joy"}, False),
             dog2=("grey", 182, 322, "down", {}, False),
             fox=("joy", 156, 309)), "s8_home")
# icons, 4x
for n in icons.NAMES:
    zoom(icons.icon(n), 4).save(os.path.join(OUT, "icon_" + n + ".png"))
zoom(F.stripped_bush(8), 3).save(os.path.join(OUT, "icon_stripped.png"))
