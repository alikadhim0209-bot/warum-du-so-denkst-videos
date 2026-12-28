"""Kamerafahrten Kueche am Herbstabend (Folge 12, Teil D, Kapitel 16 funk).
BAUEN: python3 sets/e12d_kueche.py --view a --fahrt alle [--final]
Standorte: DU sitzt [1.05, .6] blick 0 bis -30 | Mama steht erst am Fenster [.85, 1.42], ab der Uebergabe hinter dem Tisch [1.8, 1.5] | Tisch Mitte [1.98, .62], Platte z .748 | leerer Platz fuer Papa rechts | Ofen x -1.62, Front y 1.87
  fen     Mama am dunklen Fenster, draussen das Feld      ofen    Mamas Funkspruch: Mama halbnah, dann Ofen links
  tisch   Uebergabe, DU und Mama                            du      DU halbnah, oben Platz fuer das Gedankenbild
  hoch    Mama schaut hoch, von DUs Seite                   nix     DU und Mama ruhig, Rueckgabe
"""
if ANSICHT == 'a':
    gegenwand(-3.35, 7.0, 2.85, mat('#f4cd84', noise=.05, noise_scale=1.5), sockel=mat('#5fae8a', .55), sockelh=.9, leiste='#fff3dc', bilder=[(-1.9, 1.5, .5, .4, '#8fd0ff'), (-1.25, 1.62, .4, .5, '#ffb38a'), (2.5, 1.45, .56, .62, '#a9e0b0')])
    for _i, _q in enumerate(((-3.495, .95, 1.5), (-3.495, .3, 1.62))): group(lambda: picture(0, 0, _q[2], .5, .42, '#8fd0ff', '#ffe28a'), _q[0], _q[1], 0, 90)

    def P(id, *S): fahrt('e12d_kueche', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=4 if '--final' in sys.argv else 0)
    P('fen', ((.95, -.7, 1.46), (.35, 2.3, 1.42), 30), ((.75, -.3, 1.46), (.33, 2.3, 1.44), 30))
    P('ofen', ((.95, -.95, 1.36), (.3, 1.7, 1.27), 28), ((.5, -1.1, 1.3), (-.42, 2.0, 1.16), 27))
    P('tisch', ((2.3, -1.95, 1.42), (1.5, .9, 1.12), 28), ((1.98, -1.8, 1.4), (1.45, .9, 1.13), 28))
    P('du', ((2.35, -1.3, 1.3), (1.5, .8, 1.5), 24), ((2.18, -1.18, 1.28), (1.42, .8, 1.52), 24))
    P('hoch', ((1.3, -.4, 1.2), (1.78, 1.5, 1.48), 30), ((1.38, -.25, 1.2), (1.76, 1.5, 1.5), 30))
    P('nix', ((2.3, -1.4, 1.34), (1.5, .8, 1.44), 25), ((2.12, -1.24, 1.32), (1.46, .8, 1.45), 25))
