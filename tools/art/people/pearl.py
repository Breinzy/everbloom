"""Pearl, Theo's gran and Hazel's oldest friend: silver hair up in a big bun
with a knitting needle through it, round specs, pearl earrings, a lavender
cardigan over a cream blouse, a long plum skirt and sensible brown shoes.
A little shorter than the grown-ups (`drop`), and never without her knitting:
in her rocker on the porch, or on a stool at the cafe, she sits and knits a
sky-blue scarf, glances up now and then, and of an evening nods off over it."""
from people.rig import Folk, pad, at, glasses, BLINK

PAL = {
    # skin (brown, Theo's family)
    "a": (172, 116, 84), "e": (150, 96, 72), "f": (164, 88, 88), "k": (116, 58, 66), "r": (126, 80, 56),
    # hair (silver)
    "l": (252, 252, 255), "b": (220, 222, 234), "c": (176, 180, 200), "x": (130, 134, 160),
    # eyes (dark brown), behind gold-rimmed specs
    "g": (70, 44, 36), "z": (214, 176, 140),
    "i": (52, 30, 40), "o": (247, 248, 250), "O": (203, 219, 252), "G": (188, 132, 64),
    # the needle and its bead, her pearls
    "n": (236, 120, 150), "N": (190, 76, 112), "P": (255, 252, 240),
    # cardigan, blouse, skirt, shoes
    "d": (170, 150, 214), "D": (132, 112, 182), "q": (204, 190, 236),
    "W": (252, 244, 228), "V": (226, 212, 196),
    "m": (140, 70, 110), "M": (108, 50, 88),
    "t": (128, 84, 60), "T": (94, 60, 46),
    # sitting: the skirt lit across her lap; the scarf she's knitting, sky blue like the yarn in her basket
    "j": (164, 92, 134), "y": (150, 196, 236), "Y": (100, 150, 210),
}

# her hair swept up from her face into the bun, a needle stuck through it
FRONT = pad([
    "........lbbbc.......",
    "......llbbbbbbc...N.",
    ".....lbbbbbbbbbc.n..",
    ".....bbbbbbbbbbcn...",
    "......cbbbbbbbcc....",
    "......lccbbbbccb....",
    "....llbbbbbbbbbb....",
    "...lllbbbbbbbbbbbc..",
    "..llllbbbbbbbbbbbc..",
    "..lbbaaaaaaabbbbbc..",
    "..bbaaccaaccabbbbc..",
    "..bbaaaaaaaaabbbcc..",
    "..cbaaaaaaaaabbcc...",
    "..cciiiaaiiiibbccc..",
    "..cciooeeoooibbff...",
    "..ccaogfegooaefff...",
    "...caooeeooaaeffc...",
    "...caaeeeeaaaccP....",
    "....caaaaaaacc......",
    "........ff..........",
], 20)

SIDE = pad([
    ".............lbbb.N",
    "............lbbbbcn",
    "............bbbbbnc",
    ".............cbbbcc",
    "..............ccc",
    "........llllbbbbb",
    "......llllbbbbbbbb",
    ".....llbbbbbbbbbbbc",
    "....lbaaaaaabbbbbbc",
    "...laaaaaaccabbbbbc",
    "....aaccaaaaabbbbbc",
    "....aaaaeiiiabbbbbc",
    "....aiiaiOOOibfffbc",
    "....iOOaaogobbfffbc",
    "....aogeeogeeeffbbc",
    "....eogfeeeeeecPbc",
    "....eeeaaoaaacbc",
    ".....aaaaaaacc",
], 21)

BACK = pad([
    "..........lbbb.N",
    ".........lbbbbcn",
    ".........bbbbbnc",
    "........cbbbbbcc",
    ".........ccccc",
    ".......llbbbbbbb",
    ".....lllbbbbbbbbb",
    "....llbbbcbbbcbbbb",
    "...llbbbbcbbbcbbbbb",
    "...lbbbbcbbbbbcbbbb",
    "...bbbbbcbbbbbcbbbb",
    "...bbbbbcbbbbbcbbbc",
    "..fbbbbbcbbbbbcbbbcf",
    "..ffbbbbbcbbbcbbbbff",
    "...PcbbbbcbbbcbbbcP",
    "....cbbbbbbbbbbbbc",
    ".....ccbbbbbbbcc",
    ".........aaaa",
], 22)

TORSO_FRONT = [
    "....eeee....",
    ".dqWWWWWWqd.",
    "..dqWWWWqd..",
    "..ddWWWWdd..",
    "..dDWWWWDd..",
    "..ddWWWWdD..",
    "..ddWVVWdD..",
    "..ddddddDD..",
    ".mmmmmmmmmm.",
    ".mmmmmmmmmM.",
    ".mmmmmmmmmM.",
    "mmmmmmmmmmMM",
    "mmmmmmmmmMMM",
    "mmmmmmmmmMMM",
    "mmmmmmmmmMMM",
    "mmmmmmmmmMMM",
    "MmmmmmmmMMMM",
    "MMMMMMMMMMMM",
]

