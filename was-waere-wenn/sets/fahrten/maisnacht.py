"""Fahrten im Mais bei Nacht, die Maschine steht (Folge 12, Kapitel 26 und 28). Nur Ansicht c.
  python3 sets/maisnacht.py --fahrt <id|alle> --view c [--final]     im Shot: S(1, 'maisnacht_a', { fahrt: 'maisnacht_e_totale' }, ...)
Orte: DU sitzt bei (-.95, -2.9), Schuhspitze y -2,45, Spitzen der Maschine y -1,05 (1,40 m). Papa kniet/steht bei (.35, -2.65), sitzt in 28 bei (-.12, -2.95).
Alle Kameras stehen vor beiden (kleineres y) und schauen nach +y: DU immer links, Papa immer rechts, Maschine hinten."""
if ANSICHT == 'c':
    def f(id, *K, **o): fahrt('maisnacht', id, [{'pos': p, 'ziel': z, 'linse': l} for p, z, l in K], **{'samples': 20 if '--final' in sys.argv else 4, 'flicken': 4 if '--final' in sys.argv else 0, **o})
    # Totale mit beiden und der Maschine, langsam heran
    f('e_totale', ((1.0, -6.7, 1.45), (-.05, -1.2, 1.15), 27), ((.45, -5.7, 1.2), (-.15, -1.6, 1.0), 27))
    # Schuh und Messer in einem Bild, Abstand sichtbar. Kamera rechts am Boden, schaut nach links
    f('e_schuh', ((2.7, -2.85, .62), (-1.0, -2.15, .45), 30), ((2.05, -2.6, .52), (-1.0, -2.15, .42), 30))
    # Leiter hinter dem Schneidwerk rechts an der Kabine
    f('e_leiter', ((2.55, -4.0, 1.25), (.95, 1.0, 1.75), 32), ((2.2, -3.2, 1.35), (1.0, 1.0, 1.45), 32))
    # DU nah und halbnah, von rechts vorn (Gegenschuss)
    f('e_du', ((.55, -5.0, 1.0), (-.85, -2.9, .80), 32), ((.05, -4.25, .95), (-.92, -2.9, .84), 34))
    f('e_dunah', ((.62, -4.86, 1.0), (-.92, -2.9, .92), 40), ((.36, -4.52, .98), (-.93, -2.9, .93), 40))
    # Papa kniet: Schuss von links vorn, leicht von unten
    f('e_papa', ((-1.75, -4.75, .85), (.30, -2.65, .95), 32), ((-1.2, -4.2, .80), (.32, -2.65, .98), 34))
    f('e_papanah', ((-1.46, -4.9, .86), (.33, -2.65, 1.13), 40), ((-1.18, -4.54, .84), (.33, -2.65, 1.14), 40))
    # Papa steht vor DU: DUs Blick nach oben
    f('e_steht', ((-1.3, -4.9, .62), (.25, -2.5, 1.18), 27), ((-1.0, -4.4, .58), (.28, -2.5, 1.32), 27))
    # Papas Blick wandert an DU hoch: Schuh, Knoechel, Knie, Ellbogen, Kinn
    f('e_blick', ((.42, -4.2, 1.05), (-.66, -2.78, .10), 44), ((.40, -4.24, 1.05), (-.80, -2.85, .45), 44), ((.38, -4.28, 1.05), (-.90, -2.9, .84), 44))
    # Hoch in den Himmel: von den beiden hinauf zum grossen Bild
    f('e_himmel', ((-.2, -6.5, .75), (-.35, -1.5, 1.05), 25), ((-.2, -6.35, .65), (-.45, -1.0, 2.6), 25), ((-.2, -6.2, .55), (-.55, -1.0, 4.4), 25))
    # 28: beide sitzen nebeneinander, die Maschine im Ruecken
    f('e_zwei', ((-.2, -6.0, 1.05), (-.55, -2.9, .82), 30), ((-.5, -4.9, .92), (-.6, -2.9, .78), 32))
    f('e_zweinah', ((-.85, -5.35, .92), (-.55, -2.9, .92), 34), ((-.45, -5.0, .92), (-.55, -2.9, .94), 34))
    f('e_zdu', ((-.20, -5.2, .95), (-1.0, -2.9, .92), 42), ((-.34, -4.85, .94), (-1.0, -2.9, .93), 42))
    f('e_zpapa', ((-.85, -5.25, .90), (-.12, -2.95, 1.05), 42), ((-.72, -4.9, .88), (-.12, -2.95, 1.06), 42))
    # Kran hoch ueber die Gasse zum Schluss
    f('e_kran', ((-.35, -5.2, 1.0), (-.5, -2.6, .85), 28), ((-.2, -6.4, 2.1), (-.4, -2.0, .95), 28), ((-.05, -7.3, 3.5), (-.3, -1.2, 1.0), 28))
