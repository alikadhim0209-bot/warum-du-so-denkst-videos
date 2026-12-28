"""Folge 4, Teil C: Haustueren am Abend. Laedt die Strasse (QUELLE) unveraendert; Abendlicht und Fahrten in sets/fahrten/e4c_abend.py.
Kommt die neue Strasse der Leitung: hier QUELLE aendern, dann in fahrten/e4c_abend.py die Tueren (TUER) anpassen."""
import os, sys
QUELLE = 'strasse'
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), QUELLE + '.py')).read().replace("render('%s'" % QUELLE, "render('e4c_abend'"), QUELLE + '.py', 'exec'), globals())
