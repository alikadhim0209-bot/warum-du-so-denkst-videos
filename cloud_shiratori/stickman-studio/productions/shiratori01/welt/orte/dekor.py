"""Zusatz-Requisiten je Ort (Visual-Quality-Engine-Bibliothek, Materialnamen nach Klasse): mehr Dichte, keine leere Wand.
Raum = (X0, X1, YH): Wände links x=X0, rechts x=X1, hinten y=YH (Rückseite an der Wand). Aufruf aus lib.bauen()."""
import sys
sys.path.insert(0, r"C:\Users\Alika\.claude\vorlagen\visual_quality_engine\blender")
from vqe_requisiten import bestuecke

def _gang(L, x0=-2.5, x1=2.5):
    out = []
    for y in range(-int(L / 2) + 4, int(L / 2) - 2, 6):
        out += [("wandlampe", "links", y, 2.9), ("wandlampe", "rechts", y + 3, 2.9)]
    out += [("muelleimer", None, (-2.1, -L / 2 + 5), 0.0), ("buecherstapel", None, (2.1, -L / 2 + 12), 0.0, {"grad": 30}),
            ("kabel", "links", -L / 2 + 8, 3.3, {"laenge": 3.0})]
    return out, (x0, x1, L / 2)

DEKOR = {
    '02_zellengang': lambda: _gang(44.0),
    '24_museum_block4': lambda: (_gang(30.0)[0] + [("bilderrahmen", "links", -4, 1.6, {"b": .8, "h": .6}), ("bilderrahmen", "rechts", 2, 1.6, {"b": .8, "h": .6}), ("pflanze_gross", None, (-2.0, -9), 0.0)], (-2.5, 2.5, 15.0)),
    '03_zelle_aomori': lambda: ([("wandlampe", "links", 2.0, 2.5), ("kabel", "hinten", .6, 2.7, {"laenge": 1.2}), ("muelleimer", None, (1.0, 3.9), 0.0)], (-1.5, 1.5, 4.3)),
    '07_tofu_laden': lambda: ([("regal_buecher", "links", -1.0, 1.0), ("bilderrahmen", "hinten", -2.6, 2.2, {"b": .7, "h": .5}), ("wanduhr", "hinten", 2.6, 2.4),
                               ("wandlampe", "rechts", 0.0, 2.6), ("pflanze_klein", None, (-3.2, 2.6), 0.0), ("pflanze_gross", None, (3.4, 2.9), 0.0), ("teppich", None, (0, -.5), 0.01)], (-3.9, 3.9, 3.4)),
    '08_haus_vater': lambda: ([("bilderrahmen", "links", 0.5, 1.7, {"b": .6, "h": .45}), ("wandlampe", "links", -1.5, 2.1), ("pflanze_klein", None, (-3.0, 2.4), 0.0), ("buecherstapel", None, (2.6, 2.3), 0.0)], (-3.4, 3.4, 2.9)),
    '09_wohnzimmer_tatami': lambda: ([("bilderrahmen", "hinten", -2.0, 1.5, {"b": .9, "h": .6}), ("bilderrahmen", "hinten", 1.5, 1.5, {"b": .6, "h": .8}), ("regal_buecher", "rechts", 1.5, 0.0),
                                      ("wanduhr", "hinten", 3.2, 2.0), ("pflanze_gross", None, (-4.0, 3.0), 0.0), ("pflanze_klein", None, (3.4, 3.0), 0.0), ("wandlampe", "rechts", -1.5, 1.9),
                                      ("steckdose", "hinten", 3.8, .3), ("lichtschalter", "hinten", -3.8, 1.2)], (-4.4, 4.4, 3.4)),
    '13_polizeiwache': lambda: ([("regal_buecher", "links", 0.0, 0.0), ("bilderrahmen", "hinten", -2.8, 2.0, {"b": .8, "h": .6}), ("bilderrahmen", "hinten", 2.8, 2.0, {"b": .6, "h": .8}), ("wanduhr", "hinten", 0.0, 2.6),
                                ("wandlampe", "rechts", -1.5, 2.4), ("wandlampe", "rechts", 2.0, 2.4), ("pflanze_gross", None, (-3.9, 3.0), 0.0), ("muelleimer", None, (3.8, 3.0), 0.0),
                                ("steckdose", "hinten", 4.0, .3), ("lichtschalter", "hinten", -4.0, 1.2), ("teppich", None, (0, -1.0), 0.01)], (-4.4, 4.4, 3.4)),
    '22_gericht': lambda: ([("bilderrahmen", "hinten", -4.0, 3.0, {"b": 1.2, "h": .9}), ("bilderrahmen", "hinten", 4.0, 3.0, {"b": 1.2, "h": .9}), ("wanduhr", "hinten", 0.0, 4.6),
                            ("regal_buecher", "links", 3.0, 0.0), ("regal_buecher", "rechts", 3.0, 0.0), ("wandlampe", "links", -2.0, 3.2), ("wandlampe", "rechts", -2.0, 3.2),
                            ("pflanze_gross", None, (-6.3, 8.0), 0.0), ("pflanze_gross", None, (6.3, 8.0), 0.0), ("teppich", None, (0, 2.0), 0.01, {"b": 4.0, "t": 2.5})], (-6.85, 6.85, 8.85)),
}

def dekor_fuer(name):
    f = DEKOR.get(name)
    if not f: return
    liste, raum = f()
    bestuecke(liste, raum)
