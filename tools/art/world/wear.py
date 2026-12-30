"""Hats for the animals: every one of them in two sizes, and where on every picture of
every animal it goes.

    python3 -m world.wear                  wild/wear.png + wild/wear.json
    python3 -m world.wear --look OUT       every hat, both sizes, big
    python3 -m world.wear --on OUT [HAT]   tried on: every animal, every way it sits, walks and sleeps

One picture of each does for everybody: an animal's picture only says where the brim sits
on its head ("at": h, the middle of its head and the row; s, it takes the small size), and
dress.js lays the one over the other. Front on, the middle's measured, halfway between its
eyes, and no brim comes down over them. Queso, Yuuki and Pika move about more, and their
rig (pets/rig.py) knows where the head is in every frame, so theirs come from that.
"""
import json
import os
import re
import sys

from PIL import Image, ImageDraw

from pets import rig
from world.hearth import ZONE

K = (62, 38, 56)


def C(*c):
    return dict(zip("abcdefg", c))


# Drawn as grids: a the colour, c its light, b its shade; the rest are BASE's. With each,
# the row that sits level with the top of the head.
HATS = {
 "beanie": ("""
.....kkk.....
....kwwwk....
....kwwWk....
...kkkkkkk...
..kccaaaabk..
.kcaabaabaak.
.kaaabaabaabk
kwwWwwWwwWwwk
kWwwWwwWwwWWk
.kkkkkkkkkkk.""", 7),
 "party": ("""
....k....
...kwk...
..kwWwk..
...kkk...
...kak...
..kcabk..
..kwwak..
.kcaawwk.
.kcaaabk.
kcwwaaabk
kaaawwabk
.kkkkkkk.""", 9),
 "straw": ("""
.....kkkkkkk.....
....kccccaabk....
....kcacacabk....
...kcacacacabk...
...krrrrrrrrrk...
.kkkRRRRRRRRRkkk.
kccacacacacacacbk
kacacacacacacacbk
.kkkkkkkkkkkkkkk.""", 6),
 "witch": ("""
.........kkk...
.......kkabk...
......kcabk....
.....kcaabk....
.....kcaabk....
....kcaaabbk...
....krrgrrRk...
...kkkkgkkkkk..
.kkcccaaaaabbkk
kcccaaaaaaabbbk
.kkkkkkkkkkkkk.""", 8),
 "crown": ("""
.k....k....k.
kak..kak..kak
kckkkcakkkkbk
kcaakcaakaabk
kcaaaraaaaabk
kcagarabaeabk
kaaaaaaaaaabk
.kkkkkkkkkkk.""", 6),
 "flowers": ("""
.....kpk.....
.kwk.pypkkyk.
kwywkkpkGyoyk
kgwgGgGgGgyGk
.kGkGkgkGkGk.
..k.k.k.k.k..""", 4),
 "tophat": ("""
..kkkkkkkkk..
.kcccaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.kccaaaaabbk.
.krrrrrrrRRk.
kkkkkkkkkkkkk
kccaaaaaaaabk
.kkkkkkkkkkk.""", 8),
 "chef": ("""
...kkkkkkk...
.kkwwwwwwWkk.
kwwwWwwWwwWWk
kwwwwwwwwwWWk
kwwwWwwwWwWk.
.kwwWwwwWwWk.
..kwwwwwwWk..
..kwWwWwWWk..
..kwwwwwwWk..
...kkkkkkk...""", 8),
 "toadstool": ("""
....kkkkkkk....
..kkcaawwaakk..
.kcaaawwwwaabk.
kcwwaaawwaaabbk
kwwwwaaaaawwabk
kawwaaaaaawwabk
.kaaaaaaaaaabk.
..kkkkkkkkkkk..
...kwwWWWWk....
....kkkkkk.....""", 7),
 "frog": ("""
..kkk...kkk..
.kwwwk.kwwwk.
.kwewkkkwewk.
.kcwakcakwabk
kcaaaaaaaaabk
kcaaaaaaaaabk
kpaaekkkeapbk
kaaaaaaaaaabk
.kkkkkkkkkkk.""", 7),
 "ears": ("""
.kkk...kkk.
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
kwpwk.kwpwk
.kwwk.kwwk.
..krrrrrk..
...kkkkk...""", 7),
 "santa": ("""
........kkk....
.....kkkaaakk..
....kcaaaaaabk.
...kcaaaaakkbk.
..kcaaaaaabkkkk
..kcaaaaaabkwwk
.kcaaaaaaabkwWk
kwwwwwwwwwwwkk.
kwWwwWwwWwwWk..
.kkkkkkkkkkk...""", 7),
 "strawb": ("""
.....kGk.....
..kkkkGkkkk..
.kgGgkgkgGgk.
.kkGgGgGgGkk.
.kckGkaGkakk.
.kcaaayaaabk.
kcayaaaaayabk
kcaaaayaaaabk
kaayaaaaayabk
.kkkkkkkkkkk.""", 8),
 "cowboy": ("""
....kkk.kkk....
...kccakaabk...
...kcaaaaabk...
...kcaaaaabk...
.k.krrryrrRk.k.
kakkkkkkkkkkkak
kccaaaaaaaaaabk
.kkccaaaaabbkk.
...kkkkkkkkk...""", 6),
 "nightcap": ("""
......kkkk....
....kkaawwkk..
...kcawwaaabk.
..kcwwaaawwkbk
..kwaaawwaakak
.kaaawaaaaakkk
kwwwwwwwwwkwwk
kwWwwWwWwWkwWk
.kkkkkkkkk.kk.""", 6),
 "acorn": ("""
.....kk....
.....kbk...
...kkkkkk..
.kkcacacbkk
kcacacacabk
kacacacacbk
kcacacababk
.kkkkkkkkk.""", 6),
 "propeller": ("""
..kkkk.kkkk..
.krrrkkktttk.
..kkkkykkkk..
.....kkk.....
...kkrrykk...
..kcrryyttk..
.kcrrryyyttk.
.krrrryyyttk.
kgggggggggGGk
.kkkkkkkkkkk.""", 8),
 "pirate": ("""
.....kkkkk.....
...kkaaaaakk...
..kcaawwwaabk..
.kcaaawewaaabk.
kcaaaawwwaaaabk
kcaawaakaawaabk
kyaaawwawwaaayk
.kyykkkkkkkyyk.
..kk.......kk..""", 7),
 "tiara": ("""
.....kkk.....
....kgGgk....
.k..kwgwk..k.
kwkkcwkwckkwk
kcwwckpkcwwck
.kccckkkccck.
..kk.....kk..""", 5),
 "rain": ("""
....kkkkkkk....
..kkccaaaaakk..
.kccaaabaaaabk.
.kcaaaabaaaabk.
kcaaaaabaaaaabk
kccaaaabaaaabbk
kkkkkkkkkkkkkkk
kccaaaaaaaaabbk
.kkkkkkkkkkkkk.""", 7),
 "beret": ("""
......k......
..kkkkakkkkk.
.kccaaaaaabbk
kccaaaaaaaabk
kcaaaaaaaaabk
.kaaaaaaaabk.
..kkbbbbbkk..
....kkkkk....""", 6),
 "flowerpot": ("""
....kkk....
...kpppk...
..kppypPk..
...kpPpk...
....kgk....
..kkkgkkk..
.kccaaaabk.
.kkkkkkkkk.
..kcaaabk..
..kcaaabk..
...kkkkk...""", 9),
 "cupcake": ("""
.....kk....
....krRk...
...kkkkkk..
..kcaaaabk.
.kcaayaaabk
.kaaaaaapak
kcatcaaaabk
kkkkkkkkkkk
.kdedededk.
.kdedededk.
..kkkkkkk..""", 9),
 "birdie": ("""
...kkkk.....
..kcaaak....
.kkaeaaak...
kykawaaaakkk
.kkwwaabbbk.
..kwwwabbk..
...kkkkkk...
....o.o.....""", 6),
 "boppers": ("""
.k.......k.
kyk.....kyk
yyYk...kyyY
kYk.....kYk
.k.......k.
..k.....k..
..k.....k..
...k...k...
..krrrrrk..
...kkkkk...""", 8),
 "halo": ("""
..kkkkkkkkk..
.kyyyyyyyyyk.
kyykkkkkkkyyk
kyk.......kYk
kyYkkkkkkkYYk
.kYYYYYYYYYk.
..kkkkkkkkk..
.............
.............""", 8),
 "leaf": ("""
.......kk
.....kkck
...kkcagk
..kcagabk
.kcgaabk.
.kgaabk..
.kkkkk...
.k.......""", 7),
 "angler": ("""
....kkkkkkk.wk.
...kcaaaaabkwWk
..kcaaaaaaabwk.
..kcaaaaaaabkk.
..krrwrryrtrRk.
.kkkkkkkkkkkkk.
kccaaaaaaaaabbk
.kkkkkkkkkkkkk.""", 6),
 "koi": ("""
.....kkkk......
..kkkaaaakk..kk
.kwwwaaawwakkak
kwkwwwwwwaawaak
kwwwwwaawwwkkak
.kwwwaaawkk..kk
..kkkkkkk......""", 6),
 "flutter": ("""
..kkk...kkk..
.kcaak.kaack.
.kcaakkkaack.
.kaayakayaak.
..kkakekakk..
..kaakekaak..
...kkkkkkk...
..kgGgpgGgk..
...kkkkkkk...""", 7),
 "lamp": ("""
....kkkkk....
..kkcaaabkk..
.kcaakkkaabk.
.kcakwwykabk.
kcaakwyykaabk
kcaaakkkaaabk
kkkkkkkkkkkkk
kccaaaaaaabbk
.kkkkkkkkkkk.""", 7),
 "crystal": ("""
......k......
.....kck.....
.k..kcabk..k.
kpk.kcabk.kpk
kpPkkcabkkpPk
kpPPkcabkpPPk
kyyyyyyyyyyYk
.kkkkkkkkkkk.""", 6),
 "antlers": ("""
kk..k...k..kk
kwkkwk.kwkkwk
.kwwwk.kwwwk.
..kkwk.kwkk..
...kwk.kwk...
...kWkkkWk...
..kgpgygpgk..
...kkkkkkk...""", 6),
 "eggshell": ("""
....kkkkk....
..kkcccaakk..
.kccapaaaabk.
.kcaaaaapabk.
kcaapaaaaaabk
kcaaaaapaaabk
kaakaakaakabk
.kk.kk.kk.kk.""", 6),
 "starhat": ("""
......k......
.....kyk.....
....kyyyk....
.....kyk.....
.....kak.....
....kcabk....
....kyabk....
...kcaaybk...
..kcaaaaabk..
..kcyaaaabk..
.kkkkkkkkkkk.
kccaayaaaabbk
.kkkkkkkkkkk.""", 11),
 "pumpkin": ("""
......kk.....
.....kGk.....
...kkkGkkk...
..kcabaabak..
.kcaabaabaak.
kcaabaaabaabk
kcaabaaabaabk
.kaabaaabaak.
..kkkkkkkkk..""", 7),
 "rider": ("""
.....kkk.....
...kkcaakk...
..kcaaaaabk..
.kcaakkkaabk.
.kaakywykaak.
kcaakwyykaabk
kcaaakykaaabk
kkkkkrkRkkkkk
.kccaaaaabbk.
..kkkkkkkkk..""", 7),
 "goldapple": ("""
.......kk.
...kkkkgGk
..kekkGGk.
.kkkekkkk.
kcaakaaabk
kcwaaaaabk
kcaaaaaabk
kaaaaaaabk
.kaaaaabk.
..kkkkkk..""", 8),
 "sunflower": ("""
..kkk.kkk.kkk..
.kcaakcaakcaak.
.kaaackkkaaabk.
kkkakeEeEkaakkk
kcakeEeeeEkabbk
kcakeeeEeekaabk
kkkbkeEeekbbkkk
.kaabkkkkkaabk.
.kbbbkabbkbbbk.
..kkkkkkkkkkk..""", 8),
 "showercap": ("""
....kkkkk....
..kkcaawakk..
.kcawaaaaabk.
.kaaaaawaabk.
kcaaaaaaaaabk
kawaaawaaawbk
kkbbbbbbbbbkk
kwWwwWwwWwwWk
.kk.kk.kk.kk.""", 7),
 "teapot": ("""
.......k.......
......kyk......
....kkkkkkk....
.k.kcaaaaabkkk.
kakkcwaaaabkkak
kakcaapapaabk.k
kaacaapppaabk.k
.kaaaaapaaabkak
..kkaaaaaabbkk.
...kkkkkkkkk...""", 8),
 "balloon": ("""
...kkkkk...
..kccaabk..
.kcwcaaabk.
.kccaaaabk.
.kcaaaaabk.
.kaaaaabbk.
..kaaabbk..
...kabbk...
....kbk....
.....w.....
....w......
.....w.....
...kkkkk...
..kyyyyyk..
...kkkkk...""", 13),
 "camera": ("""
....kkkkk....
.kk.kwwWk....
kyykkkkkkkkk.
kkkkkkkkkkrkk
kcaaakkkaaabk
kcaakwtTkaabk
kaaaktTTkaabk
kbbbbkkkbbbbk
.kkkkkkkkkkk.""", 7),
 "crescent": ("""
...kkkkk...
..kcccakk..
.kccakk....
.kcak...k..
kccak..kyk.
kcaak...k..
kcaaakk.kk.
.kaaaaakabk
.kbaaaaaabk
..kbbbbbbk.
...kkkkkk..""", 9),
 "bananapeel": ("""
......kk.....
.....kttk....
.....keak....
....kcaabk...
..kkkcaabkkk.
.kccakcabkaak
kcaawkabkwaak
kcakwkabkwkak
kaak.kaak.kak
.kk...kk...k.""", 6),
 "sailor": ("""
....kkkkk....
..kkcwwwWkk..
.kcwwwwwwwWk.
.kwwwwwwwwWk.
kaaaaaaaaaabk
kccccccccccak
kwwwwwwwwwwWk
.kkkkkkkkkkk.""", 6),
 "crest": ("""
..kk...kk....
..kck..kck.kk
...kck.kck.kk
...kcakcakkck
.kk.kcacakcak
.kckkcaaakak.
..kcacaaabak.
...kaaaaabk..
..kwwwwwwwWk.
..kkkkkkkkkk.""", 8),
 "seashell": ("""
.....kkk.....
...kkcackk...
..kabcacbbk..
.kcabcacbabk.
kcacbcacbcabk
kacabcacbacbk
kcacacacacabk
.kcabcacbabk.
..kkbcacbkk..
.kPbkkakkbPk.
..kkkkkkkkk..""", 9),
}
# the same, for the small: babies, and heads seen from the side
SMALL = {
 "beanie": ("""
...kkk...
..kwwWk..
.kkkkkkk.
kcaabaabk
kwWwwWwWk
.kkkkkkk.""", 4),
 "party": ("""
...k...
..kwk..
...k...
..kck..
.kwwak.
.kcaak.
kcawwbk
.kkkkk.""", 6),
 "straw": ("""
...kkkkk...
..kcacabk..
..krrrrRk..
kkkkkkkkkkk
kcacacacabk
.kkkkkkkkk.""", 4),
 "witch": ("""
......kkk..
.....kabk..
....kcabk..
...kcaabk..
...krgrRk..
.kkkkkkkkk.
kccaaaaabbk
.kkkkkkkkk.""", 6),
 "crown": ("""
.k..k..k.
kakkakkak
kcaacaabk
kagaraebk
.kkkkkkk.""", 3),
 "flowers": ("""
..kpk.kk.
.kpyPkwwk
kwykkgwyk
kgwgGgGgk
.kkkkkkk.""", 3),
 "tophat": ("""
.kkkkkkk.
.kccaabk.
.kcaaabk.
.kcaaabk.
.krrrrRk.
kkkkkkkkk
kcaaaaabk
.kkkkkkk.""", 6),
 "chef": ("""
..kkkkk..
.kwwwwWk.
kwwWwwWWk
kwWwwWwWk
.kwwwwWk.
.kwWwWWk.
..kkkkk..""", 5),
 "toadstool": ("""
...kkkkk...
.kkawwaakk.
kcawwaawabk
kwaaawaaawk
.kaaaaaabk.
..kwwWWWk..
...kkkkk...""", 5),
 "frog": ("""
.kkk.kkk.
kwwwkwwwk
kwewkwewk
kcaaaaabk
kpkkkkkpk
.kkkkkkk.""", 4),
 "ears": ("""
.kk...kk.
kwpk.kpwk
kwpk.kpwk
kwpk.kpwk
.kwk.kwk.
..krrrk..
...kkk...""", 5),
 "santa": ("""
.....kkkk..
...kkcaabk.
..kcaaaakk.
.kcaaaakwwk
kwwwwwwkwWk
kwWwwWwWkk.
.kkkkkkk...""", 5),
 "strawb": ("""
...kGk...
.kkGkGkk.
.kgGkGgk.
kcagGaabk
kcayaaybk
kaaaayabk
kayaaaabk
.kkkkkkk.""", 6),
 "cowboy": ("""
...kk.kk...
..kcakabk..
..kcaaabk..
k.krryrRk.k
kakkkkkkkak
kccaaaaabbk
.kkkkkkkkk.""", 5),
 "nightcap": ("""
....kkkk...
..kkcwaakk.
.kcwaawabak
kcaawaakkwk
kwWwwWwwkkk
.kkkkkkk...""", 4),
 "acorn": ("""
....kk...
...kbk...
.kkkkkkk.
kcacacabk
kacacacbk
.kkkkkkk.""", 4),
 "propeller": ("""
.kkk.kkk.
krrkkkttk
.kkkykkk.
..kkkkk..
.kcryytk.
kcrryyttk
kgggggGGk
.kkkkkkk.""", 6),
 "pirate": ("""
...kkkkk...
.kkcwwwakk.
kccaeweaabk
kyaaawaaayk
.kyykkkyyk.
..kk...kk..""", 4),
 "tiara": ("""
...kkk...
.k.kgk.k.
kwkwgwkwk
kcwkpkwck
.kkk.kkk.""", 3),
 "rain": ("""
...kkkkk...
..kcabaak..
.kccabaabk.
kkkkkkkkkkk
kccaabaaabk
.kkkkkkkkk.""", 4),
 "beret": ("""
....k....
..kkakk..
.kcaaabk.
kcaaaaabk
.kbbbbbk.
..kkkkk..""", 4),
 "flowerpot": ("""
...kkk...
..kpypk..
...kPk...
...kgk...
.kkkgkkk.
.kcaaabk.
..kcabk..
..kkkkk..""", 6),
 "cupcake": ("""
....kk...
...krRk..
..kkkkk..
.kcaaabk.
kcayaapbk
kkkkkkkkk
.kdededk.
..kkkkk..""", 6),
 "birdie": ("""
..kkk....
.kceakk..
kywaabbkk
.kwwabk..
..kkkk...
...o.o...""", 4),
 "boppers": ("""
kyk...kyk
yYk...kyY
.k.....k.
.k.....k.
..k...k..
..krrrk..
...kkk...""", 5),
 "halo": ("""
.kkkkkkk.
kyykkkyyk
kyk...kYk
kyYkkkYYk
.kkkkkkk.
.........
.........""", 6),
 "leaf": ("""
.....kk
...kkgk
..kcgbk
.kgabk.
.kkkk..
.k.....""", 5),
 "angler": ("""
...kkkkk.wk
..kcaaabkwk
..kcaaaabk.
..krwryrRk.
kkkkkkkkkkk
kccaaaaabbk
.kkkkkkkkk.""", 5),
 "koi": ("""
...kkkk...
.kkaawakkk
kwkwwwaaak
kwwwaawkak
.kkkkkk.kk""", 4),
 "flutter": ("""
.kk...kk.
kcak.kack
kcakkkack
kayakayak
.kkkekkk.
.kkkkkkk.
kgGgpgGgk
.kkkkkkk.""", 6),
 "lamp": ("""
...kkk...
.kkcabkk.
.kkwyykk.
kcakyykbk
kcaakkabk
kkkkkkkkk
kcaaaaabk
.kkkkkkk.""", 6),
 "crystal": ("""
....k....
.k.kck.k.
kpkkakkpk
kpPkakpPk
kyyyyyyYk
.kkkkkkk.""", 4),
 "antlers": ("""
k.k...k.k
kwkk.kkwk
.kwwkwwk.
..kwkwk..
..kWkWk..
.kgpypgk.
..kkkkk..""", 5),
 "eggshell": ("""
...kkk...
.kkccakk.
.kcapabk.
kcaaaapbk
kapaaaabk
kakakakak
.k.k.k.k.""", 5),
 "starhat": ("""
....k....
...kyk...
....k....
...kak...
...kybk..
..kcaabk.
..kaaybk.
.kkkkkkk.
kcaayaabk
.kkkkkkk.""", 8),
 "pumpkin": ("""
....kk...
...kGk...
.kkkGkkk.
kcabaabak
kcabaabak
kaabaabak
.kkkkkkk.""", 5),
 "rider": ("""
...kkk...
.kkcaakk.
.kakkkak.
kcakykabk
kaakkkabk
kkkkrkkkk
.kcaaabk.
..kkkkk..""", 5),
 "goldapple": ("""
....kk..
.kkkgGk.
kcakkkk.
kcwaaabk
kaaaaabk
.kaaabk.
..kkkk..""", 5),
 "sunflower": ("""
.kkk.kkk.
kcaakaabk
kakkkkkak
kkkeEekkk
kckEeEkbk
kakkkkkbk
kabbkbbbk
.kkkkkkk.""", 6),
 "showercap": ("""
...kkk...
.kkcwakk.
kcaaaaabk
kawaawabk
kbbbbbbbk
kwWwwWwwk
.kk.k.kk.""", 5),
 "teapot": ("""
....kyk....
...kkkkk...
kkkcaaabkkk
kakcwpabkak
.kkaaaabkk.
...kkkkk...""", 5),
 "balloon": ("""
..kkkk..
.kcwabk.
.kcaabk.
.kaaabk.
..kabk..
...kk...
...w....
....w...
..kkkk..
.kyyyyk.
..kkkk..""", 9),
 "camera": ("""
...kkk...
.kkkwkkk.
kkkkkkkrk
kcakkkabk
kaktwTkbk
kbktTTkbk
.kkkkkkk.""", 5),
 "crescent": ("""
..kkkk...
.kccak...
kcak...k.
kcak..kyk
kcaakk.k.
.kaaaabk.
..kbbbk..
...kkk...""", 6),
 "bananapeel": ("""
....k....
...ktk...
..kcabk..
.kkcabkk.
kcakabkak
kakwkwkak
.k.kkk.k.""", 4),
 "sailor": ("""
...kkkk..
.kkwwwWk.
kwwwwwwWk
kaaaaaabk
kwwwwwwWk
.kkkkkkk.""", 4),
 "crest": ("""
.kk..k...
..kckck.k
.k.kckckc
.kckcacak
..kcaaabk
.kwwwwwWk
.kkkkkkkk""", 5),
 "seashell": ("""
...kkk...
.kkcackk.
kabcacbbk
kcacacabk
.kbcacbk.
kPbkakbPk
.kkkkkkk.""", 5),
}
MIDDLE = {"santa": (6, 4), "nightcap": (5, 4), "birdie": (5, 4), "leaf": (2, 1), "angler": (7, 5)}
ROSE=C((240,104,150),(196,62,112),(255,176,204))
RED=C((226,70,72),(172,40,58),(255,142,124))
SKY=C((104,176,236),(62,122,190),(176,222,255))
LEM=C((252,208,84),(216,156,46),(255,240,164))
MINT=C((120,206,150),(70,150,110),(186,240,196))
LIL=C((178,142,230),(126,92,184),(218,196,255))
INK=C((74,66,92),(48,42,64),(112,104,136))
TEAL=C((70,170,170),(40,118,128),(140,220,212))
MUST=C((226,164,56),(176,114,38),(250,208,116))
CREAM=C((246,232,206),(212,188,158),(255,250,238))
BASE = {"k": K, "w": (255, 251, 242), "W": (222, 212, 222), "r": (230, 82, 92), "R": (180, 50, 76), "y": (255, 210, 84), "Y": (226, 160, 50), "g": (96, 176, 92),
        "G": (58, 126, 78), "p": (255, 152, 184), "P": (220, 100, 146), "e": (48, 34, 50), "o": (240, 150, 70), "t": (84, 168, 226), "T": (52, 116, 184)}
