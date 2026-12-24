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
if ANSICHT == 'b':      # Folge 4, Kapitel 18 "fenster"
    Q('nqf1', ((-1.15, -7.7, 1.55), (.12, -4.5, .92), 30), ((-.95, -7.2, 1.5), (.12, -4.4, .92), 30))         # hinter DU am Gartentor
    Q('nqf2', ((1.15, -3.2, .62), (1.68, -1.95, .2), 32), ((1.25, -3.05, .6), (1.68, -1.95, .2), 32))          # Boden: der umgekippte Stuhl (Lehne), ohne Herrn Petersen
    Q('nqf3', ((-.1, -3.02, 1.42), (1.5, -2.62, 1.3), 32), ((.02, -2.99, 1.42), (1.5, -2.62, 1.3), 32))       # DU nah am Stuhl
    Q('nqf4', ((1.3, -4.3, 1.5), (.82, -2.15, .52), 27), ((1.27, -4.15, 1.46), (.82, -2.15, .52), 27))        # der Fund: Herr Petersen, Stuhl, Scherben
    Q('nqf5', ((.3, -3.15, .76), (.43, -2.58, .02), 32))                                                      # Birne von oben (steht)
if ANSICHT == 'b':      # Folge 4, Kapitel 15 "birne" (Abend); 'zu' = Haustuer geschlossen, eigener Aufruf
    if 'zu' not in sys.argv[sys.argv.index('--fahrt') + 1]:
        Q('aqb1', ((-1.95, -3.35, 1.25), (.02, -.6, 1.92), 28), ((-1.75, -3.2, 1.25), (.02, -.6, 1.95), 28))      # Petersen streckt sich zur Lampe
        Q('aqb2', ((.95, -4.15, 1.42), (-.65, -1.5, 1.36), 32), ((.85, -3.95, 1.4), (-.65, -1.5, 1.36), 32))    # DU nah mit Handy, dahinter die Hand mit der Birne
        Q('aqb3', ((-.32, -4.0, 1.5), (-.17, -1.15, 1.5), 37), ((-.25, -3.85, 1.5), (-.17, -1.15, 1.5), 37))      # Haende nah
        Q('aqb4', ((1.05, -2.85, 1.6), (-.05, -.7, 1.72), 32), ((.9, -2.65, 1.62), (-.03, -.7, 1.75), 32))        # Petersen halbnah von rechts
    Q('aqb5zu', ((1.45, -2.05, 1.78), (.08, -.35, 1.7), 32), ((1.35, -1.95, 1.76), (.1, -.35, 1.7), 32))          # an der Tuer mit Klinke
    Q('aqb6zu', ((-.42, -3.9, 1.55), (.02, -.6, 1.75), 28), ((-.38, -5.2, 1.56), (.02, -.6, 1.65), 28), ((-.32, -6.7, 1.58), (.02, -.6, 1.55), 28), ((-.28, -8.3, 1.6), (.02, -.6, 1.5), 28))   # zurueck durchs Tor: allein auf der Treppe
if ANSICHT == 'a' and ART == 'e':
    if 'eqb' in sys.argv[sys.argv.index('--fahrt') + 1]:                                                   # Raum nach vorn schliessen (Boden, Seitenwaende, Decke)
        box(0, -2.98, -.1, W, .8, .1, mat('#b98350', .6, wood=True), .004); box(0, -1.7, H, W + .4, 3.4, .08, '#fff6e2', 0)
        for _s in (-1, 1): box(_s * (W / 2 + .1), -3.0, 0, .2, .7, H, mat('#f3dfae', .9), 0); box(_s * (W / 2 - .02), -2.92, 0, .03, .64, .95, mat('#4f8fb0', .6), .006)
    Q('eqb1', ((2.2, 2.6, 1.5), (-.05, .2, .82), 26), ((2.1, 2.32, 1.45), (-.1, .2, .8), 26))               # aus dem Flur durch die Tuer in die Kueche
    Q('eqb2', ((1.0, 1.75, 1.32), (-.42, .2, .62), 34), ((.85, 1.6, 1.28), (-.45, .2, .62), 34))              # ueber den Tisch auf den leeren Stuhl
    Q('eqb3', ((.72, 1.12, 1.12), (-.16, .16, .88), 36), ((.6, .98, 1.1), (-.16, .16, .88), 36))               # Ententasse nah, dahinter der Stuhl
# Kapitel kakao (Teil D): Petersen sitzt (.42, -2.1) an der untersten Stufe, Beine -15 Grad; DU kniet (1.2, -2.9). Tor steht offen von (.64, -4.8) bis (.42, -3.55)
if ANSICHT == 'b' and ART == 'n':
    Q('nqk1', ((-.1, -4.85, 2.15), (.72, -2.4, .66), 28), ((.0, -4.6, 2.05), (.74, -2.4, .66), 29))              # Zweier ueber das Tor
    Q('nqk2', ((2.75, -2.55, 1.25), (.78, -2.5, .8), 28), ((2.64, -2.55, 1.23), (.78, -2.5, .8), 28))               # ueber DUs Schulter auf Petersen
    Q('nqk3', ((1.02, -3.62, 1.0), (.52, -2.1, .77), 27), ((.95, -3.46, .98), (.5, -2.1, .78), 27))                # nah Petersen
    Q('nqk4', ((-.25, -2.84, 1.05), (1.18, -2.9, 1.0), 25), ((-.12, -2.84, 1.05), (1.18, -2.9, 1.01), 25))            # nah DU
    Q('nqk5', ((-1.05, -3.05, 1.3), (.68, -2.55, .87), 26), ((-.96, -3.08, 1.28), (.7, -2.57, .87), 26))           # ueber Petersen auf DU
    Q('nqk6', ((.5, -3.4, .8), (1.02, -2.14, .2), 30))                                                        # Fuss und Stuhl (steht)
    Q('nqk7', ((.15, -3.0, .6), (.2, -.35, 1.62), 34), ((.15, -2.95, .6), (.05, -.4, 2.45), 34))                  # Blick hoch: Tuer, Klinke -> Lampe
    Q('nqk8', ((-1.2, -6.9, 3.7), (.45, -2.35, .85), 33), ((-1.5, -7.9, 5.0), (.35, -2.2, .95), 32))             # Hoch-Totale
    Q('nqk9', ((.6, -3.45, .95), (.86, -2.3, .4), 34))                                                        # Haende am Bein (steht)
