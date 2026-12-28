"""Kamerafahrten kammer (Folge 2)."""
def Q(id, *S, **k):
    fahrt('kammer', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if '--final' in sys.argv else 0, 'samples': 6 if '--final' in sys.argv else 3, **k})
if ANSICHT == 'a':
    Q('a1', ((-1.5, -1.5, 1.6), (.45, 1.5, 1.0), 24), ((-1.0, -1.55, 1.5), (.45, 1.5, 1.0), 24))   # Raum mit Tuer
    Q('a2', ((-.35, .15, 1.3), (.6, 1.6, 1.12), 28))                                          # DU an der Tuer
    Q('a3', ((1.1, 1.5, 1.55), (-.7, -1.0, .75), 24))                                         # von der Tuer zurueck
if ANSICHT == 'b':
    Q('b1', ((.7, -2.2, 1.45), (-.7, 1.2, .95), 26), ((.2, -2.25, 1.4), (-.7, 1.2, .95), 26))
    Q('b2', ((-.1, -1.35, 1.2), (-1.1, .3, 1.0), 32))
if ANSICHT == 'c':
    Q('c1', ((1.2, -1.5, 1.5), (-.4, .6, .5), 25))
if ANSICHT == 'd':
    Q('d1', ((-1.35, -1.4, 1.3), (.1, .9, 1.02), 24))                                           # Schulflur, Tuer links
    Q('d2', ((1.1, -1.0, .75), (.0, 1.2, .35), 27))                                            # Boden vor der Tuer
if ANSICHT == 'e':
    Q('e1', ((-.75, -1.65, 1.35), (.15, .9, .85), 22), ((-.3, -1.68, 1.3), (.2, .9, .85), 22))   # Stube: DU links hinten, Irmi im Sessel
    Q('e2', ((-.75, -.55, 1.12), (1.0, .4, .88), 27))                                          # Irmi nah
    Q('e3', ((.75, -.35, 1.15), (-1.5, .5, .88), 30))                                          # Fernseher
    Q('e4', ((.9, -1.3, 1.3), (-.25, .75, 1.05), 27))                                          # DU
