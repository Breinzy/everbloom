"""Sixteen more bugs, for the ones who've found the first twenty: some only come out at dawn, or in the
rain, or in the middle of the night. Drawn just the way the others are (bugs.py), and on the same sheet.

    python3 -m world.bugs --look out.png more|moretiny
"""
import math

from world.bugs import (BLUSH, EYE, INK, LOW, UP, WHITE, ball, chafer, dragonfly, eye, grasshopper, inside, line, smooth, spot, tiny, veins, wings)
from world.hearth import new
from world.town import Sprite


def dye(im, table):
    """The same picture in other colours."""
    o, px = im.copy(), im.load()
    q = o.load()
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            if c[3] and c[:3] in table:
                q[x, y] = (*table[c[:3]], c[3])
    return o


# ------------------------------------------------------------------ wings
def admiral():
    K, R, B = (62, 48, 66), [(255, 142, 92), (238, 92, 66), (204, 62, 58)], [(104, 84, 96), (84, 66, 82)]
    def p(w, x, y, d, r):
        if w == "up":
            k = x * .62 + y * .78                                          # a red sash, right across
            if -1.4 < k - 1.6 < 1.7 and x > 4:
                return R[0] if k < 1.2 else R[1]
            if x > 11 and any(spot(x, y, a, b, q) for a, b, q in ((13.4, -10.4, 1.7), (16.4, -8.2, 1.1), (16.6, -5.6, 1), (15.4, -3.4, .9))):
                return WHITE
            return B[0] if r < .32 else K if d < 3 or r > .6 else B[1]
        if d in (1, 2, 3) and r > .62:
            return K if d == 2 and int(math.degrees(math.atan2(y, x)) / 12) % 2 == 0 else R[1] if d < 3 else R[2]
        return B[0] if r < .4 else B[1] if d > 3 else K
    return wings(UP, LOW, p, (44, 32, 50), ((112, 86, 92), (72, 54, 70), (172, 134, 120)), furry=True)


def orangetip():
    C, O = [(255, 255, 250), (246, 246, 236), (224, 228, 216)], [(255, 196, 112), (255, 162, 66), (236, 128, 52)]
    def p(w, x, y, d, r):
        if w == "up":
            if x * .8 - y * .55 > 12.2:
                return (118, 100, 104) if x * .8 - y * .55 > 18.6 else O[0] if y < -9 else O[1] if d > 1 else O[2]
            if spot(x, y, 9.4, -6, 1.2):
                return (104, 90, 100)
        elif (int(x * 1.3) + int(y * .9) * 2) % 7 < 2 and r > .3:
            return (176, 206, 124)                                         # moss, showing through from underneath
        if veins(w, x, y):
            return C[2]
        return (230, 238, 196) if r < .26 else C[0] if r < .6 else C[1]
    U = [(0, -3), (4, -9), (10, -12), (16, -12), (18, -8.5), (16, -2), (10, 2), (0, 3)]
    return wings(U, LOW, p, (128, 112, 118), ((150, 140, 138), (104, 94, 104), (216, 206, 190)))


def emperor():
    V, K = [(196, 148, 255), (138, 92, 232), (98, 62, 184), (66, 44, 124)], (52, 36, 74)
    def p(w, x, y, d, r):
        if w == "low" and spot(x, y, 11.6, 9, 2.6):
            return K if spot(x, y, 11.6, 9, 1.1) else (250, 170, 92)
        if w == "up":
            if any(spot(x, y, a, b, q) for a, b, q in ((8.2, -6.4, 1.3), (11.6, -5, 1.5), (13.4, -1.8, 1.2), (12.4, -9.8, 1.2), (15.6, -8.4, 1))):
                return WHITE
        elif abs(math.hypot(x, y) - 7.8 - (y * .1)) < 1.1:
            return WHITE
        if d <= 1:
            return K
        if veins(w, x, y):
            return V[3]
        k = x * .5 - y * .9
        return V[0] if 6 < k < 9.5 and r < .72 else V[1] if r < .62 else V[2]     # it shines when it turns
    U = [(0, -3), (4, -10), (11, -14.5), (18.5, -15), (19, -11), (16.4, -5), (16.6, -1), (11, 2), (0, 3)]
    L = [(0, -1), (8, 0), (15, 2), (17.4, 7), (15.4, 11), (16, 15), (10, 17), (5, 13), (0, 6)]
    return wings(U, L, p, (42, 28, 62), ((104, 82, 124), (68, 52, 92), (170, 146, 190)), size=(43, 38), cy=17)


