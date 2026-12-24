"""Kamerafahrten bei Herrn Petersen (Folge 4). Erster Buchstabe: t Tag, a Abend, n Nacht (Stuhl umgekippt), e Epilog (Nacht, Lampe an), x Kueche mit angeschobenem Stuhl.
Kueche: Tisch (.3, .2) Platte z .75, Stuhl DU (-.68, .2), Stuhl Petersen (1.28, .2), Koffer im Flur (2.02, 3.35). Eingang: Podest z .48 bis y -1.1, Lampe (0, -.42, 2.74), Tor (0, -4.85), Laterne (-2.7, -5.9)."""
_FIN = '--final' in sys.argv


def Q(id, *S, **k):
    fahrt('petersen', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN else 0, 'samples': 5 if _FIN else 3, **k})


if ANSICHT == 'a':
    if ART == 'x':
        Q('xk4', ((1.7, .55, 1.35), (1.98, 3.35, .45), 30), ((1.75, 1.1, 1.25), (1.98, 3.35, .7), 30)); Q('xk7', ((1.7, 1.75, 1.95), (2.02, 3.45, 1.5), 32))
        Q('xk1', ((-1.5, -2.9, 1.35), (.45, .4, .95), 28), ((-.9, -3.0, 1.3), (.5, .4, .95), 28))
    gegenwand(-3.25, W, H, mat('#f3dfae', noise=.05), sockel=mat('#4f8fb0', .6), sockelh=.95, leiste='#fff6e2', tuer=None, bilder=[(-1.5, 1.5, .6, .45, '#8fd0ff'), (.2, 1.55, .5, .6, '#ffd98a'), (1.5, 1.5, .6, .45, '#a9e0b0')])
    for _p in 'te':
        Q(_p + 'k1', ((-1.5, -2.9, 1.35), (.45, .4, .95), 28), ((-.9, -3.0, 1.3), (.5, .4, .95), 28))        # beide am Tisch
        Q(_p + 'k2', ((-1.35, -.95, 1.3), (1.2, .35, 1.0), 31), ((-1.2, -1.15, 1.28), (1.2, .35, 1.0), 31))      # ueber DU auf Petersen
        Q(_p + 'k3', ((1.75, -1.35, 1.35), (-.7, .3, .9), 31), ((1.55, -1.5, 1.33), (-.7, .3, .9), 31))          # ueber Petersen auf DU
        Q(_p + 'k4', ((1.7, .55, 1.35), (1.98, 3.35, .45), 30), ((1.75, 1.1, 1.25), (1.98, 3.35, .4), 30))      # durch die Tuer zum Koffer
        Q(_p + 'k5', ((-.35, -1.75, .62), (.3, .2, .34), 37))                                                # unter dem Tisch: Fuss und Stuhl (steht)
        Q(_p + 'k6', ((.0, -.85, 1.25), (.3, .3, .76), 34), ((.12, -.8, 1.2), (.3, .3, .76), 34))                # Tassen auf dem Tisch
    if 'ks' in sys.argv[sys.argv.index('--fahrt') + 1] and ART in 'te':                                    # Kamera k5, Stuhl rutscht unter dem Tisch hervor: ks0 (angeschoben) bis ks8 (Endlage)
        _e = STUEHLE[0 if ART == "t" else 1][0]
        while _e.parent:
            _e = _e.parent
        _x, _r = _e.location.x, 1 if ART == 't' else -1
        for _i in range(9):
            _e.location.x = _x + _r * .42 * (1 - _i / 8)
            bpy.context.view_layer.update()
            Q(ART + 'ks%d' % _i, ((-.35, -1.75, .62), (.3, .2, .34), 37), flicken=0)
    if ART == 'y':                                                                                           # Epilog: Koffer steht nicht mehr im Flur
        Q('yk1', ((-1.5, -2.9, 1.35), (.45, .4, .95), 28), ((-.9, -3.0, 1.3), (.5, .4, .95), 28))
        Q('yk6', ((.0, -.85, 1.25), (.3, .3, .76), 34), ((.12, -.8, 1.2), (.3, .3, .76), 34))
        Q('yk5', ((-.35, -1.75, .62), (.3, .2, .34), 37))
        _e = STUEHLE[1][0]                                                                                   # Petersens Stuhl rutscht raus: ys0 (am Tisch) ... ys15 (Platz), je ein stehendes Bild
        while _e.parent: _e = _e.parent
        _x = _e.location.x
        for _i in range(16):
            _e.location.x = _x - .42 * (1 - _i / 15); bpy.context.view_layer.update()
            Q('ys%d' % _i, ((-.35, -1.75, .62), (.3, .2, .34), 37))
        _e.location.x = _x; bpy.context.view_layer.update()
    Q('tk7', ((2.25, 3.55, 1.5), (.35, .2, .8), 28), ((2.1, 3.0, 1.45), (.3, .2, .8), 28))                  # aus dem Flur in die Kueche
if ANSICHT == 'b':
    for _p in 'tane':
        Q(_p + 'v1', ((-1.0, -9.3, 1.5), (.15, -.6, 1.5), 28), ((-.3, -9.0, 1.5), (.1, -.6, 1.5), 28))           # Haus von der Strasse
        Q(_p + 'v2', ((-1.75, -4.3, 1.5), (.1, -.7, 1.35), 28), ((-1.45, -4.05, 1.5), (.1, -.7, 1.35), 28))        # Treppe von links
        Q(_p + 'v3', ((1.7, -3.8, 1.45), (-.05, -.7, 1.4), 29), ((1.45, -3.6, 1.45), (-.05, -.7, 1.4), 29))        # Treppe von rechts
        Q(_p + 'v4', ((.9, -2.7, 1.9), (0, -.5, 2.45), 32))                                                  # Lampe (steht)
        Q(_p + 'v5', ((-3.9, -7.9, 1.5), (-1.2, -4.9, 1.0), 28), ((-3.0, -7.9, 1.45), (-.6, -4.7, 1.0), 28))       # Gehweg, Laterne, Tor
        Q(_p + 'v6', ((-2.5, -4.15, 1.1), (.4, -2.1, .62), 29), ((-2.1, -4.35, 1.1), (.35, -2.1, .62), 29))         # am Boden vor der Treppe
        Q(_p + 'v9', ((2.15, -4.5, 1.15), (-.05, -1.9, .68), 30), ((1.85, -4.6, 1.15), (-.1, -1.9, .68), 30))       # von rechts auf den Fuss der Treppe
        Q(_p + 'v7zu', ((.98, -1.2, 1.85), (.36, -.2, 1.5), 36))
        Q(_p + 'v7', ((.98, -1.2, 1.85), (.36, -.2, 1.5), 36))                                               # Tuerklinke (steht)
        Q(_p + 'v8', ((-.55, -7.3, .42), (-.1, -5.4, .12), 34), ((-.4, -6.6, .42), (0, -4.6, .12), 34))            # Fuesse ueber Bordstein zum Tor
if ANSICHT == 'c':
    Q('hf1', ((-4.4, -1.5, 1.5), (.2, .8, 1.0), 27), ((-3.4, -1.65, 1.45), (.6, .8, 1.0), 27))                  # Reihe schraeg
    Q('hf2', ((1.6, -1.55, 1.4), (.0, 1.0, 1.05), 29), ((1.2, -1.6, 1.38), (-.2, 1.0, 1.05), 29))               # Mitte
