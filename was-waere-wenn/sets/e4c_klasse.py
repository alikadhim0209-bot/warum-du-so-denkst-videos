"""Folge 4, Teil C: Kulisse 'klasse' aus Folge 1, unveraendert geladen, eigene Umbauten und Fahrten in sets/fahrten/e4c_klasse.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klasse.py')).read().replace("render('klasse'", "render('e4c_klasse'"), 'klasse.py', 'exec'), globals())