def cinnabar():
    K, R = [(110, 96, 112), (84, 72, 92), (66, 54, 76)], [(255, 126, 120), (236, 74, 88), (200, 50, 78)]
    U = [(0, -4), (6, -8), (14, -10.5), (19.5, -8), (18.5, -3), (12, 1.4), (6, 3.4), (0, 4)]
    L = [(0, 0), (7, 1), (13, 3.4), (14.4, 8.4), (10, 13), (4, 12), (0, 7)]
    def p(w, x, y, d, r):
        if w == "low":
            return K[1] if d <= 1 else R[0] if r < .42 else R[1] if y < 8 else R[2]
        if d == 1 and y < -2 and x > 4 or spot(x, y, 16.2, -6, 1.4) or spot(x, y, 14.6, -1.8, 1.2):
            return R[1]
        if 4 < x < 13 and abs(y + 5.8 + x * .12) < .8:
            return R[0]
        return K[0] if y < -5 and r < .7 else K[1] if (x + y) % 6 > 1 else K[2]
    return wings(U, L, p, (52, 40, 62), ((90, 76, 96), (62, 50, 72), (150, 130, 146)), size=(41, 32), furry=True)


def atlas():
    U = [(0, -4), (6, -10), (14, -15.5), (21.4, -17.5), (24, -14.6), (20.6, -10.6), (18, -5), (14, 1), (7, 4), (0, 4)]
    L = [(0, 0), (9, 1), (17, 4), (18.4, 10), (14.6, 17), (9, 18.6), (4, 14), (0, 7)]
    C, G = [(255, 196, 128), (232, 134, 82), (198, 92, 66), (156, 64, 60)], (255, 224, 158)
    def p(w, x, y, d, r):
        if w == "up" and x > 20 and y < -13:
            return (62, 40, 62) if spot(x, y, 21.6, -15, 1.1) else G        # the tip's a snake, if you're a bird
        cx, cy = (11, -6) if w == "up" else (9.4, 7.4)
        a, b = x - cx, y - cy
        if abs(a) + abs(b) * .9 < 3.4 and a > -2.4:
            return (112, 50, 62) if abs(a) + abs(b) * .9 > 2.3 else (255, 246, 228)     # little windows
        if d <= 2:
            return G if d == 2 and int((x + y) * .8) % 3 else C[3]
        q = math.hypot(x, y)
        if abs(q - 14.6 - math.sin(math.atan2(y, x) * 9) * .7) < .8:
            return G
        return C[0] if r < .24 else C[1] if q < 14.4 else C[2]
    return wings(U, L, p, (98, 44, 54), ((238, 178, 124), (190, 116, 88), (255, 226, 178)), size=(51, 42), cy=19, feelers="feather", furry=True)


def frostmoth():
    C = [(255, 255, 255), (226, 242, 255), (184, 216, 248), (140, 178, 230)]
    U = [(0, -4), (5, -9), (12, -12.5), (19, -12), (18.4, -6), (15, 0), (8, 3.4), (0, 4)]
    L = [(0, 0), (8, 1), (15, 3), (16.4, 8), (13, 14), (9.4, 13), (7.4, 16), (3, 12), (0, 7)]
    F = ("x..x..x", ".x.x.x.", "..xxx..", "xxxoxxx", "..xxx..", ".x.x.x.", "x..x..x")
    def flake(x, y, cx, cy):
        a, b = round(x - cx) + 3, round(y - cy) + 3
        return F[b][a] if 0 <= a < 7 and 0 <= b < 7 else "."
    def p(w, x, y, d, r):
        f = flake(x, y, *((11, -5) if w == "up" else (9, 8)))
        if f != ".":
            return (96, 132, 206) if f == "x" else C[0]
        if d == 1:
            return C[2] if int(x + y) % 3 else C[0]
        if veins(w, x, y):
            return C[2]
        return C[0] if r < .4 else C[1] if r < .74 else C[2]
    return wings(U, L, p, (92, 122, 184), ((244, 248, 255), (196, 210, 238), (255, 255, 255)), size=(41, 34), feelers="feather", furry=True)


