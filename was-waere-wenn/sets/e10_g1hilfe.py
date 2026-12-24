"""Folge 10, Kulissen Gruppe 1: gemeinsame Helfer (Tuer, Treppe, Garderobe, Bahnhof). Keine eigene Kulisse.

Q(set, id, stuetzen..., puppen=[...]) legt eine Fahrt an. Mit E10_PROBE=<ordner> rechnet es statt der Fahrt nur drei kleine Bilder
(Anfang, Mitte, Ende) nach <ordner>/<set>_<id>_<0..2>.png und stellt Testpuppen auf die Standorte."""
from e7_g1hilfe import *
import bl
from e7_g1hilfe import _box0
kiste = _box0

SCHNITT, TUERF, MESSING = '#f3dcae', '#3f6f8f', '#d9a441'
CREME, KACHEL, LEISTE = '#f3dfc2', '#7391b5', '#fff3dc'          # Treppenhaus: Wand, Sockelkacheln (gedecktes Blau, damit orange, gelbe, gruene Schnuere leuchten), Holzleisten
F_PETROL, F_ROT, F_GELB, F_HELL, F_BLAU = '#2f6f86', '#d9604a', '#f2b63c', '#f7e8cb', '#8fbfd2'
SY0, SY1, SZ0, SZ1 = -.17, .17, .895, 1.005                       # Schlitz (y von, bis, z von, bis), Mitte z .95
TY0, TY1, TZ = -.5, .45, 2.05                                     # Wohnungstuer


def licht_durch(objs):
    """Sichtbar, aber ohne Schatten."""
    for o in objs:
        if o.type != 'LIGHT':
            o.visible_shadow = False
    return objs


def flaeche(P, m):
    """P: Liste von Vielecken aus Raumpunkten, ein Mesh."""
    me = bpy.data.meshes.new('v')
    bm = bmesh.new()
    for q in P:
        bm.faces.new([bm.verts.new(p) for p in q])
    bm.to_mesh(me)
    bm.free()
    return lk(bpy.data.objects.new('v', me), m)


def streifenlicht(x, y, z, lx, lz, watt, c, rot):
    """Rechteckige Lichtflaeche, z. B. unter einer Tuer."""
    l = bpy.data.lights.new('st', 'AREA')
    l.shape, l.size, l.size_y, l.energy, l.color = 'RECTANGLE', lx, lz, watt, rgb(c)[:3]
    o = bpy.data.objects.new('st', l)
    o.location, o.rotation_euler = (x, y, z), [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o)
    return o


# ---------- Fliesen ----------
def musterboden(x0, x1, y0, y1, s=.36, z=0.0, rand=True):
    """Bunter Zementfliesenboden wie ein Teppich: Feld aus Sternfliesen, aussen eine Borte."""
    nx, ny = max(1, round((x1 - x0) / s)), max(1, round((y1 - y0) / s))
    sx, sy = (x1 - x0) / nx, (y1 - y0) / ny
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .1, x1 - x0, y1 - y0, .1, mat('#b9a58a', .8), 0)
    G = {c: [] for c in (F_HELL, F_BLAU, F_PETROL, F_ROT, F_GELB)}
    L = {1: .0016, 2: .0026, 3: .0036, 4: .0046}

    def V(c, pts, e):
        G[c].append([(p[0], p[1], z + L[e]) for p in pts])
    g = .006
    for i in range(nx):
        for j in range(ny):
            a, b = x0 + i * sx, y0 + j * sy
            cx, cy = a + sx / 2, b + sy / 2
            q = lambda u, v: (cx + u * sx, cy + v * sy)
            innen = not rand or (0 < i < nx - 1 and 0 < j < ny - 1)
            f = .5 - g / sx
            V(F_HELL if innen else F_PETROL, [q(-f, -f), q(f, -f), q(f, f), q(-f, f)], 1)
            if innen:
                for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1)):                                  # Viertelkreise in den Ecken
                    P = [q(u * f, v * f)] + [q(u * (f - .23 * math.cos(t)), v * (f - .23 * math.sin(t))) for t in [k / 6 * math.pi / 2 for k in range(7)]]
                    V(F_ROT, P, 2)
                for k in range(4):                                                                 # vier Blaetter
                    w = k * math.pi / 2
                    P = [(.07, 0), (.2, .1), (.44, 0), (.2, -.1)]
                    V(F_PETROL, [q(px * math.cos(w) - py * math.sin(w), px * math.sin(w) + py * math.cos(w)) for px, py in P], 2)
                V(F_BLAU, [q(.17 * math.cos(t + .785) * 1.2, .17 * math.sin(t + .785) * 1.2) for t in [k * math.pi / 2 for k in range(4)]], 3)
                V(F_GELB, [q(.075 * math.cos(t), .075 * math.sin(t)) for t in [k / 10 * 6.283 for k in range(10)]], 4)
            else:
                V(F_GELB, [q(-.34, 0), q(0, -.34), q(.34, 0), q(0, .34)], 2)
                V(F_HELL, [q(-.17, 0), q(0, -.17), q(.17, 0), q(0, .17)], 3)
    for c, P in G.items():
        if P:
            flaeche(P, mat(c, .32, noise=.07, noise_scale=3))


