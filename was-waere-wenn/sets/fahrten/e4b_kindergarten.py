"""Kamerafahrten Folge 4, Kapitel "sechs" (05_sechs.js). Raum wie in fahrten/kindergarten.py (dessen Umbau vor dem Kapitelteil wird hier mitbenutzt).
DU steht/sitzt bei (0, -.1) auf dem Teppich, Erzieherin rechts daneben (.85, -.1). Fenster hinten links: Mitte x -2.75, z .98-2.43, y 2.72."""
if ANSICHT == 'a':
    _q = open(os.path.join(ROOT, 'sets', 'fahrten', 'kindergarten.py'), encoding='utf-8').read().split('    # ---------- Kapitel "stopptanz"')[0]
    exec(compile(_q, 'fahrten/kindergarten.py', 'exec'))

    def F(id, *P, **k):
        fahrt('e4b_kindergarten', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 0, **k})
    F('k1', ((2.5, -3.35, 1.5), (-.45, .7, .85), 26), ((2.0, -3.45, 1.42), (-.5, .7, .85), 26))        # Totale schraeg, Fenster links, Kinder
    F('k2', ((.66, -2.0, .93), (.4, -.1, .93), 33), ((.36, -1.95, .9), (.38, -.1, .92), 33))            # Profil: Finger vor der Nase
    F('k3', ((-.8, -1.95, 1.08), (1.15, -.38, .98), 33), ((-.68, -2.0, 1.06), (1.22, -.4, .98), 33))       # ueber DUs Schulter auf die Erzieherin
    F('k4', ((1.2, -1.95, .92), (-.2, .3, .8), 29), ((.95, -1.6, .84), (-.2, .3, .78), 29))             # DU schaut in die Kamera, Fenster dahinter
    F('k5', ((.62, -1.95, .62), (-.42, .4, .66), 29), ((.5, -1.68, .56), (-.42, .4, .64), 29))          # tief, DU sitzt: Warten, Sohlen
    F('k6', ((-2.2, .55, 1.42), (-2.7, 2.7, 1.55), 30), ((-2.35, .85, 1.42), (-2.7, 2.7, 1.55), 30))    # Fenster nah
    F('k7', ((.75, -2.1, 1.05), (-1.1, 1.0, .98), 29), ((.55, -1.9, 1.02), (-1.15, 1.0, 1.0), 29))      # DU rechts vorn, Fenster links
    F('k8', ((.62, -1.45, .2), (-.12, .1, .66), 27), ((.52, -1.25, .17), (-.12, .1, .66), 27))          # vom Boden: DU beugt sich ueber die Kamera
