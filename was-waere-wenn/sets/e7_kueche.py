"""Folge 7: Kueche bei Nacht. Umbau der Kulisse 'kueche' a (Datei bleibt unveraendert): draussen Nacht, nur die rote Lampe ueber dem Esstisch brennt,
Tisch leer (Obstschale und Becher weg) und etwas groesser, damit siebzehn Zeitungen Platz haben, Flur dunkel, zwei Stuehle wie bei den Fahrten e2k*.
Fahrten, Standorte und das Raster der Zeitungen: sets/fahrten/e7_kueche.py"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e7_g1hilfe as g1
from e7_g1hilfe import Q
from bl import *
import bl
from mathutils import Matrix
TS = 1.18                                              # Tischplatte: Halbmesser .52 -> .61 (Rand der Decke .64)


def e7_nacht():
    """Ersatz fuer das Tageslicht der Kueche."""
    bl._sun((50, 0, -30), .95, '#93a8ff', 3)
    bl._world('#3f52c0', '#4a60d0', .55)
    area(0, -1.4, 2.7, 3.2, 20, '#8fa2ff')
    area(WX, 2.95, 1.75, 1.0, 13, '#a9bcff', rot=(90, 0, 180))
    area(DX, 3.7, 2.6, 1.4, 5, '#7f93f0')
    point(TX, TY + .1, 1.86, 24, '#ffc478', .1)
    l = bpy.data.lights.new('spot', 'SPOT')                       # Lichtkegel auf dem Tisch
    l.energy, l.color, l.spot_size, l.spot_blend, l.shadow_soft_size = 46, rgb('#ffd596')[:3], math.radians(96), .7, .12
    o = bpy.data.objects.new('spot', l)
    o.location = (TX, TY + .1, 1.93)
    bpy.context.scene.collection.objects.link(o)
    # Mond, Sterne
    g1.licht_egal([ball(WX + .28, 7.2, 3.1, .34, mat('#fff4cf', emit=1.6), sub=3)] + [ball(WX - 2.4 + random.random() * 4.6, 7.25, 1.9 + random.random() * 2.4, random.uniform(.012, .026), mat('#ffffff', emit=2), sub=1) for i in range(34)])
    # Tisch groesser
    T = Matrix.Translation((TX, TY, 0)) @ Matrix.Diagonal((TS, TS, 1, 1)) @ Matrix.Translation((-TX, -TY, 0))
    for o in TA.o:
        o.matrix_basis = T @ o.matrix_basis
    g1.bau(lambda: g1.uhr(.17, '#f0604d', 11, 30), 1.27, YB, 2.42)
    group(lambda: picture(0, 0, 1.4, .5, .66, '#c9b0dc', '#fff3d6'), 3.495, .1, 0, -90)
    group(lambda: picture(0, 0, 1.62, .4, .4, '#8fce9a', '#ffe28a'), 3.495, -.62, 0, -90)


_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kueche.py')).read()
for _a, _b, _n in (
        ("render('kueche', 'a', {", "render('e7_kueche', 'a', {'du': (1.05, .6, 0), 'papa': (2.85, .7, 0), 'platte': (TX, TY, .748), ", 1),
        ("mat('#7fc9ff', 1, emit=.75)", "g1.verlauf([(.25, '#4d63c0'), (.5, '#2b3c96'), (.8, '#1b2768')], .9)", 1),
        ("mat('#66b545', .9, noise=.35, noise_scale=3, emit=.25)", "mat('#2c4a78', .9, noise=.35, noise_scale=3, emit=.22)", 2),
        ("for i in range(4):\n    noshadow(ball(WX - 1.0", "for i in range(0):\n    noshadow(ball(WX - 1.0", 1),
        ("mat('#ff9a3c', .5, emit=.55)", "mat('#39405c', .3)", 1),
        ("ball(x, y, z, .07, mat('#fff1c0', emit=3), sub=3)", "ball(x, y, z, .075, mat('#fff1c0', emit=7), sub=3)", 1),
        ("lampe(2.0, .75, 1.98)", "lampe(1.98, .72, 1.98)", 1),
        ("group(chair, TX - .1, TY + .72, 0, 8)", "group(chair, TX - .9, TY, 0, 90)", 1),
        ("group(chair, TX + .74, TY - .02, 0, -82)", "group(chair, TX + .9, TY, 0, -90)", 1),
        ("group(uhr, 1.27, YB - .03, 2.42, 0, .85)", "", 1),
        ("point(2.0, .75, 1.85, 9)", "e7_nacht()", 1)):
    assert _s.count(_a) == _n, (_s.count(_a), _a)
    _s = _s.replace(_a, _b)
for _a in (r"    cyl\(TX \+ \.05, TY \+ \.05, \.745.*\n", r"    for dx, dy, dz, c in \(\(-\.03.*\n.*\n", r"    cyl\(TX - \.27, TY - \.12, \.745.*\n",
           r"light_room\(sun=\(54.*\n", r"area\(DX, 3\.7.*\n", r"area\(WX, 2\.95, 1\.75.*\n", r"point\(HX, 2\.2.*\n"):
    _s, _n = re.subn(_a, "", _s)
    assert _n == 1, (_n, _a)
_s = _s.split("vis(FLUR.o, False); vis(GARTEN2.o, True)")[0]      # Ansichten b, c, d gibt es hier nicht
_s = _s.replace("fg=TA.o)", "fg=TA.o, exposure=.1)")
g1.fein()
exec(compile(_s, 'kueche.py', 'exec'), globals())
