"""Kamerafahrten Druckerei (Folge 7), Kapitel 02, 04, 05, 08, 16, 19, 24. Alle Fahrten als Entwurf gerechnet und mit Testpuppen angesehen.

SHOT:  S(1, 'e7_druckerei_a', { fahrt: 'e7_druckerei_tot' }, k => { k.weg([0, 1, 'lin']); ... })      stehend: k.weg(.5)
BAUEN: python3 sets/e7_druckerei.py --view a --fahrt blei,block,fenster,hocker,tot,zwischen     und     --view b --fahrt nah,paar,ueberblei      (ohne --final = Entwurf)
Beide Ansichten: DIESELBEN Koordinaten, ein Raum. Bei b ist der Blick nach vorn (blick 90 = zur Theke, dem Zuschauer entgegen).

ANSICHT a (nach hinten)
  tot       Totale schraeg von links, 0,7 m nach rechts. DU [-.1, -.5], JULE [.85, -.3], blick 90, BLEI hinter der Theke
  zwischen  zwischen beiden hindurch auf BLEI. DU [-1.12, -.35], JULE [.22, -.35], blick 90 (sonst verdecken die Koepfe BLEI)
  blei      BLEI halbnah von rechts, allein im Bild
  block     STEHT. Theke mit gelbem Block von oben, Platte z .95
  fenster   Korkwand links, Fenster rechts. KRANZ draussen geht y 5.4, z .68, x -2.6 -> .8, HUND [-1.8, 5.4, z .68]
  hocker    Maschine, davor der Hocker. JULE sitzt [2.35, .75], Sitz z .5
ANSICHT b (nach vorn zur Tuer)
  ueberblei ueber BLEIs Schulter: BLEI hier [-1.05, 1.25, z .3], blick -90, weich 3. DU [-.9, -.35], JULE [0, -.35], blick -90 gedacht (Gesicht zur Kamera)
  paar      DU und JULE halbnah, dieselben Plaetze
  nah       STEHT. Figur auf [-.75, -.4]

ACHTUNG: BLEI steht auf einem Tritt, z .3: [-.5, 1.25, z .3], sonst sieht man hinter der Theke nur den Kopf. Der Gehweg draussen liegt auf z .68.
Theke x -2.2..1.2, Platte z .95 | Block [-.72, .45] | Messingkasten [.95, .5], Schlitz z 1.32 | Zeitungspaket [0, .55, .95] | Ablage der Maschine [1.42, 1.56], Stapeloberkante z .86
Die gebaute Wanduhr zeigt 7:32 (Kapitel 02). Fuer 4:30 (Kapitel 19) und Kapitel 24 eine 2D-Uhr darueberlegen oder Einstellungen ohne Uhr nehmen: blei, block, hocker, ueberblei, paar, nah.
"""
_B, _D, _J = '#6b7a94', '#1f9d8f', '#3fb8c4'
BLEI, DU, JU = (-.5, 1.25, .3, 1.55, _B, 'steh'), (-.9, -.35, 0, 1.7, _D, 'steh'), (0, -.35, 0, 1.56, _J, 'steh')
_S = 'e7_druckerei'
if ANSICHT == 'a':
    Q(_S, 'tot', ((-2.3, -2.7, 1.6), (.45, 1.3, 1.05), 26), ((-1.6, -2.8, 1.55), (.45, 1.3, 1.05), 26), puppen=[BLEI, (-.1, -.5, 0, 1.7, _D, 'steh'), (.85, -.3, 0, 1.56, _J, 'steh')])
    Q(_S, 'zwischen', ((-.45, -2.6, 1.72), (-.45, 1.25, 1.12), 30), ((-.45, -2.35, 1.68), (-.45, 1.25, 1.14), 30), puppen=[BLEI, (-1.12, -.35, 0, 1.7, _D, 'steh'), (.22, -.35, 0, 1.56, _J, 'steh')])
    Q(_S, 'blei', ((.35, -1.0, 1.4), (-.5, 1.2, 1.15), 31), ((.2, -.85, 1.39), (-.5, 1.2, 1.16), 31), puppen=[BLEI])
    Q(_S, 'block', ((-.72, -.6, 1.6), (-.72, .5, .95), 32))
    Q(_S, 'fenster', ((-.9, -.6, 1.5), (-1.35, 2.9, 1.55), 28), ((-.9, -.38, 1.5), (-1.32, 2.9, 1.56), 28), puppen=[(.1, 5.4, .68, 1.95, '#8a6fb0', 'steh'), (-1.8, 5.4, .68, .4, '#8a5a3a', 'kopf')])
    Q(_S, 'hocker', ((.85, -1.4, 1.5), (2.0, 1.6, .95), 28), ((1.05, -1.25, 1.47), (2.0, 1.6, .95), 28), puppen=[(2.35, .75, 0, 1.56, _J, 'sitz')])
if ANSICHT == 'b':
    Q(_S, 'ueberblei', ((.24, 2.62, 1.75), (-.3, -.4, 1.12), 29), ((.12, 2.52, 1.73), (-.32, -.4, 1.14), 29), puppen=[(-1.05, 1.25, .3, 1.55, _B, 'steh'), DU, JU])
    Q(_S, 'paar', ((-.45, 1.7, 1.45), (-.45, -.4, 1.15), 27), ((-.3, 1.62, 1.44), (-.45, -.4, 1.16), 27), puppen=[DU, JU])
    Q(_S, 'nah', ((-.2, 1.15, 1.42), (-.75, -.4, 1.28), 33), puppen=[(-.75, -.4, 0, 1.7, _D, 'steh')])
