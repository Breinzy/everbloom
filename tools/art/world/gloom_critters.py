"""Moss mite and puffcap, the Mossy Hollows' critters: frames as keyed grids, gloomy
and bright palettes. Built procedurally (ellipses + shading + stamped faces) so squash
and stretch stay consistent.
  python3 gloom_critters.py sheet.png   a zoomed review sheet of every frame
  python3 gloom_critters.py --js        the trimmed grids for GL_FRAMES in game/zone/gloom.js"""
import sys, json, math
sys.path.insert(0, '/home/user/everbloom/tools/art')
from pixel import render
from PIL import Image, ImageDraw

W, H = 16, 20   # every frame on the same canvas, feet on row 18
FOOT = 18


def blank(): return [['.'] * W for _ in range(H)]
def rows(g): return [''.join(r) for r in g]
def put(g, x, y, c):
    if 0 <= x < W and 0 <= y < H: g[y][x] = c


def ellipse_mask(cx, cy, rx, ry):
    m = set()
    for y in range(H):
        for x in range(W):
            if ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1: m.add((x, y))
    return m


def outline(g, mask, c='k'):
    for (x, y) in list(mask):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in mask: put(g, x + dx, y + dy, c) if g[y + dy][x + dx] == '.' else None


def hsh(x, y): return ((x * 73856093) ^ (y * 19349663)) % 97 / 97


# ---------------------------------------------------------------- faces
def eye(g, ex, ey, kind, inner):
    """one eye at (ex, ey) (its lower-left pixel); inner: +1 if the face's middle is to the right"""
    if kind == 'open':                         # big dark eye, a white glint
        put(g, ex, ey - 1, 'h'); put(g, ex + 1, ey - 1, 'p'); put(g, ex, ey, 'p'); put(g, ex + 1, ey, 'p')
    elif kind == 'grumpy':                     # a heavy slanting brow over a narrow glowing eye
        put(g, ex, ey, 'e'); put(g, ex + 1, ey, 'e')
        put(g, ex, ey - 1, 'b'); put(g, ex + 1, ey - 1, 'b')
        put(g, ex + (2 if inner > 0 else -1), ey, 'b')
        put(g, ex + (0 if inner > 0 else 1), ey - 2, 'b')
    elif kind == 'happy':                      # a smiling arc, three wide
        x0 = ex if inner > 0 else ex - 1
        put(g, x0, ey, 'p'); put(g, x0 + 1, ey - 1, 'p'); put(g, x0 + 2, ey, 'p')
    elif kind == 'blink':
        put(g, ex, ey, 'p'); put(g, ex + 1, ey, 'p')
    elif kind == 'dizzy':                      # little swirls: a dot and a ring corner
        put(g, ex, ey - 1, 'p'); put(g, ex + 1, ey, 'p'); put(g, ex, ey, 'h')


