"""Fahrten der Strasse, Folge 7. Ansicht a = Tag (t_), b = Daemmerung (d_), c = Abendrot (a_). Diese Kopfzeilen gelten vor der Tabelle in ep07-zeitung/REGIE.md.
Aufruf: python3 sets/e7_strasse.py --view a --fahrt t_tonne,t_tot    (b: d_..., c: a_...)
Boden: Gehweg z .14, Fahrbahn z 0. Alle Standorte mit Testfiguren geprueft:
  am Kasten 40 (-.2, 4.2, .14) blick 15, Gegenueber (1.3, 4.15, .14) blick 165; Rad (-1.45, 4.55, .14)
  t_lang: zwei auf dem Gehweg (-.6, 4.2), (.2, 3.5) blick 0; entgegen (8, 3.9) blick 180
  t_rueck: (7.6, 3.9) blick 180 (nah), (-.2, 4.2) blick 15 (fern)
  t_drueb: vor Nummer 1 (.25, -4.35, .14) blick -80; auf der Fahrbahn (-.6, .4, 0) blick 90
  t_tonne: neben der Tonne (4.05, 3.9, .14) blick 20; Deckel gruen (4.6, 4.42), blau (5.2, 4.42), Oberkante z 1.1
  t_ampel: Hund (2.2, 3.4, .14), Knopf und Mast (3.0, 3.2), Fahrbahn (3.6, 2.4, 0)
  t_garage: Flachdach (-3.9, 7.1, 2.5) blick -80
  d_kasten: am Kasten 38 (9, 4.72): rechts davon (9.75, 4.25) blick 165, links im Anschnitt (8.1, 4.3) blick 10; Klappe des Kastens z 1.16
  d_renn: Laeufer auf y 3.6, x 16 -> 4 blick 180; d_reihe: je einer vor jedem Kasten, x 5.6 + 3.2 i, y 4.1, blick -90
Abweichungen vom Plan: Der Turm steht am Ende der Strasse (66, -1.5), Uhr (62.22, -1.5, 14.18), r 1.43, schaut nach -x (bei (34, 14) verdecken ihn die Reihenhaeuser).
  d_turm daher (38, 1.4, 2.2) -> Uhr mit 85 mm. DUs Fenster (-1.1, 7.5, 4.2), Fuesse dahinter (-1.1, 7.95, 2.75). Wohnzimmerfenster (-1.1, 7.5, 1.65), Fuesse dahinter z .3.
  Tonnen 15 cm weiter links, Strassenschild und Laterne links der Garage, Gartentor steht offen."""
