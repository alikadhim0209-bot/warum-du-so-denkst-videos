"""Kamerafahrten Kueche im November, Folge 8. t = heller Tag, a = Abendrot."""
from e8_g2hilfe import F, DU, EDDA
_du, _papa, _mama, _links = (1.05, .6, 0, 1.70, -20, DU[1], .47), (2.85, .7, 0, 1.85, 180, '#d99a3a', .47), (.12, 1.35, 0, 1.72, -60, '#c94a6a'), (1.05, .6, 0, 1.72, -10, '#c94a6a', .47)
_beck, _opa, _geige = (-.45, 1.35, 0, 1.68, -60, '#8a5fd0'), (-2.6, .6, 0, 1.70, -50, '#7a8a5a', .45), (-.85, 5.6, .5, 1.75, -90, '#d9a52e', 0)
_TI = [((1.2, -2.8, 1.45), (1.9, .65, 1.0), 28), ((1.6, -2.8, 1.45), (1.9, .65, 1.0), 28)]
_NA = [((2.05, -.75, 1.16), (1.12, .62, 1.06), 28)]
_E4 = [((1.95, -.75, 1.18), (2.8, .62, 1.14), 27)]   # e2k4 und e2k8 wie in kueche a (Kuerzel KUALT), aber derselbe leere Tisch und dasselbe Licht
if ANSICHT == 't':
    F('e8_kueche', {
        't_tisch': (_TI, [_du, _papa, _mama, _geige]),
        't_ganz': ([((.6, -3.1, 1.6), (-.3, 1.0, 1.0), 24), ((.5, -2.8, 1.58), (-.3, 1.0, 1.0), 24)], [_du, _papa, _mama, _opa]),
        't_becker': ([((.7, -1.4, 1.4), (-.5, 1.4, 1.15), 28), ((.5, -1.3, 1.4), (-.5, 1.4, 1.15), 28)], [_beck]),
        't_du': (_NA, [_du, _geige]),
        't_e8a_weich': ([((.35, -2.75, 1.4), (.2, 1.2, .95), 28), ((.15, -2.65, 1.4), (.2, 1.2, .95), 28)], [_beck, _du]),   # Teil A, 02 Z15: Mama wird neben Becker langsam, Fuesse im Bild
        't_e8a_du': ([((2.12, -1.4, 1.3), (1.07, .6, 1.2), 28), ((2.05, -1.25, 1.3), (1.07, .6, 1.2), 28)], [_du]),   # Teil A, 02 Z14: DU mit Papierhut ganz im Bild
        't_e2k4': (_E4, [_papa]),
        't_e2k8': ([((1.2, -.45, 1.2), (1.98, .62, .8), 36)], []),
        't_fenster': ([((.7, .15, 1.8), (.1, 2.6, 1.62), 34)], [_geige]),
    })
else:
    F('e8_kueche', {'a_tisch': (_TI, [_links, _papa]), 'a_mama': (_NA, [_links]), 'a_e2k4': (_E4, [_papa])})