# ---------------------------------------------------------------- moss mite
def mite(rx=6.0, ry=4.4, lift=0, legs=0, eyes='open', sprout=0, fringe=True):
    """rx, ry: body radii; lift: px off the ground; legs: 0/1 walk phase, 2 tucked, 3 spread;
    eyes: open / grumpy / happy / blink / dizzy; sprout: lean of the sprout on top (-1, 0, 1)"""
    g = blank()
    foot = FOOT - lift
    cx, cy = 8.0, foot - 1.6 - ry
    body = ellipse_mask(cx, cy, rx, ry)
    top = min(y for _, y in body); bot = max(y for _, y in body)
    for (x, y) in body:
        u = (x + .5 - cx) / rx; v = (y + .5 - cy) / ry
        s = -u * .45 - v * .8          # lit from the top left
        k = 'L' if s > .55 else 'M' if s > -.25 else 'm' if s > -.7 else 'd'
        if y == bot: k = 'd'
        put(g, x, y, k)
    # a few moss tufts on the light side, in a loose row (not noise)
    for (x, y) in body:
        if y == top + 1 and x % 3 == 1 and g[y][x] in 'LM': put(g, x, y, 't')
        if y == top + 2 and x % 3 == 0 and x < cx and g[y][x] in 'LM': put(g, x, y, 't')
    outline(g, body)
    if fringe:                          # the fuzzy top: tufts poking up through the outline
        for x in range(W):
            col = [y for y in range(H) if (x, y) in body]
            if not col or x in (int(cx) - 1, int(cx)): continue
            y0 = min(col)
            if x in (3, 5, 10, 12) and y0 <= top + 1 and abs(x + .5 - cx) < rx - 1.2:
                put(g, x, y0 - 1, 't' if x < cx else 'M'); put(g, x, y0 - 2, 'k')
    # a sprout on its head: a little stem and two leaves
    sx = int(cx) - 1 + (1 if sprout > 0 else 0)
    put(g, sx, top - 1, 'q'); put(g, sx, top - 2, 'q')
    put(g, sx - 1 + (sprout < 0) * 0, top - 3, 'v'); put(g, sx - 2, top - 3, 'v') if sprout <= 0 else put(g, sx - 1, top - 3, 'v')
    put(g, sx + 1, top - 3, 'V'); put(g, sx + 2, top - 4, 'V') if sprout >= 0 else put(g, sx + 1, top - 4, 'V')
    put(g, sx - 2 if sprout <= 0 else sx - 1, top - 4, 'v')
    # legs: little dark feet under the body
    ly = bot + 2
    if legs != 2:
        xs = [int(cx) - 5, int(cx) - 2, int(cx) + 1, int(cx) + 4]
        for i, x in enumerate(xs):
            dy = -1 if legs in (0, 1) and (i + legs) % 2 else 0
            if legs == 3: x += -1 if i < 2 else 1
            put(g, x, ly + dy - (ly + dy > FOOT and 1 or 0), 'l')
    # the face, a little low on the front
    ey = int(round(cy + ry * .2))
    eye(g, int(round(cx - 4)), ey, eyes, 1)
    eye(g, int(round(cx + 2)), ey, eyes, -1)
    if eyes in ('happy', 'open'):
        put(g, int(round(cx - 5)), ey + 1, 'c'); put(g, int(round(cx + 4)), ey + 1, 'c')
    return rows(g)


def mite_set(face):
    return {
        'idle0': mite(eyes=face),
        'idle1': mite(ry=4.1, rx=6.2, eyes=face, sprout=-1),
        'walk0': mite(legs=0, eyes=face),
        'walk1': mite(legs=1, ry=4.2, eyes=face, sprout=1),
        'squash': mite(rx=7.0, ry=3.4, legs=3, eyes=face, sprout=-1),
        'hop': mite(rx=5.2, ry=5.0, lift=3, legs=2, eyes=face, sprout=1),
        'blink': mite(eyes='blink'),
        'happy': mite(eyes='happy', ry=4.6),
        'dizzy': mite(eyes='dizzy', rx=6.6, ry=3.8, legs=3),
    }


MITE_BRIGHT = {'k': '#2a3322', 'L': '#c4e092', 'M': '#8bb860', 'm': '#628d45', 'd': '#3f5e2f', 't': '#dff2ae',
               'q': '#3f5e2f', 'v': '#9fe07a', 'V': '#6cbf4e',
               'l': '#2a3322', 'h': '#ffffff', 'p': '#1e1f26', 'b': '#2a3322', 'c': '#f2a08a'}
MITE_GLOOM = {'k': '#1d1726', 'L': '#9e94b6', 'M': '#756b93', 'm': '#564d73', 'd': '#3b3454', 't': '#b6acd0',
              'q': '#3b3454', 'v': '#8d7fae', 'V': '#6c5f8c',
              'l': '#1d1726', 'h': '#e7dcf2', 'p': '#1a1222', 'b': '#1d1726', 'c': '#9e94b6', 'e': '#f3e2ff'}


