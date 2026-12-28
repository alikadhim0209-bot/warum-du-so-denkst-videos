"""Folge 5: Familienkueche mit echter Einfahrt vor dem Fenster (nur Ansicht a). Raum und Tisch kommen unveraendert aus sets/kueche.py.
Fenster Mitte x .1, Breite 1.36, z 1.14-2.24, Scheibe auf y 2.5; Aussenwand y 2.75; Gegenwand y -3.4; Lieferwagen (1.6,7.2), Fahrertuer y 6.32.
Zustand = erster Buchstabe der Fahrt:  t Herbstmorgen · a Abend, Lampe an, Schnee draussen · s Schneemorgen · n Stromausfall · r Rueckblende vor 13 Jahren (Gitterbett, alter Kuehlschrank rechts vom Fenster)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kueche.py')).read().split('# ---------- Kaffeetafel (Ansicht c) ----------')[0]
for _a, _b in (
        ("box(WX + sx * WW / 4, YB + .1, WZ + WH * .56", "box(WX + sx * WW / 4, YB, WZ + WH * .56"),                      # Sprossen in die Scheibenebene
        ("box(WX, YB + .1, WZ, .06, .05, WH, F, .01)", "box(WX, YB, WZ, .06, .05, WH, F, .01)"),
        ("2.08 + .05 * math.cos(i * .8) ** 2, .056, .3", "2.17 + .04 * math.cos(i * .8) ** 2, .056, .24"),             # Schabracke hoeher, Vorhaenge ganz auf
        ("cyl(WX + sx * (.8 - i * .07), YB - .1, 1.2, .045", "cyl(WX + sx * (.84 - i * .055), YB - .1, 1.2, .04"),
        ("    pot(WX - .46 + i * .31, YB - .07, WZ - .01, c, l, tall=.12 + .06 * (i % 2))", "    pass"),              # Fensterbrett leer
        ("group(leaf, DX + DW / 2 + .01, YB - .05, 0, -52)", "group(leaf, DX - DW / 2 + .02, YB + .05, 0, 0)"),          # Tuer zu
        ("drawing(-3.2, 1.775, 1.46, 1.1, '#fff6e4', 0)", "pass"), ("in enumerate(zip('KIND',", "in enumerate(zip('',"),      # Platz fuer den Zettel
        ("    for i in range(22):\n        a, q", "    for i in range(0):\n        a, q"),                             # Streusel weg
        ("    cyl(TX + .05, TY + .05, .745", "    0 and cyl(TX + .05, TY + .05, .745"),
        ("        ball(TX + dx, TY + dy, .765 + dz", "        0 and ball(TX + dx, TY + dy, .765 + dz"),
        ("    cyl(TX - .27, TY - .12", "    0 and cyl(TX - .27, TY - .12"),
        ("    group(chair, TX - .1, TY + .72, 0, 8)\n    group(chair, TX + .74, TY - .02, 0, -82)", "    group(chair, 1.2, .35, 0, 109); group(chair, 2.05, 1.35, 0, -5); group(chair, 2.75, .7, 0, -84)")):
    assert _s.count(_a) == 1, (_s.count(_a), _a)
    _s = _s.replace(_a, _b)
_i, _j = _s.index('# Draussen vor dem Fenster'), _s.index('# Kacheln\n')                                        # gemalter Himmel weg
exec(compile(_s[:_i] + _s[_j:], 'kueche.py', 'exec'), globals())
from bl import _world, _sun, _mats
from e5_teile import *

ZUSTAND = zustand('tasnr', 't')
WEISS, NACHT, DUNKEL = ZUSTAND != 't', ZUSTAND in 'anr', ZUSTAND == 'n'
for _o in FLUR.o + GARTEN2.o:
    bpy.data.objects.remove(_o)


def weg(x0, x1, y0, y1, z0, z1):
    """Alles entfernen, dessen Mitte in diesem Quader liegt."""
    bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o.type != 'EMPTY']:
        p = o.matrix_world.translation
        if x0 < p.x < x1 and y0 < p.y < y1 and z0 < p.z < z1:
            bpy.data.objects.remove(o)


# ---------- Scheibe, Aussenwand ----------
_o = noshadow(box(WX, YB, WZ, WW, .006, WH, mat('#9fc4d8', .03, alpha=.05), 0))
FW = mat('#f7dca4', .85, noise=.06, noise_scale=2)
AY = 2.76
_L = []
for a, b, z0, z1 in ((-9, WX - WW / 2, 0, 3.7), (WX + WW / 2, DX - DW / 2, 0, 3.7), (DX + DW / 2, 9, 0, 3.7), (WX - WW / 2, WX + WW / 2, 0, WZ), (WX - WW / 2, WX + WW / 2, WZ + WH, 3.7), (DX - DW / 2, DX + DW / 2, DH, 3.7)):
    _L.append(box((a + b) / 2, AY, z0, b - a, .12, z1 - z0, FW, 0))
_L.append(box(-1.8, AY + .03, 0, 14.4, .12, .42, mat('#a86a50', .9, noise=.2, noise_scale=8), .02)); _L.append(box(5.7, AY + .03, 0, 6.6, .12, .42, mat('#a86a50', .9, noise=.2, noise_scale=8), .02))
_L[-2].location.x, _L[-2].scale.x = (-9 + DX - DW / 2) / 2, (DX - DW / 2 + 9) / 14.4
RB = mat('#fff2dc', .6)
for s in (-1, 1):
    _L.append(box(WX + s * (WW / 2 + .03), AY + .06, WZ - .04, .15, .14, WH + .08, RB, .02))
    lx = WX + s * (WW / 2 + .31)                 # Laeden
    _L.append(box(lx, AY + .09, WZ - .06, .36, .05, WH + .12, mat('#3f8f88', .7), .02))
    for k in range(10):
        _L.append(box(lx, AY + .118, WZ + .02 + k * (WH - .02) / 10, .27, .03, .07, mat('#58aaa2', .7), .01))
    _L.append(box(DX + s * (DW / 2 + .06), AY + .06, 0, .15, .14, DH + .1, RB, .02))
_L += [box(WX, AY + .06, WZ + WH - .02, WW + .2, .14, .13, RB, .02), box(WX, AY + .12, WZ - .13, WW + .34, .32, .09, RB, .02), box(DX, AY + .06, DH - .02, DW + .27, .14, .14, RB, .02)]
_L += [box(DX, AY + .0, 0, DW, .06, DH, mat('#b83f33', .6, wood=True), .01), box(DX, AY + .04, 1.25, .5, .03, .5, mat('#cfeeff', .1), .02), ball(DX - .36, AY + .09, 1.05, .04, BRASS, sub=3)]
_L += [box(DX, AY + .5, 0, 1.3, .9, .1, mat('#b9a48f', .9, noise=.15), .03)]
if WEISS and ZUSTAND != 't':
    for i in range(12):
        _L.append(ball(WX - WW / 2 - .1 + i * (WW + .2) / 11, AY + .16, WZ - .04, .1, schnee(), (1.1, 1.1, .5), lumpy=.12, sub=3))
    for i in range(24):
        _L.append(ball(-6 + i * .6, AY + .3, 0, .42, schnee(), (1, .8, .28 if abs(-6 + i * .6 - DX) > .8 else .05), lumpy=.12, sub=3))
for o in _L:
    noshadow(o)
_L.append(noshadow(box(3.4, 2.98, 1.95, .16, .16, .24, mat('#ffd98a', emit=0 if DUNKEL or not NACHT else 3), .02)))

box(DX, YB + .1, -.05, DW, .3, .065, mat('#a8683a', wood=True), .01)
box(WX, 2.15, .8725, .74, .42, .004, mat('#e9dfcb', .3), 0)                                                  # Boden des Spuelbeckens

# ---------- Einfahrt, Hecke, Nachbarn ----------
if WEISS:
    terrain(70, 40, schnee(), 0, 22.8, -.03, .16, .35, 120)
    FA = mat('#cfd6ea', .9, noise=.1, noise_scale=3, bump=.2)
    box(0, 7.2, -.1, 60, 3.3, .14, FA, .03)
    for y in (6.35, 7.95):                      # Reifenspuren
        for d in (-.07, .07):
            box(0, y + d, 0, 60, .09, .045, mat('#aeb8d4', .9), .01)
    for i in range(70):                         # geraeumter Rand
        for y in (5.5, 8.95):
            ball(-14 + i * .42 + random.uniform(-.1, .1), y, .0, random.uniform(.26, .4), schnee(), (1.2, .9, .6), lumpy=.2, sub=3)
    for i in range(9):                          # Tritte zum Fenster
        cyl(.42 + (.09 if i % 2 else -.09) + i * .05, 3.1 + i * .29, .035, .085, .02, mat('#b9c4e2', .9), seg=20).scale = (1, 1.6, 1)
    weg(-.4, 1.35, 5.2, 5.8, -.2, .3)
else:
    terrain(70, 40, mat('#9dbb4c', .95, color2='#84a83e', noise_scale=1.1, bump=.25), 0, 22.8, -.02, .12, .3, 80)
    PF = mat('#c9b39a', .85, noise=.15, noise_scale=2.5)
    box(0, 7.2, -.1, 60, 3.3, .14, PF, .03)
    for i in range(34):
        for j in range(4):
            box(-7.2 + i * .44 + (j % 2) * .22, 6.0 + j * .8, .03, .41, .76, .018, mat(random.choice(('#cdb69b', '#c2aa90', '#d8c3a8')), .85), .01)
    for i in range(6):                          # Trittplatten zum Fenster
        cyl(.42 + i * .07, 3.15 + i * .46, -.02, .26, .07, mat(('#d9c3a0', '#cdb48e')[i % 2], .9, noise=.15), seg=10, bevel=.015)
    grass(-6, 3, 7, 5.5, 1500, '#a9c653'); grass(-7, 8.9, 9, 10, 900, '#93b446')
    for _ in range(170):                        # Herbstlaub
        x, y = random.uniform(-6.5, 7.5), random.uniform(3.0, 9.9)
        o = ball(x, y, .05, .07, mat(random.choice(('#e8932e', '#d9632c', '#f2bc3f', '#b8472a')), .9), (1.2, .7, .12), sub=2); o.rotation_euler = (random.uniform(-.4, .4), random.uniform(-.4, .4), random.random() * 6)
hedge(-13, 10.5, 13, 10.5, 1.15, .7, '#4f8f5a' if WEISS else '#7f9a3a')
if WEISS:
    for i in range(60):
        ball(-13 + i * .44, 10.42, 1.14, .3, schnee(), (1.1, 1.3, .5), lumpy=.18, sub=3)
if WEISS:
    for x, y, h in ((-6.4, 12.6, 4.6), (-2.6, 13.2, 3.8), (3.3, 13, 4.2), (6.6, 12.4, 5.0), (11, 13.4, 4.6), (-10.5, 13, 5.2)):
        tanne(x, y, h)
else:
    for x, y, h, c in ((-6.2, 12.6, 4.6, '#e39a34'), (-2.4, 13.4, 4.0, '#c9622e'), (3.4, 13.2, 4.3, '#efb93f'), (6.8, 12.4, 4.8, '#d9762f'), (11, 13.4, 4.6, '#e39a34'), (-10.5, 13, 5, '#a9a63c')):
        tree(x, y, h, c)
RF = '#eef3ff' if WEISS else '#b9583c'
_lit = {'a': .8, 'r': .35}.get(ZUSTAND, 0)
for x, y, c in ((-9.5, 20, '#e6cf9a'), (-1.8, 21, '#dc9f86'), (5.4, 20, '#a9cfc0'), (13, 21, '#e9c07f'), (21, 19, '#c9a0b4')):
    house(x, y, 5.6, 5, 4.2, wall=c, roof=RF, cols=3, lit=_lit)
for hx, rx, rz, c in ((-20, 20, 7, '#a9bfe6'), (8, 26, 9, '#9db4e0'), (34, 18, 6.4, '#b4c6ea')) if WEISS else ((-20, 20, 6, '#c9b45c'), (8, 26, 8, '#b9a85a'), (34, 18, 5.6, '#d0b765')):
    ball(hx, 38, -.6, 1, mat(c, 1, noise=.08), (rx, 6, rz), sub=4)
if ZUSTAND == 't':
    for x, y, z, s_ in ((-7, 34, 13, 1.5), (4, 36, 15, 1.7)):
        cloud(x, y, z, s_)
with cap() as VAN:
    lieferwagen(1.6, 7.2, WEISS, False)
lamp_post(-2.7, 9.55, 3.2, on=ZUSTAND in 'ar')

# ---------- Gegenwand, Seitenwaende ----------
gegenwand(-3.4, 7.0, H, WALL, sockel=mat('#5fae8a', .55), sockelh=.9, leiste='#fff3dc', bilder=[(-1.9, 1.5, .5, .4, '#8fd0ff'), (-1.25, 1.62, .4, .5, '#ffb38a'), (2.5, 1.45, .56, .62, '#a9e0b0')])
with cap() as _c:
    box(.6, -3.17, .08, 1.9, .42, .82, mat(GREEN, .55), .01); box(.6, -3.17, .9, 1.98, .48, .05, mat(OAK, .5, wood=True), .012)
    for _i in range(4):
        box(-.1 + _i * .47, -2.95, .14, .45, .03, .7, mat(GREEN2, .5), .012); ball(-.1 + _i * .47 + .15, -2.92, .72, .02, BRASS, sub=3)
    for _z in (1.5, 1.95):
        box(.6, -3.25, _z, 1.7, .22, .035, mat(OAK, wood=True), .01)
    for _i, _q in enumerate(('#5fb0d8', '#ffc24a', '#f0604d', '#5fae8a', '#fff1d2', '#5fb0d8')):
        cyl(-.05 + _i * .26, -3.25, 1.535, .05, .1, mat(_q, .4), r2=.06, bevel=.006); cyl(-.05 + _i * .26, -3.31, 2.11, .12, .015, mat(_q, .3), rot=(80, 0, 0), bevel=.004)
    cyl(.1, -3.17, .95, .09, .2, mat('#f0604d', .4), r2=.12, bevel=.01); cyl(1.2, -3.17, .95, .14, .1, mat('#5fb0d8', .3), r2=.2, bevel=.01)
    group(lambda: plant(0, 0, 1.15, '#e07a3f'), -3.05, -3.0)
    group(lambda: picture(0, 0, 1.62, .62, .5, '#8fd0ff', '#ffe28a'), 3.495, -.15, 0, -90); group(lambda: picture(0, 0, 1.72, .4, .5, '#a9e0b0', '#fff3d6', frame='#fff3dc'), 3.495, .52, 0, -90)
    box(3.4, -1.15, 1.5, .2, .9, .035, mat(OAK, wood=True), .01)
    for _i, _q in enumerate(('#5fb0d8', '#f0604d', '#ffc24a', '#5fae8a')):
        cyl(3.4, -1.48 + _i * .22, 1.535, .055, .15, mat(_q, .4), r2=.065, bevel=.006)
    group(lambda: picture(0, 0, 1.6, .4, .5, '#ffb38a', '#fff3d6', frame='#fff3dc'), -3.495, -.25, 0, 90)

    def werkzeugbrett():                        # Papas Brett: Umrisse und leere Haken
        box(0, -.02, 1.2, .95, .03, .66, mat('#5f9fc4', .7), .02)
        for x, c in ((-.3, 0), (0, 1), (.3, 2)):
            cyl(x, -.06, 1.7, .012, .05, BRASS, rot=(90, 0, 0), seg=14); u = mat('#fff3dc', .8)
            if c == 0:                          # Schraubenschluessel
                box(x, -.037, 1.32, .035, .006, .3, u, .003); cyl(x, -.037, 1.6, .05, .006, u, rot=(90, 0, 0)); cyl(x, -.037, 1.28, .042, .006, u, rot=(90, 0, 0))
            elif c == 1:                        # Hammer
                box(x, -.037, 1.28, .035, .006, .34, u, .003); box(x, -.037, 1.58, .2, .006, .07, u, .003)
            else:                               # Schraubenzieher
                box(x, -.037, 1.47, .06, .006, .17, u, .003); box(x, -.037, 1.27, .02, .006, .21, u, .003)
    group(werkzeugbrett, -3.5, .78, 0, 90)
    box(-3.44, -1.0, 1.55, .05, 1.0, .09, mat(OAK, wood=True), .01)                                             # Haken: Mamas Mantel fehlt in 19
    for _i in range(4):
        ball(-3.39, -1.36 + _i * .24, 1.58, .026, BRASS, sub=2)
    box(-3.36, -1.36, .72, .1, .4, .82, mat('#e8a0b4', .95, noise=.05, noise_scale=20), .06); box(-3.36, -1.36, 1.42, .11, .2, .12, mat('#fff3dc', .95), .04)                    # Mamas Mantel (in 9 nicht im Bild), Tasche
    box(-3.35, -.88, 1.0, .12, .3, .28, mat('#ffc24a', .9), .05); tube([(-3.36, -1.0, 1.26), (-3.4, -.88, 1.58), (-3.36, -.76, 1.26)], .012, mat('#c98748', .8))
    for _k in range(3):                         # runder Flickenteppich
        cyl(-1.0, -1.0, .001 + _k * .004, 1, .012, mat(('#3f8fc9', '#fbe9c8', '#5fb0d8')[_k], 1, noise=.12, noise_scale=30), seg=64).scale = (.95 - .25 * _k, .7 - .2 * _k, 1)
    cyl(-3.3, 1.5, 0, .16, .34, mat('#5fb0d8', .4), r2=.2, bevel=.012)
    box(-3.2, .45, 0, .42, .62, .3, mat('#d99a56', .7, wood=True), .02)
    for _i, _q in enumerate(('#e8432f', '#ffc21f', '#8ccb3e', '#ff9a2e', '#e8432f', '#8ccb3e')):
        ball(-3.28 + (_i % 2) * .16, .25 + _i // 2 * .19, .33, .085, mat(_q, .4), sub=3)
for _o in _c.o:
    _o.visible_shadow = _o.visible_diffuse = False


# ---------- Kuehlschrank ----------
ball(-2.88, 1.77, 1.82, .016, mat('#8dff9a', emit=3) if ZUSTAND == 'a' else mat('#4a5a56', .3), sub=2)            # Laempchen (aus in n)


def gitterbett(offen=False):
    """1.2 x .64, Ursprung = Mitte am Boden, Matratze oben z .56, Kissen rechts. offen: vordere Seite heruntergelassen."""
    m, w = mat('#fff3dc', .5), mat('#e2a45c', .6, wood=True)
    for x in (-.58, .58):
        for y in (-.3, .3):
            box(x, y, 0, .055, .055, .5 if offen and y < 0 else .98, m, .018)
            if not (offen and y < 0):
                ball(x, y, 1.0, .04, mat('#f0604d', .5), sub=3)
        box(x, 0, .9, .04, .56, .05, w, .014); box(x, 0, .4, .04, .56, .05, w, .014)
        for k in range(5):
            cyl(x, -.2 + k * .1, .43, .011, .48, m, seg=10)
    for y in (-.3, .3):
        t = .47 if offen and y < 0 else .9
        box(0, y, t, 1.12, .035, .05, w, .014); box(0, y, .36, 1.12, .035, .05, w, .012)
        if t > .5:
            for k in range(13):
                cyl(-.5 + k * .0833, y, .4, .011, .52, m, seg=10)
    box(0, 0, .4, 1.12, .55, .06, w, .01); box(0, 0, .45, 1.1, .54, .11, mat('#fffaf0', .95), .035)
    o = ball(.38, 0, .575, .15, mat('#a9dcff', .95), (1, 1.35, .3), sub=4)
    box(-.17, 0, .5, .74, .55, .1, mat('#ffd98a', .95, noise=.05, noise_scale=20), .045); box(.17, 0, .575, .12, .56, .04, mat('#fffaf0', .95), .018)
    for i, (x, y) in enumerate(((-.42, -.15), (-.2, .1), (-.02, -.12), (-.36, .16))):
        ball(x, y, .6, .035, mat(('#f0604d', '#5fb0d8')[i % 2], .95), (1, 1, .15), sub=2)


if ZUSTAND == 'r':
    weg(-3.6, -2.7, 1.6, 2.5, .05, 2.4)                                                              # gelber Kuehlschrank gab es noch nicht
    box(-3.12, 2.2, .0, .62, .5, .95, mat('#5fb0d8', .5), .03)                                             # Wickelkommode
    for z in (.12, .4, .68):
        box(-3.12, 1.94, z, .54, .03, .23, mat('#8fd0ee', .5), .012); ball(-3.12, 1.91, z + .12, .02, BRASS, sub=2)
    box(-3.12, 2.2, .95, .6, .46, .07, mat('#ffe1a6', .95), .03)
    weg(.5, 1.15, 1.8, 2.47, .0, 1.35); weg(-.7, -.4, 2.2, 2.45, .95, 1.4)
    box(.525, 2.2, .0, .025, .56, .87, mat(GREEN, .55), .004)
    # alter runder Kuehlschrank rechts vom Fenster, Klappe offen
    KX, KY, CM = 1.03, 2.08, mat('#f3e3bd', .28)
    k0 = box(KX, KY, .06, .6, .56, 1.5, CM, .13, seg=6); k1 = box(KX, KY - .12, .3, .47, .6, .92, CM, .04)
    md = k0.modifiers.new('b', 'BOOLEAN'); md.object, md.operation = k1, 'DIFFERENCE'; k1.hide_render = True; k1.hide_viewport = False; k1.visible_camera = False
    box(KX, KY + .172, .31, .45, .012, .9, mat('#fff7dc', .5, emit=.55), 0)
    for z in (.55, .8, 1.0):
        box(KX, KY - .03, z, .46, .36, .014, mat('#cfd8e0', .3), .003)
    for x, z, r, h_, c in ((-.13, .565, .04, .2, '#fffaf0'), (-.03, .565, .04, .2, '#fffaf0'), (.12, .565, .065, .1, '#f0604d'), (-.12, .815, .07, .07, '#ffc24a'), (.1, .815, .05, .13, '#5fae8a'), (.0, 1.015, .08, .06, '#5fb0d8')):
        cyl(KX + x, KY - .1, z, r, h_, mat(c, .4), bevel=.01, seg=24)
    box(KX, KY - .05, .32, .38, .3, .13, mat('#d8e9ee', .3), .02)
    for x in (-.2, .2):
        cyl(KX + x, KY - .15, 0, .03, .08, '#59627f', seg=16)
    cyl(KX, KY - .285, 1.32 - .015, .1, .03, mat('#d8dde6', .2, .8), rot=(90, 0, 0), bevel=.006); cyl(KX, KY - .3, 1.32 - .015, .08, .03, mat('#fffaf0', .4), rot=(90, 0, 0)); text('8', KX, KY - .32, 1.322, .13, mat('#2f7fe0', .4), extrude=.006)
    text('KALT', KX, KY - .286, 1.46, .06, mat('#c0562f', .4), extrude=.004)

    def klappe():
        box(.29, .0, 0, .58, .07, 1.16, CM, .06, seg=5); box(.29, -.04, .08, .46, .03, 1.0, mat('#fffaf0', .5), .012)
        for z in (.18, .5, .78):
            box(.29, -.085, z, .42, .09, .06, mat('#cfd8e0', .3), .012)
        for x, z, c in ((.16, .24, '#ffc24a'), (.27, .24, '#f0604d'), (.4, .24, '#5fae8a'), (.2, .56, '#fffaf0'), (.36, .56, '#ff9a2e')):
            cyl(x, -.085, z, .035, .15, mat(c, .4), bevel=.008, seg=20)
        box(.52, .055, .5, .04, .05, .2, mat('#d8dde6', .2, .8), .012)
    group(klappe, KX + .3, KY - .28, .17, 292)
    point(KX, KY - .2, 1.12, 5, '#fff0c8', .1)
    # kleine Lampe auf der Arbeitsplatte
    cyl(-.55, 2.28, .92, .07, .03, mat('#e2a45c', wood=True), bevel=.008); cyl(-.55, 2.28, .95, .02, .14, mat('#fffaf0', .4)); cyl(-.55, 2.28, 1.06, .13, .15, mat('#ffcf7a', .9, emit=1.7), r2=.075)
    point(-.55, 2.0, 1.15, 13, '#ffb866', .12)
    # Telefon auf dem Tisch, Hoerer daneben
    tr = mat('#d9483b', .3)
    box(TX + .1, TY + .05, .745, .2, .2, .075, tr, .035); cyl(TX + .1, TY + .03, .815, .065, .02, mat('#fff3dc', .4), bevel=.005); cyl(TX + .1, TY + .03, .83, .03, .012, tr)
    for i in range(9):
        a = i * .6 + .4; cyl(TX + .1 + math.cos(a) * .046, TY + .03 + math.sin(a) * .046, .828, .009, .01, '#5a3a22', seg=10)
    tube([(TX - .28, TY - .12, .785), (TX - .2, TY - .16, .8), (TX - .12, TY - .2, .785)], .018, tr)
    for x, y in ((-.29, -.115), (-.11, -.205)):
        ball(TX + x, TY + y, .772, .036, tr, (1, 1, .75), sub=3)
    tube([(TX - .1 + .013 * i, TY - .16 + .012 * i + .012 * math.sin(i * 1.7), .757 + .006 * math.cos(i * 1.7)) for i in range(14)], .005, tr)
    with cap() as BETT:
        group(gitterbett, .35, 1.55)
    with cap() as MOB:                          # Mobile ueber dem Bett
        tube([(.55, 1.55, H), (.55, 1.55, 2.12)], .005, '#fff3dc')
        for a in (.3, 1.87):
            tube([(.55 - math.cos(a) * .24, 1.55 - math.sin(a) * .24, 2.12), (.55 + math.cos(a) * .24, 1.55 + math.sin(a) * .24, 2.12)], .008, mat(OAK, wood=True))
            for s, c in ((-1, '#ffc93c'), (1, '#5fb0d8')):
                x, y = .55 + s * math.cos(a) * .23, 1.55 + s * math.sin(a) * .23; z = 1.93 + .05 * (a > 1) - .03 * s
                tube([(x, y, 2.12), (x, y, z)], .003, '#fff3dc')
                prism([(math.sin(k * math.pi / 5) * (.07 if k % 2 == 0 else .032), math.cos(k * math.pi / 5) * (.07 if k % 2 == 0 else .032)) for k in range(10)], .02, mat(c, .6), (x, y, z - .06), bevel=.004)
    with cap() as BETT5:                        # nur r5: Bett angehoben, Babystirn genau dort, wo in t5 die Nebelhand liegt
        group(lambda: gitterbett(True), .04, 2.14, .85)
    vis(BETT5.o, False)

# ---------- Licht ----------
for k in list(_mats):                            # Lampe ueber dem Tisch, Herdlicht
    if k[0] == '#fff1c0' and k[3] == 3:
        _mats[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = {'t': .25, 's': .6, 'a': 4}.get(ZUSTAND, 0)
    if NACHT and k[0] == '#bfe6ff':                                                                    # Nachbarfenster dunkel
        b = _mats[k].node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb('#22307a'); b.inputs['Emission Strength'].default_value = .2
    if ZUSTAND in 'nr' and k[0] == '#ff9a3c' and k[3] == .55:
        _mats[k].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
BEL = {'t': .12, 'a': .3, 's': .12, 'n': .6, 'r': .45}[ZUSTAND]
if ZUSTAND == 't':
    _sun((66, 0, 46), 3.0, '#ffd08a', 3); _world('#7fbdf2', '#ffe6bd', .56)
    area(0, -.8, 2.7, 3, 34, '#fff0d8'); area(WX, 2.42, 1.7, 1.0, 12, '#ffe6bd', rot=(90, 0, 180)); area(.6, 4.6, 3.6, 2.4, 40, '#ffe9c8')
elif ZUSTAND == 's':
    _sun((56, 0, 34), 1.5, '#fff4e6', 16); _world('#bcd3ee', '#eef3fb', .66)
    area(0, -.8, 2.7, 3, 42, '#fff0dc'); area(WX, 2.42, 1.7, 1.0, 16, '#dfeaff', rot=(90, 0, 180)); area(.6, 4.6, 3.6, 2.4, 30, '#f2f5ff')
elif ZUSTAND == 'a':
    _world('#1d2c6e', '#5468b4', .5)
    area(0, -.8, 2.7, 3, 62, '#ffdcab'); point(2.0, .75, 1.84, 34, '#ffc67a', .14); point(HX, 2.2, 1.66, 6, '#ffd08a'); area(1, 8, 7, 7, 420, '#8fa6ff'); point(-2.7, 9.3, 3.1, 130, '#ffc67a', .2); area(.5, 4.2, 3.4, 1.8, 26, '#ffd9a8')
elif ZUSTAND == 'n':
    _world('#141d4a', '#33457f', .72)
    area(WX, 2.44, 1.75, 1.2, 26, '#a9c0ff', rot=(80, 0, 180)); area(0, -1.0, 2.7, 3, 26, '#a4b4ec'); area(1, 8, 7, 7, 420, '#8fa6ff')
else:
    _world('#18235c', '#4256a0', .5)
    area(0, -.8, 2.7, 3, 17, '#ffcf98'); area(WX, 2.44, 1.75, 1.2, 9, '#9fb8ff', rot=(80, 0, 180)); area(1, 8, 7, 7, 420, '#8fa6ff'); point(-2.7, 9.3, 3.1, 130, '#ffc67a', .2)

camera((-2.2, -2.7, 1.6), (1.0, 1.3, 1.05), 27)
render('e5_kueche', 'a', {
    'du_fenster': (.45, 1.75, 0), 'papa_aussen': (.35, 3.05, 0), 'auto': (.9, 6.1, 0), 'tisch_du': (1.2, .35, 0), 'tisch_papa': (2.05, 1.35, 0), 'tisch_mama': (2.75, .7, 0),
    'kuehlschrank': (1.15, 1.2, 0) if ZUSTAND == 'r' else (-2.15, 1.1, 0), 'mitte': (.1, .2, 0), 'nebelhand': (.34, 2.47, 1.56), 'babystirn': (.4225, 2.14, 1.572), 'bett_kopf': (.73, 1.55, .6), 'zettel': (-3.12, 1.775, 1.55)}, exposure=BEL)
