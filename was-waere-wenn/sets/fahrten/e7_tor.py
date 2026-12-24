"""Fahrten am Gartentor und am roten Kasten, Folge 7. Ansicht a = Tag (t_), b = Daemmerung (d_), c = Abendrot (a_). Diese Kopfzeilen gelten vor der Tabelle in ep07-zeitung/REGIE.md.
Aufruf: python3 sets/e7_tor.py --view b --fahrt d_nah,d_tot
Gehweg z .14. Kasten (.55, 4.72): Schlitz x .39...71, y 4.585, z 1.075..1.225 (OHNE Klappe, die kommt als 2D, Mitte (.55, 4.58, 1.16)), Schloss (.658, 4.57, .95).
Standorte, mit Testfiguren geprueft (so verdeckt niemand den Kasten):
  am Kasten, links davon      (-.2, 4.2, .14) blick 15       (Plan: (.35, 4.05), stand genau vor dem Kasten)
  zweite Person, rechts davon (1.3, 4.15, .14) blick 165     (gilt auch fuer das Gespraech in prof, profr und gegen)
  Rad am Zaun (-1.45, 4.55), Tasche (.1, 4.35), Fleck (-.45, 4.15), DU im Fenster (-1.1, 7.95, 2.75) blick -90
  d_stube: im Wohnzimmer hinter dem Fenster (-1.35, 7.95, .3) blick -90, draussen im Garten davor (-.75, 6.6, 0)
Abweichungen vom Plan: nah, prof, profr, gegen und stube haben andere Kamerapunkte (siehe unten), weil dort Kasten, Pfosten oder Zaun verdeckten. Torpfosten nur 1,0 m hoch."""
from e7_g2hilfe import fahrten
_J, _D, _Z = '#2fb5a8', '#1f7f78', .14
_eins = [(-.2, 4.2, _Z, 1.56, 15, _J)]
_zwei = _eins + [(1.3, 4.15, _Z, 1.7, 165, _D)]
_TOT = ([((-.9, -1.6, 1.5), (.5, 5, 1.9), 27), ((-.4, -1.7, 1.5), (.5, 5, 1.9), 27)], _eins + [(-1.1, 7.95, 2.75, 1.7, -90, _D)])
_NAH = ([((.75, 2.3, 1.42), (.38, 4.7, 1.12), 33)], _zwei)
_PROF = ([((-1.05, 1.5, 1.42), (.6, 4.2, 1.1), 30), ((-.85, 1.7, 1.42), (.6, 4.2, 1.1), 30)], _zwei)
_PROFR = ([((2.35, 1.5, 1.42), (.5, 4.2, 1.1), 30), ((2.15, 1.7, 1.42), (.5, 4.2, 1.1), 30)], _zwei)
_GEGEN = ([((.95, 6.5, 1.82), (.5, 4.1, 1.15), 27), ((.92, 6.3, 1.8), (.5, 4.1, 1.15), 27)], _zwei)
_BODEN = ([((.75, 2.6, 1.55), (-.35, 4.3, .25), 31)], [(-.45, 4.15, _Z, .2, 90, '#ffffff'), (.1, 4.35, _Z, .35, 90, '#e8b050'), (-1.45, 4.55, _Z, .8, 90, '#7fb0e0')])
F = {
    'a': {'t_tot': _TOT, 't_nah': _NAH, 't_prof': _PROF, 't_gegen': _GEGEN, 't_boden': _BODEN,
          'e7c_weit': ([((-1.0, .3, 2.05), (.2, 4.1, .78), 30), ((-.85, .45, 2.03), (.2, 4.1, .78), 30)], _zwei)},  # Teil C, Kapitel 14: DU am Fussende des hellen Flecks, beide im Bild
    'b': {'d_tot': _TOT, 'd_nah': _NAH, 'd_prof': _PROF, 'd_profr': _PROFR, 'd_gegen': _GEGEN, 'd_boden': _BODEN,
          'd_hoch': ([((.9, 2.9, 1.0), (-.4, 7.4, 4.1), 27), ((.8, 3.0, 1.0), (-.4, 7.4, 4.1), 27)], [(-.2, 4.2, _Z, 1.56, 110, _J)]),
          'd_stube': ([((-.35, 3.75, 1.78), (-1.1, 7.4, 1.35), 31), ((-.45, 3.95, 1.78), (-1.1, 7.4, 1.35), 31)], [(-.75, 6.6, 0, 1.56, 110, _J), (-1.35, 7.95, .3, 1.56, -90, _J)])},
    'c': {'a_nah': _NAH, 'a_prof': _PROF, 'a_gegen': _GEGEN,
          'e7a_jule': ([((1.0, 2.35, 1.5), (-.22, 4.3, 1.27), 34), ((.82, 2.5, 1.49), (-.22, 4.3, 1.27), 34)], _eins),   # Teil A, Kapitel 03: Jule allein, nah
          'e7a_du': ([((.1, 2.3, 1.5), (1.32, 4.2, 1.36), 34), ((.25, 2.45, 1.5), (1.32, 4.2, 1.36), 34)], [(1.3, 4.15, _Z, 1.7, 165, _D)])},   # DU allein, nah
}
fahrten('e7_tor', F[ANSICHT])
