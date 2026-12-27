"""Fahrten Schule (Folge 11): k Klassenzimmer, f Flur bei Regen, s Flur mit Sonne."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_schule', ANSICHT)
if ANSICHT == 'k':
    _p = [P(DU, 2.6, 2.5), P(BRANDT, -.2, 2.65)]
    # tot: ueber die Tische auf Tafel und Tuer, DU platzt mit dem Sand herein (01)
    _F('tot', *zug((-2.0, -2.9, 1.75), (.9, 3, 1.2), (-1.3, -2.1, 1.65), (1.2, 3, 1.2), 24, 2), puppen=_p)
    # tuer: nah auf die Tuer, Aermel
    _F('tuer', *zug((.75, .15, 1.4), (2.85, 3.3, 1.08), (1.2, .7, 1.36), (2.85, 3.3, 1.12), 30, 2), puppen=[P(DU, 2.7, 2.6)])
    # brandt: Gegenblick, Anklopfen! Bogen um Herrn Brandt
    _F('brandt', *kreis(-.2, 2.4, 2.5, -40, -125, 1.45, 1.35, 30, 6), puppen=[P(BRANDT, -.2, 2.65)])
    # klasse: von der Tuer in die Klasse
    _F('klasse', *zug((3.2, 3.0, 1.65), (-.8, -1.6, .9), (2.6, 2.6, 1.6), (-.9, -1.6, .92), 25, 2), puppen=[P(DU, 2.0, 1.9), P(BRANDT, .2, 1.7)])
else:
    _k = [P((1.36 + .05 * (i % 3), ('#2f8f8f', '#d9624a', '#f2b63c', '#5f8fb0', '#8a6f9a')[i % 5]), (-.35, .35)[i % 2], 10.6 - i // 2 * .85) for i in range(28)]
    # reihe: 28 Kinder in Zweierreihen vor der Turnhallentuer, Fahrt an der Reihe entlang
    _F('reihe', *zug((-1.15, -2.0, 1.75), (.3, 6, 1.0), (-1.2, 3.4, 1.6), (.25, 10.5, 1.05), 25, 5), puppen=_k)
    # turnhalle: DU steckt die Klinke an, langsam heran
    _F('turnhalle', *zug((1.15, 8.0, 1.45), (-.05, 12, 1.1), (.9, 9.1, 1.4), (-.05, 12, 1.12), 28, 2), puppen=[P(DU, -.05, 11.35), P(BRANDT, -1.1, 10.9)])
    # besen: aus der Besenkammer kommen alle heraus, Brandt zaehlt (10)
    _F('besen', *zug((-1.35, .1, 1.5), (1.5, 2.45, 1.1), (-1.0, .6, 1.45), (1.6, 2.42, 1.12), 27, 2), puppen=[P(DU, 1.05, 2.3), P(BRANDT, .35, 3.4)])
    # kreis: Brandt, DU und Paketbote im Flur (Retoure?)
    _F('kreis', *kreis(.0, 1.2, 2.5, -128, -52, 1.45, 1.2, 28, 10), puppen=[P(BRANDT, -.75, 1.35), P(DU, .05, 1.5), P(BOTE, .85, 1.25)])
    # schlange: von der Klassentuer aus an der wartenden Schlange entlang zurueck (11)
    _F('schlange', *zug((-1.1, 9.4, 1.55), (.6, 3.0, 1.05), (-1.15, 6.6, 1.5), (.5, 0, 1.1), 25, 3), puppen=[P(DU, 1.15, 6.4)] + [P((1.36 + .05 * (i % 3), ('#2f8f8f', '#d9624a', '#f2b63c', '#5f8fb0', '#8a6f9a')[i % 5]), .75 - .1 * (i % 2), 5.5 - i * .75) for i in range(9)])
    # klassetuer: DU und Ole an der Schultuer, Klopfen (11)
    _F('klassetuer', *zug((-1.2, 5.0, 1.4), (1.7, 6.45, 1.08), (-.75, 5.25, 1.36), (1.75, 6.42, 1.1), 29, 2), puppen=[P(DU, 1.05, 6.75), P((1.3, '#f2b63c'), 1.1, 6.1)])
