"""Kamerafahrten schuhladen (Version 2)."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
fahrt('schuhladen', 'cs1', [{'pos': (-1.5, -2.35, 1.35), 'ziel': (.3, .6, .85), 'linse': 28}, {'pos': (-1.0, -2.3, 1.2), 'ziel': (.35, .6, .82), 'linse': 28}], flicken=1 if '--final' in sys.argv else 0, samples=4 if '--final' in sys.argv else 3)
fahrt('schuhladen', 'cs2', [{'pos': (1.3, -1.7, 1.25), 'ziel': (-.35, .4, 1.12), 'linse': 30}], samples=4 if '--final' in sys.argv else 3)                     # Mama (steht)
# Folge 19, Kapitel 04 (Teil A): Frau Voss haelt die gruene Kinderjacke an die leere Luft, (.1, .3)
fahrt('schuhladen', 'e19jacke', [{'pos': (-1.0, -2.2, 1.35), 'ziel': (.05, .5, 1.02), 'linse': 29}, {'pos': (-.7, -1.95, 1.32), 'ziel': (.08, .5, 1.04), 'linse': 29}], flicken=1 if '--final' in sys.argv else 0, samples=4 if '--final' in sys.argv else 3)
