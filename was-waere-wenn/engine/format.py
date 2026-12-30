"""Bildgroesse fuer Python-Werkzeuge, siehe format.js. FORMAT=hoch|quer, sonst Ordnername kNN-... im Aufruf."""
import os, sys, re


def hoch():
    f = os.environ.get('FORMAT')
    return f == 'hoch' if f else any(re.search(r'(?:^|/)k\d\d-', a) for a in sys.argv[1:])


def masse():
    return (1080, 1920) if hoch() else (1920, 1080)


LB = 1920   # Bezugsbreite fuer Linsen in beiden Formaten