from e7_g2hilfe import fahrten
_J, _D, _Z = '#2fb5a8', '#1f7f78', .14
_reihe = [(5.6 + 3.2 * _i, 4.1, _Z, (1.7, 1.55, 1.85)[_i % 3], -90, ('#c9a0d8', '#e8b050', '#7fb0e0')[_i % 3]) for _i in range(16)]
_LANG = ([((-4.5, 3.9, 1.5), (8, 3.9, 1.3), 28), ((-3.1, 3.9, 1.5), (9.4, 3.9, 1.3), 28)], [(-.6, 4.2, _Z, 1.56, 0, _J), (.2, 3.5, _Z, 1.7, 0, _D), (8, 3.9, _Z, 1.95, 180, '#8a6a4a')])
_RUECK = ([((12, 3.6, 1.45), (0, 4.0, 1.15), 28), ((10.8, 3.6, 1.45), (0, 4.0, 1.15), 28)], [(7.6, 3.9, _Z, 1.95, 180, '#8a6a4a'), (-.2, 4.2, _Z, 1.56, 15, _J)])
_DRUEB = ([((1.2, 3.9, 1.6), (-.5, -5.2, 1.3), 28), ((.8, 3.6, 1.58), (-.5, -5.2, 1.3), 28)], [(.25, -4.35, _Z, 1.7, -80, _D), (-.6, .4, 0, 1.55, 90, _J)])
_TOT = ([((6.6, -8.4, 4.3), (.1, .5, .95), 28), ((5.6, -8.7, 4.15), (.1, .5, .95), 28)], [(-.2, 4.2, _Z, 1.56, 15, _J), (-1.2, .6, 0, 1.7, -40, _D)])
F = {
    'a': {'t_tot': _TOT, 't_lang': _LANG, 't_rueck': _RUECK, 't_drueb': _DRUEB,
          't_tonne': ([((3.1, .9, 1.4), (5.0, 4.5, .9), 29), ((3.35, 1.15, 1.38), (5.0, 4.5, .9), 29)], [(4.05, 3.9, _Z, 1.85, 20, '#c0563a')]),
          't_ampel': ([((-.6, 1.1, .7), (2.9, 3.0, 1.2), 26), ((-.3, 1.2, .7), (2.95, 3.0, 1.2), 26)], [(2.2, 3.4, _Z, .4, 0, '#d98a3a'), (1.6, 3.5, _Z, .4, 0, '#d98a3a'), (3.6, 2.4, 0, 1.56, 180, _J)]),
          't_haus': ([((-1.3, -3.6, .95), (.7, 7.5, 3.0), 25), ((-.7, -3.7, .95), (.7, 7.5, 3.0), 25)], [(-.2, 4.2, _Z, 1.56, 15, _J)]),
          't_garage': ([((-2.2, .2, 1.4), (-3.9, 6.5, 2.4), 29)], [(-3.9, 7.1, 2.5, 1.65, -80, '#8a6a4a')])},
    'b': {'d_tot': _TOT, 'd_lang': _LANG, 'd_rueck': _RUECK, 'd_drueb': _DRUEB,
          'd_kasten': ([((7.8, 2.4, 1.4), (9.0, 4.7, 1.12), 30), ((8.0, 2.35, 1.4), (9.0, 4.7, 1.12), 30)], [(9.75, 4.25, _Z, 1.7, 165, _D), (8.1, 4.3, _Z, 1.95, 10, '#8a6a4a')]),
          'd_renn': ([((17, .7, 1.3), (16, 4.4, 1.05), 28), ((11, .7, 1.3), (10, 4.4, 1.05), 28), ((5, .7, 1.3), (4, 4.4, 1.05), 28)], [(16, 3.6, _Z, 1.7, 180, _D), (10, 3.6, _Z, 1.7, 180, _D), (4, 3.6, _Z, 1.7, 180, _D)]),
          'd_reihe': ([((3.2, 2.3, 1.85), (14, 4.5, 1.0), 27), ((3.7, 2.3, 1.83), (14, 4.5, 1.0), 27)], _reihe),
          'd_turm': ([((38, 1.4, 2.2), UHR['pos'], 85)], [])},
    'c': {'a_tot': _TOT, 'a_lang': _LANG, 'a_drueb': _DRUEB,
          'e7a_turm': ([((38, 1.4, 2.2), UHR['pos'], 85)], []),   # Teil A, Kapitel 03: Turmuhr im Abendrot (steht)
          'e7a_runde': ([((-6.2, -.5, 6.4), (14, 0, .4), 28), ((-5.4, -.5, 6.2), (14, 0, .4), 28)], [(1, 3.9, _Z, 1.56, 180, _J)])},   # Teil A, Kapitel 03: beide Strassenseiten von oben
}
if NAME == 'e7_strasse':
    fahrten('e7_strasse', F[ANSICHT])
# Teil D: dieselbe Strecke wie d_renn, aber alle 1,5 m eine Stuetze (d_renn hat zwischen seinen drei Stuetzen Loecher)
if NAME == 'e7_strasse' and ANSICHT == 'b':
    fahrten('e7_strasse', {'d_e7d_renn': ([((17 - 1.5 * _i, .7, 1.3), (16 - 1.5 * _i, 4.4, 1.05), 28) for _i in range(9)], [])})
# Teil D: t_lang und d_lang mit fuenf Stuetzen und mehr Flicken (gleicher Weg), damit die Fahrt in der Mitte keine Luecken hat
if NAME == 'e7_strasse' and ANSICHT in 'ab':
    fahrten('e7_strasse', {('t' if ANSICHT == 'a' else 'd') + '_e7d_lang': ([((-4.5 + .35 * _i, 3.9, 1.5), (8 + .35 * _i, 3.9, 1.3), 28) for _i in range(5)], [], {'flicken': 6})})
