"""Folge 20, Kapitel 07: der Flur aus e20_flur.py im Augenblick des Bruchs. x gerade, Tag, Loch im Boden, darunter der Vorgarten | o wie x, Boden noch heil | y schief (9 Grad) wie e20_flur s, aber ohne Seil (malt H.seil)
Ohne Zettel, ohne Jacken (malt shots3d/07_ruck.js). Masse und Anker wie e20_flur."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_V = sys.argv[sys.argv.index('--view') + 1]
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e20_flur.py')).read()
_i = _s.index("render('e20_flur', VIEW, AN"); _s = _s[:_i]
for a, b in (("VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 't'", "VIEW = 's'"), ("KIPP, HD, ZX, ZY = (9 if VIEW == 's' else 0)", "KIPP, HD, ZX, ZY = (%d)" % (9 if _V == 'y' else 0)),
             ("    seil((.98, 1.47, .22), (ZX + .16, ZY - .02, .0), .016, .2); seil((ZX + .16, ZY - .02, .0), (ZX - 1.0, ZY, -9.5), .016, .2)", "    pass"), ("n = 9 if VIEW in 'ta' else 3", "n = %d" % (3 if _V == 'y' else 0)), ("LOCH = VIEW in 'se'", "LOCH = %s" % (_V != 'o'))):
    assert a in _s, a
    _s = _s.replace(a, b)
exec(compile(_s, 'e20_flur.py', 'exec'), globals())
VIEW = _V
if VIEW == 'x':                                  # was man durch das Loch sieht: die Platten vom Fundament, tief unten
    for i in range(8):
        for j in range(8): box(ZX - 3.6 + i * .92, ZY - 3.4 + j * .94, -2.3, .905, .925, .12, mat(tint('#b9b3aa', R0.uniform(.88, 1.04)), .93, noise=.2, noise_scale=3, bump=.35), .02, R0.uniform(-.6, .6))
    point(ZX, ZY, -.6, 26, '#fff6e2', .3)
render('e20_ruckflur', VIEW, AN, exposure=EX)
