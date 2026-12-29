"""Kamerafahrten auf dem Sportplatz (Version 2). Ansicht a: Tor rechts (x 4.6, y 3..8), Schule hinten (+y), Trainerzone bei x -26 (Ansicht c).
Kapitel "hook": Fahrten hoo1-hoo14. Fuer Blicke nach -x und -y kommen Sued- und Westseite dazu (nur fuer hoo*, sonst bleibt der Platz wie er war)."""
from mathutils import Vector
_will = sys.argv[sys.argv.index('--fahrt') + 1]
if ANSICHT == 'a' and (_will == 'alle' or 'hoo' in _will):
    if _will not in ('hoo1', 'hoo4', 'hoo7', 'hoo9', 'hoo10', 'hoo13'):         # diese Fahrten sehen nur nach Norden und Osten: Speicher sparen
        # ---------- Gegenseiten: Banden, Hecke, Baeume, Haeuser, Huegel im Sueden und Westen ----------
        _alt = set(bpy.data.objects.keys())
        _laub = []
        for _i in range(12):                                                     # Banden im Sueden, Schrift nach +y
            _s, _c, _c2 = bands[(_i * 5 + 2) % 6]
            _x = -27 + _i * 3.5
            box(_x, -12.6, .1, 3.4, .1, .92, _c, .03)
            text(_s, _x, -12.53, .56, .44 if len(_s) < 13 else .36, _c2, rot=(90, 0, 180), extrude=.003)
        for _i in range(7):                                                      # Banden im Westen, Schrift nach +x
            _s, _c, _c2 = bands[(_i * 5 + 1) % 6]
            _y = -9 + _i * 3.5
            box(-17.4, _y, .1, 3.4, .1, .92, _c, .03, 90)
            text(_s, -17.33, _y, .56, .44 if len(_s) < 13 else .36, _c2, rot=(90, 0, 90), extrude=.003)
        _laub += made(hedge, -31, -14.2, 16, -14.2, 1.75, 1.0, '#4d9a3a')
        _laub += made(hedge, -19, -12, -19, 14.5, 1.7, 1.0, '#4d9a3a')
        for _x, _y, _h in [(-29, -18, 5.8), (-22.5, -17.5, 5.0), (-14.5, -18.5, 6.0), (-8.6, -17.6, 5.2), (-1.5, -18.8, 6.2), (4.6, -17.6, 5.3), (11, -18.4, 6.0), (16.5, -15, 5.2),
                           (-23.4, -8.5, 5.4), (-22.8, -2.8, 6.0), (-22.8, 8.4, 5.2), (-23.6, 13.4, 5.8), (-24.5, 19, 5.4)]:
            _laub += made(tree, _x, _y, _h, random.choice(['#55a83a', '#4d9a36']), s=1.55)
        for _x, _y, _w, _wall, _roof, _sh, _r in [(-25, -29, 10, '#ffd98a', '#d1573a', '#3f8f88', 180), (-10.5, -30, 11, '#bfe0d4', '#c9533a', '#ffffff', 180), (3.5, -29, 10, '#f7b59a', '#a9483a', '#fff1d6', 180), (18, -27, 10, '#ffe3a0', '#d1573a', '#c65a3a', 180),
                                                (-36, -6, 9, '#ffd98a', '#d1573a', '#3f8f88', 90), (-36, 7, 9, '#f7b59a', '#b04a38', '#ffffff', 90)]:
            longhouse(_x, _y, _w, 7, 5.6, _wall, _roof, 2, 3, _r, _sh)
        for _a, _w, _h in [(176, 58, 17), (198, 56, 15), (220, 60, 18), (243, 56, 15), (266, 60, 19), (290, 58, 16), (313, 58, 18)]:
            hill(_a, 125, _w, _h, random.choice(['#93cc74', '#86c069', '#9cd47c']), lump=.2)
        for _a, _w, _h in [(170, 60, 25), (195, 58, 28), (222, 60, 24), (248, 60, 29), (275, 60, 25), (302, 60, 28), (328, 58, 24)]:
            hill(_a, 190, _w * 1.2, _h * 1.15, random.choice(['#9cc4ba', '#92bcc0', '#a6cabd']), lump=.35)
        leafify(_laub, .2, 1.8, cols=('#69c041', '#97d955', '#4a9c3a'))
        for _a, _z, _s in [(165, 58, 5), (190, 66, 5.5), (216, 54, 5), (238, 68, 6), (262, 56, 5), (284, 66, 5.5), (306, 57, 5.5)]:
            _r = math.radians(_a)
            for _i in range(7):
                _k = _i - 3
                ball(math.cos(_r) * 170 + _k * math.sin(_r) * _s * .8, math.sin(_r) * 170 - _k * math.cos(_r) * _s * .8, _z + random.uniform(0, .3) * _s, _s * (1.05 - abs(_k) * .17) * random.uniform(.85, 1.1), mat('#ffffff', 1, emit=.5), lumpy=.1, sub=4)
        # die Rueckseiten liegen im Schatten: eine zweite, schattenlose Sonne nur fuer die neuen Dinge (Light Linking)
        _neu = [o for o in bpy.data.objects if o.name not in _alt]
        _col = bpy.data.collections.new('gegen')
        for _o in _neu:
            _col.objects.link(_o)
        _d = bpy.data.lights.new('gegensonne', 'SUN')
        _d.energy, _d.color, _d.use_shadow = 2.3, rgb('#fff0d2')[:3], False
        _l = bpy.data.objects.new('gegensonne', _d)
        _l.rotation_euler = [math.radians(v) for v in (52, 0, 146)]
        bpy.context.scene.collection.objects.link(_l)
        _l.light_linking.receiver_collection = _col
    for _o in bpy.data.objects:                                              # Baum im Suedwesten: ohne den grossen Schattenfleck im Vordergrund
        _q = _o.matrix_world @ ((Vector(_o.bound_box[0]) + Vector(_o.bound_box[6])) / 2) if _o.type == 'MESH' else None
        if _q and math.hypot(_q.x + 7.6, _q.y + 6.4) < 3.2 and _q.z > .3:
            _o.visible_shadow = False
    # dichterer Rasen, wo die Kamera nah ist
    lawn(-10, 1.0, -6.5, 15, 120)
    lawn(-6.5, 7.5, -3, 15, 200)
    lawn(-3, 7.5, 1, 13, 60)
    lawn(-6.5, -9, 6.5, -4.2, 120)
    # Vordergrund fuer die seitliche Fahrt (hoo2): Huetchen, Baelle, Leibchen
    cyl(.32, -2.75, 0, .022, 1.42, '#fff6d8'); prism([(0, 0), (.4, .15), (0, .32)], .015, '#ff5a4a', (.33, -2.75, 1.08))
    cone(-.35, -2.2); cone(-.02, -2.0, 1, '#ffcf1f'); football(.95, -2.2); football(1.18, -1.95, c='#ffd23e')

    def L(id, *P, **k):
        fahrt('sportplatz', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': {'hoo11': 2, 'hoo3': 0, 'hoo5': 0, 'hoo9': 0, 'hoo13': 0, 'hoo14': 0}.get(id, 1) if '--final' in sys.argv else 0, 'exposure': .12, **k})
    L('hoo1', ((-4.9, .55, .7), (0, 1.65, .85), 30), ((-3.6, .8, 1.0), (0, 1.65, .95), 30), ((-2.35, 1.2, 1.22), (.1, 1.66, 1.02), 30))          # hinter dem Ball her auf DU zu
    L('hoo2', ((.1, -4.1, 1.0), (-.4, 2.2, 1.02), 26), ((1.6, -4.0, 1.15), (-.35, 2.2, 1.0), 26))                                                # Totale von der Seite, an der Eckfahne vorbei
    L('hoo3', ((.5, .72, .2), (-.2, 1.9, .23), 32), ((.32, .86, .19), (-.2, 1.9, .23), 32))                                                   # Fuesse im Gras
    L('hoo4', ((-.1, -.1, 1.1), (-.34, 1.6, 1.0), 29), ((-.95, -.05, 1.16), (-.3, 1.6, 1.0), 29), ((-1.6, .4, 1.22), (-.2, 1.65, .98), 29))    # Bogen um den haengenden Ball
    L('hoo5', ((1.05, -.2, 1.36), (-1.1, 1.95, .98), 28), ((.85, -.05, 1.32), (-1.1, 1.95, .98), 28))                                          # ueber die Schulter auf Ball und Schuetze
    L('hoo6', ((4.75, 7.1, 1.05), (1.6, 3.1, 1.0), 27), ((4.2, 6.6, 1.15), (1.5, 3.1, 1.0), 27))                                              # aus dem Tor: Torwart vorn, DU hinten
    L('hoo7', ((.55, .1, .75), (.3, 2.6, 1.72), 30))                                                                                         # Taube von unten, DUs Kopf unten im Bild
    L('hoo8', ((-5.6, -4.6, 4.7), (.1, 2.4, .5), 28), ((-4.9, -5.0, 4.8), (.1, 2.4, .5), 28))                                                 # hoch und weit weg
    L('hoo9', ((-.35, .15, 1.05), (1.25, 1.8, 1.2), 29), ((.0, -.05, 1.0), (1.25, 1.8, 1.2), 29))                                             # neben Herrn Brandt
    L('hoo10', ((1.35, .45, .34), (1.5, 1.75, .24), 33))                                                                                     # seine Schuhe
    L('hoo11', ((-4.0, 9.7, 1.1), (-5.6, 12.4, .85), 28), ((-2.4, 6.6, 1.3), (-5.5, 12.4, .95), 28), ((.1, 2.6, 1.5), (-5.3, 12.4, 1.0), 28), ((2.7, -.9, 1.62), (-4.9, 12.4, 1.0), 28))   # zwoelf Meter zurueck
    L('hoo12', ((-6.9, 9.8, .5), (-5.55, 12.4, .66), 28), ((-6.7, 10.2, .8), (-5.55, 12.4, .86), 28), ((-6.45, 10.75, 1.12), (-5.55, 12.4, 1.04), 28))   # DU, weit weg, Halbprofil
    L('hoo13', ((-2.35, .3, .5), (-.6, 1.8, .74), 30), ((-2.2, .42, .48), (-.6, 1.8, .74), 30))                                              # Herr Brandt im Gras
    L('hoo14', ((-4.6, 9.2, 1.3), (-.1, 1.9, .85), 60), ((-4.3, 8.75, 1.28), (-.1, 1.9, .85), 60))                                             # alle gucken
# ---------- Folge 2 (ep02-lautstaerke), Fahrten e2* ----------
if ANSICHT == 'a' and any(_w.startswith('e2') for _w in sys.argv[sys.argv.index('--fahrt') + 1].split(',')):
    _FIN2 = '--final' in sys.argv; bpy.context.view_layer.update()

    def Z(id, *S, **k):
        fahrt('sportplatz', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 2 if _FIN2 else 0, 'samples': 6 if _FIN2 else 3, **k})
    Z('e2p1', ((-3.2, -6.4, 1.45), (-.6, 2, .75), 26), ((-2.4, -6.6, 1.45), (-.6, 2, .75), 26))
    Z('e2p2', ((-2.0, -3.4, 1.2), (.4, .3, 1.05), 30))

