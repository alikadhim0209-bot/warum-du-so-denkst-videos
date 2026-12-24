"""Kamerafahrten e2c_ziegelei (Folge 2, Kapitel 13 auftrag, 15 schornstein). b1, b2, b3, b7 und d1, d2, d3, d7 haben dieselbe Kamera."""
_FIN = '--final' in sys.argv


def Q(id, *S, **k):
    fahrt('e2c_ziegelei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 3 if _FIN else 0, 'samples': 8 if _FIN else 3, **k})


if ANSICHT == 'a':
    _ra = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.vertices) == 81000]   # Halme bei y 68..88: fuer a1 zu fern und fein (Luecken)
    for _o in _ra:
        _o.hide_render = True
    Q('a1', ((-17.5, 41.5, 1.2), (-31.0, 100, 28.5), 17), ((-18.5, 42.7, 1.2), (-31.1, 100, 29.0), 17))        # Totale: winzige Figuren, riesiger Schornstein
    for _o in _ra:
        _o.hide_render = False
    Q('a2', ((-30.6, 82.6, 1.1), (-33.9, 95, 5.2), 24), ((-31.4, 83.2, 1.1), (-33.9, 95, 5.8), 24))           # Dreiergruppe tief, Schaft ragt aus dem Bild
    Q('a3', ((-30.3, 86.6, 1.5), (-33.4, 92.4, 1.3), 28), ((-31.0, 86.7, 1.48), (-33.4, 92.4, 1.32), 28))    # Gespraech schraeg von rechts
    Q('a4', ((-37.3, 88.4, 1.5), (-32.9, 92.0, 1.2), 28), ((-36.8, 88.0, 1.48), (-32.9, 92.0, 1.22), 28))     # Gespraech schraeg von links
    Q('a5', ((-33.3, 90.3, 1.6), (-35.15, 92.7, 1.6), 32), ((-33.4, 90.45, 1.6), (-35.15, 92.7, 1.62), 32))   # nah Sprengmeister
    Q('a6', ((-32.75, 89.3, 1.25), (-31.35, 91.4, 1.16), 32), ((-32.65, 89.45, 1.25), (-31.35, 91.4, 1.18), 32))  # nah Held
    for _o in bpy.data.objects:                 # nur fuer a7: ferne Zaunfelder weg, ihre duennen Staebe machen Luecken
        if abs(_o.location.y - 84) < .2 and _o.location.x < -43 and any(q in sys.argv[sys.argv.index('--fahrt') + 1] for q in ('a7', 'alle')):
            _o.hide_render = True
    Q('a7', ((-29.6, 95.0, 1.6), (-33.3, 91.0, 1.32), 27), ((-30.3, 95.3, 1.56), (-33.3, 91.0, 1.32), 27))     # Gegenrichtung: Wiese und Stadt
if ANSICHT in 'bd':
    Q(ANSICHT + '1', ((3.2, -12.0, 1.65), (2.2, 100, 28), 23), ((2.1, -11.3, 1.62), (1.8, 100, 28), 23))    # Totale vom Band aus: Held Mitte, Schornstein links dahinter
    Q(ANSICHT + '2', ((14.5, -24.5, 1.7), (-.5, 100, 27.5), 24.5))                                           # seitlich weit weg, steht: hier faellt er quer durchs Bild
    Q(ANSICHT + '3', ((-.2, -3.9, 1.62), (-1.2, 30, 10.3), 23), ((-.45, -3.4, 1.6), (-1.2, 30, 10.3), 23))       # hinter dem Helden
    Q(ANSICHT + '7', ((4.4, -21.5, 1.7), (1.4, 100, 26.5), 24), ((3.4, -18.6, 1.65), (1.2, 100, 27), 24))      # Totale aus dem Publikum heraus (Ruecken im Vordergrund)
if ANSICHT == 'b':      # hier ist der Schornstein nie im Bild: b4 bis b6 gelten auch fuer 'er steht noch'
    Q('b4', ((-2.6, 4.6, 1.6), (.9, -8, 1.75), 26), ((-1.7, 4.8, 1.55), (.8, -8, 1.75), 26))          # Gegenrichtung: Publikum
    Q('b5', ((2.1, 2.5, 1.5), (-.05, 0, 1.36), 32), ((1.85, 2.3, 1.5), (-.05, 0, 1.38), 32))          # Held nah halb von vorn
    Q('b6', ((-3.6, -3.9, 1.55), (.7, .4, 1.3), 27), ((-3.0, -4.2, 1.55), (.7, .4, 1.3), 27))         # Held und Pelin schraeg, Wiese rechts
if ANSICHT == 'c':
    Q('c1', ((4.6, -11.6, 1.65), (5.5, 100, 9.5), 29), ((3.9, -10.6, 1.6), (5.5, 100, 9.5), 29))               # Totale, liegt der Laenge nach
    Q('c2', ((-2.2, -4.7, 1.6), (.75, 6, 1.75), 27), ((-1.6, -4.9, 1.58), (.85, 6, 1.75), 27))                 # Held umringt halbnah, Schornstein dahinter
    Q('c3', ((-2.9, 3.9, 1.6), (.5, -1.2, 1.32), 27), ((-2.2, 4.1, 1.55), (.5, -1.2, 1.32), 27))               # Held umringt von vorn, Stadt dahinter
    Q('c4', ((52, 86, 1.6), (32, 101, 2.6), 26), ((50, 85, 1.55), (31, 101, 2.6), 26))                         # am liegenden Kranz entlang
    Q('c5', ((14.5, -24.5, 1.7), (-.5, 100, 27.5), 24.5))                                                    # Kamera wie b2, liegt (Schnitt ohne Sprung)
