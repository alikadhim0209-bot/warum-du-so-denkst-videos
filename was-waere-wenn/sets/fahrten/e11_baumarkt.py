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
