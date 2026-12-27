"""Folge 11, wichtigste Kulisse: der lange Wohnungsflur mit acht Tueren (Kap. 02, 04, 08, 11-14). Gebaut in e11_haus.py (Welt und Masse dort im Kopf).
Ansichten: t Tag, a Abend warm, n Nacht blau mit Lichtstreifen unter Nils' Tuer; tk, ak, nk dasselbe ab Freitag mit Umzugskartons; s = Schnitt durch die Wand zwischen Flur und Nils' Zimmer (Kap. 13), Abend.
Die Haken fuer die Kluft neben Nils' Tuer haengen immer. Fahrten und Standorte: sets/fahrten/e11_flur.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_haus import *

ANK = {'nils': (-.05, 0, 0), 'vornils': (.62, 0, 0), 'bad': (-.05, Y_BAD, 0), 'du': (FX + .05, Y_DU, 0), 'vordu': (1.5, Y_DU, 0), 'kammer': (FX + .05, Y_KA, 0), 'wohnung': (X_WO, FY0 - .05, 0), 'kueche': (0, Y_KU, 0), 'mama': (FX, Y_MA, 0), 'wohnzimmer': (0, Y_WZ, 0),
       'mitte': (1.05, -3.4, 0), 'fenster': (1.05, 1.3, 0), 'kluft': (.155, .98, 1.86), 'podest': (X_WO, -9.4, 0), 'teller': (.42, 0, 0)}
for v in ('t', 'a', 'n', 'tk', 'ak', 'nk', 's'):
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != v:
        continue
    G.clear(); LOCH.clear()
    reset(10); fein()
    bpy.context.scene.cycles.max_bounces = 6
    if v == 's':
        import e11_schnitt
        e11_schnitt.bauen()
        camera((-.1, 3.9, 1.35), (-.1, 0, 1.2), 30)
        render('e11_flur', v, {'du': (.62, -.35, 0), 'nils': (-.75, -.35, 0), 'tuer': (-.05, 0, 0)}, exposure=.05)
        continue
    flur(v[0], 'k' in v); flurlicht(v[0])
    with grp('nilsraum'):                                              # sein Zimmer hinter dem Loch, Lampen an
        nils('a', tuerwand=False, himmel=v[0])
        k_ = .8 if v[0] == 't' else 1
        flaechenlicht(-2.4, .85, 2.44, 3.6, 3.4, 30, '#ffe2bc', (-2.4, .85, 0))
        point(-3.9, .85, 1.86, 20 * k_, '#ffd296', .11); spot(-3.9, .85, 1.95, (-3.95, .85, 0), 95 * k_, '#ffd59c', 110, .7, .11); point(-1.7, .5, 2.02, 24 * k_, '#ffdfb0', .13); spot(-1.7, .5, 2.12, (-1.7, .5, 0), 62 * k_, '#ffd8a4', 120, .8, .13)
    camera((1.35, -8.3, 1.5), (.85, 0, 1.05), 25)
    render('e11_flur', v, ANK, exposure={'t': .0, 'a': .05, 'n': .25}[v[0]])
