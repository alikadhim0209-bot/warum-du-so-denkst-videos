"""Folge 4, Teil C: Timos Garten von Teil B (sets/e4b_timogarten.py), unveraendert geladen; eigene Kameras in sets/fahrten/e4c_timogarten.py."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e4b_timogarten.py')).read().replace("render('e4b_timogarten'", "render('e4c_timogarten'"), 'e4b_timogarten.py', 'exec'), globals())
