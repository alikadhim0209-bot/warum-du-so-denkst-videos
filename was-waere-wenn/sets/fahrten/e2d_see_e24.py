"""Fahrten Kapitel 24 epilog (e24*), Ansicht m0r (Schwan heil, neues Pedal, 50 Loecher). x zum Schnabel, y links, z ueber der Wasserlinie. DU am Heck, Irmi am Bug."""
if ANSICHT == 'm0r':
    def Q(id, *P, **k):
        E(id, *[(tuple(T @ Vector(a)), tuple(T @ Vector(b)), c) for a, b, c in P], **k)
    for _o in bpy.context.scene.objects:                 # kein weisser Sonnenfleck unter den Gesichtern
        if _o.type == 'LIGHT':
            _o.visible_glossy = False
    Q('e24a', ((5.0, -5.6, 2.2), (.25, 0, 1.0), 28), ((4.1, -4.9, 1.95), (.25, 0, 1.05), 28))                    # Nummer sieben, ganz
    Q('e24b', ((3.3, -1.75, 1.75), (1.45, 0, 1.45), 32), ((3.15, -1.35, 1.8), (1.45, 0, 1.5), 32))           # Loecher im Hals
    Q('e24c', ((.5, -4.1, 1.45), (.05, 0, .98), 33), ((.05, -3.7, 1.4), (.02, 0, 1.0), 33))                  # Seite, beide
    Q('e24d', ((-2.1, -1.1, 1.68), (.7, .45, 1.12), 34), ((-1.95, -1.05, 1.66), (.7, .45, 1.13), 34))         # ueber DU auf Irmi
    Q('e24f', ((2.05, -1.08, 1.68), (-.7, .45, 1.12), 34), ((1.9, -1.03, 1.66), (-.7, .45, 1.13), 34))        # ueber Irmi auf DU
    Q('e24g', ((-.72, -.62, 1.34), (.76, .36, 1.2), 34), ((-.6, -.54, 1.33), (.76, .36, 1.22), 34))          # Irmi gross
    Q('e24h', ((.72, -.62, 1.34), (-.76, .36, 1.14), 34), ((.6, -.54, 1.33), (-.76, .36, 1.16), 34))         # DU gross
    Q('e24i', ((.75, -.72, 1.35), (-.22, .36, .25), 32))                                                    # neues Pedal, Blick runter
    Q('e24k', ((11.0, -9.6, 3.9), (0, 0, 2.15), 30), ((15, -13, 5.0), (0, 0, 2.6), 30))                         # Schlussbild: klein, See, Himmel
    E('e24l', ((1.9, 1.4, 1.8), (1.0, 88.4, 1.0), 74), ((1.75, 1.9, 1.78), (1.0, 88.4, 1.0), 74))              # Tele vom Steg: Quast vorn, Schwan draussen
    E('e24n', ((-.35, 11.5, 1.5), (.75, 8.8, 1.5), 36))                                                      # Quast am Stegende, von vorn
