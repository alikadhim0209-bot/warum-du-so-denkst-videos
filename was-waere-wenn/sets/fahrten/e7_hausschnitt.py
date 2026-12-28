"""Kamerafahrten Puppenhaus-Schnitt bei Nacht (Folge 7), Kapitel 13. Alle Fahrten als Entwurf gerechnet und mit Testpuppen angesehen.

SHOT:  S(1, 'e7_hausschnitt_a', { fahrt: 'e7_hausschnitt_zug' }, k => { k.weg([0, 1, 'lin']); ... })      wand steht: k.weg(.5)
BAUEN: python3 sets/e7_hausschnitt.py --view a --fahrt du,tot,wand,zug      (ohne --final = Entwurf)

  du     DUs Zimmer halbnah. PAPA [1.75, .5]
  zug    vier Stuetzen, nach rechts an allen Zimmern entlang: beginnt nah bei DU, faehrt fuer beide Stockwerke zurueck und endet nah bei KRANZ und Hundekorb (x 15.9)
  tot    ganz draussen: links Feld und Mond, rechts Haus an Haus
  wand   STEHT. DU nah am Kissen, Sternchentapete links und hinten

DU liegt [.55, .34, z .5], Kopf vorn auf dem Kissen, Koerper ist als gewoelbte Decke gebaut (nur der KOPF als Figur noetig), blick 180 = zur Aussenwand
Stehplaetze unten (z 0), je Zimmer eine Person, blick 180: siehe STEHER (PAPA, Mama, Opa, POLIZIST, BRANDT, Baecker, KRANZ [15.95, .5], dann Nachbarn)
Stehplaetze oben (z 2.5): siehe OBENAUF | HUND steht neben seinem Korb [17.15, .4], Korb [16.62, .42]
Zimmer: Breite 2,4 m, Tiefe y 0..2, Haeuser ab x 0 (drei Zimmer), 7.5, 12.6, 17.7, 22.8 (je zwei). Lampe an: Opa, KRANZ, oben Zimmer 4 und 9
"""
_D, _P = '#1f9d8f', '#7f93c8'
_S = 'e7_hausschnitt'
STEHER = [(1.75, .5), (3.85, .5), (6.5, .7), (9.2, .7), (11.35, .5), (14.3, .7), (15.95, .5), (19.4, .7), (21.55, .5), (24.5, .7), (26.65, .5)]     # unten, x je Zimmer
OBENAUF = [(1.45, .5), (4.1, .7), (6.25, .5), (9.2, .7), (11.6, .7), (14.05, .5), (16.7, .7), (19.15, .5), (21.8, .7), (24.25, .5), (26.9, .7)]
if ANSICHT == 'a':
    _k = (.55, .34, .5, .7, '#fff', 'kopf')
    _v = [_k] + [(x, y, 0, 1.75, _P, 'steh') for x, y in STEHER] + [(x, y, 2.5, 1.7, _P, 'steh') for x, y in OBENAUF]
    Q(_S, 'du', ((.4, -3.2, 1.45), (1.0, .7, .85), 30), ((.52, -2.95, 1.42), (.95, .7, .86), 30), puppen=[_k, (1.75, .5, 0, 1.8, _P, 'steh')])
    Q(_S, 'zug', ((1.2, -4.6, 1.5), (1.2, 1, 1.2), 28), ((5.6, -6.9, 2.4), (5.6, 1, 2.3), 28), ((11.0, -6.9, 2.4), (11.0, 1, 2.3), 28), ((15.9, -4.3, 1.45), (15.9, 1, 1.15), 28), puppen=_v, flicken=9,
      reserve=[dict(pos=p, ziel=(p[0], 1, z), linse=28) for p, z in (((3.4, -5.75, 1.95), 1.75), ((4.6, -6.4, 2.2), 2.05), ((12.2, -6.25, 2.15), 2.0), ((13.6, -5.6, 1.9), 1.7))])  # Zwischenstuetzen gegen Loecher (Teil C)
    Q(_S, 'tot', ((5.5, -13, 3.6), (6.5, 1, 2.4), 25), ((5.1, -13.4, 3.7), (6.3, 1, 2.45), 25), puppen=_v)
    Q(_S, 'wand', ((.62, -1.3, 1.12), (.42, .8, .74), 32), puppen=[_k])
