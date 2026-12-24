"""Folge 7: Gartentor und roter Briefkasten Nr. 40 von nahem. Dieselbe Welt und dieselben Koordinaten wie sets/e7_strasse.py (wird ausgefuehrt), nur eigene, nahe Fahrten.
Ansichten: a = Tag, b = Daemmerung, c = Abendrot. Kasten (.55, 4.72): Vorderseite y 4.585, Schlitz x .39...71, z 1.075..1.225, Feder darunter z 1.05, Schloss (.658, 4.57, .95), Messing-40 z .95, Dachkante z 1.43."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
E7_NAME = 'e7_tor'
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e7_strasse.py')
exec(compile(open(_p).read(), _p, 'exec'), globals())
