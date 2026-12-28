"""Folge 6, Teil C: Strand wie sets/e6_strand.py (wird unveraendert ausgefuehrt), nur eigene Fahrt 't_nahdach' (Kapitel 14): enger ueber DUs Schulter hinunter zu Matti."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e6_strand.py')
_q = open(_p).read()
assert "render('e6_strand'" in _q
exec(compile(_q.replace("render('e6_strand'", "render('e6c_strand'"), _p, 'exec'), globals())
