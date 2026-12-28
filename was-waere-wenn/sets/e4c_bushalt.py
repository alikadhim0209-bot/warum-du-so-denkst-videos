"""Folge 4, Teil C: Kulisse 'bushalt' aus Folge 1, unveraendert geladen, eigene Umbauten und Fahrten in sets/fahrten/e4c_bushalt.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bushalt.py')).read().replace("render('bushalt'", "render('e4c_bushalt'"), 'bushalt.py', 'exec'), globals())
