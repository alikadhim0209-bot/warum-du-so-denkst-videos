"""Kamerafahrten friseur (Version 2)."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
fahrt('friseur', 'cs1', [{'pos': (-1.55, -1.75, 1.45), 'ziel': (.3, .7, 1.1), 'linse': 28}, {'pos': (-.95, -1.85, 1.38), 'ziel': (.3, .7, 1.1), 'linse': 28}], flicken=2 if '--final' in sys.argv else 0, samples=5 if '--final' in sys.argv else 3)
