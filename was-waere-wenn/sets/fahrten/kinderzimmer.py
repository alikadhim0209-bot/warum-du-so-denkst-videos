"""Kamerafahrten kinderzimmer (Version 2)."""
# ---------- Kapitel "pause" (shots3d/05_pause.js) ----------
if ANSICHT == 'a' and any(_w.startswith('pau') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    fahrt('kinderzimmer', 'pau1', [{'pos': (-2.0, -1.55, .8), 'ziel': (.25, .7, .62), 'linse': 29}, {'pos': (-1.55, -1.35, .78), 'ziel': (.25, .7, .62), 'linse': 29}], flicken=2 if '--final' in sys.argv else 0)
