"""Bilder pro Sekunde fuer alle Python-Werkzeuge (JS: bildrate.js). Folgen 1 bis 10 bleiben bei 30, alles Neue 60."""
import os, re, sys


def bildrate(ep=None):
    m = re.search(r'(?:^|/)ep(\d+)-', ep) if ep else next((q for q in (re.search(r'(?:^|/)ep(\d+)-', a) for a in sys.argv[1:]) if q), None)
    f = int(os.environ.get('BILDRATE') or (30 if m and int(m[1]) <= 10 else 60))
    if f not in (30, 60): raise SystemExit('BILDRATE muss 30 oder 60 sein')
    return f