def plattenboden(x0, x1, y0, y1, s=.3, z=0.0, c1='#ecd6b2', c2='#dfc29a'):
    """Ruhiger Podestboden aus hellen Platten, zweifarbig."""
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .1, x1 - x0, y1 - y0, .1, mat('#a8937a', .8), 0)
    A, B = [], []
    nx, ny = round((x1 - x0) / s), round((y1 - y0) / s)
    sx, sy = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny):
            a, b, g = x0 + i * sx, y0 + j * sy, .004
            (A if (i + j) % 2 else B).append([(a + g, b + g, z + .0016), (a + sx - g, b + g, z + .0016), (a + sx - g, b + sy - g, z + .0016), (a + g, b + sy - g, z + .0016)])
    for P, c in ((A, c1), (B, c2)):
        flaeche(P, mat(c, .4, noise=.08, noise_scale=2))


def sockel(U, fest, nach, achse='x', h=1.0, tief=.02):
    """Treppenhaus-Sockel: glasierte Kacheln, darueber die gemusterte Fliesenleiste. U = [(u0, z0, u1, z1), ...]: Verlauf der Unterkante (schraeg an der Treppe).
    achse x: Wand laeuft entlang x bei y = fest, sichtbar nach nach*y; achse y: entlang y bei x = fest, sichtbar nach nach*x."""
    W3 = (lambda u, d, z: (u, fest + nach * d, z)) if achse == 'x' else (lambda u, d, z: (fest + nach * d, u, z))
    fl = {c: [] for c in ('#7f9cbe', KACHEL, '#6987ac', F_HELL, F_PETROL, F_GELB, F_ROT, '#566f90')}
    r = random.Random(7)
    for u0, za, u1, zb in U:
        zz = lambda u: za + (zb - za) * (u - u0) / (u1 - u0)
        S = lambda ua, ub, h0, h1, d: [W3(ua, d, zz(ua) + h0), W3(ub, d, zz(ub) + h0), W3(ub, d, zz(ub) + h1), W3(ua, d, zz(ua) + h1)]
        fl['#566f90'].append(S(u0, u1, 0, h, tief * .5))
        n, fh = max(1, round((u1 - u0) / .16)), (h - .24) / 5
        for j in range(5):
            for i in range(n):
                a, b = u0 + i * (u1 - u0) / n, u0 + (i + 1) * (u1 - u0) / n
                a, b = max(a, u0), min(b, u1)
                if b - a > .02:
                    fl[r.choice(('#7f9cbe', KACHEL, KACHEL, '#6987ac'))].append(S(a + .004, b - .004, .1 + j * fh + .004, .1 + (j + 1) * fh - .004, tief))
        fl[F_HELL].append(S(u0, u1, h - .135, h - .005, tief + .003))                                  # Musterleiste
        fl[F_PETROL] += [S(u0, u1, h - .14, h - .122, tief + .006), S(u0, u1, h - .018, h, tief + .006), S(u0, u1, 0, .1, tief + .003)]
        n = max(1, round((u1 - u0) / .13))
        for i in range(n):
            c, w = u0 + (i + .5) * (u1 - u0) / n, (u1 - u0) / n * .46
            m, k = zz(c) + h - .07, .046
            fl[F_ROT if i % 2 else F_GELB].append([W3(c - w, tief + .007, m + (zz(c - w) - zz(c))), W3(c, tief + .007, m - k), W3(c + w, tief + .007, m + (zz(c + w) - zz(c))), W3(c, tief + .007, m + k)])
    for c, P in fl.items():
        if P:
            flaeche(P, mat(c, .28, noise=.05, noise_scale=3))


