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
# Teil D (Kap. 23): Postkarte am Kuehlschrank, DU liest
_F('d_karte', *zug((-3.38, -.12, 1.34), (-2.74, 1.7, 1.18), (-3.3, .3, 1.3), (-2.78, 1.7, 1.18), 32, 2), puppen=[P(DU, -2.32, 1.22)])
# ---------- Teil A, Kapitel 03 ----------
if ANSICHT == 't':
    # a_kuehl: Blick aus dem Kuehlschrank in die Kueche (das Kuehlschrankinnere malt die Engine)
    _F('a_kuehl', *zug((-2.95, 1.5, 1.3), (-.2, -1.6, 1.05), (-2.9, 1.42, 1.28), (.1, -1.6, 1.05), 24, 2), puppen=[P(DU, -2.1, .55)])
