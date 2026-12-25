"""ABOUT THIS FILE
   Draws the letter I of Unscramble's sign: Archivo's own I is one plain bar, which reads as a lit slab, so this one has serifs.
   One letter with a width axis (62 to 125, like Archivo) and Archivo's own heights, so it stands on the same line as the other letters.
   Run: python3 src/assets/fonts/make/make-sign-i.py  (needs fonttools and brotli). It writes src/assets/fonts/sign-i.woff2.
"""
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib.tables.TupleVariation import TupleVariation

CAP = 686
NARROW = dict(width=350, stem=176, slab=128)  # at 62, between narrow neighbours on the sign
WIDE = dict(width=540, stem=262, slab=158)    # at 125, loose on the bench
SIDE = 10

def outline(width, stem, slab):
    a, b = SIDE, SIDE + width
    s, t = SIDE + (width - stem) // 2, SIDE + (width + stem) // 2
    return [(a, 0), (a, slab), (s, slab), (s, CAP - slab), (a, CAP - slab), (a, CAP),
            (b, CAP), (b, CAP - slab), (t, CAP - slab), (t, slab), (b, slab), (b, 0)]

def draw(points):
    pen = TTGlyphPen(None)
    pen.moveTo(points[0])
    for p in points[1:]:
        pen.lineTo(p)
    pen.closePath()
    return pen.glyph()

narrow, wide = outline(**NARROW), outline(**WIDE)
fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder([".notdef", "I"])
fb.setupCharacterMap({ord("I"): "I"})
fb.setupGlyf({".notdef": TTGlyphPen(None).glyph(), "I": draw(narrow)})
fb.setupHorizontalMetrics({".notdef": (500, 0), "I": (NARROW["width"] + 2 * SIDE, SIDE)})
fb.setupHorizontalHeader(ascent=878, descent=-210)
fb.setupNameTable({"familyName": "SignI", "styleName": "Regular"})
fb.setupOS2(sTypoAscender=878, sTypoDescender=-210, sTypoLineGap=0, usWinAscent=878, usWinDescent=210, sCapHeight=CAP, usWeightClass=900)
fb.setupPost()
fb.setupFvar([("wdth", 62, 62, 125, "Width")], [])
grow = [(w[0] - n[0], w[1] - n[1]) for n, w in zip(narrow, wide)] + [(0, 0), (WIDE["width"] - NARROW["width"], 0), (0, 0), (0, 0)]
fb.setupGvar({"I": [TupleVariation({"wdth": (0, 1, 1)}, grow)]})
fb.font.flavor = "woff2"
out = os.path.join(os.path.dirname(__file__), "..", "sign-i.woff2")
fb.save(out)
print(os.path.getsize(out), "bytes")
