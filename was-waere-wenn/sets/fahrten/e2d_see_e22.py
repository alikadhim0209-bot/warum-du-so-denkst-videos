"""Eigene Fahrten Kap. 22 auswerfen (e22*). leer: Rufen, Quast, Haken, Schwanjagd; m3: Blick hinaus; m1: Schuh; m4: Irmi watet."""
_w22 = sys.argv[sys.argv.index('--fahrt') + 1].split(',')


def ohne_schnur(id, *P, mit=None, spitze=True, **k):
    """Wie E, aber die ausgelegten Schnuere und Schwimmer an den Ruten sind weg: nach dem Auswerfen haengen sie am Schwan."""
    if id not in _w22 and 'alle' not in _w22:
        return
    W = []
    for o in bpy.context.scene.objects:
        if o.hide_render:
            continue
        if o.type == 'CURVE' and (abs(o.data.bevel_depth - .0035) < 1e-5 or not spitze and abs(o.data.bevel_depth - .009) < 1e-5):
            W.append(o)
        elif o.type == 'MESH' and len(o.data.vertices) == 42 and max(o.dimensions) < .12 and (o.matrix_basis @ Vector(o.bound_box[0])).z < .2:
            W.append(o)
    print('OHNE_SCHNUR', id, len(W))
    for o in W:
        o.hide_render = True
    (mit or E)(id, *P, **k)
    for o in W:
        o.hide_render = False


if ANSICHT == 'leer':
    E('e22a', ((-1.0, 5.7, 1.3), (0, 9, 1.22), 33), ((-.8, 6.3, 1.36), (0, 9, 1.27), 33))              # Irmi ueber die Stuhllehne, Blick zum Ufer
    E('e22e', ((3.4, 44, 2.3), (.8, 14, .6), 28), ((3.0, 38, 2.25), (.7, 10, .6), 28), ((2.6, 31, 2.2), (.6, 8, .6), 28), ((2.2, 25, 2.1), (.5, 5, .6), 28))   # Jagd hinter dem Schwan her
    E('e22f', ((13, 46, 2.0), (0, 45, .9), 30), ((13, 44.5, 2.0), (0, 41, .9), 30))                    # Schwan jagt quer durchs Bild
    ohne_schnur('e22h', ((-2.6, 13.5, 1.1), (3, -1, 1.3), 27), ((-2.2, 13.0, 1.1), (3, -1, 1.5), 27))            # vom Wasser: Reihe holt aus
    E('e22b', ((-.42, 7.3, 1.45), (0, 9, 1.33), 35))                                                   # Irmi Gesicht gross
    ohne_schnur('e22c', ((4.15, 4.9, 1.3), (4.35, 1.0, .86), 40), ((4.3, 4.5, 1.25), (4.35, 1.0, .88), 40), spitze=False)      # zwei Angler nebeneinander
    E('e22i', ((1.15, 12.1, 1.35), (0, 8.7, 1.0), 34), ((1.0, 11.75, 1.33), (0, 8.7, 1.03), 34))       # Irmi steht auf, ganz im Bild
    E('e22j', ((-.4, 1.1, 1.5), (-1.45, -1.7, 1.38), 32), ((-.55, .8, 1.5), (-1.45, -1.7, 1.42), 32))  # Quast halbnah mit Hut
    E('e22k', ((-.95, .15, 1.72), (-1.5, -1.7, 1.64), 34))                                             # Quast Gesicht mit Hut
    E('e22n', ((-.7, .5, 1.35), (-1.5, -1.7, 1.68), 31), ((-.78, .3, 1.35), (-1.5, -1.7, 1.7), 31))    # Quast, viel Luft ueber dem Hut
    E('e22m', ((3.5, 1.2, 1.45), (4.0, -3.2, 1.12), 33))                                               # Mama und Pelin
    E('e22o', ((3.1, 9.3, 1.3), (0, 8.75, 1.1), 32))                                                   # Irmi im Profil, Ufer links
    E('e22q', ((-1.35, 7.55, 1.3), (0, 9, 1.3), 35))                                                   # Irmi Gesicht im Halbprofil, See
    E('e22r', ((.55, -.75, 1.62), (-1.5, -1.7, 1.6), 33), ((.4, -.82, 1.62), (-1.5, -1.7, 1.6), 33))   # Quast im Halbprofil, See rechts
    ohne_schnur('e22u', ((0, 25, 9.5), (0, 3, .2), 30), ((0, 23, 8.6), (0, 3, .2), 30))                # wie el11 ohne alte Schnuere
    ohne_schnur('e22p', ((-9.5, 6.6, 1.5), (-3, 1.0, .7), 28), ((-8.9, 6.8, 1.5), (-3, 1.0, .7), 28))  # wie el10 ohne alte Schnuere
    ohne_schnur('e22l', ((5.6, 8.6, .62), (2.75, 3.4, .3), 34), ((5.3, 8.3, .6), (2.75, 3.6, .3), 34)) # Irmi marschiert vom Ufer hinein
elif ANSICHT == 'm3':
    B('e22v', ((4.7, 1.6, 1.4), (.25, .12, 1.28), 25), ((4.45, 1.5, 1.4), (.25, .12, 1.28), 25))       # von schraeg vorn: Hals mit Haken, Bug, DU dahinter
    E('e22g', ((-1.7, 3.2, 1.75), (2.75, 88, .75), 330))                                               # Quasts Blick: der Schwan weit draussen
elif ANSICHT == 'm1':
    B('e22s', ((.75, 1.15, 1.35), (-.1, .32, .1), 34), ((.6, 1.0, 1.15), (-.1, .32, .1), 34))          # Loch im Boden, Schuh
elif ANSICHT == 'm4':
    ohne_schnur('e22w',  ((-.2, 2.9, 1.35), (6.0, 1.1, .85), 30), ((.2, 2.7, 1.3), (6.0, 1.1, .85), 30), mit=B)          # Irmi watet heran, Steg hinten
    B('e22x', ((1.0, 4.0, 2.2), (-.25, .35, 1.8), 29))                                                  # DU und Irmi nah, Platz nach oben
    B('e22y', ((1.0, 4.0, 2.2), (-.25, .35, 1.95), 27))                                                  # DU und Irmi nah, Platz nach oben
    ohne_schnur('e22z', ((-3.6, -5.4, 2.5), (1.5, .7, 1.2), 26), mit=B)                                 # Schwan steckt im Schlamm, Ufer mit Anglern dahinter
