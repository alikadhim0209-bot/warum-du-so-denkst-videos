"""Kamerafahrten treppe (Version 2)."""
# ---------- Folge 3 (shots3d/04_zuhause.js, 09_post.js), Fahrten n* : nur wenn verlangt ----------
if ANSICHT == 'a' and any(_w.startswith('n') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    def N(id, *S, **k):
        fahrt('treppe', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 5 if '--final' in sys.argv else 3, **k})
    box(3.05, 1.07, 1.8 + 1.5, .5, .02, .2, mat('#fff6e0', .6), .02); text('BAD', 3.05, 1.055, 3.4, .15, '#c4362a')
    box(-3.15, 1.2 - .165, 1.22, .54, .01, .7, mat('#33488f', .9), 0); ball(-3.02, 1.02, 1.74, .06, mat('#fff3c0', .9, emit=.6), scale=(1, .1, 1), sub=3)       # Fenster nachts
    N('n1', ((1.75, -2.3, 3.0), (2.75, 1.0, 2.8), 28), ((2.0, -2.0, 2.98), (2.8, 1.0, 2.8), 28))          # oben vor der Badtuer
    N('n2', ((-2.75, -1.55, 1.2), (-.45, .75, .85), 28), ((-2.55, -1.3, 1.15), (-.4, .75, .85), 28))       # Lotte auf den Stufen
    N('n3', ((.35, -2.3, 1.35), (-1.7, .7, 1.1), 28), ((.1, -2.15, 1.32), (-1.7, .7, 1.1), 28))           # Haustuer
