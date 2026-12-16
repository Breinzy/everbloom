"""Keepsakes the neighbours give her when a run of favours is done:
  pressed   June's pressed star lily, in her best book
  painting  Basil's painting of her, the pups and the ranch at sunset
  scarf     Pearl's scarf, knitted in lavender and rose
Bag icons, drawn at 1x like the rest (the exporter zooms them).
"""
from pixel import check, render

K = (58, 32, 48)

PRESSED = check([
    ".kkkkk.kkkkk.",
    "kWWWWWkWWWWWk",
    "kWlllWkWWpWWk",
    "kWWWWWkWpYpWk",
    "kWlllWkWWpgWk",
    "kWWWWWkWWWgWk",
    "kWllWWkWWgWWk",
    "kWWWWWkWgWWWk",
    "kkVVVVkVVVVkk",
    "kBkkkkkkkkkBk",
    ".kkkkkkkkkkk.",
], "pressed")
PAL_PRESSED = {"k": K, "W": (255, 247, 230), "V": (232, 214, 192), "l": (196, 182, 168), "p": (236, 200, 246),
               "Y": (255, 214, 92), "g": (110, 170, 96), "B": (176, 86, 118)}

PAINTING = check([
    "kkkkkkkkkkkkk",
    "kFFFFFFFFFFFk",
    "kFsssssssssfk",
    "kFsssssSSssfk",
    "kFpppppSSppfk",
    "kFoooooooRofk",
    "kFgggggRRRgfk",
    "kFgGGggrdrgfk",
    "kFGGGGGGGGGfk",
    "kfffffffffffk",
    "kkkkkkkkkkkkk",
], "painting")
PAL_PAINTING = {"k": K, "F": (240, 192, 96), "f": (196, 136, 64), "s": (206, 170, 236), "p": (252, 170, 190),
                "S": (255, 230, 140), "o": (255, 196, 150), "g": (136, 196, 110), "G": (96, 160, 90),
                "R": (200, 70, 80), "r": (236, 110, 110), "d": (90, 50, 60)}

SCARF = check([
    "..kkkkkkkk..",
    ".kLLLLLLLLk.",
    "kRRkkkkkkRRk",
    "kLk......kLk",
    ".kRk....kRk.",
    "..kLkkkkLk..",
    "..kRRRRRRk..",
    "..kLLkkLLLk.",
    "..kRRk.kRRk.",
    "..kLLk.kLLk.",
    "..kRRk.kRRk.",
    "..kkkk.kkkk.",
    "..k.k...k.k.",
], "scarf")
PAL_SCARF = {"k": K, "L": (196, 170, 236), "R": (246, 160, 190)}


def pressed():
    return render(PRESSED, PAL_PRESSED)


def painting():
    return render(PAINTING, PAL_PAINTING)


def scarf():
    return render(SCARF, PAL_SCARF)


ICONS = {"pressed": pressed, "painting": painting, "scarf": scarf}