# ---------- die Wohnungstuer (Ebene x = 0, aussen = -x, Klinke zum Betrachter hin) ----------
def tuerblatt(schnitt=False, griff=True):
    """Tuerblatt y -.5..+.45, 2,05 m hoch, mit Messingschlitz (Mitte y 0, z .95) und Buerste. schnitt: alles y < -.02 fehlt, Schnittflaeche hell."""
    y0 = -.02 if schnitt else TY0 + .006
    t, h = .025, TZ - .014
    m, m2 = mat(TUERF, .5, noise=.03, noise_scale=2), mat('#4f83a4', .5)
    ys = -.008 if schnitt else y0
    for a, b, z0, z1 in ((ys, SY0, .012, h), (max(ys, SY0), SY1, .012, SZ0), (max(ys, SY0), SY1, SZ1, h), (SY1, TY1 - .006, .012, h)):
        if b > a + .002:
            _box0(0, (a + b) / 2, z0, 2 * t, b - a, z1 - z0, m, 0)
    if schnitt:                                                                     # Schnittflaeche
        for z0, z1 in ((.012, SZ0), (SZ1, h)):
            _box0(0, -.014, z0, 2 * t, .012, z1 - z0, mat(SCHNITT, .8), 0)
    for s in (-1, 1):                                                               # Kassetten beidseitig
        for a, b in ((-.41, -.06), (.01, .36)):
            for z0, z1 in ((.16, .74), (1.17, 1.9)):
                if a < ys:
                    continue
                box(s * t, (a + b) / 2, z0, .016, b - a, z1 - z0, m2, .007)
                box(s * (t + .005), (a + b) / 2, z0 + .045, .014, b - a - .09, z1 - z0 - .09, m, .006)
        # Messingrahmen um den Schlitz
        br, x = mat(MESSING, .3, .65), s * (t + .006)
        r = .032
        a = max(ys, SY0 - r) if schnitt else SY0 - r
        for za, zb in ((SZ0 - r, SZ0), (SZ1, SZ1 + r)):
            box(x, (a + SY1 + r) / 2, za, .014, SY1 + r - a, zb - za, br, .004)
        box(x, SY1 + r / 2, SZ0, .014, r, SZ1 - SZ0, br, .004)
        if not schnitt:
            box(x, SY0 - r / 2, SZ0, .014, r, SZ1 - SZ0, br, .004)
        for yy in (SY0 - r / 2, SY1 + r / 2):
            if yy > ys:
                ball(x + s * .008, yy, .95, .008, mat('#a87a28', .35, .6), scale=(.5, 1, 1), sub=2)
        if griff and not schnitt:
            klinke(s * t, s)
    if schnitt:                                                                     # Messing im Schnitt: zwei Kanten am Spalt
        for z0, z1 in ((SZ0 - .012, SZ0), (SZ1, SZ1 + .012)):
            _box0(0, -.016, z0, 2 * t + .026, .016, z1 - z0, mat(MESSING, .3, .65), 0)
    # Buerste: zwei Reihen Borsten, treffen sich in der Mitte
    bo, bo2, r = [], [], random.Random(3)
    y = (-.028 if schnitt else SY0) + .002
    while y < SY1 - .002:
        for q in (-1, 0, 1):
            w = r.uniform(.003, .0045)
            z = .95 + r.uniform(-.007, .009)
            for (za, zb) in ((SZ0, z), (SZ1, z + .002)):
                x, x2 = q * .012, q * .012 + r.uniform(-.006, .006)
                (bo if r.random() < .6 else bo2).append([(x, y, za), (x, y + w, za), (x2, y + w, zb), (x2, y, zb)])
        y += .0042
    if schnitt:                                                                     # von vorn gesehen quer stehende Borsten, sie verdecken Arme und Schnur
        for k in range(9):
            x = -.02 + k * .005
            for (za, zb) in ((SZ0, .95 + r.uniform(-.012, .004)), (SZ1, .95 + r.uniform(-.002, .012))):
                x2 = x + r.uniform(-.004, .004)
                (bo if k % 2 else bo2).append([(x - .0028, -.03, za), (x + .0028, -.03, za), (x2 + .0022, -.03, zb), (x2 - .0022, -.03, zb)])
    flaeche(bo, mat('#1d1a26', .9)); flaeche(bo2, mat('#3a3547', .9))
    if not schnitt:
        cyl(-t - .004, -.025, 1.52, .017, .012, mat(MESSING, .3, .65), rot=(0, 90, 0), seg=20)            # Spion


