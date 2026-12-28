"""Fahrten auf dem Marktplatz, Folge 7. Ansicht a = Tag (t_), b = Abend (a_), c = Kegelbahn (k_). Diese Kopfzeilen gelten vor der Tabelle in ep07-zeitung/REGIE.md.
Aufruf: python3 sets/e7_markt.py --view b --fahrt a_rede,a_tot
Standorte, mit Testfiguren geprueft:
  a: POLIZIST (-7.9, -1.4, 0) blick 0, DU (-6.3, -1.4, 0) blick 180, Pultplatte z 1.0
  b: DU am Mikrofon (0, 3.8, .47) blick -90 (Buehnenmitte ist 8 cm tiefer, Rand z .55; Mikrofonkapsel z 1.74); Menge x -3.2..3.6, y 4.75 und 5.5, z .5; dahinter auf dem Pflaster y 7.1..7.3, z 0; JULE ganz hinten (-3.5, 7.1, 0) blick -60
     am Brunnen (1.5, -2.0, 0) blick 180; auf dem First (-16.2, -1.2, 8.62) und (-16.2, -2.2, 8.62), blick -40 und -20 (stehend geprueft, sitzend nicht; Laufsteg 70 cm breit)
  c: Kegler (-.4, -5.4, .06) blick 90; Zuschauer (1.0, -3.2, 0), (-1.9, -2.6, 0); vor der Tuer (-2.6, -8.3, 0) blick 50, daneben (-.4, -8.0, 0) blick 150
Abweichungen vom Plan: a_tot kommt von vorn rechts (7.2, -7.2, 2.8), damit Rathausdach, Brunnen, Buehne und Turm zusammen im Bild sind; a_dach steht auf Dachhoehe (-11, -4.6, 9.0); t_poli und t_du stehen 1 m weiter weg, sonst fuellt der Hinterkopf das halbe Bild.
  Zusaetzlich k_tuerauf: wie k_tuer, die Tuer im Rahmen steht aber offen (bei k_tuer zu, bei k_tief und k_quer offen)."""
from e7_g2hilfe import fahrten
_J, _D, _P, _O = '#2fb5a8', '#1f7f78', '#3f5f9a', '#8a6a4a'
_N, _S, _OS, _W = -34, 146, -70, 60                                          # Sonne je Blickrichtung, immer schraeg von hinten (wie sets/fahrten/obernicken.py)
_pult = [(-7.9, -1.4, 0, 1.8, 0, _P), (-6.3, -1.4, 0, 1.7, 180, _D)]
_menge = [(x_, y_, .5, 1.4 + (i_ * 37 % 5) * .1, -90, ('#c9a0d8', '#e8b050', '#7fb0e0', '#e0806a')[i_ % 4]) for i_, (x_, y_) in enumerate([(-3.2 + 1.05 * a_ + .4 * (b_ % 2), 4.75 + b_ * .75) for b_ in range(2) for a_ in range(7)])]
_dahinter = [(-3.5, 7.1, 0, 1.56, -60, _J), (-2.2, 7.2, 0, 1.7, -90, '#e0806a'), (-.8, 7.3, 0, 1.7, -90, '#7fb0e0'), (1.4, 7.2, 0, 1.6, -90, '#c9a0d8')]
_du = [(0, 3.8, .47, 1.7, -90, _D)]


def _v(el, rz, tuer=None):
    def f():
        licht(el, rz)
        if tuer is not None:
            tuer_auf(tuer)
    return {'vorher': f}


F = {
    'a': {'t_platz': ([((-1.5, -6.0, 1.6), (-7.5, -1.2, 1.6), 26), ((-1.9, -5.7, 1.6), (-7.7, -1.2, 1.6), 26)], _pult, _v(46, _W)),
          't_amt': ([((-6.9, -5.0, 1.45), (-7.1, -1.4, 1.15), 31), ((-6.75, -4.7, 1.45), (-7.1, -1.4, 1.15), 31)], _pult, _v(64, _N)),
          't_poli': ([((-4.7, -3.0, 1.65), (-7.45, -1.2, 1.3), 31), ((-4.85, -3.1, 1.65), (-7.45, -1.2, 1.3), 31)], _pult, _v(46, _W)),
          't_du': ([((-9.4, -3.0, 1.65), (-6.7, -1.2, 1.25), 31), ((-9.25, -3.1, 1.65), (-6.7, -1.2, 1.25), 31)], _pult, _v(58, _OS))},
    'b': {'a_tot': ([((7.2, -7.2, 2.8), (-4.6, 2.4, 3.2), 25), ((6.5, -7.6, 2.75), (-4.6, 2.4, 3.2), 25)], _du + _menge + _dahinter + [(-16.2, -1.2, 8.62, 1.65, -30, _O)], _v(46, _N)),
          'a_rede': ([((-1.7, .9, 1.75), (.1, 3.9, 1.8), 30), ((-1.45, .95, 1.75), (.1, 3.9, 1.78), 30)], _du + _menge, _v(46, _N)),
          'a_ueber': ([((.95, 5.9, 2.5), (-.1, -2.6, .6), 27), ((.75, 5.75, 2.45), (-.1, -2.6, .6), 27)], _du, _v(46, _S)),
          'a_hinten': ([((-1.6, 4.1, 2.2), (-3.6, 7.3, 1.6), 30), ((-1.75, 4.3, 2.15), (-3.6, 7.3, 1.55), 30)], _dahinter, _v(46, _N)),
          'a_brunnen': ([((1.9, -5.4, 1.4), (0, 2.9, 1.5), 29), ((1.6, -5.2, 1.4), (0, 2.9, 1.5), 29)], _du + _menge + [(1.5, -2.0, 0, 1.7, 180, _D)], _v(46, _N)),
          'a_dach': ([((-11.0, -4.6, 9.0), (-16.2, -1.5, 9.35), 30), ((-11.4, -4.3, 9.05), (-16.2, -1.5, 9.35), 30)], [(-16.2, -1.2, 8.62, 1.65, -40, _O), (-16.2, -2.2, 8.62, 1.56, -20, _J)], _v(46, _W))},
    'c': {'k_tief': ([((.5, -8.8, .5), (0, 3, .6), 26), ((.35, -8.3, .5), (0, 3, .6), 26)], [(-.4, -5.4, .06, 1.65, 90, _O)], _v(64, _N, 95)),
          'k_quer': ([((5.2, -4.6, 1.5), (0, -1.8, .9), 27), ((4.9, -4.9, 1.5), (0, -2.0, .9), 27)], [(-.2, -4.4, .06, 1.65, 60, _O), (1.0, -3.2, 0, 1.56, 200, _J), (-1.9, -2.6, 0, 1.7, -30, _D)], _v(46, _W, 95)),
          'k_tuer': ([((-4.7, -10.5, 1.45), (-1.6, -6.8, 1.42), 24), ((-4.45, -10.3, 1.45), (-1.6, -6.8, 1.42), 24)], [(-2.6, -8.3, 0, 1.65, 50, _O), (-.4, -8.0, 0, 1.56, 150, _J)], _v(64, _N, 0)),
          'k_tuerauf': ([((-4.7, -10.5, 1.45), (-1.6, -6.8, 1.42), 24), ((-4.45, -10.3, 1.45), (-1.6, -6.8, 1.42), 24)], [(-2.6, -8.3, 0, 1.65, 50, _O)], _v(64, _N, 95))},
}
fahrten('e7_markt', F[ANSICHT])
