"""Fahrten Wohnungsflur (Folge 11)."""
from functools import partial
import e11_bhilfe
_F = partial(e11_bhilfe.F, 'e11_flur', ANSICHT)
_l, _r, _h, _v = gruppen('l', 'haken'), gruppen('r', 'kartons'), gruppen('h'), gruppen('v', 'treppe')
_a = lambda *t: zug(*t)
if ANSICHT == 's':
    _paar = [P(DU, .6, -.3), P(NILS, -.72, -.3)]
    _F('tot', ((-.05, 4.2, 1.25), (-.05, 0, 1.22), 30), ((-.05, 3.6, 1.25), (-.05, 0, 1.25), 30), puppen=_paar)
    _F('nah', ((-.05, 2.5, 1.32), (-.05, 0, 1.3), 30), ((-.05, 2.05, 1.33), (-.05, 0, 1.33), 30), puppen=_paar)
    _F('zuihm', *zug((.75, 2.3, 1.2), (.5, 0, 1.12), (-.75, 2.3, 1.45), (-.6, 0, 1.4), 31, 3), puppen=_paar)
else:
    _t = P(DU, .62, 0)
    # 1 lang: Totale den ganzen Flur entlang auf das Fenster zu
    _F('lang', *zug((1.3, -8.3, 1.5), (.9, 0, 1.05), (1.15, -6.1, 1.42), (.75, 0, 1.08), 25, 3), puppen=[P(DU, .95, -1.6), P(MAMA, .8, -3.2)])
    # 2 gegen: vom Fenster zurueck auf die Wohnungstuer, Nils' Tuer rechts vorn
    _F('gegen', *zug((1.35, 1.45, 1.5), (.95, -6, 1.05), (1.2, -.5, 1.42), (1.0, -7, 1.08), 25, 3), puppen=[P(DU, 1.0, -4.0), P(BOTE, 1.05, -7.9)])
    # 3 kreis: Kreisfahrt um DU und Mama vor Nils' Tuer, Kamera laeuft hinter der (unsichtbaren) rechten Wand
    _F('kreis', *kreis(.95, -.95, 2.35, -46, 44, 1.35, 1.12, 29), puppen=[P(DU, .75, -.5), P(MAMA, .95, -1.45)], ohne=_r)
    # 4 klopf: Faust an der Tuer, dicht an der Wand entlang
    _F('klopf', *zug((1.6, -2.15, 1.32), (.34, 0, 1.08), (1.4, -1.6, 1.28), (.3, 0, 1.12), 32, 2), puppen=[_t])
    # 5 ueber: ueber DUs Schulter frontal auf die Tuer, langsam heran
    _F('ueber', *zug((3.0, -.62, 1.52), (-.05, .02, 1.12), (2.35, -.5, 1.46), (-.05, .02, 1.14), 29, 2), puppen=[P(DU, .95, .02)], ohne=_r)
    # 6 teller: Boden vor der Tuer: Teller, Lichtspalt, auslaufende Farbe
    _F('teller', *zug((1.75, -1.15, .62), (.2, 0, .18), (1.35, -.8, .42), (.16, 0, .12), 30, 2))
    # 7 spalt: flach ueber den Laeufer auf Nils' Tuer zu (Nacht: Lichtstreifen)
    _F('spalt', *zug((1.35, -4.3, .5), (.25, 0, .55), (1.0, -1.9, .34), (.1, 0, .32), 28, 3))
    # 8 dutuer: DU in seiner Zimmertuer, Blick den Flur hinunter nach hinten links
    _F('dutuer', *zug((.55, -6.9, 1.42), (1.5, -4.3, 1.12), (.85, -6.3, 1.38), (1.05, -3.2, 1.1), 27, 2), puppen=[P(DU, 1.6, -4.75)])
    # 9 mit: rueckwaerts vor DU her von seiner Tuer bis zu Nils' Tuer
    _F('mit', *zug((1.0, -1.9, 1.3), (1.15, -4.8, 1.05), (1.15, 1.35, 1.34), (.85, -1.4, 1.08), 27, 4), puppen=[P(DU, 1.0, -3.3)])
    # 10 kluft: Haken neben der Tuer, DU und Mama davor (Kap. 12)
    _F('kluft', *zug((2.95, .15, 1.45), (.25, .55, 1.25), (2.3, .3, 1.42), (.15, .62, 1.3), 28, 2), puppen=[P(DU, .85, .25), P(MAMA, .95, 1.15)], ohne=_r)
    # 11 wtuer: innen auf die Wohnungstuer zu (es klingelt)
    _F('wtuer', *zug((1.45, -5.3, 1.42), (1.0, -8.7, 1.15), (1.25, -6.3, 1.38), (1.03, -8.7, 1.18), 28, 2), puppen=[P(DU, .95, -7.9)])
    # 12 podest: draussen im Treppenhaus, DU mit dem Ruecken zur Tuer, Paketbote (Kap. 14)
    _F('podest', *zug((-.2, -11.25, 1.45), (1.35, -9.2, 1.2), (.35, -11.35, 1.42), (1.3, -9.2, 1.2), 27, 2), puppen=[P(DU, 1.0, -9.15), P(BOTE, 1.95, -9.75)])
    # 13 seite: DU (oder DU und Mama) im Profil, Fahrt quer an Tuer und Fotowand vorbei
    _F('seite', *zug((3.3, -2.6, 1.32), (.3, -2.0, 1.12), (3.3, -.5, 1.32), (.3, -.35, 1.14), 29, 3), puppen=[P(DU, .8, -1.0)], ohne=_r)
    # 14 kammer: DU mit dem Paket an der Abstellkammer (Kap. 15, letzte freie Tuer)
    _F('kammer', *zug((.2, -5.35, 1.4), (2.0, -7.15, 1.1), (.5, -5.95, 1.35), (2.05, -7.2, 1.12), 28, 2), puppen=[P(DU, 1.45, -7.2)])
    # 15 becker: Mama fragt bei Frau Becker (Kap. 15): Tuer rechts im Treppenhaus
    _F('becker', *zug((.35, -9.05, 1.5), (2.7, -9.9, 1.25), (.75, -9.15, 1.46), (2.75, -9.88, 1.28), 28, 2), puppen=[P(MAMA, 1.95, -10.1), P(BECKER, 2.95, -9.85)])
    # 16 opa: Mama vor OPAs Tuer, Besetzt! (Kap. 15)
    _F('opa', *zug((1.75, -9.0, 1.48), (.62, -11.4, 1.2), (1.5, -9.4, 1.45), (.62, -11.4, 1.24), 28, 2), puppen=[P(MAMA, .85, -10.65)])
