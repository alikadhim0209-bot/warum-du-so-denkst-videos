"""Folge 4, Teil C, Kapitel 13 Zeile 8: die Nachricht springt durch die Strasse. Laedt eine vorhandene Aussenkulisse unveraendert,
Umbauten und Fahrten in sets/fahrten/e4c_nachricht.py. Kommt die Strasse der Leitung: nur QUELLE aendern und dort die Standorte pruefen."""
import os, sys
QUELLE = 'strasse'                            # Quell-Set (Datei sets/<QUELLE>.py)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), QUELLE + '.py')).read()
assert "render('%s'" % QUELLE in _s
exec(compile(_s.replace("render('%s'" % QUELLE, "render('e4c_nachricht'"), QUELLE + '.py', 'exec'), globals())
