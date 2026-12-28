"""Kamerafahrten Druckhaus aussen am Abend (Folge 7), Kapitel 13, 17, 18, 20, 21. Alle Fahrten als Entwurf gerechnet und mit Testpuppen angesehen.

SHOT:  S(1, 'e7_druckhaus_a', { fahrt: 'e7_druckhaus_tot' }, k => { k.weg([0, 1, 'lin']); ... })      stehend: k.weg(.5)
BAUEN: python3 sets/e7_druckhaus.py --view a --fahrt bank,schlitz,tot     und     --view b --fahrt duvorn,volk      (ohne --final = Entwurf)
Beide Ansichten: DIESELBEN Koordinaten. Bei b steht die Kamera an der Fassade (die ist dort ausgeblendet) und schaut auf die Strasse, -y.

ANSICHT a (Blick auf die Fassade, y 2.2)
  tot      Totale mit Tuer, Fenster, Schlitz, Bank, 0,7 m nach rechts. DU am Schlitz [.3, 1.45], blick 90, OPA sitzt [2.1, 1.7]
  schlitz  STEHT. Schlitz nah, links daneben das leuchtende Fenster mit Platz fuer BLEI [-.45, 3.0], z 0. Hand kommt von unten rechts
  bank     Bank halbnah. OPA sitzt [2.0, 1.7], DU daneben [2.95, 1.7] (Rand der Bank) oder steht [1.2, .9]
ANSICHT b (Blick auf die Strasse)
  volk     DU gross von vorn [.3, 1.45], dahinter alle: Menge y -4.5..-.6, x -3.4..3.4
  duvorn   DU nah [.55, 1.1], Menge unscharf (weich)
  JULEs Hand hinten [-2.4, -4.4]

Schlitz [.55, 2.14], z 1.2 | gelber Rasterzettel darueber z 1.55 | Fensterloch x -1.0...12, z .95..2.08 | Bank Sitz z .45 | Tuer x -1.72 | Laterne [3.75, .9]
"""
_B, _D, _J, _O = '#6b7a94', '#1f9d8f', '#3fb8c4', '#8a6a4a'
_S = 'e7_druckhaus'
if ANSICHT == 'a':
    Q(_S, 'tot', ((-2.2, -3.4, 1.5), (.6, 2, 1.25), 27), ((-1.5, -3.5, 1.5), (.6, 2, 1.25), 27), puppen=[(.3, 1.45, 0, 1.7, _D, 'steh'), (2.1, 1.7, 0, 1.6, _O, 'sitz')])
    Q(_S, 'schlitz', ((-.1, .3, 1.42), (.28, 2.2, 1.24), 32), puppen=[(-.45, 3.0, 0, 1.55, _B, 'steh')])
    Q(_S, 'bank', ((.9, -.8, 1.2), (2.3, 1.75, .85), 30), ((1.12, -.75, 1.18), (2.3, 1.75, .87), 30), puppen=[(2.0, 1.7, 0, 1.6, _O, 'sitz'), (2.95, 1.7, 0, 1.7, _D, 'sitz')])
if ANSICHT == 'b':
    _r = random.Random(4)
    _M = [(-3.4 + i % 7 * 1.05 + (i // 7 % 2) * .5, -.6 - i // 7 * 1.3, 0, _r.uniform(1.55, 1.9), _r.choice(('#d9573f', '#4f9bc4', '#f2b632', '#5fae5a', '#8a6fb0')), 'steh') for i in range(21)]
    Q(_S, 'volk', ((.9, 3.0, 1.8), (-.2, -3.5, 1.15), 26), ((.75, 2.9, 1.78), (-.2, -3.5, 1.17), 26), puppen=[(.3, 1.45, 0, 1.7, _D, 'steh')] + _M)
    Q(_S, 'duvorn', ((.2, 3.0, 1.5), (.55, 1.1, 1.38), 33), ((.27, 2.92, 1.5), (.55, 1.1, 1.39), 33), puppen=[(.55, 1.1, 0, 1.7, _D, 'steh')] + _M)
