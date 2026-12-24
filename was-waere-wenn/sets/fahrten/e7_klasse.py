"""Kamerafahrten Klasse mit offenem Fenster und Schulfassade (Folge 7), Kapitel 01, 05, 07, 18. Alle Fahrten als Entwurf gerechnet und mit Testpuppen angesehen.

SHOT:  S(1, 'e7_klasse_a', { fahrt: 'e7_klasse_tafel' }, k => { k.weg([0, 1, 'lin']); ... })
BAUEN: python3 sets/e7_klasse.py --view a --fahrt fenster,tafel,wanne     und     --view b --fahrt busch,fass,oben      (ohne --final = Entwurf)
ACHTUNG: zwei Ansichten mit EIGENEN Koordinaten. a = Raum innen, b = dieselbe Schule von aussen.

ANSICHT a (Blick zur Tafel, +y), Fenster in der linken Wand x -3.7, Loch y -.175..1.175, z 1.3..2.7, draussen zweiter Stock
  tafel     Tafel mit "3/4 + 1/8 = ?", offenes Fenster links im Bild. BRANDT [-.5, 2.5]
  fenster   offenes Fenster halbnah. BRANDT [-2.55, .5] (verdeckt das rechte Drittel des Lochs, fuer viele fliegende Dinge lieber [-2.5, 1.3])
  wanne     freie Flaeche vor der Tafel, Wanne [.3, .8], JULE daneben [1.35, 1.2]
  Buecher fliegen (0, 0, 1) -> (-4.4, .5, 1.6)
ANSICHT b (Fassade y 3, Schatten auf Gras)
  fass      Fassade ganz, 0,6 m nach rechts, offenes Fenster oben Mitte
  busch     Gebuesch (x -2..2, y 2, 1,2 m hoch) und Wiese fuer die Matten: x -1.6..1.6, y .4..1.4. BRANDT [0, .9], JULE [1.5, .7]
  oben      in Fensterhoehe, Loch x -1..1, z 6.7..8.1. Zwoelf Gesichter: vier je Reihe, x -.75 + .5 je Kopf, y 3.2 / 3.65 / 4.1, Kinn z 6.75 / 6.97 / 7.19
"""
_B, _D, _J = '#8a6a4a', '#1f9d8f', '#3fb8c4'
_S = 'e7_klasse'
if ANSICHT == 'a':
    Q(_S, 'tafel', ((1.55, -1.9, 1.5), (-1.3, 2.4, 1.32), 26), ((1.38, -1.66, 1.48), (-1.3, 2.4, 1.33), 26), puppen=[(-.5, 2.5, 0, 1.8, _B, 'steh')])
    Q(_S, 'fenster', ((.3, -1.2, 1.45), (-3.5, .6, 1.4), 28), ((.12, -1.1, 1.46), (-3.5, .58, 1.45), 28), puppen=[(-2.55, .5, 0, 1.8, _B, 'steh')])
    Q(_S, 'wanne', ((-1.9, -2.0, 1.45), (.2, 1.0, .8), 28), ((-1.65, -1.95, 1.42), (.25, 1.0, .82), 28), puppen=[(.3, .8, .25, .95, _D, 'kopf'), (1.35, 1.2, 0, 1.56, _J, 'steh')])
    # Folge 7 Teil A: nah am offenen Fenster; tief ueber den vorderen Tisch zum Fenster (Buch gross im Vordergrund)
    Q(_S, 'e7a_fnah', ((-1.35, -.55, 1.5), (-3.7, .55, 1.92), 28), ((-1.55, -.42, 1.52), (-3.7, .55, 1.92), 28), puppen=[(-2.55, .5, 0, 1.8, _B, 'steh')])
    Q(_S, 'e7a_buch', ((-1.05, -2.15, 1.32), (-3.0, .1, 1.14), 27), ((-1.2, -2.0, 1.34), (-3.05, .15, 1.3), 27), puppen=[(-2.55, .5, 0, 1.8, _B, 'steh')])
if ANSICHT == 'b':
    _k = [(-.75 + (i % 4) * .5 + (.12 if i // 4 == 1 else 0), 3.2 + i // 4 * .45, 6.75 + (i // 4) * .22, .72, '#fff', 'kopf') for i in range(12)]
    Q(_S, 'fass', ((-5.5, -8.5, 1.6), (0, 3, 4.3), 24), ((-4.9, -8.6, 1.58), (0, 3, 4.3), 24), puppen=[(0, .9, 0, 1.8, _B, 'steh')])
    Q(_S, 'busch', ((-1.8, -3.4, 1.25), (.1, 1.6, .7), 28), ((-1.4, -3.4, 1.23), (.12, 1.6, .72), 28), puppen=[(0, .9, 0, 1.8, _B, 'sitz'), (1.5, .7, 0, 1.56, _J, 'steh')])
    Q(_S, 'oben', ((2.4, -1.9, 7.9), (-.1, 3, 7.3), 30), ((2.15, -1.75, 7.88), (-.1, 3, 7.32), 30), puppen=_k)
    # Folge 7 Teil A: naeher an Brandt (statt k.cam 1.65 / 1.35) und an die Koepfe (statt k.cam 1.5)
    Q(_S, 'e7a_brandt', ((-1.75, -3.4, 1.25), (.06, 1.6, .8), 45), ((-1.5, -3.4, 1.24), (.06, 1.6, .8), 45), puppen=[(0, .9, 0, 1.8, _B, 'sitz')])
    Q(_S, 'e7a_koepfe', ((2.4, -1.9, 7.9), (-.02, 3, 7.34), 44), ((2.2, -1.8, 7.88), (-.02, 3, 7.34), 44), puppen=_k)
