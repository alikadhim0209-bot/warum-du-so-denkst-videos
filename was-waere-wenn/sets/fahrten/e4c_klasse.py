"""Kamerafahrten Klassenzimmer (Folge 4), alles Tag, keine Abendfassung.

STAND: abgebrochen. Ansicht b ist gerendert und ohne Figuren angesehen, Ansicht a ist noch NIE gelaufen. Alle Figurenstandorte sind geplant, nicht geprueft.

SHOT:  S(1, 'e4c_klasse_a', { fahrt: 'e4c_klasse_ueberdu' }, k => { k.weg([0, 1, 'lin']); ... })      stehend: k.weg(.5)
BAUEN: python3 sets/e4c_klasse.py --view a --fahrt tot,zoel     und     --view b --fahrt dul,zwei      (ohne --final = Entwurf)
ACHTUNG: zwei Ansichten mit eigenen Koordinaten. b ist derselbe Raum um 180 Grad gedreht (Fenster dort rechts). Shot und Fahrt muessen zur selben Ansicht gehoeren.

ANSICHT a (Blick zur Tafel, nach +y), Shot-Set 'e4c_klasse_a'
  tot      Totale von hinten, langsam nach rechts (0,7 m)
  zoel     Frau Zoellner halbnah am Pult
  tafel    Frau Zoellner halbnah an der Tafel, Kamera von links
  ueberdu  ueber die Schulter von DU auf Frau Zoellner
  Standorte: DU sitzt welt [0, -.58], legs 'sit', seat 150, blick 90 | DU steht [0, -.62], blick 90 | Zoellner am Pult [1.9, 2.82], blick -110 | Zoellner an der Tafel [.5, 2.75], blick -60 | Zoellner bei ueberdu [1.05, 2.6], blick -110
             Mitschueler sitzen [2.85, .3], blick 95 und [-2.75, .9], blick 85, seat 150 | Tisch von DU: Platte z = .705, Mitte [0, -.1], Heft bei [0, -.15]

ANSICHT b (Blick in die Klasse), Shot-Set 'e4c_klasse_b'
  dul      DU halbnah am Tisch, Kamera von links
  dur      DU halbnah, Kamera von rechts, STEHT (k.weg(.5))
  ueberz   ueber die Schulter von Frau Zoellner auf DU
  zwei     beide im Profil/Halbprofil am Tisch, Heft geht hin und her
  totb     Totale in die Klasse
  Standorte: DU sitzt welt [0, .5], legs 'sit', seat 150, blick -90 | DU steht [0, .5], blick -90 | Zoellner bei ueberz [-.62, -1.55], blick 75, weich 3 | bei zwei [.35, -.85], blick 110 | bei totb [-1.0, -.9], blick 60
             Mitschueler sitzen [-1.55, 1.98], blick -88 und [1.55, 1.98], blick -95, seat 150 | Tisch von DU: Mitte [0, 0], Heft bei [0, .05, .705]
"""
_FIN = '--final' in sys.argv


def Q(id, *S, **k):
    fahrt('e4c_klasse', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if _FIN else 0, 'samples': 6 if _FIN else 3, **k})


def _du_tisch():
    """Tisch von DU, in beiden Ansichten derselbe. Stuhl bei +y, Mitte der Platte frei fuers Heft."""
    desk(1.3, top='#d2904c')
    place(lambda: chair('#e8553c'), 0, .56, 0)
    book(-.47, .08, .705, .2, .27, .035, '#3f7fd1', 7); book(-.465, .085, .74, .18, .25, .03, '#ffbf3a', -4)
    pencils(.5, .12, .705, '#5db04a')
    _o = cyl(.3, -.06, .70, .0075, .17, mat('#ffcf3a'), rot=(0, 90, 38), seg=8); _o.location.z = .714


