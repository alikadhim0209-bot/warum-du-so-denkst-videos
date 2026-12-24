"""Kamerafahrten krankenhaus (Version 2)."""
if any(_w.startswith('cs') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):               # Kapitel "schule": zwei Babybetten (steht)
    fahrt('krankenhaus', 'cs1', [{'pos': (1.3, -2.6, 1.6), 'ziel': (.3, .6, .85), 'linse': 28}], samples=4 if '--final' in sys.argv else 3)
