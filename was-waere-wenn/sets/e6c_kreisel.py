"""Folge 6, Teil C: Kreisverkehr wie sets/e6_kreisel.py (wird unveraendert ausgefuehrt), nur beginnt der Reifenabdruck sichtbar eine Handbreit vor der Hauswand (der Erdwulst stiess sonst an die Mauer).
Nur fuer die Aufsicht 't_spur' (Kapitel 17)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e6_kreisel.py')
_q = open(_p).read()
for _a, _b in (("H.spur([(2.6, -.12)", "H.spur([(2.6, -.32)"), ("render('e6_kreisel'", "render('e6c_kreisel'"),
               ("and any(abs(x - s) < .36 for s in (1.6, 3.6))", "and y < -.16 and any(abs(x - s) < .36 for s in (1.6, 3.6))")):
    assert _a in _q, _a
    _q = _q.replace(_a, _b)
exec(compile(_q, _p, 'exec'), globals())
