"""Folge 6, Teil C: Lindenstrasse wie sets/e6_linde.py (wird unveraendert ausgefuehrt), nur eigene Fahrten (Kapitel 20)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e6_linde.py')
_q = open(_p).read()
assert "render('e6_linde'" in _q
exec(compile(_q.replace("render('e6_linde'", "render('e6c_linde'"), _p, 'exec'), globals())
