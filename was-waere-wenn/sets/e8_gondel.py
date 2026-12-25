"""Folge 8: eure Gondel am Riesenrad (Kapitel 19 bis 24). z 0 = Gondelboden, Meter, x rechts, y vom Betrachter weg.
Gondel: Boden Halbmesser 1.25, Stange (0, 0) Durchmesser .07 mit rotem Ring z 1.2, Bank hinten im Bogen (Sitz z .45), Bruestung gelb z 1.0, vorn (-y) Oeffnung x -.45...45 mit Buegel z .8,
Dach Unterseite z 2.25 mit Schrauben Renate (-.28, 0) und Doris (.2, 0), Lampenfassung (0, -.3, 2.1).
Ansichten: u = zwei Meter ueber dem Platz (Boden z -2) · n = ganz oben, 16:22, tiefe Sonne · s = Sonne weg, Stadt unbeleuchtet (Anker licht1..licht60) · b = blaue Stunde, Stadtlichter.
Aussicht n, s, b: Stadt auf z -41. Kirche (-62, 205), Wasserturm (150, 330), links daneben das vierstoeckige Haus mit dem Fenster 'altzimmer' (bleibt auch in b dunkel, damit H es einschalten kann).
Fahrten und Standorte: sets/fahrten/e8_gondel.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e8_g2hilfe as h
from e8_g2hilfe import Netz, misch, _stange, RADFARBEN

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
GELB, CREME, ROT, TIEF = '#f2b632', '#fff3d8', '#e2453a', -41.0
A = {'stange': (0, 0, 0), 'ring': (0, 0, 1.2), 'edda': (-.48, .05, 0), 'du': (.48, .05, 0), 'edda_bank': (-.48, .74, 0), 'du_bank': (.48, .74, 0), 'du_rand': (.85, -.45, 0),
     'renate': (-.28, 0, 2.2), 'doris': (.2, 0, 2.2), 'fassung': (0, -.3, 2.1), 'mitte': (0, 0, 0)}
ring = lambda r, z, n=64, a0=0, a1=360: [(math.cos(math.radians(a0 + (a1 - a0) * i / n)) * r, math.sin(math.radians(a0 + (a1 - a0) * i / n)) * r, z) for i in range(n + (0 if a1 - a0 == 360 else 1))]
AUF = 21.6                                    # halbe Oeffnung vorn in Grad (x -.45...45 bei r 1.22)
VORN_AUS = []                                 # rechte vordere Strebe: fuer die Rand-Fahrten ausblenden
BUEGEL = []
NACHBAR = []                                  # rechte Nachbargondel: fuer die Rand-Fahrten ausblenden


def gondel(c=GELB, c2=CREME, fein=True, licht=False):
    gelb, hell = mat(c, .45), mat(c2, .5)
    # Boden: Planken im Kreis, darunter eine Wanne
    for i in range(12):
        x0, x1 = -1.2 + i * .2 + .004, -1.0 + i * .2 - .004
        xs = [x0 + (x1 - x0) * k / 4 for k in range(5)]
        o = [(x, math.sqrt(max(0, 1.2 ** 2 - x * x))) for x in xs]
        p = [(x, -y) for x, y in o] + [(x, y) for x, y in reversed(o)]
        me = bpy.data.meshes.new('pl'); bm = bmesh.new()
        v = [bm.verts.new((x, y, 0)) for x, y in p]; w = [bm.verts.new((x, y, -.04)) for x, y in p]
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.0004)
        bm.free(); bm = bmesh.new()
        q = [a for k, a in enumerate(p) if k == 0 or abs(a[0] - p[k - 1][0]) + abs(a[1] - p[k - 1][1]) > .002]
        f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in q])
        r = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, vec=(0, 0, -.045), verts=[a for a in r['geom'] if isinstance(a, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(me); bm.free()
        holz = mat(('#c98a4e', '#bd7d43', '#d3955a', '#c48449')[i * 5 % 4], .62, wood=True, noise=.2)
        bl._link(bpy.data.objects.new('pl', me), holz)
        if fein:
            for y in (-.62, .62):
                for dx in (-.05, .05):
                    if math.hypot(-1.1 + i * .2 + dx, y) < 1.12:
                        cyl(-1.1 + i * .2 + dx, y, -.002, .009, .006, mat('#7a5a3c', .5), seg=10)
    N = Netz(True)
    N.dreh(0, 0, [(1.19, -.05), (1.195, .035), (1.21, .05), (1.24, .05), (1.255, .03), (1.255, -.05), (1.24, -.09)], gelb, 72)
    N.dreh(0, 0, [(.3, -.52), (.62, -.5), (.95, -.38), (1.16, -.2), (1.24, -.09)], hell, 48)
    N.dreh(0, 0, [(1.175, -.21), (1.19, -.2), (1.225, -.13), (1.22, -.12)], mat(ROT if c == GELB else c, .5), 48)
    N.fertig()
    # Bruestung
    a0, a1 = -90 + AUF, 270 - AUF
    tube(ring(1.22, 1.0, 60, a0, a1), .032, gelb)
    tube(ring(1.22, .62, 60, a0, a1), .014, hell); tube(ring(1.22, .2, 60, a0, a1), .014, hell)
    for s in (a0, a1):
        x, y = math.cos(math.radians(s)) * 1.22, math.sin(math.radians(s)) * 1.22
        cyl(x, y, .0, .034, 1.0, gelb, seg=20); ball(x, y, 1.02, .05, mat(ROT, .4), sub=3)
    n = 22
    for i in range(1, n):
        a = math.radians(a0 + (a1 - a0) * i / n)
        cyl(math.cos(a) * 1.22, math.sin(a) * 1.22, .03, .011, .96, hell if i % 2 else gelb, seg=10)
    # Bank im Bogen
    holz = [mat(q, .55, wood=True, noise=.2) for q in ('#d9975a', '#cf8b4c', '#e0a267')]
    N = Netz()
    for j, (r0, r1) in enumerate(((.66, .79), (.805, .935), (.95, 1.08))):
        for i in range(40):
            w0, w1 = [math.radians(16 + (164 - 16) * k / 40) for k in (i, i + 1)]
            P = [(math.cos(w) * r, math.sin(w) * r) for w, r in ((w0, r0), (w0, r1), (w1, r1), (w1, r0))]
            N.poly([(x, y, .45) for x, y in P], holz[j]); N.poly([(P[3][0], P[3][1], .45), (P[3][0], P[3][1], .405), (P[0][0], P[0][1], .405), (P[0][0], P[0][1], .45)], holz[j])
            N.poly([(P[1][0], P[1][1], .45), (P[1][0], P[1][1], .405), (P[2][0], P[2][1], .405), (P[2][0], P[2][1], .45)], holz[j]); N.poly([(x, y, .405) for x, y in P[::-1]], holz[j])
    for z0, z1 in ((.56, .7), (.74, .88)):                                  # Lehne
        for i in range(40):
            w0, w1 = [math.radians(16 + (164 - 16) * k / 40) for k in (i, i + 1)]
            for r, o in ((1.15, 1), (1.18, -1)):
                P = [(math.cos(w) * r, math.sin(w) * r, z) for w, z in ((w0, z0), (w1, z0), (w1, z1), (w0, z1))]
                N.poly(P[::-o], holz[1])
            N.poly([(math.cos(w) * r, math.sin(w) * r, z1) for w, r in ((w0, 1.15), (w0, 1.18), (w1, 1.18), (w1, 1.15))], holz[2])
    N.fertig()
    for w in (20, 60, 90, 120, 160):
        a = math.radians(w); x, y = math.cos(a), math.sin(a)
        tube([(x * .72, y * .72, 0), (x * .74, y * .74, .4), (x * 1.06, y * 1.06, .4), (x * 1.17, y * 1.17, .9)], .02, gelb)
    # Stange mit rotem Ring
    cyl(0, 0, 0, .035, 2.3, mat('#f4eee0', .32), seg=36)
    cyl(0, 0, .0, .13, .025, mat('#c9d0da', .3, .5), seg=36, bevel=.006); cyl(0, 0, .02, .06, .05, mat('#c9d0da', .3, .5), r2=.04, seg=30)
    for i in range(6):
        cyl(math.cos(i * 1.047) * .1, math.sin(i * 1.047) * .1, .02, .014, .012, mat('#8d97a8', .3, .6), seg=6)
    cyl(0, 0, 1.17, .052, .06, mat(ROT, .35), seg=36, bevel=.014)
    # Streben
    for w in (25, 155, 222, 318):
        a = math.radians(w); x, y = math.cos(a) * 1.2, math.sin(a) * 1.2
        o = [cyl(x, y, .03, .017, 2.24, hell, seg=14), cyl(x, y, 2.18, .03, .06, gelb, seg=14)]
        if w == 318 and fein:
            VORN_AUS.extend(o)
    dach(c, c2, fein, licht)


def dach(c, c2, fein, licht):
    gelb, hell = mat(c, .5), mat(c2, .55)
    R, Z = 1.46, 2.3
    prof = lambda t: (R * (1 - t), Z + .5 * math.sin(t * math.pi / 2) ** .85)
    N = Netz(True)
    for i in range(16):                                                     # gestreifte Haube
        for q in range(4):
            w0, w1 = [math.radians((i + k / 4) * 22.5) for k in (q, q + 1)]
            for j in range(8):
                (r0, z0), (r1, z1) = prof(j / 8), prof((j + 1) / 8)
                P = [(math.cos(w0) * r0, math.sin(w0) * r0, z0), (math.cos(w1) * r0, math.sin(w1) * r0, z0), (math.cos(w1) * r1, math.sin(w1) * r1, z1), (math.cos(w0) * r1, math.sin(w0) * r1, z1)]
                N.poly(P if r1 > .001 else P[:3], gelb if i % 2 else hell)
        for q in range(8):                                                   # Zackenkante
            w0, w1 = [math.radians((i + k / 8) * 22.5) for k in (q, q + 1)]
            b0, b1 = [.045 + .085 * math.sin(k / 8 * math.pi) ** .7 for k in (q, q + 1)]
            for r in (R, R - .012):
                P = [(math.cos(w0) * r, math.sin(w0) * r, Z - b0), (math.cos(w1) * r, math.sin(w1) * r, Z - b1), (math.cos(w1) * r, math.sin(w1) * r, Z + .01), (math.cos(w0) * r, math.sin(w0) * r, Z + .01)]
                N.poly(P if r == R else P[::-1], gelb if i % 2 else hell)
    N.fertig()
    # Unterseite Holz
    N = Netz()
    hz = [mat(q, .6, wood=True, noise=.18) for q in ('#d8a066', '#cd9358', '#e0ac74', '#d39b60')]
    for i in range(14):
        x0, x1 = -1.4 + i * .2 + .003, -1.2 + i * .2 - .003
        xs = [x0 + (x1 - x0) * k / 4 for k in range(5)]
        q = [(x, -math.sqrt(max(1e-6, 1.4 ** 2 - x * x))) for x in xs] + [(x, math.sqrt(max(1e-6, 1.4 ** 2 - x * x))) for x in reversed(xs)]
        N.poly([(x, y, 2.25) for x, y in q[::-1]], hz[i * 3 % 4])
    N.poly([(x, y, 2.262) for x, y, _ in ring(1.42, 0, 48)][::-1], mat('#7a4f2c', .9))
    N.fertig()
    tube(ring(1.42, 2.262, 64), .03, gelb, True)
    if fein:
        for w in (0, 90):                                                    # zwei Traegerleisten hinten und vorn
            o = box(0, .62 if w else -.78, 2.215, 2.3, .07, .04, mat('#b87d45', .6, wood=True), .01)
        st, dk = mat('#b9c0cf', .28, .45), mat('#8d95a6', .35, .4)
        cyl(0, 0, 2.225, .16, .028, mat('#c9d0da', .3, .4), seg=36, bevel=.006)
        for x, seed in ((-.28, 0), (.2, 1)):                                 # Renate und Doris
            cyl(x, 0, 2.232, .095, .02, dk, seg=40, bevel=.005)
            cyl(x, 0, 2.17, .066, .066, st, seg=6, bevel=.009, smooth=False).rotation_euler.z = .25 + seed * .3
            cyl(x, 0, 2.163, .046, .012, mat('#d3d9e4', .3, .35), seg=30, bevel=.004)
        tube([(-.28 + math.cos(t) * .026, -.004 + math.sin(t) * .022, 2.1615) for t in [math.pi * (1.1 + .8 * k / 12) for k in range(13)]], .0032, mat('#5a6070', .5))     # Kratzer wie ein Laecheln
        for w in range(12):
            a = math.radians(w * 30 + 15); cyl(math.cos(a) * 1.27, math.sin(a) * 1.27, 2.24, .017, .014, mat('#a9824f', .4, .3), seg=10)
        # Lampenfassung
        cyl(0, -.3, 2.2, .075, .055, mat('#c9d0da', .3, .4), seg=30, bevel=.008); cyl(0, -.3, 2.1, .042, .11, mat('#3a3f55', .4), seg=24, bevel=.006)
        for z in (2.115, 2.135):
            tube([(x, y - .3, z) for x, y, _ in ring(.043, 0, 24)], .003, mat('#8d97a8', .3, .5), True)
        tube([(0, -.26, 2.236), (-.1, -.12, 2.236), (-.13, .1, 2.236), (-.05, .5, 2.238)], .007, '#4a3a30')
    cyl(0, 0, Z + .46, .04, .42, hell, seg=16); ball(0, 0, Z + .9, .055, mat(ROT, .4), sub=3)
    if fein:
        prism([(0, -.09), (0, .09), (.34, .02), (.46, -.03), (.3, -.07)], .008, mat(ROT, .8), (.03, 0, Z + .74))        # Wimpel
        N = Netz(True)
        for i in range(24):                                                  # Birnchen am Dachrand
            a = i / 24 * 6.2832 + .13
            N.kugel(math.cos(a) * 1.5, math.sin(a) * 1.5, Z + .02, .034, mat('#ffe3a0', emit=6) if licht else mat('#fff0cc', .25, emit=.25), sub=2)
        N.fertig()


def buegel():
    """Eingehaengter Buegel in der Oeffnung."""
    x, y = .449, -1.134
    BUEGEL.extend([tube([(-x, y, .8), (-x * .6, y - .02, .775), (0, y - .03, .765), (x * .6, y - .02, .775), (x, y, .8)], .018, mat(ROT, .4)), ball(-x, y, .8, .034, mat('#c9d0da', .3, .5), sub=3), ball(x, y, .8, .034, mat('#c9d0da', .3, .5), sub=3)])


def rad(licht, dx=0):
    """Der oberste Bogen des Rades unter der Gondel, zwei Nachbargondeln."""
    W, G, B = mat('#f6f1e6', .45), mat('#e0a93a', .45), mat('#2f6fbf', .5)
    R, C = 19.4, -20.1
    N = Netz(True)
    for v in (-.95, .95):
        for i in range(60):
            a, b = [math.radians(90 + 62 - 124 * k / 60) for k in (i, i + 1)]
            _stange(N, (math.cos(a) * R, v, C + math.sin(a) * R), (math.cos(b) * R, v, C + math.sin(b) * R), .085, .085, W, 10)
            _stange(N, (math.cos(a) * (R - 1.5), v, C + math.sin(a) * (R - 1.5)), (math.cos(b) * (R - 1.5), v, C + math.sin(b) * (R - 1.5)), .055, .055, G, 8)
        for i in range(-8, 9):
            a = math.radians(90 + i * 7.5)
            r0 = R - 1.5 if i % 2 else 0
            _stange(N, (math.cos(a) * r0, v, C + math.sin(a) * r0), (math.cos(a) * R, v, C + math.sin(a) * R), .05, .05, W, 8)
    for i in range(-8, 9):
        a = math.radians(90 + i * 7.5)
        _stange(N, (math.cos(a) * R, -.95, C + math.sin(a) * R), (math.cos(a) * R, .95, C + math.sin(a) * R), .06, .06, B, 8)
    N.fertig()
    cyl(0, 0, -.72, .36, .2, mat('#4a5168', .4, .4), seg=32, bevel=.02); cyl(0, 0, -.54, .27, .1, mat(ROT, .4), seg=32)
    L = Netz(True)
    for i in range(-30, 31):
        a = math.radians(90 + i * 1.9)
        L.kugel(math.cos(a) * (R + .12), -1.02, C + math.sin(a) * (R + .12), .055, mat(('#ffe08a', '#ff8a5c', '#8ad0ff', '#ffb0d0')[i % 4], emit=5) if licht else mat(('#fff0c0', '#ffc0a0', '#c8e6ff', '#ffd8e6')[i % 4], .3, emit=.2), sub=2)
    L.fertig()
    alt = set(bpy.data.objects)
    gondel('#2f8fdc', CREME, False, licht)
    g = [o for o in bpy.data.objects if o not in alt]
    a = math.radians(15)
    NACHBAR.extend(h.kopie(g, math.sin(a) * 20.5, 0, -20.5 * (1 - math.cos(a)), 40))
    alt = set(bpy.data.objects)
    gondel('#e2453a', CREME, False, licht)
    g2 = [o for o in bpy.data.objects if o not in alt]
    h.kopie(g2, -math.sin(a) * 20.5, 0, -20.5 * (1 - math.cos(a)), -20)
    for o in g + g2:
        bpy.data.objects.remove(o)


# ================================================================ die Stadt von oben
FENSTER = []                                  # (x, y, z) Mitten der Fenster auf Fronten nach -y


def stadt(v):
    r = random.Random(77)
    T = TIEF
    dunst = {'n': '#ffd7a0', 's': '#d59ab0', 'b': '#6a79c8'}[v]
    kmax = {'n': .62, 's': .6, 'b': .62}[v]
    b_ = {}

    def m(c, y, x=0, **k):
        q = min(5, int(math.hypot(x, y) / 105)) / 5
        key = (c, q, tuple(k.items()))
        if key not in b_:
            b_[key] = mat(misch(c, dunst, q * kmax), k.get('rough', .85), emit=k.get('emit', 0))
        return b_[key]
    WAND = ('#f3dcae', '#f0c98a', '#eec0a0', '#dfe3cf', '#f7ead0', '#e8b48a', '#c9d8da', '#efd0c4')
    DACH = ('#c9553a', '#b8472f', '#d97845', '#a8503c', '#cf6a3c', '#8f4a3c', '#c98a4a', '#76697c')
    N, GL, AN, LA, BA = Netz(), Netz(), Netz(), Netz(True), Netz(True)
    # Boden, Felder, Huegel
    box(0, 330, T - .3, 1500, 700, .3, m('#b9a67c', 260), 0)
    for i in range(70):
        x, y = r.uniform(-760, 760), r.uniform(500, 780)
        o = N.quader(x, y, T - .02 + i * .002, r.uniform(60, 130), r.uniform(28, 60), .1, m(r.choice(('#c9b06a', '#a9a65a', '#b58a58', '#d9c28a', '#94a060')), y, x), r.uniform(-12, 12))
    H = Netz(True)
    for i in range(26):
        x = -900 + i * 72 + r.uniform(-20, 20); y = 700 + r.uniform(-25, 60) - abs(x) * .22
        H.kugel(x, y, T - 6, r.uniform(75, 120), mat(misch(r.choice(('#9aa05c', '#a8925a', '#8a9468')), dunst, kmax * .95), 1), (1.25, .8, r.uniform(.32, .52)), 3)
    for i in range(22):
        x = -880 + i * 84 + r.uniform(-20, 20); y = 640 - abs(x) * .22 + r.uniform(-20, 20)
        H.kugel(x, y, T - 5, r.uniform(55, 80), mat(misch(r.choice(('#b08a50', '#98985a', '#c09a58')), dunst, kmax * .8), 1), (1.4, .8, r.uniform(.22, .36)), 3)
    H.fertig()
    # Fluss
    F = [(-520, 470), (-380, 430), (-260, 372), (-170, 310), (-95, 268), (-20, 246), (55, 250), (125, 268), (205, 256), (290, 214), (380, 182), (520, 150)]
    P = [Vector((F[i][0] + (F[i + 1][0] - F[i][0]) * t, F[i][1] + (F[i + 1][1] - F[i][1]) * (3 * t * t - 2 * t ** 3), 0)) for i in range(len(F) - 1) for t in [k / 8 for k in range(8)]]
    wm = mat({'n': '#e8b878', 's': '#c98a9c', 'b': '#5a72c8'}[v], .12, emit={'n': .25, 's': .2, 'b': .16}[v])
    um = m('#d9c49a', 250)

    def fluss(x, y):
        return min((p.x - x) ** 2 + (p.y - y) ** 2 for p in P) ** .5
    for i in range(len(P) - 1):
        d = (P[i + 1] - P[i]).normalized(); d0 = (P[i] - P[max(0, i - 1)]).normalized() if i else d
        n1, n0 = Vector((-d.y, d.x, 0)), Vector((-d0.y, d0.x, 0))
        for w, z, mm in ((15, .1, um), (11, .16, wm)):
            N.poly([(P[i] - n0 * w).to_tuple()[:2] + (T + z,), (P[i + 1] - n1 * w).to_tuple()[:2] + (T + z,), (P[i + 1] + n1 * w).to_tuple()[:2] + (T + z,), (P[i] + n0 * w).to_tuple()[:2] + (T + z,)], mm)
    STR, STR2 = m('#9d97a4', 200), m('#e9dcc0', 200)

    def bruecke(x, y0, y1):
        N.quader(x, (y0 + y1) / 2, T + 1.2, 8, y1 - y0, .9, m('#d9b48a', 250)); N.quader(x, (y0 + y1) / 2, T + 2.1, 5.6, y1 - y0, .1, STR)
        for s in (-1, 1):
            N.quader(x + s * 3.7, (y0 + y1) / 2, T + 2.1, .5, y1 - y0, 1.0, m('#ecd2a6', 250))
        for i in range(4):
            N.quader(x, y0 + (i + .5) * (y1 - y0) / 4, T, 8.4, 2.2, 1.4, m('#b98a66', 250))
    # Strassen: Ringstrasse, Hauptstrassen
    ST = []

    hoch = [0]

    def weg(L, b=7.5):
        for i in range(len(L) - 1):
            p, q = Vector((*L[i], 0)), Vector((*L[i + 1], 0)); d = (q - p).normalized(); n = Vector((-d.y, d.x, 0))
            hoch[0] += .0022
            for w, z, mm in ((b / 2 + 1.6, .2 + hoch[0], STR2), (b / 2, .5 + hoch[0], STR)):
                N.poly([(p.x - n.x * w - d.x, p.y - n.y * w - d.y, T + z), (q.x - n.x * w + d.x, q.y - n.y * w + d.y, T + z), (q.x + n.x * w + d.x, q.y + n.y * w + d.y, T + z), (p.x + n.x * w - d.x, p.y + n.y * w - d.y, T + z)], mm)
            ST.append((p, q, b / 2 + 2))
    RING = [(math.cos(math.radians(a)) * 268 + 10, 60 + math.sin(math.radians(a)) * 150) for a in range(-8, 190, 6)]
    weg(RING, 10)
    HS = [[(18, 52), (22, 120), (34, 190), (40, 236)], [(40, 262), (44, 340), (60, 480)], [(-128, 78), (-92, 160), (-78, 232)], [(-88, 282), (-110, 380), (-130, 500)], [(150, 78), (148, 160), (164, 246)], [(160, 280), (172, 300), (190, 480)],
          [(-250, 100), (-120, 104), (20, 108), (150, 112), (270, 104)], [(-300, 176), (-90, 170), (30, 178), (150, 176), (300, 168)], [(-300, 350), (-105, 344), (44, 338), (128, 304), (240, 318), (420, 300)], [(-420, 430), (-120, 424), (52, 420), (184, 412), (420, 400)]]
    for L in HS:
        weg(L)
    bruecke(40, 236, 264); bruecke(-83, 252, 286); bruecke(162, 246, 284)

    def frei(x, y, rad):
        q = Vector((x, y, 0))
        for p, e, b in ST:
            d = e - p; t = max(0, min(1, (q - p).dot(d) / d.length_squared))
            if (p + d * t - q).length < b + rad:
                return False
        return fluss(x, y) > 16 + rad and math.hypot(x + 62, y - 205) > 21 + rad * .6 and math.hypot(x - 141, y - 328) > 24 + rad * .5 and not (abs(x) < 96 and y < 60)
    lichtf = mat('#ffd27a', emit=2.6); lichtk = mat('#ffb45e', emit=2.2)
    glas = {}

    def haus(x, y, w, d, fl, rot, wand, dach, quer=False, fern=False):
        a = math.radians(rot); ca, sa = math.cos(a), math.sin(a)
        Q = lambda u, vv, z: (x + u * ca - vv * sa, y + u * sa + vv * ca, T + z)
        hh, wm_, dm = fl * 2.9 + .5, m(wand, y, x), m(dach, y, x)
        N.netz([Q(u * w / 2, vv * d / 2, z) for z in (0, hh) for u, vv in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], wm_)
        rh, o = (w if quer else d) * .42, .5
        if quer:                                                             # Giebel zur Strasse
            N.poly([Q(-w / 2, -d / 2, hh), Q(w / 2, -d / 2, hh), Q(0, -d / 2, hh + rh)], wm_); N.poly([Q(-w / 2, d / 2, hh), Q(0, d / 2, hh + rh), Q(w / 2, d / 2, hh)], wm_)
            for s in (-1, 1):
                k = rh / (w / 2) * o
                P_ = [Q(s * (w / 2 + o), -d / 2 - o, hh - k), Q(s * (w / 2 + o), d / 2 + o, hh - k), Q(0, d / 2 + o, hh + rh), Q(0, -d / 2 - o, hh + rh)]
                N.poly(P_[::s], dm); N.poly([(p[0], p[1], p[2] - .25) for p in P_][::-s], dm)
                N.poly([P_[0], P_[3], (P_[3][0], P_[3][1], P_[3][2] - .3), (P_[0][0], P_[0][1], P_[0][2] - .3)][::-s], dm)
        else:
            for s in (-1, 1):
                N.poly([Q(s * w / 2, -d / 2, hh), Q(s * w / 2, d / 2, hh), Q(s * w / 2, 0, hh + rh)][::s], wm_)
                k = rh / (d / 2) * o
                P_ = [Q(-w / 2 - o, s * (d / 2 + o), hh - k), Q(w / 2 + o, s * (d / 2 + o), hh - k), Q(w / 2 + o, 0, hh + rh), Q(-w / 2 - o, 0, hh + rh)]
                N.poly(P_[::-s], dm)
        if not fern:
            cx, cy = (w * .22, d * .12) if not quer else (w * .16, -d * .2)
            q = Q(cx, cy, 0); N.quader(q[0], q[1], T + hh + rh * .45, .9, .9, rh * .75 + 1, m('#a8553c', y, x), rot, m('#5a4a4a', y, x))
            if not quer and w > 9 and r.random() < .5:                       # Gauben
                for u in (-w * .24, w * .2):
                    q = Q(u, -d * .27, 0); N.quader(q[0], q[1], T + hh + rh * .2, 1.7, 2.4, 1.7, wm_, rot, dm)
                    f = Q(u, -d * .27 - 1.24, hh + rh * .2 + .9); fenster(f, ca, sa, .55, .5, y, x)
        nc = max(2, int(w / 2.6))
        for e in range(fl):
            for c in range(nc):
                f = Q((c - (nc - 1) / 2) * w / nc, -d / 2 - .06, .5 + e * 2.9 + 1.55)
                if e == 0 and c == nc // 2:
                    GL.poly([(f[0] + (u * ca), f[1] + u * sa, f[2] + z) for u, z in ((-.6, -1.9), (.6, -1.9), (.6, .5), (-.6, .5))], m(r.choice(('#7a4a30', '#3f7a86', '#4f7a4c', '#a8433a')), y, x))
                    continue
                fenster(f, ca, sa, .56, .8, y, x)
                if not fern and abs(rot) < 25:
                    FENSTER.append((f[0], f[1], f[2]))
        if not fern:
            for s in (-1, 1):
                for e in range(fl):
                    for c in (-.24, .24):
                        f = Q(s * (w / 2 + .06), c * d, .5 + e * 2.9 + 1.55)
                        fenster(f, -sa * s, ca * s, .56, .8, y, x)

    def fenster(f, ca, sa, bw, bh, y, x, rahmen=True):
        an = v == 'b' and r.random() < (.52 if math.hypot(x, y) < 330 else .42)
        if rahmen and math.hypot(x, y) < 230:
            GL.poly([(f[0] + u * ca + sa * .0, f[1] + u * sa, f[2] + z) for u, z in ((-bw - .16, -bh - .16), (bw + .16, -bh - .16), (bw + .16, bh + .16), (-bw - .16, bh + .16))], m('#fff6e4', y, x))
        (AN if an else GL).poly([(f[0] + u * ca + sa * .05, f[1] + u * sa - ca * .05, f[2] + z) for u, z in ((-bw, -bh), (bw, -bh), (bw, bh), (-bw, bh))], (lichtf if r.random() < .75 else lichtk) if an else m({'n': '#6f86a8', 's': '#5f6590', 'b': '#33407e'}[v], y, x, rough=.25))
    # Haeuserreihen
    for reihe in range(-6, 24):                                              # Reihen unter 0: nur weit rechts, hinter dem Rummel
        y0 = 66 + reihe * 17.2 + (reihe > 6) * 3
        x = -470 + r.uniform(0, 10) if reihe >= 0 else 95 - reihe * 9
        while x < 640:
            w = r.uniform(8, 14.5)
            xm = x + w / 2
            y = y0 + 9 * math.sin(xm / 74 + reihe * .13) + r.uniform(-.8, .8)
            rot = math.degrees(math.atan(9 / 74 * math.cos(xm / 74 + reihe * .13)))
            if math.hypot(xm, y) < 690 and (abs(xm) < y * 3.4 + 120 or xm > 90) and frei(xm, y, max(w, 8.5) * .42) and r.random() < (.95 if y < 380 else .72 if y < 470 else .3):
                haus(xm, y, w, r.uniform(7.6, 9.2), r.choice((2, 2, 3, 3, 3, 4) if y < 420 else (1, 2, 2)), rot + (r.choice((0, 0, 0, 90)) if w < 10.5 else 0), r.choice(WAND), r.choice(DACH), quer=r.random() < .34, fern=math.hypot(xm, y) > 330)
            x += w + (r.uniform(.1, .5) if r.random() < .62 else r.uniform(2.5, 8))
    # Kirche
    kx, ky = -62, 205
    ks = m('#ecd6ae', 160)
    N.quader(kx, ky, T, 9, 9, 27, ks); haus(kx, ky + 17, 13, 26, 4, 0, '#ecd6ae', '#8f4a3c', True)
    for z in (9, 18, 26.4):
        N.quader(kx, ky, T + z, 9.8, 9.8, .8, m('#d9b98a', 160))
    N.netz([(kx + a * 5, ky + b * 5, T + 27) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(kx, ky, T + 47)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], m('#3f8f8a', 160))
    LA.kugel(kx, ky, T + 47.4, .8, mat('#ffd23e', .3, emit=.5), sub=2)
    cyl(kx, ky - 4.72, T + 21.2, 2.5, .3, m('#fff8e6', 160), rot=(90, 0, 0), seg=30).location.z = T + 22.6
    for a, L, t in ((.6, 1.4, .34), (2.4, 2.0, .24)):
        o = box(kx + math.sin(a) * L / 2, ky - 4.95, 0, t, .1, L, '#2b2f55', 0); o.location.z = T + 22.6 + math.cos(a) * L / 2; o.rotation_euler = (0, a, 0)
    for e, z in ((0, 12.5), (0, 4)):
        N.poly([(kx + u, ky - 4.56, T + z + q) for u, q in ((-1, 0), (1, 0), (1, 3), (0, 4.4), (-1, 3))], lichtf if v == 'b' else m('#5a5f80', 160))
    # Wasserturm und das Haus daneben
    h.wasserturm(150, 330, T, licht=v == 'b', dunst=dunst, k=.18)
    ax, ay = 128.5, 322
    haus(ax, ay, 13, 10, 4, 0, '#f0c98a', '#b8472f')
    A['altzimmer'] = (ax + 1.2, ay - 5.14, T + .5 + 2 * 2.9 + 1.6)
    fx, fy, fz = A['altzimmer']
    GL.poly([(fx + u, fy + .02, fz + z) for u, z in ((-1.35, -1.25), (1.35, -1.25), (1.35, 1.25), (-1.35, 1.25))], m('#fff6e4', 200)); GL.poly([(fx + u, fy, fz + z) for u, z in ((-1.1, -1), (1.1, -1), (1.1, 1), (-1.1, 1))], m({'n': '#6f86a8', 's': '#5f6590', 'b': '#33407e'}[v], 200))
    for u, z, a_, b_2 in ((0, 0, .09, 1), (0, .2, 1.1, .08)):
        GL.poly([(fx + u + p * a_, fy - .03, fz + z + q * b_2) for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1))], m('#fff6e4', 200))
    A['wasserturm'], A['kirchturm'] = (150, 330, T + 24), (kx, ky, T + 40)
    # Baeume: Alleen, Ufer, Gaerten
    BF = ('#b8873f', '#c99a3e', '#a8763c', '#cf7f35', '#8f7a4c', '#94884a')

    def baum(x, y, q=1.0):
        c = m(r.choice(BF), y, x)
        N.quader(x, y, T, .5 * q, .5 * q, 3 * q, m('#7a5a40', y, x))
        nah = math.hypot(x, y) < 210
        for i in range(3 if nah else 1):
            BA.kugel(x + (r.uniform(-1, 1) * q if nah else 0), y + (r.uniform(-1, 1) * q if nah else 0), T + (4.6 + i * .8) * q, (2.1 if nah else 2.9) * q * r.uniform(.8, 1.15), c, (1, 1, 1.15), 2 if nah else 1, .12)
    for i in range(len(RING) - 1):
        for t in (.15, .5, .85):
            for s in (-1, 1):
                x = RING[i][0] + (RING[i + 1][0] - RING[i][0]) * t; y = RING[i][1] + (RING[i + 1][1] - RING[i][1]) * t
                d = Vector((RING[i + 1][0] - RING[i][0], RING[i + 1][1] - RING[i][1], 0)).normalized()
                x -= d.y * s * 7.4; y += d.x * s * 7.4
                if fluss(x, y) > 15 and y > 50:
                    baum(x, y, .85)
    for i in range(2, len(P) - 2, 1):
        for s in (-1, 1):
            d = (P[i + 1] - P[i]).normalized(); p = P[i] + Vector((-d.y, d.x, 0)) * s * r.uniform(15.5, 18.5)
            if r.random() < .8:
                baum(p.x, p.y, r.uniform(.8, 1.15))
    for _ in range(620):
        x, y = r.uniform(-430, 470), r.uniform(62, 560)
        if frei(x, y, .5):
            baum(x, y, r.uniform(.6, 1.05))
    for _ in range(170):
        x, y = r.uniform(-760, 800), r.uniform(470, 640)
        baum(x, y, r.uniform(1, 1.6))
    # Rummel direkt unter dem Rad
    N.quader(4, 24, T, 190, 74, .12, m('#d9c7a4', 40))
    for i in range(46):
        x, y = r.uniform(-86, 92), r.uniform(12, 55)
        if any(math.hypot(x - a, y - b) < 9 for a, b in ((-44, 40), (52, 34))):
            continue
        c = r.choice(('#e2453a', '#2f8fdc', '#f2b632', '#37a86b', '#ff8a3c', '#a05fc8', '#f08aa8'))
        w, d, rot = r.uniform(4, 8), r.uniform(3, 4.6), r.choice((0, 90, 0, 12))
        N.quader(x, y, T, w, d, 2.7, m('#f6e6c8', y), rot)
        a = math.radians(rot); n = int(w / .9)
        for j in range(n):
            u0, u1 = -w / 2 - .3 + (w + .6) * j / n, -w / 2 - .3 + (w + .6) * (j + 1) / n
            for s in (-1, 1):
                N.poly([(x + u * math.cos(a) - q * math.sin(a), y + u * math.sin(a) + q * math.cos(a), T + z) for u, q, z in ((u0, s * (d / 2 + .5), 2.7), (u1, s * (d / 2 + .5), 2.7), (u1, 0, 4.2), (u0, 0, 4.2))][::-s], m(c if j % 2 else '#fff6e4', y))
    for x, y, q, c in ((-44, 40, 7, '#e2453a'), (52, 34, 6, '#2f8fdc')):     # Karussells
        N.dreh(x, y, [(q, T + 4), (q, T + 4.8)], m('#f2b632', 40), 24); N.dreh(x, y, [(.8, T), (.8, T + 4)], m('#f6e6c8', 40), 12); N.dreh(x, y, [(q * .9, T + .1), (q * .9, T + .5), (0, T + .5)], m('#b98a5a', 40), 24)
        for i in range(24):
            w0, w1 = i / 24 * 6.2832, (i + 1) / 24 * 6.2832
            N.poly([(x + math.cos(w0) * (q + .4), y + math.sin(w0) * (q + .4), T + 4.6), (x + math.cos(w1) * (q + .4), y + math.sin(w1) * (q + .4), T + 4.6), (x, y, T + 8.4)], m(c if i % 2 else '#fff6e4', 40))
        LA.kugel(x, y, T + 8.6, .5, mat('#ffd23e', .3), sub=2)
    # Laternen und Lichterketten (nur blaue Stunde)
    if v == 'b':
        lt = mat('#ffcf7a', emit=5)
        for p, e, b in ST:
            n = int((e - p).length / 17)
            for i in range(n):
                q = p.lerp(e, (i + .5) / max(1, n)); d = (e - p).normalized()
                s = 1 if i % 2 else -1
                LA.kugel(q.x - d.y * s * (b - 1), q.y + d.x * s * (b - 1), T + 5, .55 + .0009 * q.y, lt, sub=1)
        bunt = [mat(c, emit=5) for c in ('#ffd23e', '#ff7a5c', '#8ad0ff', '#ff9ad0', '#9af0a0')]
        for i in range(260):
            LA.kugel(r.uniform(-86, 92), r.uniform(10, 58), T + r.uniform(3, 5), .24, r.choice(bunt), sub=1)
    # ein paar Autos auf dem Ring
    for i in range(46):
        k = r.randrange(6, len(RING) - 8); t = r.random(); s = r.choice((-1, 1))
        d = Vector((RING[k + 1][0] - RING[k][0], RING[k + 1][1] - RING[k][1], 0)); n = d.normalized()
        x, y = RING[k][0] + d.x * t - n.y * s * 2.4, RING[k][1] + d.y * t + n.x * s * 2.4
        c = m(r.choice(('#e2453a', '#2f8fdc', '#ffd23e', '#ffffff', '#37a86b')), y, x); a = math.degrees(math.atan2(n.y, n.x))
        N.quader(x, y, T + .5, 4.2, 1.9, .9, c, a); N.quader(x, y, T + 1.4, 2.2, 1.7, .7, m('#4a5578', y, x), a)
    for q in (N, GL, AN, LA, BA):
        if q.f:
            q.fertig()


def lichter60():
    """Sechzig von der Gondel aus freie Fenster als Anker licht1..licht60 (in s dunkel, in b leuchten sie ohnehin nicht alle)."""
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    s = bpy.context.scene
    r = random.Random(9)
    F = FENSTER[:]; r.shuffle(F)
    G, K = [], []
    for f in F:
        d = math.hypot(f[0], f[1])
        if not 95 < d < 340 or not 24 < math.degrees(math.atan2(f[1], f[0])) < 146:
            continue
        ok = True
        for o in ((-1.0, -2.4, 1.4), (.4, -1.9, 1.4)):
            o = Vector(o); v = Vector((f[0], f[1] - .25, f[2])) - o
            st = o + v.normalized() * 14
            if s.ray_cast(dg, st, v.normalized(), distance=(Vector(f) - st).length - .6)[0]:
                ok = False; break
        a = math.degrees(math.atan2(f[1], f[0]))
        if ok and all(abs(a - q[0]) > 1.0 or abs(d - q[1]) > 14 for q in K):
            K.append((a, d)); G.append(f)
        if len(G) == 60:
            break
    for i, f in enumerate(G):
        A['licht%d' % (i + 1)] = (f[0], f[1] - .1, f[2])
    print('LICHTER', len(G), flush=True)


def schein(d, farbe, k, eng=60, weit=9):
    """Heller Hof um die Sonne im Himmel, nur fuer die Kamera."""
    nt = bpy.context.scene.world.node_tree
    bg = [n for n in nt.nodes if n.type == 'BACKGROUND'][0]
    alt = bg.inputs['Color'].links[0].from_socket
    tc, dp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeVectorMath')
    dp.operation = 'DOT_PRODUCT'; q = Vector(d).normalized(); dp.inputs[1].default_value = q
    nt.links.new(tc.outputs['Generated'], dp.inputs[0])
    summe = None
    for e, g in ((eng * 6, .8), (eng, .5), (weit, .28)):
        mx = nt.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0; nt.links.new(dp.outputs['Value'], mx.inputs[0])
        pw = nt.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = e; nt.links.new(mx.outputs[0], pw.inputs[0])
        ml = nt.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY_ADD'; ml.inputs[1].default_value = g * k; ml.inputs[2].default_value = 0; nt.links.new(pw.outputs[0], ml.inputs[0])
        if summe:
            nt.links.new(summe.outputs[0], ml.inputs[2])
        summe = ml
    mi = nt.nodes.new('ShaderNodeMix'); mi.data_type = 'RGBA'; mi.clamp_factor = True
    S = {i.identifier: i for i in mi.inputs}
    nt.links.new(summe.outputs[0], S['Factor_Float']); nt.links.new(alt, S['A_Color']); S['B_Color'].default_value = rgb(farbe)
    nt.links.new({o.identifier: o for o in mi.outputs}['Result_Color'], bg.inputs['Color'])


def wolken(farben, k, hoch=(60, 190), n=16, seed=5):
    """Lange flache Wolkenstreifen vor dem Himmel, nur fuer die Kamera."""
    r = random.Random(seed)
    N = Netz(True)
    for i in range(n):
        a = math.radians(r.uniform(-5, 175)); d = 860
        z = r.uniform(*hoch); L = r.uniform(60, 170)
        m = mat(r.choice(farben), 1, emit=k)
        for j in range(3):
            aa = a + (j - 1) * L * .33 / d + r.uniform(-.02, .02)
            q = L * (1 - .25 * abs(j - 1)) * .6
            V0 = len(N.v)
            N.kugel(0, 0, 0, 1, m, (q, q * .4, r.uniform(3, 6.5)), 3)
            ca, sa = math.cos(aa + math.pi / 2), math.sin(aa + math.pi / 2)
            N.v[V0:] = [(math.cos(aa) * d + x * ca - y * sa, math.sin(aa) * d + x * sa + y * ca, z2 + z + (j % 2) * 3) for x, y, z2 in N.v[V0:]]
    o = N.fertig(); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False


def platz_unten(Z=-2.0):
    """Ansicht u: Boden z -2, dahinter Buden, Markisen, kahle Baeume, Rad-Stuetzen."""
    alt = set(bpy.data.objects)
    r = random.Random(12)
    box(0, 14, -.2, 90, 60, .2, mat('#d9c7a4', .95, noise=.12, noise_scale=.7), 0)
    h.laub(-9, 1, 9, 9, 420, seed=2)
    # Podest und Gelaender
    box(-.3, .4, 0, 5.2, 2.9, .3, mat('#b87d45', .7, wood=True), .03); box(-.3, -1.3, 0, 2.6, .5, .15, mat('#c98a4e', .7, wood=True), .02)
    for y in (2.3,):
        for z in (.55, 1.02):
            tube([(-7, y, z), (7, y, z)], .035, mat(GELB, .45))
        for i in range(9):
            cyl(-7 + i * 1.75, y, 0, .035, 1.02, mat(GELB, .45), seg=14)
    # Buden
    def bude(x, y, w, c, rot=0, ware=0, d=2.6):
        def f():
            box(0, 0, 0, w, d, 2.5, mat('#f3dcae', .8, noise=.06), .03); box(0, -d / 2 - .02, .95, w - .5, .1, 1.25, mat('#5a3a30', .9), 0); box(0, -d / 2 - .16, .84, w - .3, .42, .09, mat('#c98a4e', .6, wood=True), .02)
            box(0, -d / 2 - .06, .06, w - .2, .08, .74, mat(c, .7), .02)
            n = int(w / .34)
            for i in range(n):
                u = -w / 2 - .12 + (i + .5) * (w + .24) / n
                o = box(u, -d / 2 - .52, 2.36, (w + .24) / n - .002, 1.15, .05, mat(c if i % 2 else CREME, .8), .008); o.rotation_euler.x = math.radians(16)
                ball(u, -d / 2 - 1.07, 2.2, (w + .24) / n * .5, mat(c if i % 2 else CREME, .8), (1, .12, .9), sub=2)
            for s in (-1, 1):
                o = box(s * w * .26, 0, 2.86, w * .58, d + .5, .1, mat(misch(c, '#7a2a2a', .25), .8, noise=.15), .03); o.rotation_euler.y = math.radians(s * 24)
            prism([(-w / 2, 0), (w / 2, 0), (0, w * .225)], d, mat(CREME, .8), (0, 0, 2.5))
            for i in range(int(w / .42)):
                ball(-w / 2 + .3 + i * .42, -d / 2 - .1, 2.12, .05, mat('#fff0cc', .3, emit=.4), sub=2)
            for i in range(int(w / .3) - 2):                                   # Ware
                u = -w / 2 + .45 + i * .3
                if ware == 0:
                    ball(u, -d / 2 + .02, 1.75 - (i % 2) * .18, .11, mat(r.choice(RADFARBEN), .7), (1, .5, 1.1), sub=2)
                elif ware == 1:
                    cyl(u, -d / 2 - .14, .93, .07, .2, mat(('#e2453a', '#fff3d8')[i % 2], .7), r2=.1, seg=14)
                else:
                    prism([(math.cos(t * 1.2566 + 1.57) * (.13 if t % 1 == 0 else .06), math.sin(t * 1.2566 + 1.57) * (.13 if t % 1 == 0 else .06)) for t in [k / 2 for k in range(10)]], .03, mat('#ffd23e', .5), (u, -d / 2 - .02, 1.75))
        old = set(bpy.data.objects); f(); h.kopie(teil := h.verschmelzen([o for o in bpy.data.objects if o not in old]), x, y, 0, rot)
        for o in teil:
            bpy.data.objects.remove(o)
    bude(-6.4, 9.2, 4.2, '#e2453a', 6, 0); bude(-1.5, 9.8, 3.8, '#2f8fdc', 0, 1); bude(3.2, 9.6, 4.4, '#37a86b', -3, 2); bude(8.3, 8.8, 4.2, '#ff8a3c', -12, 0); bude(-11.8, 8.0, 4.2, '#a05fc8', 16, 2); bude(13.6, 8.0, 4.2, '#e2453a', -18, 1)
    # Karussell hinten
    for x, y, q, c in ((-3.8, 17.5, 3.6, '#e2453a'),):
        for i in range(24):
            w0, w1 = i / 24 * 6.2832, (i + 1) / 24 * 6.2832
            N = Netz(); N.poly([(x + math.cos(w0) * q, y + math.sin(w0) * q, 3.6), (x + math.cos(w1) * q, y + math.sin(w1) * q, 3.6), (x, y, 5.9)], mat(c if i % 2 else CREME, .7)); N.poly([(x + math.cos(w0) * q, y + math.sin(w0) * q, 3.1), (x + math.cos(w1) * q, y + math.sin(w1) * q, 3.1), (x + math.cos(w1) * q, y + math.sin(w1) * q, 3.62), (x + math.cos(w0) * q, y + math.sin(w0) * q, 3.62)], mat('#f2b632' if i % 2 else '#2f8fdc', .6)); N.fertig()
        cyl(x, y, 0, .7, 3.6, mat('#f6e6c8')); ball(x, y, 6.0, .25, mat('#ffd23e', .3, .4)); cyl(x, y, .1, q * .92, .3, mat('#b98a5a'))
    for i, (x, y, q) in enumerate(((-9.5, 13.5, 6.4), (.8, 15.5, 7.0), (6.2, 13.2, 6.2), (11.5, 14.5, 7.4), (-15, 14, 7.2), (17.5, 13, 6.4), (-6.6, 22, 7.5), (4, 24, 8))):
        h.kahl(x, y, q, .15, blatt=140 if i % 3 else 520, seed=40 + i, blattr=.12, farben=('#e2b23c', '#f0c84a', '#d99a2e') if i % 3 == 0 else h.LAUB)
    for i, (x, w, hh, c, d) in enumerate(((-24, 8, 6, '#f3dcae', '#c9553a'), (-15.5, 7, 7.6, '#e8b48a', '#a8503c'), (-8, 7.5, 6.2, '#dfe3cf', '#cf6a3c'), (0, 7.6, 7.4, '#f0c98a', '#b8472f'), (8.2, 7.8, 6.4, '#efd0c4', '#8f4a3c'), (16.5, 8, 7.8, '#f7ead0', '#c9553a'), (25, 8, 6.2, '#c9d8da', '#d97845'))):
        house(x, 33 + (i % 2) * 2, w, 7, hh, misch(c, '#ffe2b8', .3), misch(d, '#ffe2b8', .22), 0, 2 + (hh > 7), 3, shutters=('#5f7fb0', '#4f8a6a', '#a8553c')[i % 3])
    P = lambda a, b, t, s: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - s * 4 * t * (1 - t))
    for a, b in (((-9, 6.2, 4.3), (0, 6.6, 4.1)), ((0, 6.6, 4.1), (9, 6.2, 4.3))):                                          # Lichterkette, noch aus
        tube([P(a, b, i / 20, .6) for i in range(21)], .014, '#4a3a30')
        for i in range(1, 20):
            p = P(a, b, i / 20, .6); ball(p[0], p[1], p[2] - .07, .06, mat(('#ffe08a', '#ff8a5c', '#8ad0ff', '#ffb0d0')[i % 4], .3, emit=.5), (1, 1, 1.2), sub=2)
    for x in (-9, 0, 9):
        cyl(x, 6.6 if x == 0 else 6.2, 0, .05, 4.4, mat('#f6f1e6', .5)); ball(x, 6.6 if x == 0 else 6.2, 4.45, .1, mat(ROT, .4), sub=3)
    bpy.context.view_layer.update()
    for o in [o for o in bpy.data.objects if o not in alt and o.parent is None]:
        o.location.z += Z
    # Rad: unterster Bogen hinter der Gondel und Stuetzen
    N = Netz(True); W, G = mat('#f6f1e6', .45), mat('#e0a93a', .45)
    C = 18.6
    for v in (1.75,):
        for i in range(60):
            a, b = [math.radians(-90 - 60 + 120 * k / 60) for k in (i, i + 1)]
            _stange(N, (math.cos(a) * 19.4, v, C + math.sin(a) * 19.4), (math.cos(b) * 19.4, v, C + math.sin(b) * 19.4), .085, .085, W, 10)
    N.fertig()


def ansicht(v):
    reset(81)
    VORN_AUS.clear(); BUEGEL.clear(); NACHBAR.clear(); FENSTER.clear()
    for k in [k for k in A if k.startswith('licht') or k in ('altzimmer', 'wasserturm', 'kirchturm')]:
        del A[k]
    gondel(licht=v == 'b'); buegel()
    if v in ('u', 'w'):                        # w (Teil C, Kapitel 19 Schluss) = gut anderthalb Meter hoeher als u
        platz_unten(-2.0 if v == 'u' else -3.9)
        himmel = [(0, '#ffe3b4'), (.12, '#fff0d0'), (.3, '#cfe4ee'), (.7, '#8fc4ea')]
        h.himmel(himmel, .78); bl._sun((66, 0, 214), 3.3, '#ffd296', 2.0); bl._sun((52, 0, -24), .75, '#fff0dc', 20)
        return .26
    rad(v == 'b'); stadt(v)
    if v == 'n':
        h.himmel([(0, '#ffc266'), (.035, '#ffd07c'), (.1, '#ffe0a4'), (.2, '#fbe6c4'), (.36, '#bcd6e6'), (.8, '#7fb4e0')], .74)
        bl._sun((76, 0, 234), 4.0, '#ffb050', 1.6); schein((math.cos(math.radians(96)), math.sin(math.radians(96)), .052), '#fff0b8', .75); bl._sun((55, 0, -22), .85, '#ffe2c0', 25)
        S = (math.cos(math.radians(96)) * 880, math.sin(math.radians(96)) * 880, 47)
        for q, c, e in ((24, '#fff6cf', 1.6),):
            o = ball(*S, q, mat(c, 1, emit=e), sub=5); o.visible_shadow = o.visible_diffuse = False
        A['sonne'] = S
        wolken(('#ffe6c0', '#ffd6a0', '#ffdcb4'), .72, (90, 230), 11)
        e = .02
    elif v == 's':
        h.himmel([(0, '#ff8f4e'), (.03, '#ff9d5e'), (.09, '#f79a86'), (.18, '#c98fb8'), (.34, '#8a85c4'), (.8, '#5a63ae')], .86)
        bl._sun((66, 0, 206), .8, '#ff9f78', 18); bl._sun((50, 0, -24), .75, '#d8ccff', 25)
        wolken(('#ff9a52', '#ffb066', '#ff8560', '#f07a7a'), 1.0, (34, 150), 22, 8)
        e = .22
    else:
        h.himmel([(0, '#e8a08a'), (.03, '#c08fb0'), (.08, '#7f86d6'), (.2, '#4f64c8'), (.45, '#3448a8'), (.9, '#24348a')], .9)
        bl._sun((60, 0, 206), .7, '#9fb0ff', 18); bl._sun((50, 0, -24), .7, '#a9b8ff', 25)
        point(0, -.42, 2.0, 5, '#ffe9b8', .16); point(0, -1.9, 2.6, 26, '#ffd9a0', .4)
        wolken(('#8a7ac0', '#a87fb8', '#6a72c4'), .7, (40, 150), 12, 8)
        e = .25
    lichter60()
    return e


for v in ('u', 'w', 'n', 's', 'b'):
    if VIEW in (None, v):
        ex = ansicht(v)
        camera((-2.8, -6.4, 1.9), (.1, 0, 1.15), 28)
        render('e8_gondel', v, dict(A), exposure=ex)