# ---------------------------------------------------------------- puffcap
def shear(r, lean, pivot=13):
    """tilt a frame: rows above the pivot slide sideways, the higher the further"""
    if not lean: return r
    out = []
    for y, row in enumerate(r):
        d = 0 if y >= pivot else lean * (1 if y >= pivot - 4 else 2)
        out.append(('.' * d + row)[:W] if d > 0 else (row[-d:] + '.' * -d) if d < 0 else row)
    return out


def puffcap(cap_rx=6.4, cap_ry=4.6, stem_h=4, feet=0, eyes='open', squash=0):
    """a little mushroom on two feet. feet: 0 both down, 1/2 alternate (walking);
    squash: pressed down (the puff)"""
    g = blank()
    foot = FOOT
    sh = stem_h - squash
    sx0, sx1 = 5, 10                           # the stem, 6 wide
    st, sb = foot - sh, foot - 1
    cy = st - 1 + squash * .3
    cx = 8.0
    rx, ry = cap_rx + squash * .6, cap_ry - squash * .8
    cap = {(x, y) for (x, y) in ellipse_mask(cx, cy, rx, ry) if y + .5 <= cy + .2}
    brim = max(y for _, y in cap)
    stem = {(x, y) for x in range(sx0, sx1 + 1) for y in range(st, sb + 1)}
    for (x, y) in stem:
        k = 'w' if x == sx1 or y == sb else 'W'
        put(g, x, y, k)
    outline(g, stem)
    for (x, y) in cap:
        u = (x + .5 - cx) / rx; v = (y + .5 - cy) / ry
        s = -u * .5 - v * .9
        k = 'L' if s > 1.0 else 'R' if s > .25 else 'r'
        put(g, x, y, k)
    for (dx, dy) in ((-3, -3), (2, -2), (-1, -1), (4, -1)):
        x, y = int(round(cx + dx - .5)), int(round(cy + dy - .5))
        if (x, y) in cap: put(g, x, y, 'S')
    x, y = int(round(cx - 3.5)), int(round(cy - 3.5))
    if (x + 1, y) in cap: put(g, x + 1, y, 'S')
    xs = range(min(x for x, _ in cap) + 1, max(x for x, _ in cap))
    for x in xs:
        if g[brim + 1][x] in '.kWw': put(g, x, brim + 1, 'g')
    outline(g, cap | {(x, brim + 1) for x in xs})
    ey = max(st + 1 if sh >= 3 else st, brim + 2)
    if eyes.startswith('grumpy'): ey = brim + 2
    cheeks = False
    if eyes == 'open':
        for ex in (6, 9): put(g, ex, ey, 'p'); put(g, ex, ey + 1, 'p')
        cheeks = True
    elif eyes == 'grumpy':                     # peering out of the shadow of a cap pulled down low
        for x in range(5, 11): put(g, x, ey, 'b')
        put(g, 6, ey, 'e'); put(g, 9, ey, 'e')
    elif eyes == 'grumpyB':
        put(g, 6, ey, 'e'); put(g, 9, ey, 'e'); put(g, 7, ey + 1, 'b'); put(g, 8, ey + 1, 'b')
    elif eyes == 'grumpyC':
        put(g, 6, ey, 'e'); put(g, 9, ey, 'e'); put(g, 5, ey, 'b'); put(g, 10, ey, 'b'); put(g, 7, ey + 1, 'b'); put(g, 8, ey + 1, 'b')
    elif eyes == 'happy':                      # bright-eyed, with a glint
        for ex in (6, 9): put(g, ex, ey, 'h'); put(g, ex, ey + 1, 'p')
        cheeks = True
    elif eyes == 'puff':                       # cheeks full, eyes squeezed
        put(g, 6, ey, 'p'); put(g, 9, ey, 'p'); cheeks = True
    elif eyes == 'blink':
        put(g, 6, ey + 1, 'p'); put(g, 9, ey + 1, 'p')
    elif eyes == 'dizzy':
        put(g, 6, ey, 'p'); put(g, 9, ey + 1, 'p')
    if cheeks:
        put(g, 5, ey + 1, 'c'); put(g, 10, ey + 1, 'c')
    for i, fx in enumerate((6, 9)):
        up = feet and ((i + feet) % 2 == 0)
        put(g, fx, foot - (1 if up else 0), 'f')
    return rows(g)


