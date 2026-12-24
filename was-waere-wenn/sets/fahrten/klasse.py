"""Kamerafahrten klasse (Version 2). a = Blick zur Tafel, b = Pult mit Rueckwand."""
# ---------- Kapitel "schule" (shots3d/07_schule.js), Fahrten cs* ----------
def Q(id, *S, **k):
    fahrt('klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
if ANSICHT == 'a':
    Q('cs1', ((-1.7, -2.6, 1.35), (.15, 1.5, 1.0), 28), ((-.7, -2.5, 1.25), (.2, 1.5, 1.0), 28), ((.35, -2.2, 1.18), (.3, 1.5, 1.0), 28))   # durch die stehende Klasse
    Q('cs2', ((1.75, -1.75, 1.55), (-.7, 1.7, .85), 28))                                                                           # von rechts, leicht von oben (steht)
if ANSICHT == 'b':
    Q('cs3', ((-1.35, -1.45, 1.3), (.1, .6, .95), 29), ((-.85, -1.5, 1.22), (.1, .6, .96), 29))                                       # am Pult, Halbprofil
    Q('cs4', ((1.35, -1.15, 1.2), (.0, .7, 1.0), 30))                                                                              # Gegenseite (steht)
