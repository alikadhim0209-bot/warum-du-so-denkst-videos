"""Fahrten Baumarkt Gang 14 (Folge 11, Kap. 06)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_baumarkt', ANSICHT)
_p = [P(DU, -.5, 3.55), P((1.82, '#c9483a'), .7, 3.95)]
# gang: Totale, langsam in den endlosen Gang hinein
_F('gang', *zug((.45, -3.2, 1.75), (-.1, 6, 1.5), (.25, -1.2, 1.62), (-.1, 6, 1.42), 24, 3), puppen=_p)
# kreis: Gespraech DU und Haendler, Ankunftstuer dahinter
_F('kreis', *kreis(.1, 3.75, 2.6, -128, -61, 1.42, 1.18, 28, 6), puppen=_p)
# klopapier: ueber DUs Schulter auf die Tuer, die hinter DU aufgeht
_F('klopapier', *zug((1.45, 2.45, 1.45), (-1.5, 3.7, 1.2), (1.1, 2.65, 1.42), (-1.6, 3.68, 1.25), 29, 2), puppen=[P(DU, -.35, 3.35)])
# klinke: nah auf Haendler und Klinke in DUs Hand
_F('klinke', *zug((1.35, 2.0, 1.34), (.05, 3.75, 1.15), (1.1, 2.25, 1.3), (.05, 3.75, 1.17), 31, 2), puppen=_p)
# seite: Fahrt an den Tueren entlang (120 Stueck)
_F('seite', *zug((.9, -2.6, 1.4), (-1.75, -1.4, 1.2), (.9, 1.9, 1.4), (-1.75, 3.1, 1.2), 26, 4))
# gegen: Blick zurueck nach vorn, Fliesen und WC-Schild
_F('gegen', *zug((-.5, 7.6, 1.6), (.2, -2, 1.5), (-.3, 6.2, 1.55), (.2, -2, 1.45), 26, 2), puppen=_p)
# weiter: zweite Tuer rechts, DU steckt die Klinke an
_F('weiter', *zug((-1.2, .1, 1.4), (1.6, 1.25, 1.1), (-.75, .35, 1.36), (1.65, 1.24, 1.12), 29, 2), puppen=[P(DU, 1.05, 1.2)])
# ---- Teil B ----
# b_griff: nah auf die Klinke in der Ankunftstuer
_F('b_griff', *zug((-.45, 2.75, 1.22), (-1.8, 3.5, 1.0), (-.72, 2.95, 1.14), (-1.8, 3.42, .95), 34, 2))
# b_regal: Musterregal mit Klingel, daneben die Ausstellungstuer
_F('b_regal', *zug((-.15, 1.75, 1.36), (1.02, 4.1, 1.08), (.2, 2.0, 1.32), (1.1, 4.1, 1.08), 30, 2))
# b_blatt: genau auf die Kante des offenen Tuerblatts, Griffe links und rechts
_F('b_blatt', *zug((.02, 1.35, 1.24), (.2, 4.2, 1.08), (.12, 1.75, 1.2), (.2, 4.2, 1.06), 31, 2))
# b_heben: DU und die lose Tuer an der linken Wand
_F('b_heben', *zug((.75, .15, 1.36), (-1.35, 2.1, 1.0), (.5, .4, 1.32), (-1.35, 2.15, 1.0), 29, 2))
# b_seite: weiter weg als `seite`, laeuft rueckwaerts den Gang herunter vor DU her
_F('b_seite', *zug((1.45, 2.1, 1.38), (-1.75, 1.5, 1.08), (1.45, -2.3, 1.38), (-1.75, -2.9, 1.08), 25, 4))
# b_nils: Ankunftstuer frei im Bild, DU steht rechts davor mit dem Ruecken dazu
_F('b_nils', *zug((1.58, 1.95, 1.46), (-1.5, 3.62, 1.1), (1.1, 2.3, 1.42), (-1.5, 3.68, 1.12), 26, 2))
# b_rolle: Nils in der offenen Tuer, halbnah, ganzer Kopf im Bild
_F('b_rolle', *zug((.3, 2.45, 1.5), (-1.95, 3.5, 1.36), (.05, 2.62, 1.48), (-1.95, 3.52, 1.38), 29, 2))
# b_weiter: flach am Tuerblatt entlang, DU hinter der Klinke, Gesicht zu uns
_F('b_weiter', *zug((.25, -1.15, 1.36), (1.55, 1.3, 1.06), (.5, -.65, 1.32), (1.55, 1.3, 1.04), 29, 2))
# b_hand: nah auf die Schlosskante, DUs Klinke links, die andere rechts
_F('b_hand', *zug((-.42, 2.62, 1.16), (.2, 3.74, .96), (-.28, 2.78, 1.12), (.19, 3.74, .95), 34, 2))
