"""Kamerafahrten in Tante Irmis Stube (Folge 2, Kapitel 14 "kopfhoerer"). Raum: x -2.1..2.1, y -1.8..1.8.
Vierte Wand ist ausgeblendet (vorn(False)), solange die Kamera davor steht; vor Blicken nach -y vorn(True) rufen."""
if ANSICHT == 'a':
    _FIN = '--final' in sys.argv

    def G(id, *S, **k):
        fahrt('e2c_gartenhaus', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 6 if _FIN else 0, **k})
    vorn(False)
    G('e2c_gh1', ((-1.32, -1.95, 1.5), (.42, .75, .92), 25), ((-1.02, -1.72, 1.42), (.44, .75, .94), 25))          # Totale vom Fernseher her: Irmi und Tuer
    G('e2c_gh2', ((-.92, -1.1, 1.3), (.98, .36, 1.1), 33), ((-.66, -1.0, 1.28), (1.0, .36, 1.12), 33))              # Irmi halbnah, Halbprofil
    G('e2c_gh3', ((.72, -1.75, 1.34), (.2, 1.0, 1.0), 32), ((.42, -1.62, 1.32), (.2, 1.0, 1.02), 32))               # Held neben dem Sessel (oder in der Tuer), Irmi rechts angeschnitten
    G('e2c_gh5', ((.15, -2.85, 1.28), (.45, .6, .96), 34), ((.5, -2.8, 1.26), (.47, .6, .96), 34))                  # Zweier von der Seite
    G('e2c_gh6', ((.35, -.12, 1.08), (-1.59, .22, .93), 38), ((.12, -.05, 1.05), (-1.59, .22, .92), 38))            # Fernseher nah (Irmis Blick)
    for _o in RE + REGAL:                                                    # die Kamera steht hinter der rechten Wand
        _o.visible_camera = False
    vorn(True)
    G('e2c_gh4', ((2.85, -.82, 1.52), (-1.5, -.08, .98), 38), ((2.55, -.74, 1.48), (-1.5, -.08, .98), 38))          # ueber Irmis Schulter auf den Fernseher