def hawkmoth():
    U = [(0, -4), (6, -8), (14, -11), (20, -12.6), (19, -8.4), (13, -2), (6, 2), (0, 3)]
    L = [(0, -1), (7, -1), (12, 1), (12.4, 4.6), (7, 7), (0, 6)]
    B, O = [(196, 176, 164), (156, 132, 128), (118, 96, 104)], [(255, 196, 108), (248, 154, 70), (214, 112, 62)]
    def p(w, x, y, d, r):
        if w == "low":
            return O[0] if r < .5 else O[1] if d > 1 else O[2]
        k = x * .9 - y * .4
        return B[2] if 7 < k < 8.6 or 13.4 < k < 15 or d == 1 else B[0] if r < .5 and y < -4 else B[1]
    im = wings(U, L, p, (72, 54, 68), ((206, 186, 168), (150, 126, 124), (240, 226, 204)), size=(41, 38), cy=15, furry=True)
    s = Sprite(41, 38); s.img.alpha_composite(im)
    m = 20
    s.part(lambda x, y: 21 <= y <= 27 and abs(x - m) <= (y - 19) * .8 + 1.4, lambda x, y: (252, 246, 236) if abs(x - m) > (y - 19) * .62 else (108, 84, 94) if (x + y) % 3 else (76, 58, 74), (56, 40, 56))    # a fan of a tail
    line(s, [(m, 7), (m, 4), (m + 1, 1), (m + 3, 0)], (72, 54, 68))         # and a very long tongue
    return s.img


# ------------------------------------------------------------------ legs
def rhino():
    s = Sprite(40, 42)
    B, ink = [(214, 148, 138), (128, 70, 78), (96, 50, 66), (68, 36, 54)], (44, 24, 40)
    for sx in (-1, 1):
        for y0, x1, y1 in ((20, 15, 15), (27, 18, 27), (33, 15, 38)):
            line(s, [(19.5 + sx * 8, y0), (19.5 + sx * (x1 - 3), y1), (19.5 + sx * x1, y1 + 2)], ink)
    ball(s, 19.5, 29.5, 12, 11.6, B, ink)
    line(s, [(19, 20), (19, 40)], ink); line(s, [(20, 20), (20, 39)], B[1])
    for x, y in ((11, 30), (10, 32), (12, 34), (28, 29), (29, 31), (27, 34)): s.put(x, y, B[3])
    ball(s, 19.5, 18, 9.6, 5.4, B, ink)
    ball(s, 19.5, 12.6, 6.6, 4.6, B, ink, hi=False)
    s.part(lambda x, y: inside([(17, 11), (17.6, 5), (15.6, 1), (17.6, 0), (19.4, 3), (21, 0), (23.4, 1), (21.4, 5), (22, 11)], x + .5, y + .5), lambda x, y: (238, 206, 176) if x < 19 else (206, 160, 140), ink)   # the horn, with a fork in it
    for x0 in (13, 24):                                                    # white eyes on a dark face
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)): s.put(x0 + dx, 10 + dy, WHITE)
        s.put(x0 + 1, 11, EYE); s.put(x0 + 1, 12, EYE); s.put(x0 + (2 if x0 < 20 else 0), 11, EYE); s.put(x0 + (2 if x0 < 20 else 0), 12, EYE)
    s.put(18, 15, ink); s.put(19, 16, ink); s.put(20, 16, ink); s.put(21, 15, ink); s.put(13, 15, BLUSH); s.put(26, 15, BLUSH)
    return s.img


