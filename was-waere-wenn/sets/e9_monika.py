"""Folge 9: Monika, die Loeschkanone. Nur ein Modell, keine eigene Kulisse:  from e9_monika import monika, muendung

monika(x, y, z=0, rot=0, neig=0) baut sie auf den Punkt (x, y, z) (Boden unter der Achse) und gibt ihre Objekte zurueck.
Im Ursprung zeigt das Rohr nach +y. rot = Grad um z (rot -90: Rohr nach +x), neig = Grad, um die das Rohr zusaetzlich hoch zeigt.
WELTPUNKT DER MUENDUNG (Mitte der Oeffnung, hier beginnt der gezeichnete Strahl):
    Ursprung, neig 0:              (0, 1.5, 1.15)
    e9_festwiese (0, -9.4, .4):    (0, -7.9, 1.55)      Strahl nach +y
    e9_garten (-4.2, 1.4, 0) rot -90:  (-2.7, 1.4, 1.15)   Strahl nach +x
    sonst muendung(x, y, z, rot, neig)
Masse: 2,6 m lang (y -1.1 .. 1.5), 1,25 m breit (Raeder x -.62 .. .62, Halbmesser .5), 1,35 m hoch (Handrad oben).
Papas Hand am Rohr: (0, .75, 1.13). Fusshebel (Startpedal, quer, von beiden Seiten erreichbar): (+-.33, -.86, .17). Handrad hinten oben (0, -.62, 1.3), kein Stopp-Hebel.
Namensschild auf beiden Seiten des Tanks (x +-.4, y -.45, z .93)."""
from e9_g1hilfe import *

ROT, DUNKEL = '#d8322a', '#a8221e'
_DREH = (0, -.05, 1.02)                                   # Gelenk des Rohrs
_LAENGE = 1.5 - _DREH[1]
_GRUND = math.degrees(math.atan2(1.15 - _DREH[2], _LAENGE))   # Rohr steigt schon im Ruhestand leicht


def muendung(x=0, y=0, z=0, rot=0, neig=0):
    L = math.hypot(_LAENGE, 1.15 - _DREH[2])
    w, a = math.radians(_GRUND + neig), math.radians(rot)
    v, h = _DREH[1] + L * math.cos(w), _DREH[2] + L * math.sin(w)
    return (x - v * math.sin(a), y + v * math.cos(a), z + h)


def _ring(x, r, dick, m, breit=1.0):
    n = 48
    o = tube([(0, math.cos(i / n * 6.2832) * r, math.sin(i / n * 6.2832) * r) for i in range(n)], dick, m, True)
    o.location, o.scale = (x, 0, .5), (breit, 1, 1)
    return o


