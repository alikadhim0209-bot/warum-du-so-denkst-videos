"""Kamerafahrten im Abendgarten (Folge 3, Kapitel handstand). Ansicht a = Blick nach Norden."""


def L(id, *P, **k):
    fahrt('e3e_garten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **k)


D = -2.0   # gleiche Blicke wie garten.py n1-n3, um D nach links versetzt (rechts bleibt der Teich frei)
if ANSICHT == 'a':
    L('e3e24n1', ((-.5 + D, -5.6, 1.45), (-.05 + D, 1.2, 1.12), 28), ((-.2 + D, -5.1, 1.35), (D, 1.2, 1.1), 28))         # Garten, spaeter mit der ganzen Stadt
    L('e3e24n2', ((1.15 + D, -3.7, 1.05), (-.7 + D, 1.2, .95), 29), ((.85 + D, -3.75, 1.02), (-.7 + D, 1.2, .95), 29))      # DU und Lotte, nah
    L('e3e24n3', ((-1.5 + D, -3.6, .75), (.1 + D, 1.0, .85), 28), ((-1.0 + D, -3.8, .72), (.1 + D, 1.0, .85), 28))          # tief: der Handstand
    if any(w in ('e3e23p', 'e3e23q') for w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):                          # Kapitel sonntag, nachmittags
        sonne(36, -52, 4.0, '#ffe0ae')
        L('e3e23p', ((1.3, -2.3, 1.75), (3.0, 2.1, .72), 29))
        L('e3e23q', ((.2, -.9, .95), (3.6, 2.5, 1.0), 30))