def cicada():
    s = Sprite(38, 40)
    G, ink = [(208, 240, 176), (124, 186, 128), (84, 146, 110), (58, 106, 92)], (36, 66, 68)
    W, wi = [(250, 255, 255), (222, 242, 240), (186, 220, 222)], (96, 146, 150)
    ball(s, 18.5, 25, 6.6, 11, [(250, 220, 160), (222, 170, 104), (184, 124, 82), (140, 88, 70)], (90, 54, 56))
    for y in (22, 26, 30, 34): line(s, [(13, y), (24, y)], (160, 104, 76))
    for sx in (-1, 1):                                                     # two long windows, folded back over its tail
        f = lambda a: 19 + sx * a
        s.part(lambda x, y: inside(smooth([(f(3), 13), (f(10), 15), (f(15), 24), (f(15), 34), (f(11), 39), (f(5), 32), (f(2), 20)], 2), x + .5, y + .5),
               lambda x, y: wi if int(abs(x - 18.5) * 1.2 + y * .32) % 5 == 0 or (y % 7 == 0 and abs(x - 18.5) > 6) else W[0] if x < 14 or 20 < x < 27 else W[1], (70, 116, 124))
    ball(s, 18.5, 14.5, 9.4, 6, G, ink)
    for x, y in ((14, 13), (15, 15), (22, 13), (23, 15), (18, 16), (19, 16)): s.put(x, y, G[3])
    ball(s, 18.5, 8, 8.6, 4.8, G, ink, hi=False)
    for cx in (10, 27):                                                    # its eyes are on the corners
        ball(s, cx, 7, 3.6, 3.8, [(255, 224, 206), (240, 126, 104), (204, 82, 88), (160, 56, 76)], (104, 38, 62), hi=False)
    for x in (10, 26): s.put(x, 6, EYE); s.put(x + 1, 6, EYE); s.put(x, 7, EYE); s.put(x + 1, 7, EYE); s.put(x, 6, WHITE)
    line(s, [(17, 9), (18, 10), (19, 10), (20, 9)], ink); s.put(15, 9, BLUSH); s.put(22, 9, BLUSH)
    line(s, [(16, 3), (14, 0)], ink); line(s, [(21, 3), (23, 0)], ink)
    return s.img


def mantis():
    s = Sprite(46, 38)
    G, ink = [(220, 248, 160), (156, 212, 104), (110, 172, 88), (76, 134, 78)], (46, 86, 62)
    for a, b, c in (((14, 26), (10, 20), (6, 36)), ((19, 27), (18, 21), (15, 36)), ((24, 25), (28, 22), (27, 36))):          # four thin legs
        line(s, [a, b], ink); line(s, [b, c], ink); s.put(c[0] - 1, c[1], ink)
    s.part(lambda x, y: inside(smooth([(1, 28), (9, 21), (23, 18), (29, 21), (25, 27), (12, 31)], 2), x + .5, y + .5), lambda x, y: G[0] if y < 22 else G[1] if y < 27 else G[2], ink)
    line(s, [(5, 28), (24, 22)], G[2])
    s.part(lambda x, y: inside(smooth([(23, 22), (31, 10), (35, 9), (36, 12), (30, 24), (26, 26)], 2), x + .5, y + .5), lambda x, y: G[0] if x + y * .6 < 37 else G[1] if x + y * .6 < 43 else G[2], ink)   # sat up very straight
    for ox, oy in ((0, 0), (4, 2)):                                        # arms folded, as if it's about to say grace
        s.part(lambda x, y: inside(smooth([(31 + ox, 15 + oy), (39 + ox, 21 + oy), (37 + ox, 23.6 + oy), (29 + ox, 18 + oy)], 1), x + .5, y + .5), lambda x, y: G[1] if ox else G[2], ink)
        s.part(lambda x, y: inside(smooth([(38 + ox, 23 + oy), (36 + ox, 12 + oy), (38 + ox, 11 + oy), (40.4 + ox, 21 + oy)], 1), x + .5, y + .5), lambda x, y: G[0] if ox else G[1], ink)
    s.part(lambda x, y: inside(smooth([(28, 4), (33, 3), (42, 3), (43, 6), (38, 12), (35, 12.6), (30, 9)], 1), x + .5, y + .5), lambda x, y: G[0] if y < 6 else G[1] if y < 10 else G[2], ink)            # a heart of a face
    for x0 in (30, 39):
        for dx in range(3):
            for dy in range(4):
                if not (dx in (0, 2) and dy in (0, 3)):
                    s.put(x0 + dx, 4 + dy, EYE)
        s.put(x0, 5, WHITE); s.put(x0 + 1, 5, WHITE)
    s.put(35, 9, ink); s.put(36, 10, ink); s.put(37, 9, ink); s.put(33, 8, BLUSH); s.put(38, 8, BLUSH)
    line(s, [(34, 2), (31, 0)], ink); line(s, [(38, 2), (42, 0)], ink)
    return s.img