def _bau(neig):
    rot_, dkl = mat(ROT, .38), mat(DUNKEL, .45)
    ms, ms2 = mat('#e6b041', .28, .7), mat('#f3cf74', .25, .65)
    grau = mat('#3a3f55', .55)
    # ---- Raeder
    for s in (-1, 1):
        x = s * .55
        _ring(x, .462, .038, mat('#3a3d50', .8), 1.25)                              # Reifen
        _ring(x, .405, .03, rot_, 1.15)                                              # Felge
        for i in range(10):
            a = i * math.pi / 5 + .2
            o = cyl(0, 0, 0, .021, .34, rot_, r2=.017, seg=12)
            o.location, o.rotation_euler = (x, math.sin(a) * .235, .5 + math.cos(a) * .235), (-a, 0, 0)
        walze(x, 0, .5, .095, .13, rot_, bevel=.02); walze(x + s * .07, 0, .5, .055, .05, ms, bevel=.012)
        for i in range(5):                                                         # Schraubenkranz
            a = i * 1.2566
            ball(x + s * .068, math.sin(a) * .073, .5 + math.cos(a) * .073, .011, ms2, sub=2)
    walze(0, 0, .5, .045, 1.06, grau)                                              # Achse
    # ---- Gestell und Lafette
    for s in (-1, 1):
        tube([(s * .3, .22, .52), (s * .3, -.1, .52), (s * .27, -.62, .36), (s * .12, -1.02, .09)], .035, dkl)
        box(s * .3, -.02, .5, .07, .5, .1, dkl, .02)
        tube([(s * .33, .1, .55), (s * .22, .03, .84), (s * .11, -.05, 1.0)], .032, dkl)           # Bock fuers Rohr
    box(0, -1.02, .02, .4, .16, .1, dkl, .04); tube([(-.07, -1.06, .1), (-.07, -1.1, .2), (.07, -1.1, .2), (.07, -1.06, .1)], .016, grau)
    # Startpedal, quer
    tube([(-.36, -.86, .15), (.36, -.86, .15)], .016, grau)
    for s in (-1, 1):
        o = box(s * .37, -.86, .15, .15, .2, .03, ms, .012); o.rotation_euler.x = math.radians(14)
        for i in range(3):
            q = box(s * .37, -.92 + i * .06, .185, .11, .014, .012, grau, .004); q.location.z = .181 + i * .015
    # ---- Tank (liegend, Achse laengs)
    ty, tz, tr = -.38, .82, .315
    k = walze(0, ty, tz, tr, .78, rot_, 'y', bevel=.05, seg=64)
    for y, sc in ((ty + .375, .42), (ty - .375, .42)):
        ball(0, y, tz, tr * .985, rot_, (1, sc, 1), sub=5)
    for y in (ty - .33, ty, ty + .33):                                             # Messingreifen
        walze(0, y, tz, tr + .012, .05, ms, 'y', bevel=.012, seg=64)
    for y in (ty - .33, ty, ty + .33):
        for a in range(12):
            ball(math.cos(a * .5236) * (tr + .012), y, tz + math.sin(a * .5236) * (tr + .012), .012, ms2, sub=2)
    cyl(0, ty - .22, tz + tr - .02, .075, .07, ms, bevel=.012); cyl(0, ty - .22, tz + tr + .045, .055, .05, ms2, r2=.03, bevel=.01)      # Einfuellstutzen
    # Handrad oben hinten auf Spindel
    hy, hz = -.64, 1.3
    cyl(0, hy, tz + tr - .06, .024, hz - tz - tr + .07, grau, seg=16)
    tube([(math.cos(i / 32 * 6.2832) * .135, hy + math.sin(i / 32 * 6.2832) * .135, hz) for i in range(32)], .021, ms, True)
    for i in range(3):
        a = i * 1.0472 + .3
        tube([(math.cos(a) * .13, hy + math.sin(a) * .13, hz), (-math.cos(a) * .13, hy - math.sin(a) * .13, hz)], .012, ms)
    ball(0, hy, hz + .012, .034, rot_, (1, 1, .8), sub=3)
    # Druckuhr links am Tankkopf (ohne Ziffern)
    cyl(-.2, .02, 1.02, .012, .1, grau); o = cyl(-.2, .02, 1.15, .06, .035, ms, rot=(75, 0, 180 - 35), bevel=.006)
    # ---- Schild auf beiden Seiten
    for s in (-1, 1):
        ty, tz = -.45, .86
        box(s * (tr + .07), ty + .0, tz - .02, .03, .44, .17, mat('#fff3d6', .6), .012)
        box(s * (tr + .058), ty, tz - .037, .03, .475, .204, ms, .014)
        text('Monika', s * (tr + .088), ty, tz + .067, .135, mat('#a8221e', .6), rot=(90, 0, 90 * s), extrude=.004)
        for q in (-.2, .2):
            tube([(s * (tr - .03), ty + q, tz + .06), (s * (tr + .06), ty + q, tz + .06)], .01, ms)
    ty, tz = -.38, .82
    for r in (.13, .092, .054):                                                       # Schlauchrolle hinten am Tank
        tube([(math.cos(j / 28 * 6.2832) * r, ty - .53, tz - .02 + math.sin(j / 28 * 6.2832) * r) for j in range(28)], .021, mat('#f2e2bd', .9), True)

    # ---- Rohr am Gelenk
    def rohr():
        m0 = _LAENGE / math.cos(math.radians(_GRUND))                              # Laenge entlang des Rohrs
        ball(0, 0, 0, .115, ms, sub=4)
        walze(0, 0, 0, .05, .3, grau, bevel=.01)
        def rz(y, r, L, m, r2=None, bev=.0):                                          # Rohrstueck entlang +y ab y
            o = cyl(0, y + L / 2, -L / 2, r, L, m, r2=r2, rot=(-90, 0, 0), bevel=bev, seg=40)
            return o
        rz(-.16, .06, .16, ms, .1); rz(.0, .085, .5, ms, .07); rz(.48, .092, .05, ms2, None, .012)
        rz(.52, .066, .62, ms, .05); rz(1.12, .07, .05, ms2, None, .012); rz(1.16, .05, m0 - 1.16 - .1, ms, .046)
        rz(m0 - .12, .05, .1, ms2, .082, .0); rz(m0 - .03, .088, .03, ms, None, .008)
        o = cyl(0, m0 - .004, -.004, .058, .008, mat('#3a2f3c', .9), rot=(-90, 0, 0), seg=32)
        for s in (-1, 1):                                                          # Griffe am Rohr
            tube([(s * .08, .2, 0), (s * .17, .2, .02), (s * .17, .38, .02), (s * .08, .38, 0)], .014, grau)
    bau(rohr, *_DREH, 0, kipp=(_GRUND + neig, 0))
    # Laterne vorn unter dem Rohr
    box(0, .27, .56, .16, .1, .15, ms, .02); o = cyl(0, .325, .575, .055, .02, mat('#fff4cc', .3, emit=.5), rot=(-90, 0, 0), bevel=.004)


def monika(x=0, y=0, z=0, rot=0, neig=0):
    return bau(lambda: _bau(neig), x, y, z, rot)


if __name__ == '__main__':                               # Probebild: python3 sets/e9_monika.py <datei.png>
    reset(1)
    box(0, 0, -.1, 30, 30, .1, mat('#7cc24a', .95, noise=.2), 0)
    monika(-1.6, 0, 0, 0); monika(1.3, 1, 0, -90); monika(4.2, .5, 0, 150, 15)
    z_ = sonne(33, (.12, .99), 3.6)
    himmelrund([(0, '#e6f6ff'), (.3, '#8fd0ff'), (.8, '#4fa8f0')], .75)
    camera((.6, 5.6, 1.9), (.9, .4, .7), 30)
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples = 1100, 620, 8
    s.render.filepath = sys.argv[1]
    bpy.ops.render.render(write_still=True)
    camera((-4.6, -3.6, 1.6), (-.6, .1, .7), 32)
    s.render.filepath = sys.argv[1].replace('.png', '_2.png')
    bpy.ops.render.render(write_still=True)
