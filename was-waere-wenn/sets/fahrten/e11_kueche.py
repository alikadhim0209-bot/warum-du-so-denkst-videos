"""Fahrten Kueche (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_kueche', ANSICHT)
# tot: ganze Kueche, langsam heran, offene Flurtuer im Bild
_F('tot', *zug((-1.5, -2.85, 1.6), (.6, 1.6, 1.0), (-.9, -2.2, 1.52), (.7, 1.6, 1.05), 24, 2), puppen=[P(MAMA, .35, 1.3), P(DU, .75, .3)])
# kreis: um DU und Mama vor der Spuele (04 Wortwechsel, 05 Tuete, 15 suchen)
_F('kreis', *kreis(.45, .55, 2.5, -140, -46, 1.4, 1.14, 28), puppen=[P(MAMA, .05, .85), P(DU, .9, .4)])
# teller: Mama geht mit dem Teller zur Flurtuer, Kamera zieht mit
_F('teller', *zug((-.2, -1.0, 1.4), (1.1, 2.2, 1.12), (.55, -.35, 1.38), (1.85, 2.8, 1.12), 27, 3), puppen=[P(MAMA, 1.35, 1.75)])
# kluft: Mama buerstet am Buegelbrett (14), DU am Tisch, Tisch unscharf davor
_F('kluft', *zug((1.5, -2.3, 1.4), (-.35, .6, 1.05), (.5, -2.15, 1.4), (-.35, .6, 1.08), 29, 3), puppen=[P(MAMA, -.55, .85), P(DU, .75, .25)])
# suchen: Kuehlschrank, Herdzeile, Waschmaschine quer (15)
_F('suchen', *zug((-1.2, -1.3, 1.35), (-2.9, 1.9, 1.05), (.9, -1.3, 1.35), (2.95, 2.0, .95), 27, 5), puppen=[P(DU, -2.75, 1.25)])
# ---- Teil C (Kap. 14) ----
if ANSICHT == 't':
    # c_mama: Mama hinter dem Buegelbrett, vom Tisch aus gesehen, langsam heran
    _F('c_mama', *zug((.8, -1.15, 1.52), (-.42, .7, 1.2), (.42, -.72, 1.5), (-.47, .8, 1.3), 30, 5), puppen=[P(MAMA, -.5, .88)])
    # c_muesli: DU auf dem rechten Stuhl am Tisch, Blick zu Mama
    _F('c_muesli', *zug((1.0, -1.6, 1.38), (2.36, .6, 1.03), (1.4, -1.12, 1.28), (2.42, .6, 1.06), 29, 5), puppen=[P(DU, 2.66, .6)])
    # c_tisch: Kamera auf Hoehe der Tischkante: oben das Gesicht, unten die Faust
    _F('c_tisch', *zug((1.9, -1.65, .8), (2.46, .6, .93), (2.05, -1.35, .75), (2.46, .6, .93), 30, 3), puppen=[P(DU, 2.66, .6)])
# ---- Teil C (Kap. 15) ----
if ANSICHT == 't':
    # c_uhr: Wanduhr, dann Schwenk hinunter zu Mama am Waeschekorb
    _F('c_uhr', *zug((.45, -.95, 1.5), (1.28, 2.45, 2.28), (.75, -.85, 1.42), (2.45, 1.6, .98), 31, 5, 27), puppen=[P(MAMA, 2.85, 1.4), P(DU, 1.3, -.1)])
    # c_kuehl: aus dem Kuehlschrank heraus in die Kueche
    _F('c_kuehl', ((-3.08, 1.68, 1.02), (-2.85, -2, .98), 25), ((-3.04, 1.6, 1.02), (-2.85, -2, .98), 25), puppen=[P(DU, -2.98, .55), P(MAMA, -1.9, -1.7)])
    # c_trommel: aus der Waschmaschine heraus
    _F('c_trommel', ((3.1, 1.76, .72), (2.95, -2, .8), 25), ((3.08, 1.7, .72), (2.95, -2, .8), 25), puppen=[P(DU, 3.08, .75), P(MAMA, 1.7, -1.8)])
# Teil D (Kap. 23): Postkarte am Kuehlschrank, DU liest
_F('d_karte', *zug((-3.38, -.12, 1.34), (-2.74, 1.7, 1.18), (-3.3, .3, 1.3), (-2.78, 1.7, 1.18), 32, 2), puppen=[P(DU, -2.32, 1.22)])
# ---------- Teil A, Kapitel 03 ----------
if ANSICHT == 't':
    # a_kuehl: Blick aus dem Kuehlschrank in die Kueche (das Kuehlschrankinnere malt die Engine)
    _F('a_kuehl', *zug((-2.95, 1.5, 1.3), (-.2, -1.6, 1.05), (-2.9, 1.42, 1.28), (.1, -1.6, 1.05), 24, 2), puppen=[P(DU, -2.1, .55)])
# ---------- Folge 16, Kapitel 04 schild ----------
if ANSICHT == 't':
    # k04_du: DU am Tisch, der Kalender steht vor ihm; k04_blatt: ueber die Schulter auf das Blatt (nur Tischplatte, das Blatt malt die Engine)
    _F('k04_du', *zug((1.0, -.9, 1.3), (2.36, .56, 1.0), (1.17, -.73, 1.25), (2.38, .56, 1.03), 26, 2), puppen=[P(DU, 2.66, .6)])
    _F('k04_blatt', ((2.78, .46, 1.22), (2.25, .55, .745), 31), ((2.72, .48, 1.16), (2.26, .55, .745), 31), puppen=[])