def klinke(x, s):
    """Klinke: Schild bei y -.44, Griff bis y -.28, Mitte (.., -.36, 1.05)."""
    br = mat(MESSING, .28, .7)
    box(x + s * .005, -.44, .9, .012, .052, .26, br, .005)
    cyl(x + s * .034, -.44, 1.05 - .035, .013, .07, br, rot=(0, 90, 0), seg=20)
    tube([(x + s * .062, -.448, 1.05), (x + s * .068, -.42, 1.052), (x + s * .068, -.33, 1.052), (x + s * .062, -.285, 1.046)], .0145, br)
    ball(x + s * .062, -.283, 1.046, .0155, br, sub=3)
    cyl(x + s * .012, -.44, .937, .008, .006, '#2a2430', rot=(0, 90, 0), seg=14)


def zarge(wand=.08, schnitt=False):
    """Tuerrahmen beidseitig samt Schwelle, Wandstaerke 2 * wand."""
    w = mat(LEISTE, .55)
    y0 = -.02 if schnitt else TY0
    for s in (-1, 1):
        x = s * (wand + .012)
        box(x, TY1 + .05, 0, .03, .11, TZ + .1, w, .01)
        a = y0 if schnitt else TY0 - .105
        box(x, (a + TY1 + .105) / 2, TZ, .034, TY1 + .105 - a, .11, w, .01)
        if not schnitt:
            box(x, TY0 - .05, 0, .03, .11, TZ + .1, w, .01)
    _box0(0, TY1 + .008, 0, 2 * wand - .004, .024, TZ, w, 0)                              # Laibung, 4 mm vor der Wandflaeche
    _box0(0, (y0 + TY1) / 2 + .002, TZ - .004, 2 * wand - .004, TY1 - y0 - .004, .024, w, 0)
    if not schnitt:
        _box0(0, TY0 - .008, 0, 2 * wand - .004, .024, TZ, w, 0)
    box(0, (TY0 + TY1) / 2, -.02, 2 * wand + .02, TY1 - TY0, .03, mat('#a5662f', .5, wood=True), .006)


# ---------- Probe ----------
def _kopf(x, y, z, r=.335):
    ball(x, y, z, r, mat('#fbfaf5', .9), scale=(1.06, .75, 1.12), sub=3)
    for s in (-1, 1):
        ball(x + s * .11, y - .24, z, .035, '#2a2140', scale=(1, .5, 1.3), sub=2)


