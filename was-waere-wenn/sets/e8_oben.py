"""Folge 8: Rummelplatz von ganz oben. Blick ueber den Gondelrand senkrecht hinunter (Kamera z 42.4). Modell aus e8_rummel.py, aber ohne Rad, ohne Stuetzen und mit frei geraeumter Mitte.
Ansichten: t (Tag) | d (Abend). Oben im Bild ist +y; darum stehen Kamera und Ziel auf demselben x.
Mandelstand und Kasse stehen hier etwas weiter weg (Theke bei x 6.3, y 4.9), damit der Kreis (Halbmesser 2.40 m um den Anker mitte) frei liegt.
Der gelbe Gondelrand mit Boden unten im Bild ist ein eigenes kleines Teil und nur in t_tief und d_tief zu sehen."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import e8_rummel as rum
from e8_g1hilfe import *

WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
MITTE = (2.7, 3.2)
RAND = []


def gondelrand(c=rum.GELB, schein=0.0):
    """Rand der eigenen Gondel von innen: Boden, Bruestung, Handlauf. Liegt dicht unter der Kamera am unteren Bildrand (y kleiner als die Kamera)."""
    m = mat(c, .45, emit=schein)
    z = 41.1                                                             # Gondelboden ganz oben
    x0, y0 = 2.4, 1.14                                                   # Gondelmitte: Rand und Holzboden liegen nur im unteren Viertel des Bildes
    k = 48
    def ring(r_, zz):
        return [(x0 + math.cos(i / k * 6.2832) * r_, y0 + math.sin(i / k * 6.2832) * r_, zz) for i in range(k)]
    N = [cyl(x0, y0, z - .1, 1.2, .1, mat('#b9814c', .7, wood=True), seg=k)]
    V = [p for r_, zz in ((1.18, z), (1.2, z + .62), (1.27, z + .62), (1.25, z - .1)) for p in ring(r_, zz)]
    N.append(netz(V, [(a * k + i, a * k + (i + 1) % k, (a + 1) * k + (i + 1) % k, (a + 1) * k + i) for a in range(3) for i in range(k)], m, 'rand', True))
    N.append(linien([ring(1.235, z + 1.0)], .04, m, 3, True))
    return N


for v in 'td':
    if WANT and v != WANT:
        continue
    reset(5)
    for l in (rum.RAD, rum.GONDELN, rum.KABEL):
        l.clear()
    rum.BIRNEN.clear()
    rum.rummel(v, oben=True)
    # eine Speiche laeuft rechts unten aus dem Bild (nur bei platz zu sehen, der Kreis bleibt frei)
    linien([[(2.0, -4.35, 30), (12.5, 6.15, 30)]], .07, mat('#e6ebf4', .5, .1), 3)
    # Bretterweg (hier schmal, damit der Kreis frei bleibt), Reifenspuren, Pfuetze mit Himmel
    y = -15.0
    while y < 3.35:
        box(-.62 + random.uniform(-.03, .03), y, -.02, 1.9, .27, .045, mat(random.choice(('#c79a63', '#bd8f59', '#d0a570', '#b88a55')), .8, wood=True), .008, random.uniform(-.5, .5)); y += .29
    for q in (-.7, .7):
        V = []
        for i in range(41):
            t = i / 40
            x, y = 16 - 24 * t, -3.4 + q - 5.0 * t * t + .6 * math.sin(t * 5)
            V += [(x, y - .11, .003), (x, y + .11, .003)]
        netz(V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(40)], mat('#cbb68f', .97), 'spur')
    P = [(MITTE[0] - 6.4 + math.cos(a) * r_ * 1.5, MITTE[1] - 4.0 + math.sin(a) * r_, .005) for a, r_ in [(i / 60 * 6.2832, .55 * (1 + .16 * math.sin(2 * i / 60 * 6.2832) + .09 * math.sin(3 * i / 60 * 6.2832 + 1))) for i in range(60)]]
    netz(P, [tuple(range(60))], mat('#a9cbe4' if v == 't' else '#cfa3c4', .1), 'pfuetze')
    for x, y, r_, n in ((-3.4, -2.6, .7, 130), (8.2, -1.0, .6, 110), (-6.0, .2, .5, 90), (3.4, -4.6, .5, 80)):
        laubecke(x, y, r_, n, s=.08)
    RAND.extend(gondelrand(*(() if v == 't' else ('#f6d02c', .3))))
    if v == 't':
        sonne((.62, -.4, -.68), 3.3, '#ffe0b0', 1.6)
        sonne((.1, .5, -.9), .8, '#ffeedd', 20, False)
        himmel([(0, '#ffe2b4'), (.3, '#cfe0ee'), (1, '#7db4e8')], .75)
    else:
        sonne((.5, -.4, -.75), .95, '#ffb27a', 12)
        sonne((.1, .4, -.9), 1.1, '#c9bdf4', 20, False)
        himmel([(0, '#ff9c50'), (.3, '#b98ac8'), (1, '#5a52a8')], .85)
        point(2.7, 3.2, 5.2, 150, '#ffd6a0', 1.2); point(-3, 2, 5, 120, '#ffd6a0', 1); point(8, 1, 5, 120, '#ffd6a0', 1)
    A = {'mitte': (*MITTE, 1.5), 'mitte_boden': (*MITTE, 0), 'hebel': (1.9, 3.1, 1.0), 'verkaeufer': (6.1, 5.65, .1)}
    for i in range(24):
        a = i / 24 * 6.28318
        A['rand%d' % i] = (round(MITTE[0] + math.cos(a) * 2.4, 3), round(MITTE[1] + math.sin(a) * 2.4, 3), .02)
    for i in range(8):
        a = (i + .5) / 8 * 6.28318
        A['rein%d' % (i + 1)] = (round(MITTE[0] + math.cos(a) * 14, 3), round(MITTE[1] + math.sin(a) * 14, 3), 0)
    camera((2.7, 2.6, 42.4), (2.7, 3.2, 0), 46)
    render('e8_oben', v, A, exposure=.0 if v == 't' else .12)