TORSO_SIDE = [
    "...ff......",
    "..qqddddd..",
    ".WWddddddd.",
    ".WWddddddD.",
    ".WWddddddD.",
    "..WddddddD.",
    ".ddddddddD.",
    ".mmmmmmmmM.",
    "mmmmmmmmmM.",
    "mmmmmmmmmMM",
    "mmmmmmmmmMM",
    "mmmmmmmmMMM",
    "mmmmmmmmMMM",
    "mmmmmmmmMMM",
    "mmmmmmmmMMM",
    "MmmmmmmMMMM",
    "MMMMMMMMMMM",
]

TORSO_BACK = [
    "....eeee....",
    ".dddddddddd.",
    "..dddddddd..",
    "..dddddddd..",
    "..dddddddd..",
    "..DddddddD..",
    "..dddddddd..",
    "..DDDDDDDD..",
    ".mmmmmmmmmm.",
    ".mmmmmmmmmM.",
    ".mmmmmmmmmM.",
    "mmmmmmmmmmMM",
    "mmmmmmmmmMMM",
    "mmmmmmmmmMMM",
    "mmmmmmmmmMMM",
    "MmmmmmmmmMMM",
    "MMmmmmmmMMMM",
    "MMMMMMMMMMMM",
]

# Her face: smiling eyes behind her specs, laugh lines, a warm wide smile.
FACE = {
    "down": {
        "open": {11: at(6, "akka"), 10: at(3, "e........e")},
        "blink": BLINK["down"],
        "joy": {8: at(4, "aiieeiiia"), 9: at(4, "iaafeaaai"), 10: at(3, "eaaaeeaaae"), 11: at(6, "kffk"), 12: at(7, "kk")},
    },
    "side": {
        "open": {11: at(5, "kka")},
        "blink": BLINK["side"],
        "joy": {8: at(4, "aaaaaaii"), 9: at(4, "aiieeiaai"), 10: at(4, "iaai"), 11: at(5, "kff"), 12: at(6, "k")},
    },
}

# sitting: the long skirt across her lap, a fold between the knees, falling to her shoes
LAP = [
    "mmmmmmmmmmMM",
    "jjjjjjjjjjjM",
    "jjjjjjjjjjjM",
    "mmmmmMmmmmmM",
    "mmmmmMmmmmMM",
    "mmmmmmMmmmMM",
    "MmmmmmMmmmMM",
    "MMMMMMMMMMMM",
    "..tT....tT..",
    ".ttTT..ttTT.",
]
# the scarf on her needles, held up at her hands: one needle dips, then the other
KNIT_A = ["N........", ".n.....N.", "..n...n..", "..yyyyyy.", "..yYyYyy.", "...yyyy..", "....yy..."]
KNIT_B = [".........", "N......N.", ".n....n..", "..nyyyyy.", "..yYyYyy.", "...yyyy..", "....yy..."]
# put down in her lap, needles and all
RESTING = ["N.......N", ".nn...nn.", "..yyyyy..", "..yYyYy.."]


def _knit(rows, bob=0, eyes="blink"):         # eyes down at her work, mostly
    return dict(sit=True, bob=bob, eyes=eyes, armL="fwd", armR="fwd", hold=(rows, -1, -3))


def _rest(bob=0, eyes="open", head=0):
    return dict(sit=True, bob=bob, eyes=eyes, head=head, armL="down", armR="down", hold=(RESTING, -1, 0))


KNIT = [_knit(KNIT_A), _knit(KNIT_B), _knit(KNIT_A, 1), _knit(KNIT_B, 1), _knit(KNIT_A), _knit(KNIT_B, 0, "open")]
SIT = [_rest(), _rest(1), _rest(1), _rest(0, "blink")]
DOZE = [_rest(0, "blink", 1), _rest(1, "blink", 1)]
EXTRA = {"knit": ("down", KNIT, [300, 300, 300, 300, 300, 1100]), "sit": ("down", SIT, [900, 700, 500, 160]),
         "doze": ("down", DOZE, [1500, 1500])}

FOLK = Folk(
    "pearl", "Pearl", PAL,
    head={"down": (glasses(FRONT, "down", 6), 0, 0), "side": (glasses(SIDE, "side", 5), 0, 0), "up": (BACK, 0, 0)},
    top={"down": 6, "side": 5, "up": 5},
    face=FACE,
    torso={"down": (TORSO_FRONT, 0, 0), "side": (TORSO_SIDE, 0, 0), "up": (TORSO_BACK, 0, 0)},
    band={"h": "m", "H": "M"}, foot={"a": "t", "e": "T"},
    sleeve="long", sleeve_keys={"a": "d", "e": "D"}, sleeve_side="long",
    skirt=True, drop=2, legs=2,
    lap=LAP, seat=9, extra=EXTRA,
)