def puppe(P):
    """(x, y, z, hoehe, farbe, art): art steh | sitz (z = Sitzhoehe) | kopf | haengt (Haende bei x, y, z, Koerper waagerecht nach links) | arme (durch den Schlitz, z = Schulter)."""
    x, y, z, h, c, art = P
    if art == 'haengt':
        for s in (-1, 1):
            tube([(x, y + s * .03, z), (x - .42, y + .2 + s * .1, z - .06)], .04, c)
        cyl(x - .8, y + .2, z - .1 - .35, .17, .7, mat(c), rot=(0, 90, 0), bevel=.03)
        _kopf(x - .42, y + .2, z + .12)
        for s in (-1, 1):
            tube([(x - 1.1, y + .2 + s * .08, z - .1), (x - 1.55, y + .2 + s * .1, z - .06)], .06, '#3a3f66')
        return
    if art == 'arme':
        cyl(x - .38, y, z - .12 - .35, .17, .7, mat(c), rot=(0, 90, 0), bevel=.03); _kopf(x - .02, y - .02, z + .14)
        for s in (-1, 1):
            tube([(x + .1, y + s * .05, z - .1), (x + .35, y + s * .05, .95), (.05, y + s * .05, .95), (.3, y + s * .05, 1.1)], .035, c)
        tube([(x - .7, y, z - .12), (x - 1.15, y, z - .1)], .07, '#3a3f66')
        return
    kh = .33 * h ** .3
    top = z + h * .52 if art == 'sitz' else z + h
    _kopf(x, y, top - kh, kh)
    if art == 'kopf':
        return
    u = z if art == 'sitz' else z + .4 * h / 1.7
    cyl(x, y, u, .2, max(.1, top - 2 * kh - u + .06), mat(c), r2=.15, bevel=.03)
    for s in (-1, 1):
        cyl(x + s * .09, y, z - (.4 if art == 'sitz' else 0), .06, .45, '#3a3f66', bevel=.02)


def Q(satz, id, *S, puppen=(), **k):
    """S: ((pos), (ziel), linse) je Stuetze."""
    want = sys.argv[sys.argv.index('--fahrt') + 1]
    if want != 'alle' and id not in want.split(','):
        return
    final, probe = '--final' in sys.argv, os.environ.get('E10_PROBE')
    if not probe:
        return bl.fahrt(satz, id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in S], **{'flicken': 4 if final else 2, 'samples': 6 if final else 3, **k})
    s = bpy.context.scene
    P = neu(lambda: [puppe(p) for p in puppen]) if puppen and not os.environ.get('E10_LEER') else []
    licht_durch(P)
    s.render.resolution_x, s.render.resolution_y = (960, 540) if os.environ.get('E10_GROSS') else (672, 378)
    s.cycles.samples, s.render.use_persistent_data = 4, True
    s.render.image_settings.file_format = 'PNG'
    n = len(S)
    for i, u in enumerate((0, .5, 1) if n > 1 and not os.environ.get('E10_EINS') else (0,)):
        a = u * (n - 1)
        j = min(int(a), max(0, n - 2))
        a -= j
        A, B = S[j], S[min(j + 1, n - 1)]
        c = camera([p + (q - p) * a for p, q in zip(A[0], B[0])], [p + (q - p) * a for p, q in zip(A[1], B[1])], A[2] + (B[2] - A[2]) * a)
        s.render.filepath = os.path.join(probe, '%s_%s_%d.png' % (satz, id, i))
        with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as sperre:
            fcntl.flock(sperre, fcntl.LOCK_EX)
            bpy.ops.render.render(write_still=True)
        bpy.data.objects.remove(c)
    for o in P:
        bpy.data.objects.remove(o)
    print('PROBE %s_%s' % (satz, id), flush=True)