VAR = {
 "beanie": [('red', RED), ('teal', TEAL), ('mustard', MUST), ('lilac', LIL)],
 "party": [('pink', ROSE), ('blue', SKY), ('green', MINT)],
 "straw": [('', {'a': (240, 204, 120), 'b': (204, 154, 80), 'c': (255, 234, 170)})],
 "witch": [('', {'a': (84, 68, 150), 'b': (56, 44, 108), 'c': (124, 108, 196), 'r': (240, 150, 70), 'R': (200, 104, 50), 'g': (255, 220, 100)})],
 "crown": [('', {'a': (255, 206, 72), 'b': (214, 146, 40), 'c': (255, 240, 160), 'g': (90, 190, 230), 'e': (120, 210, 130), 'r': (230, 70, 90)})],
 "flowers": [('', {})],
 "tophat": [('', INK)],
 "chef": [('', {})],
 "toadstool": [('', RED)],
 "frog": [('', {'a': (132, 200, 96), 'b': (86, 150, 74), 'c': (184, 232, 136)})],
 "ears": [('', {})],
 "santa": [('', RED)],
 "strawb": [('', {'a': (226, 70, 72), 'b': (172, 40, 58), 'c': (255, 142, 124), 'y': (255, 224, 130)})],
 "cowboy": [('', {'a': (178, 118, 74), 'b': (132, 80, 54), 'c': (216, 162, 108), 'r': (110, 60, 46), 'R': (86, 44, 38)})],
 "nightcap": [('', SKY)],
 "acorn": [('', {'a': (160, 108, 66), 'b': (116, 74, 50), 'c': (202, 152, 96)})],
 "propeller": [('', {'c': (255, 142, 124)})],
 "pirate": [('', {'a': (74, 66, 92), 'b': (48, 42, 64), 'c': (112, 104, 136), 'y': (240, 190, 80)})],
 "tiara": [('', {'a': (230, 230, 246), 'b': (180, 180, 210), 'c': (206, 208, 232), 'g': (130, 200, 250), 'G': (80, 150, 220)})],
 "rain": [('', LEM)],
 "beret": [('red', RED), ('ink', INK)],
 "flowerpot": [('', {'a': (222, 130, 84), 'b': (176, 90, 62), 'c': (246, 174, 122)})],
 "cupcake": [('', {'a': (255, 182, 208), 'b': (226, 134, 170), 'c': (255, 220, 232), 'd': (250, 222, 150), 'e': (226, 180, 104), 'y': (120, 200, 240), 't': (255, 220, 90), 'p': (130, 210, 140)})],
 "birdie": [('', {'a': (96, 160, 232), 'b': (60, 112, 186), 'c': (160, 206, 255), 'w': (255, 250, 236)})],
 "boppers": [('', {})],
 "halo": [('', {'y': (255, 236, 140), 'Y': (246, 200, 90)})],
 "leaf": [('', {'a': (130, 196, 92), 'b': (84, 150, 74), 'c': (186, 230, 130), 'g': (222, 240, 170)})],
 "angler": [('', {'a': (150, 150, 84), 'b': (108, 108, 64), 'c': (196, 194, 124), 'r': (226, 106, 82), 'R': (176, 70, 66), 't': (120, 200, 230)})],
 "koi": [('', {'a': (240, 120, 64), 'b': (206, 84, 50), 'c': (255, 176, 124)})],
 "flutter": [('', {'a': (244, 140, 60), 'b': (206, 96, 44), 'c': (255, 196, 116), 'y': (255, 240, 170)})],
 "lamp": [('', {'a': (250, 196, 72), 'b': (206, 142, 44), 'c': (255, 232, 140), 'w': (255, 255, 240), 'y': (255, 240, 150)})],
 "crystal": [('', {'a': (126, 206, 246), 'b': (78, 150, 214), 'c': (222, 248, 255), 'p': (216, 170, 255), 'P': (160, 110, 220)})],
 "antlers": [('', {'w': (250, 240, 220), 'W': (214, 192, 166)})],
 "eggshell": [('', {'a': (250, 240, 220), 'b': (216, 198, 182), 'c': (255, 253, 246), 'p': (150, 200, 170)})],
 "starhat": [('', {'a': (72, 72, 150), 'b': (48, 46, 108), 'c': (116, 120, 206)})],
 "pumpkin": [('', {'a': (244, 146, 56), 'b': (204, 100, 40), 'c': (255, 194, 110)})],
 "rider": [('', {'a': (62, 76, 138), 'b': (42, 52, 104), 'c': (108, 126, 192)})],
 "goldapple": [('', {'a': (255, 206, 72), 'b': (222, 152, 44), 'c': (255, 236, 146)})],
 "sunflower": [('', {'a': (255, 206, 66), 'b': (232, 154, 44), 'c': (255, 236, 140), 'e': (120, 74, 48), 'E': (166, 106, 60)})],
 "showercap": [('', {'a': (126, 206, 226), 'b': (78, 156, 190), 'c': (196, 238, 246)})],
 "teapot": [('', {'a': (255, 176, 200), 'b': (232, 128, 164), 'c': (255, 222, 232), 'p': (214, 70, 116)})],
 "balloon": [('', RED)],
 "camera": [('', {'a': (206, 74, 86), 'b': (156, 50, 74), 'c': (240, 132, 122)})],
 "crescent": [('', {'a': (255, 226, 128), 'b': (226, 172, 74), 'c': (255, 246, 200)})],
 "bananapeel": [('', {'a': (255, 220, 84), 'b': (230, 176, 58), 'c': (255, 242, 160), 't': (140, 96, 60), 'e': (150, 190, 90), 'w': (255, 248, 222)})],
 "sailor": [('', {'a': (70, 90, 160), 'b': (48, 62, 118), 'c': (104, 128, 200)})],
 "crest": [('', {'a': (255, 214, 72), 'b': (232, 170, 50), 'c': (255, 240, 150)})],
 "seashell": [('', {'a': (255, 176, 192), 'b': (232, 132, 160), 'c': (255, 222, 228), 'P': (214, 104, 142)})],
}