def puff_set(face):
    h = 3 if face == 'grumpy' else 4          # a gloomy puffcap wears its cap pulled down low
    return {
        'idle0': puffcap(eyes=face, stem_h=h),
        'idle1': puffcap(cap_ry=4.4, eyes=face, stem_h=h),
        'walk0': puffcap(feet=1, eyes=face, stem_h=h),
        'walk1': puffcap(feet=2, eyes=face, stem_h=h),
        'wobL': shear(puffcap(eyes=face, stem_h=h), -1, 13 + (4 - h)),
        'wobR': shear(puffcap(eyes=face, stem_h=h), 1, 13 + (4 - h)),
        'puff': puffcap(squash=1, eyes='puff' if face == 'open' else face, stem_h=h + 1),
        'blink': puffcap(eyes='blink'),
        'happy': puffcap(eyes='happy'),
        'dizzy': puffcap(eyes='dizzy', squash=1),
    }


PUFF_BRIGHT = {'k': '#3a2228', 'L': '#ffc2b0', 'R': '#e8877c', 'r': '#b95f62', 'S': '#fff3df', 'g': '#c49a8a',
               'W': '#f6e8cf', 'w': '#d9c2a4', 'p': '#2a1c22', 'h': '#ffffff', 'b': '#3a2228', 'c': '#f4a0a0', 'f': '#3a2228'}
PUFF_GLOOM = {'k': '#1d1726', 'L': '#b39cc9', 'R': '#8268a0', 'r': '#5c4878', 'S': '#cdbfe0', 'g': '#3b3050',
              'W': '#c0b4cf', 'w': '#9689aa', 'p': '#1a1222', 'h': '#e7dcf2', 'b': '#3b3050', 'c': '#8268a0', 'f': '#1d1726', 'e': '#f3e2ff'}
MITE_FRAMES = mite_set('open')
PUFF_FRAMES = puff_set('open')


def sheet(path, sets, scale=8, bg=(92, 84, 80)):
    pad = 2
    cols = max(len(f) for _, f, _ in sets)
    img = Image.new('RGBA', ((W + pad) * cols * scale + pad * scale, (H + pad) * len(sets) * scale + pad * scale), bg + (255,))
    for j, (name, frames, pal) in enumerate(sets):
        for i, (fn, fr) in enumerate(frames.items()):
            P = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in pal.items()}
            t = render(fr, P).resize((W * scale, H * scale), Image.NEAREST)
            img.alpha_composite(t, (pad * scale + i * (W + pad) * scale, pad * scale + j * (H + pad) * scale))
    img.save(path)


def trimmed(rows):
    """[ground row, middle column, rows] cut to the drawn pixels, as gloom.js wants them."""
    used = [i for i, r in enumerate(rows) if r.strip('.')]
    cols = [j for j in range(W) if any(r[j] != '.' for r in rows)]
    top, left = used[0], cols[0]
    return [FOOT - top, W // 2 - left, [r[left:cols[-1] + 1] for r in rows[top:used[-1] + 1]]]


def export_js():
    out = []
    for name, frames in [('mite_g', mite_set('grumpy')), ('mite_b', mite_set('open')), ('puff_g', puff_set('grumpy')), ('puff_b', puff_set('open'))]:
        out.append(f'  {name}: {{')
        out += [f'    {fn}: {json.dumps(trimmed(fr))[1:-1].join("[]")},' for fn, fr in frames.items()]
        out.append('  },')
    return '\n'.join(out)


if __name__ == '__main__':
    if '--js' in sys.argv:
        print(export_js())
    else:
        sets = [('mite bright', mite_set('open'), MITE_BRIGHT), ('mite gloom', mite_set('grumpy'), MITE_GLOOM),
                ('puff bright', puff_set('open'), PUFF_BRIGHT), ('puff gloom', puff_set('grumpy'), PUFF_GLOOM)]
        sheet(sys.argv[1] if len(sys.argv) > 1 else 'sheet.png', sets)