# ---------- Ausstattung ----------
def fensterblick(w, h, nacht_=False, rahmen='#fff8ea', kreuz=True, e=.8):
    """Fenster (Mitte x 0, Unterkante z 0, Rueckseite y 0, schaut nach -y) mit Aussicht."""
    sky = verlauf([(0, '#4a5fb0'), (1, '#1c2a68')], .7) if nacht_ else verlauf([(0, '#e4f4ff'), (1, '#8ccdf5')], e)
    box(0, -.02, 0, w, .01, h, sky, 0)

    def huegel(a, b, f, p, m, yy):
        n = 16
        pts = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / n, max(.02, h * (a + b * math.sin(i / n * f + p)))) for i in range(n + 1)]
        prism(pts, .004, mat(m, emit=.35), (0, yy, 0))
    huegel(.3, .06, 5, w * 3, '#22306a' if nacht_ else '#a8c9b0', -.028)
    huegel(.17, .04, 4, w * 5, '#182352' if nacht_ else '#7fa898', -.034)
    if nacht_:
        ball(w * .2, -.03, h * .72, min(w, h) * .12, mat('#fff3c4', emit=1.6), scale=(1, .04, 1), sub=3)
        r = random.Random(4)
        for i in range(8):
            ball(r.uniform(-.42, .42) * w, -.028, r.uniform(.45, .92) * h, .008, mat('#ffffff', emit=1.5), scale=(1, .2, 1), sub=1)
    else:
        for i in range(4):
            ball(-w * .18 + i * w * .1, -.028, h * (.7 + .03 * (i % 2)), w * .08, mat('#ffffff', emit=.7), scale=(1, .03, 1), sub=3)
    f = mat(rahmen, .55)
    for dx in (-w / 2, w / 2):
        box(dx, -.04, -.03, .08, .12, h + .06, f, .012)
    for zz in (-.05, h - .03):
        box(0, -.044, zz, w + .08, .13, .08, f, .012)
    box(0, -.11, -.1, w + .2, .24, .05, f, .014)
    if kreuz:
        box(0, -.05, 0, .04, .05, h, f, .008); box(0, -.05, h * .6, w, .05, .04, f, .008)


_mm = {}