def grid(text):
    g = text.strip("\n").split("\n")
    w = max(map(len, g))
    return [r.ljust(w, ".") for r in g]


def draw(text, colours):
    pal = dict(BASE, **colours)
    g = grid(text)
    im = Image.new("RGBA", (len(g[0]), len(g)))
    for y, r in enumerate(g):
        for x, ch in enumerate(r):
            if ch != ".":
                im.putpixel((x, y), tuple(pal[ch]) + (255,))
    return im


def things():
    """id -> [(picture, the row that sits level with its anchor, its middle), the same in the small size]"""
    out = {}
    for n in HATS:
        for v, c in VAR[n]:
            both = []
            for size, table in enumerate((HATS, SMALL)):
                im = draw(table[n][0], c)
                both.append((im, table[n][1], MIDDLE[n][size] if n in MIDDLE else im.width // 2))
            out[n + ("_" + v if v else "")] = both
    return out


# ------------------------------------------------------------------ where on each animal
FRONT = {
    "coat_fox": 5, "coat_bunny": 6, "coat_hedgehog": 2, "coat_redpanda": 3, "coat_fawn": 3, "coat_owl": 2, "coat_otter": 1,
    "kit_fox": 4, "kit_bunny": 5, "kit_hedgehog": 2, "kit_redpanda": 3, "kit_fawn": 2, "kit_owl": 1, "kit_otter": 1,
    "nf_alpaca": 2, "nf_capybara": 3, "nf_capybara_bath": 3, "nf_kid": 3, "nf_corgi": 4, "nf_husky": 4, "nf_shiba": 4, "nf_cottontail": 6, "nf_sloth": 1, "nf_beagle": 1,
    "nf_dalmatian": 1, "nf_golden": 1, "nf_penguin": 1, "nf_hoglet": 2, "nf_seal": 1, "nf_duckling": 1,
    "fox": 5, "bunny": 6, "hog": 2, "panda": 3, "fawn": 3, "owl_band": 2, "owl": 2, "otter": 1, "bat": 4, "mole": 1, "axo": 1, "axo_float": 1, "tort": 9, "leo": 4,
    "il_monkey": 1, "il_piglet": 3, "il_cockatoo": 6, "il_turtle": 6,
}
MOODS = ("open", "joy", "closed", "teary", "hoot")
# everything else they do, one picture at a time: the head's middle, and the row a brim sits on
OTHER = {
    "coat_fox_sleep": (6, 3), "coat_bunny_sleep": (4, 1), "coat_hedgehog_sleep": (8, 2), "coat_redpanda_sleep": (6, 3), "coat_fawn_sleep": (8, 3), "coat_owl_sleep": (7, 1), "coat_otter_sleep": (6, 3),
    "roam_fawn_go0": (16, 4), "roam_fawn_go1": (16, 4), "roam_fawn_graze": (20, 6), "roam_owl_go0": (16, 2), "roam_owl_go1": (16, 2), "roam_bunny_go0": (14, 6), "roam_bunny_go1": (19, 3), "roam_fox_go0": (21, 3),
    "roam_fox_go1": (21, 3), "roam_redpanda_go0": (22, 2), "roam_redpanda_go1": (22, 2), "roam_hedgehog_go0": (14, 3), "roam_hedgehog_go1": (14, 3), "roam_otter_go0": (21, 1), "roam_otter_go1": (21, 1),
    "roam_otter_swim0": (21, 1), "roam_otter_swim1": (21, 1), "roam_otter_float0": (20, 1), "roam_otter_float1": (20, 1),
    "fox_curl": (6, 3), "bunny_loaf": (4, 1), "bunny_ribbon": (7, 5), "bunny_ribbon_w": (7, 5), "hog_ball": (8, 2), "panda_curl": (6, 3), "panda_look_l": (9, 3), "panda_look_r": (9, 3),
    "panda_flick_l": (9, 3), "panda_flick_r": (9, 3), "fawn_lie": (8, 3), "owl_sleep": (7, 1), "owl_fly0": (16, 2), "owl_fly1": (16, 2), "owl_band_tilt": (7, 2),
    "otter_swim0": (12, 1), "otter_swim1": (12, 1), "otter_shell": (9, 1), "otter_eat0": (9, 1), "otter_eat1": (9, 1), "otter_curl": (6, 3),
    "tort_walk_0": (21, 3), "tort_walk_1": (21, 3), "tort_walk_joy": (21, 3), "leo_run_0": (20, 3), "leo_run_1": (20, 3), "leo_run_joy": (20, 3),
    "leo_crouch_0": (21, 7), "leo_crouch_1": (21, 7), "leo_leap": (21, 3), "leo_curl": (7, 4),
    "il_monkey_hang_0": (17, 9), "il_monkey_hang_1": (14, 9), "il_monkey_hang_2": (10, 9), "il_monkey_hang_joy": (14, 9), "il_monkey_hang_teary": (14, 9), "il_monkey_leap": (14, 3), "il_monkey_leap_joy": (14, 3),
    "il_cockatoo_left": (13, 7), "il_cockatoo_left_o": (13, 7), "il_cockatoo_right": (19, 7), "il_cockatoo_right_o": (19, 7), "il_cockatoo_up": (16, 6), "il_cockatoo_up_o": (16, 6), "il_cockatoo_down": (16, 10), "il_cockatoo_down_o": (16, 10),
    "il_cockatoo_fly_up": (17, 6), "il_cockatoo_fly_down": (17, 6), "il_piglet_run_0": (20, 4), "il_piglet_run_1": (20, 4), "il_piglet_run_joy": (20, 4), "il_turtle_swim_0": (21, 4), "il_turtle_swim_1": (21, 4), "il_turtle_swim_joy": (21, 4),
}
UPSIDE = {"bat_hang": (8, 18)}                                         # hanging by its feet: its hat stays on, all the same
# heads too small for a grown-up's hat: the babies, and most of them side on. They have the small size
LITTLE = re.compile(r"^(kit_|nf_duckling|roam_(fawn|bunny|fox|redpanda|otter|hedgehog)_(go|graze|swim)|leo_(run|crouch|leap)|tort|coat_bunny_sleep|bunny_loaf|il_turtle|il_piglet_run)")


def sheets():
    """every picture of an animal there is: name -> image (one coat of each does)"""
    at = json.load(open(os.path.join(ZONE, "zones", "home", "zone.json")))["sprites"]
    out = {n: (at[n][:4], "home") for n in at}
    imgs = {"home": Image.open(os.path.join(ZONE, "zones", "home", "atlas.png")).convert("RGBA")}
    for f in ("fam", "roam", "minefriends", "brook", "fawn", "owl", "rescue", "islanders"):
        imgs[f] = Image.open(os.path.join(ZONE, "wild", f + ".png")).convert("RGBA")
        for n, r in json.load(open(os.path.join(ZONE, "wild", f + ".json"))).items():
            if isinstance(r, list) and len(r) >= 4:
                out.setdefault(n, (r[:4], f))
    return {n: imgs[f].crop((r[0], r[1], r[0] + r[2], r[1] + r[3])) for n, (r, f) in out.items()}


FIRST = dict(fox="red", bunny="snowdrop", hedgehog="cinnamon", redpanda="classic", fawn="spotted", owl="tawny", otter="brown")


def coated(n):
    """a picture's own name, from its name here, which has no coat in it"""
    p = n.split("_")
    return "_".join([p[0], p[1], FIRST[p[1]]] + p[2:]) if p[0] in ("coat", "kit", "roam") else n


def eyes(a, b):
    """where its eyes are (whatever's different when they're shut), and the row they start on"""
    pts = [(x, y) for y in range(min(a.height, b.height)) for x in range(min(a.width, b.width)) if a.getpixel((x, y)) != b.getpixel((x, y))]
    mid = (min(x for x, _ in pts) + max(x for x, _ in pts)) / 2
    out = []
    for side in ([p for p in pts if p[0] < mid], [p for p in pts if p[0] > mid]):
        xs, ys = [x for x, _ in side], [y for _, y in side]
        out.append([round((min(xs) + max(xs)) / 2 - (0.01 if side[0][0] < mid else -0.01)), min(ys) + (max(ys) - min(ys)) // 2])
    return out, min(y for _, y in pts)


def spots():
    S = sheets()
    at = {}
    for k, row in FRONT.items():
        ims = {m: S[coated(f"{k}_{m}")] for m in MOODS if coated(f"{k}_{m}") in S}
        e, top = eyes(ims["open"], ims["closed"] if "closed" in ims else S["coat_fox_red_closed"])
        x = (e[0][0] + e[1][0]) // 2                                   # a face's middle is halfway between its eyes
        assert (e[0][0] + e[1][0]) % 2 == 0, k
        small = bool(LITTLE.match(k))
        top += 9 * (k == "nf_duckling")                                # (its water moves as well)
        a = {"h": [x, min(row, top - (3 if small else 4))]}     # and a hat never comes down over them
        if small:
            a["s"] = 1
        for m in ims:
            at[f"{k}_{m}"] = a
    for k, p in UPSIDE.items():
        for m in MOODS:
            if f"{k}_{m}" in S:
                at[f"{k}_{m}"] = {"h": p, "v": 1}
    for n, p in OTHER.items():
        assert coated(n) in S, n
        at[n] = dict({"h": p}, **({"s": 1} if LITTLE.match(n) else {}))
    return at


# Queso, Yuuki and Pika: where their heads are, from the same numbers that move them
PET_FRONT = {"cat": 3, "grey": 3, "blonde": 3}                          # the row a brim sits on; the middle's halfway between the eyes
PET_SIDE = {"cat": (9, 3), "grey": (9, 3), "blonde": (8, 3)}


def pet_spots():
    out = {}
    for key in rig.PETS:
        p = rig.PETS[key]
        out[key] = {}
        for (view, anim), cycle in rig.CYCLES.items():
            if key not in rig.ONLY.get(anim, (key,)):
                continue
            fr = []
            for f in cycle:
                g = lambda k, d=0: f.get(k, d) or 0
                if view == "side":
                    bottom = p["leg_y"] + len(p["leg"]) - 1
                    ox, oy = rig.CX - p["side_cx"], rig.FEET_Y - bottom + g("bob") - g("stiff")
                    dy = -g("chin") + g("rub") + g("dig") + g("nose")
                    hx, hy = PET_SIDE[key]
                    fr.append({"h": [ox + hx, oy + dy + hy]})
                    continue
                if f.get("roll") is not None:                             # on her back: it's come off
                    fr.append({})
                    continue
                rows = p["back"] if view == "up" else p["front"]
                ox, oy = rig.CX - p["front_cx"], rig.FEET_Y - rig._bottom(rows)
                dx, dy = g("shake"), g("sink") - g("hop") - g("chin") + g("duck")
                hx, hy = sum(x for x, _ in p["eyes"]) // 2, PET_FRONT[key]
                o = {"h": [ox + hx + dx, oy + dy + hy]}
                fr.append(o)
            out[key][f"{view}_{anim}"] = fr
    return out


# ------------------------------------------------------------------ out
def pack(sp, W=160):
    x = y = rh = 0
    at = {}
    for k, im in sorted(sp.items(), key=lambda q: (-q[1].height, q[0])):
        if x + im.width > W:
            x, y, rh = 0, y + rh + 1, 0
        at[k] = [x, y, im.width, im.height]
        x += im.width + 1
        rh = max(rh, im.height)
    sheet = Image.new("RGBA", (W, y + rh))
    for k, im in sp.items():
        sheet.alpha_composite(im, tuple(at[k][:2]))
    return sheet, at


def dress(im, a, th, i, pad=16):
    """an animal's picture in that hat, and room above it"""
    out = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2))
    out.alpha_composite(im, (pad, pad))
    if "h" in a:
        pic, row, mid = th[i][a.get("s", 0)]
        x, y = a["h"]
        if a.get("v"):
            out.alpha_composite(pic.transpose(Image.FLIP_TOP_BOTTOM), (pad + x - mid, pad + y - (pic.height - 1 - row)))
        else:
            out.alpha_composite(pic, (pad + x - mid, pad + y - row))
    return out


def board(cells, path, Z=5, W=1560):
    x = y = 4
    sh, put = 0, []
    for n, im in cells:
        b = im.getbbox()
        im = im.crop(b)
        w, h = im.width * Z + 10, im.height * Z + 16
        if x + w > W:
            x, y, sh = 4, y + sh, 0
        put.append((n, im, x, y))
        x += max(w, 64)
        sh = max(sh, h)
    T = Image.new("RGB", (W, y + sh + 4), (150, 196, 122))
    d = ImageDraw.Draw(T)
    for n, im, x, y in put:
        big = im.resize((im.width * Z, im.height * Z), 0)
        T.paste(big, (x, y + 11), big)
        d.text((x, y), n, fill=(0, 0, 0))
    T.save(path)
    print(path, T.size)


def tried_on(path, only=None):
    """everybody, every way they sit, walk and sleep, each in a different hat (or all in the one)"""
    th, S, at, ps = things(), sheets(), spots(), pet_spots()
    ids = [only] if only else list(th)
    cells = [(n.replace("coat_", "").replace("_open", ""), dress(S[coated(n)], a, th, ids[i * 7 % len(ids)])) for i, (n, a) in enumerate(at.items()) if n.rsplit("_", 1)[-1] not in ("joy", "closed", "teary", "hoot")]
    board(cells, path)
    from pixel import render
    pets = []
    for key in rig.PETS:
        for (view, anim), cycle in rig.CYCLES.items():
            if f"{view}_{anim}" in ps[key]:
                for i, f in enumerate(cycle[:2]):
                    im = render(rig.frame(key, view, f), {k: tuple(v) for k, v in rig.PETS[key]["palette"].items()})
                    pets.append((f"{anim}{i}", dress(im, ps[key][f"{view}_{anim}"][i], th, ids[len(pets) // 4 % len(ids)])))
    board(pets, path.replace(".png", "-pets.png"))


def main():
    th = things()
    sheet, at = pack({("s_" if size else "w_") + k: t[size][0] for k, t in th.items() for size in (0, 1)})
    sheet.save(os.path.join(ZONE, "wild", "wear.png"), optimize=True)
    data = {"pics": at, "fit": {k: [[row, mid] for _, row, mid in t] for k, t in th.items()}, "at": spots(), "pets": pet_spots()}
    with open(os.path.join(ZONE, "wild", "wear.json"), "w") as f:
        json.dump(data, f, separators=(",", ":"))
    print(len(th), "hats,", sheet.size, len(data["at"]), "pictures,", len(json.dumps(data, separators=(",", ":"))), "bytes")


if __name__ == "__main__":
    if "--look" in sys.argv:
        board([(k if not size else "", t[size][0]) for k, t in things().items() for size in (0, 1)], sys.argv[sys.argv.index("--look") + 1], 6)
    elif "--on" in sys.argv:
        tried_on(*sys.argv[sys.argv.index("--on") + 1:])
    else:
        main()