def skater():
    s = Sprite(48, 34)
    im = s.img
    for cx, cy, r in ((6, 7, 4.6), (42, 7, 4.6), (5, 28, 4.8), (43, 28, 4.8)):                                          # a dimple in the water under every foot
        for y in range(34):
            for x in range(48):
                q = math.hypot((x - cx), (y - cy) * 1.9)
                if q <= r:
                    im.putpixel((x, y), (232, 250, 255, 235) if q > r - 1.2 else (120, 190, 226, 150))
    B, ink = [(206, 190, 176), (138, 116, 112), (104, 84, 92), (76, 60, 74)], (50, 38, 54)
    for sx in (-1, 1):
        f = lambda a: 23.5 + sx * a
        line(s, [(f(3), 14), (f(10), 10), (f(18), 7)], ink); line(s, [(f(3), 15), (f(10), 11)], B[1])
        line(s, [(f(3), 19), (f(10), 23), (f(19), 28)], ink); line(s, [(f(3), 18), (f(10), 22)], B[1])
        line(s, [(f(3), 9), (f(6), 5), (f(5), 2)], ink)
    ball(s, 23.5, 19, 4.6, 12.4, B, ink)
    line(s, [(23, 14), (23, 29)], ink); line(s, [(24, 14), (24, 28)], B[1])
    ball(s, 23.5, 7.4, 5.4, 4.6, B, ink)
    eye(s, 19, 6); eye(s, 26, 6); s.put(23, 10, ink); s.put(24, 10, ink); s.put(18, 9, BLUSH); s.put(29, 9, BLUSH)
    line(s, [(21, 3), (19, 0)], ink); line(s, [(26, 3), (28, 0)], ink)
    return im


def worm():
    s = Sprite(44, 28)
    P, ink = [(255, 220, 214), (246, 168, 168), (222, 130, 142), (188, 98, 120)], (122, 58, 84)
    pts = [(4 + i * .32, 21 - 6.4 * math.sin(max(0, min(1, (i - 14) / 62)) * math.pi) + 2.4 * math.sin(i * .16)) for i in range(96)]
    on = lambda x, y: any(math.hypot(x + .5 - a, y + .5 - b) < (3.2 if i > 8 else 1.6 + i * .2) for i, (a, b) in enumerate(pts))
    def col(x, y):
        a, b = min(pts, key=lambda p: math.hypot(x + .5 - p[0], y + .5 - p[1]))
        v = y + .5 - b
        return (250, 196, 178) if 21 < a < 26 else P[0] if v < -1.2 else P[1] if v < 1 else P[2]
    s.part(on, col, ink)
    for a, b in pts[10:86:7]:
        for v in range(-2, 3):
            x, y = round(a), round(b + v)
            if s.get(x, y)[3] and s.get(x, y)[:3] != ink: s.put(x, y, P[2] if v < 1 else P[3])
    ball(s, 36.5, 14.5, 5.8, 6, P, ink)
    eye(s, 34, 12); eye(s, 38, 12); s.put(36, 17, ink); s.put(37, 17, ink); s.put(33, 16, BLUSH); s.put(40, 16, BLUSH)
    for x, y in ((2, 25), (8, 26), (15, 25), (22, 26), (30, 25), (37, 26), (41, 25)):                                     # wet earth
        for d in range(3): s.put(x + d, y, (142, 100, 78) if d < 2 else (112, 76, 66))
    return s.img


def leafinsect():
    s = Sprite(48, 32)
    G, ink = [(226, 250, 150), (160, 210, 88), (116, 172, 74), (82, 136, 68)], (54, 92, 56)
    for a, b in (((12, 17), (8, 27)), ((20, 20), (18, 29)), ((29, 19), (32, 28)), ((13, 11), (9, 3)), ((22, 9), (22, 1)), ((30, 10), (34, 3))):      # legs with frills on
        line(s, [a, b], ink)
        for k in (.55, .8):
            x, y = a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k
            for dx in (-1, 0, 1, 2): s.put(round(x) + dx, round(y), G[1] if dx < 1 else G[2])
    P = smooth([(1, 15), (6, 7), (14, 4.6), (18, 7), (25, 5.6), (33, 10), (36, 15), (33, 20), (26, 24.4), (19, 22), (13, 25), (5, 22)], 2)
    s.part(lambda x, y: inside(P, x + .5, y + .5), lambda x, y: G[0] if y < 11 and x < 26 else G[1] if y < 18 else G[2], ink)
    line(s, [(3, 15), (34, 15)], G[3])
    for x in (8, 14, 20, 26): line(s, [(x + 3, 15), (x, 9)], G[2]); line(s, [(x + 3, 16), (x, 21)], G[3])
    for x, y in ((6, 19), (7, 19), (6, 20), (24, 8), (25, 8), (25, 9), (15, 22), (16, 22)): s.put(x, y, (206, 156, 92))           # with nibbles taken out, to be convincing
    ball(s, 39, 15, 5, 5, G, ink)
    eye(s, 37, 13, False); eye(s, 41, 13, False); s.put(39, 17, ink); s.put(40, 17, ink); s.put(37, 16, BLUSH); s.put(43, 16, BLUSH)
    line(s, [(41, 10), (44, 7)], ink); line(s, [(43, 12), (47, 10)], ink)
    return s.img