def _mantelform(L, w, seed):
    """Rumpf als weiche Huelle, von oben (Kragen, z 0) nach unten."""
    key = (round(L, 2), round(w, 2), seed)
    if key in _mm:
        return _mm[key]
    r = random.Random(seed)
    me = bpy.data.meshes.new('mantel')
    bm = bmesh.new()
    Z = [(0, .16, .55), (-.035, .3, .6), (-.075, .62, .72), (-.13, .86, .85), (-.24, .9, .95), (-.42, .88, 1.0), (-.6, .94, 1.05), (-.85, 1.05, 1.12), (-1.0, 1.1, 1.15)]
    n, R = 28, []
    p = r.uniform(0, 6)
    for z, a, b in Z:
        k = max(0, -z - .35)
        R.append([bm.verts.new((math.cos(t) * w * a * (1 + .05 * k * math.sin(5 * t + p)), math.sin(t) * .085 * b * (1 + .3 * k * math.sin(6 * t + p)), z * L)) for t in [i / n * 6.283 for i in range(n)]])
    for a, b in zip(R, R[1:]):
        for i in range(n):
            bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])).smooth = True
    bm.faces.new(R[-1]); bm.faces.new(R[0][::-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    _mm[key] = me
    return me


def _dicht(P, r0, r1, m, sub=1):
    """Aermel: weicher Schlauch mit wechselnder Dicke."""
    cu = bpy.data.curves.new('ae', 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.resolution_u, cu.use_fill_caps = '3D', 1, 3, 6, True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(P) - 1)
    for i, (q, b) in enumerate(zip(P, sp.bezier_points)):
        b.co, b.radius = q, r0 + (r1 - r0) * i / (len(P) - 1)
        b.handle_left_type = b.handle_right_type = 'AUTO'
    return lk(bpy.data.objects.new('ae', cu), m)


def mantel(c, c2=None, L=1.0, w=.23, kragen=0, knoepfe='#f0c24a', guertel=None, muster=None, seed=0, fein=True):
    """Haengender Mantel, Aufhaenger im Ursprung, Schultern laufen in x, Vorderseite -y."""
    m = mat(c, .95, noise=.07, noise_scale=5)
    d = mat(c2 or c, .9, noise=.07, noise_scale=5)
    dk = mat('#%02x%02x%02x' % tuple(int(int(c[i:i + 2], 16) * .72) for i in (1, 3, 5)), .95)
    lk(bpy.data.objects.new('mantel', _mantelform(L, w, seed % 3)), m)
    if not bpy.data.objects:
        return
    o = [q for q in bpy.context.scene.collection.objects if q.name.startswith('mantel')][-1]
    if len(o.data.materials) > 1 or o.data.materials[0] != m:                         # gemeinsame Form, eigene Farbe am Objekt
        while len(o.data.materials) > 1:
            o.data.materials.pop()
    o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    q = math.sin(seed * 2.1) * .012
    for s in (-1, 1):
        _dicht([(s * w * .74, 0, -.12 * L), (s * (w + .035), -.012, -.3 * L), (s * (w + .05 + q), -.02, -.68 * L)], .062, .05, m)
        _dicht([(s * (w + .049 + q), -.02, -.655 * L), (s * (w + .05 + q), -.02, -.7 * L)], .054, .053, d if c2 else dk)
    if kragen == 0:                                                                  # Umlegekragen
        for s in (-1, 1):
            prism([(0, -.005), (s * .115, .0), (s * .125, -.06), (s * .06, -.16), (s * .012, -.1)], .022, d, (0, -.076, -.012), (-7, 0, 0), .006)
    else:                                                                            # Kapuze oder Pelzkragen
        ball(0, -.02, -.035, .1, d, scale=(1.35, .85, .62), lumpy=.12 if kragen == 2 else 0, sub=3)
    box(0, -.099, -L * .97, .007, .012, L * .84, dk, .002)
    for i in range(4):
        z = -(.2 + i * .15) * L
        cyl(-.028, -.101 - .012 * i * .5, z, .013, .01, mat(knoepfe, .45), rot=(90, 0, 0), seg=14)
    for s in (-1, 1):
        box(s * w * .5, -.098, -.66 * L, w * .5, .02, .045, dk, .006, s * 12)
    if guertel:
        cyl(0, 0, -.5 * L, 1, .045, mat(guertel, .7), seg=32).scale = (w * .93, .098, 1)
        box(0, -.103, -.5 * L - .003, .05, .012, .055, mat(MESSING, .3, .6), .008)
    tube([(0, .0, -.01), (0, .0, .03), (0, .02, .04)], .006, dk)


def bild(x, y, z, w, h, seed=0, rahmen='#b9783f'):
    """Gerahmtes Landschaftsbild ohne Menschen, Wandflaeche y."""
    r = random.Random(seed)
    H1 = [('#bfe3f2', '#f3b562', '#e8795a'), ('#ffe2b0', '#7fb2c9', '#4f7fa0'), ('#f8d3c4', '#c98bb0', '#8a5f9a'), ('#cfe4f2', '#f2c14e', '#d9795c')][seed % 4]
    box(x, y - .02, z, w, .04, h, mat(rahmen, .5, wood=True), .012)
    box(x, y - .041, z + .035, w - .07, .006, h - .07, '#fff6e2', 0); box(x, y - .045, z + .06, w - .12, .004, h - .12, mat(H1[0], .9), 0)
    a, b = w - .12, h - .12
    for i, (c, q) in enumerate(((H1[1], .5), (H1[2], .3))):
        P = [(-a / 2, 0), (a / 2, 0)] + [(a / 2 - a * k / 14, b * (q + .1 * math.sin(k / 14 * (4 + i) + seed * 2 + i))) for k in range(15)]
        prism(P, .002, mat(c, .9), (x, y - .049 - i * .003, z + .06))
    ball(x + a * .22, y - .049, z + .06 + b * .78, min(a, b) * .1, mat('#fff3c4', .8), scale=(1, .05, 1), sub=2)


def dielen(x0, x1, y0, y1, farbe='#c98d55', b=.17, z=0.0, seed=5):
    """Dielen entlang x."""
    r = random.Random(seed)
    n = round((y1 - y0) / b)
    b = (y1 - y0) / n
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .2, x1 - x0, y1 - y0, .12, '#5a3a22', 0)
    for i in range(n):
        x = x0
        while x < x1 - .01:
            L = min(r.uniform(1.2, 2.4), x1 - x)
            if x1 - x - L < .5:
                L = x1 - x
            k = r.choice((0, .05, .1, .15))
            c = '#%02x%02x%02x' % tuple(int(int(farbe[j:j + 2], 16) * (1 - k)) for j in (1, 3, 5))
            _box0(x + L / 2, y0 + (i + .5) * b, z - .08, L - .006, b - .006, .08, mat(c, .5, wood=True), .004)
            x += L


def laeufer(x0, x1, y0, y1, c, c2, c3, z=0.0):
    """Teppichlaeufer mit Borte und Rauten."""
    X, Y = (x0 + x1) / 2, (y0 + y1) / 2
    box(X, Y, z, x1 - x0, y1 - y0, .014, mat(c, 1, noise=.12, noise_scale=20), .006)
    box(X, Y, z + .003, x1 - x0 - .14, y1 - y0 - .14, .014, mat(c2, 1, noise=.08), .004); box(X, Y, z + .006, x1 - x0 - .2, y1 - y0 - .2, .014, mat(c, 1, noise=.12, noise_scale=20), .004)
    n = max(1, round((x1 - x0 - .3) / .42))
    P, R = [], []
    for i in range(n):
        x = x0 + .15 + (i + .5) * (x1 - x0 - .3) / n
        for L, q, e in ((P, .15, 0), (R, .07, .001)):
            L.append([(x - q, Y, z + .0208 + e), (x, Y - q, z + .0208 + e), (x + q, Y, z + .0208 + e), (x, Y + q, z + .0208 + e)])
    flaeche(P, mat(c2, 1)); flaeche(R, mat(c3, 1))
    for x in (x0, x1):
        for k in range(int((y1 - y0) / .045)):
            y = y0 + .03 + k * .045
            tube([(x, y, z + .006), (x + (.05 if x == x1 else -.05), y + .004, z + .004)], .005, c2)


def fahrrad(c='#d9604a', c2='#f7e8cb'):
    """Fahrrad der Laenge nach in x, Mitte im Ursprung, 1,6 m lang."""
    dk, me, m = mat('#2f3346', .6), mat('#c9ccd6', .3, .7), mat(c, .4)
    for x in (-.52, .52):
        tube([(x + math.cos(t) * .31, 0, .33 + math.sin(t) * .31) for t in [k / 32 * 6.283 for k in range(32)]], .022, dk, True)
        for k in range(8):
            t = k / 8 * 3.1416
            tube([(x - math.cos(t) * .3, 0, .33 - math.sin(t) * .3), (x + math.cos(t) * .3, 0, .33 + math.sin(t) * .3)], .003, me)
        tube([(x + math.cos(t) * .36, 0, .33 + math.sin(t) * .36) for t in [k / 10 * 2.4 + .4 for k in range(11)]], .016, m)
    T = lambda *P: tube([(p[0], 0, p[1]) for p in P], .019, m)
    T((-.52, .33), (-.08, .3), (.36, .74), (-.2, .74), (-.08, .3)); T((-.52, .33), (-.2, .74)); T((.52, .33), (.36, .74), (.32, .9))
    tube([(.18, -.24, .95), (.3, -.2, .96), (.32, 0, .92), (.3, .2, .96), (.18, .24, .95)], .013, me)
    for q in (-1, 1):
        tube([(.18, q * .24, .95), (.27, q * .215, .957)], .018, dk)
    tube([(-.2, 0, .74), (-.225, 0, .84)], .013, me); ball(-.24, 0, .87, .1, dk, scale=(1.25, .75, .42), sub=3)
    cyl(-.08, -.04, .26, .07, .02, me, rot=(90, 0, 0), seg=20)
    box(.58, 0, .72, .26, .34, .2, mat('#c99a5c', .9, noise=.3, noise_scale=30), .03)