# ---------- Folge 3 (Kapitel spiel und frage): Fahrten n1-n6, Blicke nur nach Norden und Osten ----------
if ANSICHT == 'a' and _will.startswith('n'):
    for _o in bpy.data.objects:                                              # der Baum neben der alten Kamera steht sonst im Bild
        _q = _o.matrix_world @ ((Vector(_o.bound_box[0]) + Vector(_o.bound_box[6])) / 2) if _o.type == 'MESH' else None
        if _q and math.hypot(_q.x + 7.6, _q.y + 6.4) < 3.2 and _q.z > .3:
            _o.hide_render = True
        if _o.type == 'FONT' and 'BERGHEIM' in _o.data.body:                 # andere Stadt
            _o.data.body = 'OBERNICKEN'
    _TX = -16.5                                                             # zweites Tor im Westen, offen nach +x
    for _y in (GY0, GY1):
        cyl(_TX, _y, 0, .06, GH, wh); ball(_TX, _y, GH, .064, wh)
        tube([(_TX, _y, GH), (_TX - .55, _y, GH - .03), (_TX - 1.55, _y, .05), (_TX, _y, .05)], .025, mat('#dfe5f0', .4))
    tube([(_TX, GY0 - .06, GH), (_TX, GY1 + .06, GH)], .06, wh)
    netgrid(lambda u, v: (_TX - (back(u, v)[0] - GX), *back(u, v)[1:]), 34, 20)
    line(_TX, -9, _TX, 17); line(_TX, .8, _TX + 3.2, .8); line(_TX, 10.2, _TX + 3.2, 10.2); line(_TX + 3.2, .8, _TX + 3.2, 10.2)
    lawn(-17, -6, -6.5, 11, 70)
    lawn(6, -1, 9, 12, 200)

    def Ln(id, *S):
        _f = '--final' in sys.argv
        fahrt('sportplatz', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], flicken=1 if _f else 0, samples=6 if _f else 3, exposure=.12)
    Ln('n1', ((-1.0, 2.6, 1.25), (4.6, 5.6, 1.15), 27), ((-.3, 2.9, 1.25), (4.6, 5.6, 1.15), 27))           # auf das rechte Tor
    Ln('n2', ((-6.6, -5.6, 1.75), (-6.0, 8, 1.3), 18), ((-5.4, -5.6, 1.75), (-6.0, 8, 1.3), 18))            # beide Tore, ganzes Feld
    Ln('n3', ((7.6, 1.6, .95), (7.0, 9, 1.0), 28), ((7.5, 2.0, .95), (7.0, 9, 1.0), 28))                    # hinter dem Tor, tief: Lotte
    Ln('n4', ((6.6, 3.0, 1.0), (9.6, 7.6, 1.08), 29), ((6.8, 3.2, 1.0), (9.6, 7.6, 1.08), 29))              # Gegenblick nach Nordosten
    Ln('n5', ((-9.6, 1.0, 1.35), (-16.0, 7.6, 1.2), 27), ((-10.2, 1.4, 1.35), (-16.0, 7.6, 1.2), 27))       # auf das linke Tor
    Ln('n6', ((-6.0, 2.2, 1.4), (-3.6, 14, 1.5), 27), ((-5.0, 2.2, 1.4), (-2.6, 14, 1.5), 27))              # Mittelfeld
# Folge 17, Teil F, 02 igel: Schiedsrichter (-.2, 4.4) zeigt auf den Punkt, DU (-1.6, 3.9), Tor rechts, Schule hinten
fahrt('sportplatz', 'e17_elfer', [{'pos': (-2.9, -.6, 1.35), 'ziel': (.4, 5.0, 1.25), 'linse': 28}, {'pos': (-2.0, .2, 1.3), 'ziel': (.3, 5.0, 1.3), 'linse': 28}]) if ANSICHT == 'a' and sys.argv[sys.argv.index('--fahrt') + 1] in ('alle', 'e17_elfer') else None
fahrt('sportplatz', 'e17_schiri', [{'pos': (-.9, 1.5, 1.45), 'ziel': (-.1, 4.6, 1.62), 'linse': 30}, {'pos': (-.65, 2.0, 1.45), 'ziel': (-.1, 4.6, 1.66), 'linse': 30}]) if ANSICHT == 'a' and sys.argv[sys.argv.index('--fahrt') + 1] in ('alle', 'e17_schiri') else None