def cricket():
    return dye(grasshopper(), {(214, 244, 140): (240, 196, 150), (150, 208, 92): (166, 112, 88), (108, 170, 76): (126, 80, 74), (76, 132, 68): (92, 56, 64), (48, 88, 56): (56, 34, 50), (188, 230, 120): (206, 150, 108), (132, 190, 88): (146, 94, 80)})


def demoiselle():
    return dye(dragonfly(), {(250, 255, 255): (128, 170, 246), (206, 240, 246): (76, 104, 214), (166, 216, 236): (54, 72, 170), (92, 148, 180): (38, 44, 112), (188, 244, 236): (206, 255, 208), (86, 196, 206): (92, 214, 146), (50, 148, 180): (48, 166, 132),
                             (40, 106, 150): (36, 120, 116), (32, 70, 112): (28, 58, 84)})


def scarab():
    im = dye(chafer(), {(222, 255, 188): (255, 250, 206), (98, 206, 126): (250, 206, 92), (52, 158, 116): (226, 160, 58), (40, 112, 108): (182, 114, 52), (28, 72, 78): (116, 66, 46), (240, 250, 214): (255, 246, 190), (250, 196, 140): (255, 236, 160)})
    o = new(38, 36)
    o.alpha_composite(im, (2, 2))
    for x, y in ((4, 4), (34, 8), (33, 31), (3, 26)):                      # it can't help twinkling
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= x + dx < 38 and 0 <= y + dy < 36: o.putpixel((x + dx, y + dy), (255, 252, 214, 255) if dx == dy == 0 else (255, 230, 130, 255))
    return o


BIG = dict(admiral=admiral, orangetip=orangetip, emperor=emperor, hawkmoth=hawkmoth, cinnabar=cinnabar, atlas=atlas, frostmoth=frostmoth,
           demoiselle=demoiselle, skater=skater, cricket=cricket, mantis=mantis, cicada=cicada, rhino=rhino, worm=worm, leafinsect=leafinsect, scarab=scarab)

FLIES = {                                                                  # (as in bugs.py)
    "admiral": ((78, 60, 78), (240, 96, 70), (240, 96, 70), (60, 44, 60), (44, 32, 50)),
    "orangetip": ((255, 255, 250), (255, 162, 66), (236, 240, 218), (120, 106, 112), (128, 112, 118)),
    "emperor": ((140, 94, 234), (255, 253, 246), (112, 72, 204), (62, 44, 92), (42, 28, 62)),
    "hawkmoth": ((170, 146, 140), (118, 96, 104), (250, 160, 76), (216, 196, 176), (72, 54, 68)),
    "cinnabar": ((88, 76, 98), (238, 80, 92), (238, 80, 92), (72, 58, 80), (52, 40, 62)),
    "atlas": ((234, 138, 84), (255, 226, 160), (206, 98, 68), (240, 184, 130), (98, 44, 54)),
    "frostmoth": ((240, 248, 255), (150, 188, 240), (206, 228, 252), (255, 255, 255), (92, 122, 184)),
}


