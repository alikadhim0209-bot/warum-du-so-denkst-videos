"""Mattis Zimmer 5:30 ohne Tuerblatt (Folge 6, Teil D, Kapitel 21): e6_zimmer bleibt unveraendert, das Blatt zeichnet der Shot, damit es zugehen kann. Ansicht: m5."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e6_g2hilfe import quelle
exec(compile(quelle('e6_zimmer', [('flur(); place(tuerblatt, DX1 - .005, B - .03, 0, TUERWINKEL)', 'flur()'), ("render('e6_zimmer', ANS, A6, exposure=x)", "render('e6d_zimmer', ANS, A6, exposure=x)")]), 'e6_zimmer.py', 'exec'))
