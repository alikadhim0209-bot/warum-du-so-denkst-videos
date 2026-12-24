"""Lader: Fahrten der Strasse von Obernicken. Jedes Kapitel hat eine eigene Datei sets/fahrten/e3c_strasse_<name>.py (post, ohren ...), alle laufen hier im selben Namensraum.
Dort gelten alle Namen aus dem Set (Koordinaten: Kopf von sets/e3c_strasse.py), z. B. tuer_auf('T1', 80), TUEREN, TURM, sowie ANSICHT und ANKER.
Dinge, die eine Fahrt veraendert (Tuer auf), danach zuruecksetzen; mit will('id') vorher fragen, ob die Fahrt ueberhaupt verlangt ist.
    python3 sets/e3c_strasse.py --fahrt po1,po2 [--final]        Entwurf ohne --final. Testbilder: --fahrt t1,t2,t3,t4,t5,t6"""
import glob as _glob


def will(*ids):
    w = sys.argv[sys.argv.index('--fahrt') + 1].split(',')
    return 'alle' in w or any(i in w for i in ids)


# ---------- Testbilder in alle Richtungen ----------
for _id, _k in {'t1': [((.4, -6.0, 2.3), (0, 20, 1.2), 32), ((-.6, -4.6, 2.3), (0, 20, 1.2), 32)],        # Ecke, Strasse hinunter bis zum Teich
                't2': [((-1.3, 2.4, 1.5), (-4.6, 4.4, 1.35), 28)],                                      # Haustuer T1
                't3': [((1.4, 31.0, 1.7), (-.8, 42, .1), 28)],                                          # Teich nah
                't4': [((.8, 24, 1.6), (.2, -10, 2.8), 30)],                                            # Blick zurueck
                't5': [((-9, -1.8, 1.6), (6, .2, 1.7), 28)],                                            # quer, Hausecke
                't6': [((9, -16, 17), (-.5, 14, 0), 26)]}.items():                                      # von oben
    if will(_id):
        fahrt('e3c_strasse', _id, [dict(pos=a, ziel=b, linse=c) for a, b, c in _k], flicken=2 if '--final' in sys.argv else 0)

for _p in sorted(_glob.glob(os.path.join(ROOT, 'sets', 'fahrten', 'e3c_strasse_*.py'))):
    exec(compile(open(_p).read(), _p, 'exec'), globals())
