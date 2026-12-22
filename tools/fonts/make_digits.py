"""A two-glyph companion to Pixelify Sans: a 2 and a 5 that read as a 2 and a 5.

Pixelify's own 5 hooks down at the top right like its S, so at small sizes
"x5" reads as "xS" or a backwards 2. This draws a 5 on the same pixel grid
(stems 100 units wide, bars 90 tall, the same metrics) with a flat top bar
and a square top-left corner. Pixelify's 2 curls up at both ends, so "120" reads
as "180"; this one comes down on the diagonal to a flat foot. The page maps them
over Pixelify for U+0032 and U+0035 only.

  python3 tools/fonts/make_digits.py game/fonts/pixelify-sans-latin.woff2 game/fonts/pixelify-digits.woff2
"""
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

src = TTFont(sys.argv[1])
FIVE = [(60, 270), (60, 631), (525, 631), (525, 540), (161, 540), (161, 359), (433, 359), (433, 270), (525, 270), (525, 78),
        (433, 78), (433, -12), (151, -12), (151, 78), (60, 78), (60, 179), (161, 179), (161, 88), (423, 88), (423, 270)]

TWO = [(60, 440), (60, 540), (151, 540), (151, 631), (433, 631), (433, 540), (525, 540), (525, 350), (433, 350), (433, 260), (333, 260), (333, 169), (242, 169),
       (242, 78), (525, 78), (525, -12), (60, -12), (60, 88), (141, 88), (141, 179), (232, 179), (232, 269), (323, 269), (323, 360), (423, 360), (423, 530), (161, 530), (161, 440)]

def glyph(pts):
    pen = TTGlyphPen(None)
    if pts:
        pen.moveTo(pts[0])
        for p in pts[1:]:
            pen.lineTo(p)
        pen.closePath()
    return pen.glyph()

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder(['.notdef', 'two', 'five'])
fb.setupCharacterMap({0x32: 'two', 0x35: 'five'})
fb.setupGlyf({'.notdef': glyph([]), 'two': glyph(TWO), 'five': glyph(FIVE)})
fb.setupHorizontalMetrics({'.notdef': (500, 0), 'two': (src['hmtx']['two'][0], 60), 'five': (src['hmtx']['five'][0], 60)})
fb.setupHorizontalHeader(ascent=src['hhea'].ascent, descent=src['hhea'].descent)
o = src['OS/2']
fb.setupOS2(sTypoAscender=o.sTypoAscender, sTypoDescender=o.sTypoDescender, sTypoLineGap=o.sTypoLineGap,
            usWinAscent=o.usWinAscent, usWinDescent=o.usWinDescent, sxHeight=o.sxHeight, sCapHeight=o.sCapHeight,
            usWeightClass=400, fsSelection=o.fsSelection, version=4)
fb.setupNameTable({'familyName': 'Everbloom Digits', 'styleName': 'Regular'})
fb.setupPost()
fb.font.flavor = 'woff2'
fb.save(sys.argv[2])
