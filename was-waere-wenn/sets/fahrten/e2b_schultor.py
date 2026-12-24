"""Kamerafahrten am Schultor (Folge 2, Teil B). h1: Ansicht weg, h2/h3: Ansicht tag. Bodenspur des Handwagens: y = 0 (weg) bzw. y = 0,9..1,05 (tag)."""


def L(id, *P, **k):
    fahrt('e2b_schultor', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 5 if '--final' in sys.argv else 1, **k})


if ANSICHT == 'weg':
    # seitliche Mitfahrt: Kamera bleibt auf Hoehe des Wagens (Wagen etwa bei Kamera-x + 0,3), 7 m Weg
    L('e2b_h1', *[((x, -4.3, 1.22), (x + .35, 0, 1.06), 27) for x in (-3.5, -2.1, -.7, .7, 2.1, 3.5)])
    # nach dem Regieplan startschuss (Einstellungen 5-7)
    L('e2b_st6', ((-2.4, -3.6, 1.3), (-1.9, .8, .85), 26), ((-.9, -3.6, 1.3), (-.4, .8, .85), 26))
    L('e2b_st7', ((1.5, -1.3, .8), (.1, .7, .65), 32), ((1.0, -.75, .6), (.25, .6, .5), 32))
if ANSICHT == 'tag':
    L('e2b_h2', ((-2.9, -3.2, 1.45), (.0, 1.3, 1.36), 26), ((-2.05, -3.3, 1.4), (.05, 1.3, 1.34), 26))        # halbnah, schraeg vor dem Tor
    L('e2b_h3', ((-.35, -1.55, 1.3), (.02, 1.0, 1.2), 30), ((.2, -1.5, 1.27), (.04, 1.0, 1.2), 30))            # nah, DU links und Irmi rechts im Profil
    L('e2b_st8', ((.9, -1.9, 1.35), (-.5, 1.5, .85), 28), ((.25, -.7, 1.25), (-.6, 1.5, 1.0), 28))           # Regieplan startschuss 8-10
