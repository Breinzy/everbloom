"""Optional accessories, in head coordinates for each view.

Each entry: (rows, dx, dy) relative to the head's top-left in that view.
"""
from pixel import check

HAT = {
    "front": (check([
        "....................MM......",
        "..................mmmMM.....",
        "................mmmmMM......",
        "...............mmmmmM.......",
        "..............mmmmmmM.......",
        ".............mmmmmmmM.......",
        "............mmmmmmmmMM......",
        "...........mmmmmmmmmMM......",
        "..........nnnonnnnnnnnN.....",
        "..........nnoZonnnnnnnN.....",
        "...mmmmmmmmmmommmmmmmmmmmm..",
        ".mmmmmmmmmmmmmmmmmmmmmmmmmmm",
        "..MMMMmmmmmmmmmmmmmmmmMMMM..",
        ".....MMMMMMMMMMMMMMMMMMM....",
    ], "hat front"), -5, -7),
    "side": (check([
        "....................mM..",
        "..................mmmM..",
        ".................mmmM...",
        "...............mmmmM....",
        ".............mmmmmM.....",
        "...........mmmmmmmM.....",
        "..........mmmmmmmmMM....",
        ".........nnnonnnnnnnN...",
        ".........nnoZonnnnnnN...",
        "..mmmmmmmmmommmmmmmmmmmm",
        "mmmmmmmmmmmmmmmmmmmmmmmM",
        ".MMMMMMMMMMMMMMMMMMMMMM.",
    ], "hat side"), -2, -8),
}
HAT["back"] = ([r[::-1].replace("o", "n").replace("Z", "n") for r in HAT["front"][0]], -3, -8)

GLASSES = {
    "front": (check([
        "....GGG..GGGG.......",
        "...G...GG....G......",
        "...G.........G......",
        "...G.........G......",
        "....GGG..GGGG.......",
    ], "glasses front"), 0, 7),
    # near lens around the near eye (x9-11, rows 7-9), far lens around the
    # far eye (x5-7, rows 8-10); open below the bridge so the nose shows
    "side": (check([
        ".........GGG..",
        ".....GGGG...GG",
        "....G...G...G.",
        "....G.......G.",
        "....G....GGG..",
        ".....GG.......",
    ], "glasses side"), 0, 6),
}

FLOWER = {
    "front": ([".w.", "wZw", ".wh"], 14, 4),
    "side": ([".w.", "wZw", "hw."], 11, 2),
    "back": ([".w.", "wZw", "hw."], 4, 4),
}

FRECKLES = {
    "front": [(4, 11), (5, 12), (10, 12), (12, 11)],
    "side": [(10, 11), (12, 11), (11, 12), (6, 11)],
}
