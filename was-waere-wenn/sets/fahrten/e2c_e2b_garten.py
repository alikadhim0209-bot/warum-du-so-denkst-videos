"""Teil C, Kapitel "hecke": Kamerafahrten im Garten (Ansicht tag). Achse Quast (hinten) - DU (vorn); die Kamera bleibt immer links davon (x kleiner)."""
if ANSICHT == 'tag' and any(_w.startswith('e2c_he') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    # ---------- Gegenseite fuer Blicke nach -y: vor Ort Front nach -y gebaut, dann um 180 Grad gedreht (y = -6.4) ----------
    with neu() as _g:
        hecke(-15, 13, 0, 1.3, .5, 1500, '#458f3a')
        for _x, _y, _h, _s, _c in ((-9.5, 3.2, 5.2, 1.5, '#58aa3a'), (-3.2, 4.4, 5.6, 1.5, '#4f9e35'), (3.6, 3.4, 4.8, 1.35, '#58aa3a'), (9.6, 4.6, 5.4, 1.5, '#4f9e35')):
            baum(_x, _y, _h, _s, _c, zweige=False, blatt=380)
        for _x, _r, _b in ((-7.4, .6, ('#ff7fab', '#ffd0df')), (-1.0, .55, ('#ffffff', '#fff0b0')), (1.9, .6, ('#b98cf0', '#e0c8ff')), (6.4, .55, ('#ffd23e', '#fff0b0'))):
            busch(_x, -.75, _r, bl=_b)
        for _x, _w, _r in ((-6.4, '#ffe09a', '#cf5638'), (.8, '#9fd2c0', '#d1573a'), (7.6, '#f7a48c', '#a9483a')):
            house(_x, 11, 6.2, 5, 5.0, _w, _r, 0, 2, 3, False, '#fff0d8')
        for _i in range(11):
            ball(-30 + _i * 6, 26, 1.2, 2.6 + (_i % 3) * .5, mat('#4f9e4a', .95, noise=.3), lumpy=.3, sub=3)
    gruppe(_g.o, 0, -6.4, 180)

    def H(id, *P, **k):
        fahrt('e2b_garten', 'e2c_he' + id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': 4 if '--final' in sys.argv else 1, **k})
    H('1', ((.1, -.6, 1.95), (2.95, 4.7, 1.45), 28), ((.75, .3, 1.8), (3.0, 4.7, 1.45), 28))              # Totale: DU von hinten, Quast ueber der Hecke
    H('2', ((.15, 2.55, 1.6), (3.25, 4.55, 1.5), 30), ((.75, 2.6, 1.58), (3.3, 4.6, 1.52), 30))            # Zweier im Profil ueber die Hecke
    H('3', ((1.95, 3.55, 1.72), (3.45, 5.3, 1.78), 31), ((2.25, 3.8, 1.75), (3.45, 5.3, 1.84), 31))        # Quast halbnah bis nah, Stapel rechts
    H('4', ((2.35, 2.15, 1.62), (3.3, 5.3, 1.68), 32), ((2.2, 2.5, 1.64), (3.3, 5.3, 1.74), 32))           # ueber die Schulter von DU auf Quast
    H('5', ((1.75, 5.85, 2.05), (3.35, 3.7, 1.35), 27), ((1.95, 5.75, 2.0), (3.35, 3.7, 1.35), 27))        # Gegenschuss ueber Quasts Schulter auf DU
    H('6', ((1.9, 4.95, 1.62), (3.15, 3.7, 1.3), 31), ((2.1, 4.85, 1.56), (3.15, 3.7, 1.3), 31))           # DU nah
    H('7', ((1.15, -.1, 1.35), (-.1, 4.4, 1.35), 34), ((.6, .55, 1.32), (-.15, 4.4, 1.33), 34))            # Rueckblick: Irmi auf der Bank, Quast hinter der hohen Hecke
    H('8', ((1.0, 6.95, 2.2), (-.15, 3.3, 1.25), 28), ((.8, 6.9, 2.15), (-.2, 3.3, 1.25), 28))             # Rueckblick: ueber Quasts Schulter auf ihren Ruecken

# ---------- Kapitel "null" (Teil C): Irmis dunkles Gartenhaus bei Nacht ----------
if ANSICHT == 'nacht':
    fahrt('e2b_garten', 'e2c_nullg1', [dict(pos=(1.6, -4.2, 1.7), ziel=(-2.2, 2.6, 1.35), linse=27), dict(pos=(1.05, -3.6, 1.62), ziel=(-2.25, 2.6, 1.35), linse=27)], flicken=5 if '--final' in sys.argv else 0)