if ANSICHT == 'n':                                                  # Teil B, Kap. 08 (nachts)
    # b_gesicht: vom Fenster her auf DU vor Nils' Tuer, dahinter kommt Mama den Flur herauf
    _F('b_gesicht', *zug((1.85, 1.0, 1.28), (.72, -1.0, 1.03), (1.55, .72, 1.24), (.68, -1.0, 1.05), 29, 2), puppen=[P(DU, .5, -.72), P(MAMA, 1.05, -1.85)], ohne=_h)
    # b_paar: quer durch den Flur, Mama links, DU und die Farbe rechts, ganze Koerper bis zu den Zehen
    _F('b_paar', *zug((3.35, -1.2, 1.12), (.55, -1.0, .86), (2.9, -1.1, 1.05), (.52, -.9, .86), 29, 2), puppen=[P(DU, .5, -.72), P(MAMA, .85, -1.8)], ohne=_r)
    # b_zehen: tief ueber den Dielen auf die nackten Fuesse, rechts kommt die Farbe unter der Tuer hervor
    _F('b_zehen', *zug((1.35, .28, .46), (.36, -.52, .09), (1.12, .1, .38), (.4, -.56, .09), 32, 2), puppen=[P(DU, .5, -.72)], ohne=_h)
if ANSICHT == 'a':
    # a_mama (Kap. 04): ueber DUs Schulter nah auf Mama, hinter ihr der Flur
    _F('a_mama', *zug((1.45, .62, 1.45), (.85, -1.45, 1.3), (1.3, .38, 1.44), (.88, -1.45, 1.34), 33, 2), puppen=[P(DU, .7, -.45), P(MAMA, .95, -1.5)])
# ---------- Teil A, Kapitel 03 und 05 ----------
if ANSICHT == 't':
    # a_zahn: rueckwaerts vor DU her, dann schraeg auf die Wohnzimmertuer (03, Zahnarzt)
    _F('a_zahn', *zug((1.35, -7.7, 1.42), (.8, -4.0, 1.06), (1.82, -6.75, 1.36), (.2, -4.85, 1.06), 28, 3), puppen=[P(DU, .75, -5.1)])
if ANSICHT in ('t', 'a'):
    # a_gegen: wie gegen, aber naeher und mit Blick auf alle Tueren (03: Ringe morgens, drei freie abends)
    _F('a_gegen', *zug((1.5, -.35, 1.5), (.98, -6, 1.02), (1.3, -1.3, 1.42), (1.0, -7, 1.05), 24, 3), puppen=[P(DU, 1.0, -3.6)])
if ANSICHT == 'n':                                                  # Teil B, Kap. 08, Nachbesserung
    # b_tapp: DU von hinten auf dem Weg zum Lichtstreifen, ganz im Bild vom Haar bis zu den Fersen
    _F('b_tapp', *zug((1.25, -4.6, .95), (.62, -1.0, .80), (1.18, -4.3, .9), (.56, -1.0, .80), 28, 2), puppen=[P(DU, .85, -1.7)])
    # b_paar2: wie b_paar, weiter weg, damit Mamas Dutt und die Farbe zugleich Platz haben, endet etwas naeher bei DUs Fuss
    _F('b_paar2', *zug((3.85, -1.28, 1.12), (.55, -1.08, .84), (3.5, -1.1, 1.0), (.52, -.95, .80), 29, 2), puppen=[P(DU, .42, -.77), P(MAMA, .66, -1.92)], ohne=_r)
if ANSICHT == 'a':
    # b_vorbei (Kap. 11): weiter weg als `seite`, DU im Profil ganz im Bild, rechts Nils' Tuer mit dem Lichtstreifen (E11_ZU=bad,kammer,wohnung,du)
    _F('b_vorbei', *zug((3.95, -2.0, 1.2), (.3, -1.75, .92), (3.85, -.65, 1.18), (.3, -.5, .92), 26, 3), puppen=[P(DU, .85, -.8)], ohne=_r)