def crawlers():
    from world import bugs as B
    o, was = {}, B.crawlers()
    K = {(150, 208, 92): (166, 112, 88), (206, 238, 130): (214, 158, 116), (92, 156, 74): (104, 66, 68), (48, 88, 56): (56, 34, 50)}
    D = {(214, 244, 250): (92, 124, 232), (86, 196, 206): (92, 214, 146), (40, 116, 156): (36, 120, 116), (40, 92, 132): (32, 38, 100)}
    S = {(82, 192, 122): (250, 200, 84), (204, 250, 176): (255, 246, 190), (44, 140, 112): (212, 142, 54), (28, 78, 78): (116, 66, 46), (250, 196, 140): (255, 232, 150)}
    for i in (0, 1):
        o[f"cricket{i}"] = dye(was[f"grasshopper{i}"], K); o[f"demoiselle{i}"] = dye(was[f"dragonfly{i}"], D); o[f"scarab{i}"] = dye(was[f"chafer{i}"], S)
    R = {"b": (128, 70, 78), "l": (206, 138, 130), "d": (90, 48, 64), "k": (48, 26, 42), "h": (232, 196, 168)}
    top = ["....h....", "...h.h...", "....h....", "k.kkhkk.k", ".kbbbbbk."]
    o["rhino0"] = tiny(top + ["kkblkbdkk", ".kblkbdk.", "kkblkbdkk", ".kbbkddk.", "k.kkkkk.k"], R)
    o["rhino1"] = tiny(top + [".kblkbdk.", "kkblkbdkk", ".kblkbdk.", "kkbbkddkk", "..kkkkk.."], R)
    C = {"g": (128, 192, 130), "l": (208, 240, 176), "w": (230, 246, 246), "v": (150, 196, 202), "r": (240, 126, 104), "b": (214, 160, 98)}
    o["cicada0"] = tiny([".rgglggr.", ".gglgggg.", "wgggggggw", "wwvgbgvww", "wvwwbwwvw", "wwwvbvwww", ".wwwbwww.", ".ww.b.ww."], C, (36, 66, 68))
    o["cicada1"] = tiny([".rgglggr.", ".gglgggg.", "wgggggggw", "wwvgbgvww", "wvwwbwwvw", "wwwvbvwww", "wwwwbwwww", "ww..b..ww"], C, (36, 66, 68))
    M = {"g": (156, 212, 104), "l": (220, 248, 160), "d": (92, 152, 82), "k": EYE}
    o["mantis0"] = tiny(["........lgl", "........kgk", ".......gg..", "......gg.dg", "...llgg.dg.", "lllgggg..d.", ".ggggg.....", "..d.d.d....", "..d.d..d..."], M, (46, 86, 62))
    o["mantis1"] = tiny(["........lgl", "........kgk", ".......gg.g", "......gg.dg", "...llgg.dg.", "lllgggg....", ".ggggg.....", "..d..dd....", ".d...d.d..."], M, (46, 86, 62))
    W = {"b": (120, 98, 104), "l": (190, 170, 160), "k": (62, 46, 62), "w": (236, 250, 255)}
    o["skater0"] = tiny(["w....k....w", ".k..kbk..k.", "..kkblbkk..", "....blb....", "..kkbbbkk..", ".k..bbb..k.", "w....b....w"], W)
    o["skater1"] = tiny([".w...k...w.", "..k.kbk.k..", "...kblbk...", "....blb....", ".kkkbbbkkk.", "k...bbb...k", "w....b....w"], W)
    Q = {"p": (246, 168, 168), "l": (255, 214, 208), "d": (214, 124, 138), "k": EYE}
    o["worm0"] = tiny(["...........ll.", "....lll...lkpk", "...lpppl..lppp", "llpppddpplppd.", "dpdd....dppd.."], Q, (122, 58, 84))
    o["worm1"] = tiny(["............ll", "...........lkp", "..........lppp", "lllllllllllppd", "dpdpdpdpdpdpd."], Q, (122, 58, 84))
    L = {"g": (160, 210, 88), "l": (222, 246, 146), "d": (100, 156, 72), "n": (206, 156, 92), "k": EYE}
    o["leafinsect0"] = tiny(["...d...d......", "..llll.lll....", ".lllgglllggll.", "lddddddddddggk", ".gggnggggggggg", "..ggg..ggg....", "...d...d......"], L, (54, 92, 56))
    o["leafinsect1"] = tiny(["..d.....d.....", "..llll.lll....", ".lllgglllggll.", "lddddddddddggk", ".gggnggggggggg", "..ggg..ggg....", "....d...d....."], L, (54, 92, 56))
    return o