def _wimpel(y):
    _p = [(-3.8 + _i * .38, y - .12, 3.02 - .16 * math.sin((_i % 7) / 7 * 3.14)) for _i in range(21)]
    tube(_p, .008, '#8a5a33')
    for _i, _q in enumerate(_p[:-1]):
        prism([(-.11, 0), (.11, 0), (0, -.24)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8'][_i % 5]), (_q[0] + .19, _q[1], _q[2] - .01))


def _mitte(o):
    _v = [o.matrix_basis @ Vector(c) for c in o.bound_box]
    return sum(_v, Vector()) / 8


if ANSICHT == 'a':
    bpy.context.view_layer.update()
    # ABC-Leiste und Rechnungen fuer Kleine weg, dafuer Bruchrechnen und Wimpel
    for _o in list(bpy.context.scene.objects):
        if _o.type in ('LIGHT', 'CAMERA'):
            continue
        _m = _mitte(_o)
        if _m.y > 3.3 and 2.6 < _m.z < 3.05 and abs(_m.x) < 2.36 and max(_o.dimensions) < .5:
            bpy.data.objects.remove(_o)
        elif _o.type == 'FONT' and abs(_m.x - (tx - .8)) < .3 and 1.3 < _m.z < 2.4:
            bpy.data.objects.remove(_o)
    text('3/4 + 1/8 = ?', tx - .75, yy, 2.0, .27, ch, extrude=.001, font='Baloo2-ExtraBold.ttf')
    text('Hausaufgabe:', tx - .75, yy, 1.62, .23, mat('#ffe27a', .95), extrude=.001, font='Baloo2-ExtraBold.ttf')
    text('Nr. 1, 2, 3', tx - .75, yy, 1.32, .27, ch, extrude=.001, font='Baloo2-ExtraBold.ttf')
    _wimpel(B)
    place(_du_tisch, 0, -.1, 0, 180)
    Q('tot', ((-1.25, -3.2, 1.7), (.15, 1.5, 1.05), 25), ((-.55, -3.05, 1.62), (.3, 1.5, 1.05), 25))
    Q('zoel', ((.55, .35, 1.42), (1.85, 2.8, 1.22), 31), ((.8, .6, 1.4), (1.88, 2.8, 1.24), 31))
    Q('tafel', ((-1.0, .55, 1.35), (.5, 2.75, 1.22), 31), ((-.75, .75, 1.34), (.52, 2.75, 1.24), 31))
    Q('ueberdu', ((.5, -2.1, 1.5), (.95, 2.6, 1.15), 30), ((.38, -1.95, 1.48), (.95, 2.6, 1.15), 30))

if ANSICHT == 'b':
    bpy.context.view_layer.update()
    for _o in fg:                                        # altes Pult mit der Mathearbeit
        bpy.data.objects.remove(_o)
    # Umgedreht liegen die Fenster rechts: Sonnenblende links weg, Fenster hinueber, Sonne von rechts
    for _o in list(bpy.context.scene.objects):
        if _o.type == 'LIGHT':
            if _o.name.startswith('sp'):
                bpy.data.objects.remove(_o)
        elif _o.type == 'MESH' and not _o.visible_camera and not _o.visible_diffuse and abs(_o.location.x + W / 2) < .02:
            bpy.data.objects.remove(_o)
    _dreh = Matrix.Translation((0, 1.6, 0)) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation((0, -1.6, 0))
    for _o in list(bpy.context.scene.objects):
        if _o.type in ('LIGHT', 'CAMERA'):
            continue
        _m = _mitte(_o)
        if _m.x < -3.45 and -1.0 < _m.y < 3.45 and 1.0 < _m.z < 3.0 and max(_o.dimensions) < 2.4 and not (_m.y > 3.3):
            _o.matrix_basis = _dreh @ _o.matrix_basis
    # Fenster standen bei y = .4 und 2.3, stehen jetzt bei .9 und 2.8
    for _y in (.9, 2.8):
        for _i in range(9):
            cyl(W / 2 - .1, _y - .5 + _i * .125, .18, .045, .62, mat('#fff3dc', .4), bevel=.02, seg=14) if _y < 2 else None
    sunpatch([(.2, 1.35, 1.55, 2.65), (2.15, 1.35, 3.45, 2.65)], W / 2, 4.0, 33, slant=-.12, lim=W / 2 - .3)
    # linke Wand: Pinnwand (in Ansicht a rechts)
    place(lambda: (box(0, -.02, 0, 2.3, .04, 1.15, mat('#c98746', wood=True), .02), box(0, -.045, .06, 2.18, .01, 1.03, mat('#e0b070', 1, noise=.2, noise_scale=30), 0),
                   [drawing(-.78 + _i % 5 * .4, -.05, .14 + _i // 5 * .5, _i * 3 + _i // 5 * 2) for _i in range(10)]), -W / 2, 0, 1.4, 90)
    place(_du_tisch, 0, 0, 0, 0)
    place(lambda: schoolbag('#e23b30', '#3f7fd1'), .85, .3, 0, 20)
    Q('dul', ((-1.15, -1.55, 1.32), (.0, .5, 1.02), 30), ((-.9, -1.35, 1.3), (.0, .5, 1.04), 30))
    Q('dur', ((1.4, -1.25, 1.36), (.05, .5, 1.05), 31))
    Q('ueberz', ((-1.05, -2.75, 1.62), (-.05, .5, 1.05), 31), ((-.9, -2.6, 1.6), (-.03, .5, 1.05), 31))
    Q('zwei', ((-2.35, -1.55, 1.42), (.1, .0, 1.0), 27), ((-2.05, -1.55, 1.4), (.1, .0, 1.0), 27))
    Q('totb', ((1.1, -3.25, 1.7), (-.1, 1.2, 1.0), 25), ((.5, -3.1, 1.62), (-.1, 1.2, 1.0), 25))
