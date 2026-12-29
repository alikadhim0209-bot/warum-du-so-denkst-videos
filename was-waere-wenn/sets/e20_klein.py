"""Folge 20: kleine Orte, je Zustand (--view, genau ein Buchstabe) eine eigene Welt. Meter, x rechts, y nach hinten, z hoch; offen nach -y (Kamera).
Je Zustand die Fahrten tot_<z> (weit) und nah_<z> (nah), sets/fahrten/e20_klein.py. Alle Anker stehen auch in fahrt.json. Alte Kulissen (kueche, kindergarten, kinderzimmer) werden nur gelesen, nie geaendert.
f Festsaal, Hochzeit | F dasselbe, Tafel in der Mitte durchgebrochen. Raum x -6..6, y -4..4.6, Balken z 4.55, Bretterdecke 5.3. Tafel Mitte (0, 1.2), x -3.3..3.3, 1.0 tief, Platte .76 (bei F sinkt sie zur Mitte bis z .16, Luecke x -.3..+.3).
    Zwischen Tafel und Balken (z 2.2..4.3) ist Luft fuer die zwoelf Toaster. Anker: braut, braeutigam (hinter der Tafel), oma (davor), gast, toaster (Platz des dreizehnten; F: am Boden), schwebe_l, schwebe_r, decke, platte_l, platte_r
k Kindergarten | K Mitteltisch durchgebrochen. Raum x -4.2..4.2, y -2.8..2.8, Decke 3.1. Tisch (0, .1), 1.5 x .8, Platte .5. Anker: tisch, blatt (Platz fuer das Huhn), kind (davor), erzieherin, kind_l, kind_r, strauss (schwebt vorbei), fenster
s Schnitt durchs Haus, vorn offen bei y -1. Kueche z 0..2.85, Keller Boden z -2.75, Loch x 1.15..2.95, y -1..1.05, Leiter x 1.52 von (y -.18, z -2.75) bis (y .74, z 1.0). Anker: mutter_leiter (Fuesse auf der Sprosse), leiter_oben, leiter_unten,
    kuehlschrank (Mitte der Tuer unten, Platz fuers Bild; der Schrank ist 11 Grad nach rechts gekippt, 7 gedreht), loch, kueche_l, keller_l
g Garage. Raum x -2.75..2.75, y -2.6..3.1, Decke 2.42, Balken Unterkante 2.23 bei y -2.5, -.95, 1.15, 2.6. Anker: papa, papier, papier2, papier3 (an der Decke im Feld zwischen den Balken), haufen (Fegehaeufchen), besen (lehnt an der Werkbank), bank, bankplatte, tuer
e Emils Wohnzimmer, Geburtstag, Juli. Raum x -3.9..3.9, y -3.2..3, Decke 2.75. Runder Teppich Mitte (0, -.1), Radius 1.95. Anker: kind1..kind14 (Kreis, Radius 1.45, vorn offen fuer die Kamera), mitte (Stein), emil, du, kuchen, tisch, decke (Eiskratzer), tuer
l Tankstellenkasse, Juli, 38 Grad. Kassentisch x -2..1.3, y -.26..0.46, Band z .81. Anker: du (Kunde), kassiererin, band, scanner, ablage, korb (Eiskratzer, -70 Prozent), draussen
w eure Kueche als Werkstatt | W ohne den Tisch. Raum x -3.5..3.5, y -3.4..2.5, Decke 2.85. Tisch (.35, -.15), 1.7 x .85, Platte .755. Anker: tisch, tischfuss, du (davor), du_hinten, papa, herd, decke, fenster
    Tisch einzeln, freigestellt: ep20-geschenke/platten/tisch.png, 1920 x 1080, Kamera = Anfang (u 0) von tot_W. Neu rechnen: E20_TISCH=1 python3 sets/e20_klein.py --view w
d DUs Zimmer nachts. Raum x -3..3, y -3.4..2.4, Decke 2.75. Fenster mit Mond links, Bett (1.02, 1.86) laengs an der Rueckwand, darueber freie Wand mit Mondlichtfeld. Anker: schatten (Mitte des Lichtfelds, Wand y 2.396), du und kissen (liegend, Kopf links, z .62), bettkante, mitte, fenster
n Dachfenster der Nachbarin, von aussen auf Augenhoehe. z 0 = Boden der Dachkammer, Fenster x -.62...62, z .92..2.02 in der Ebene y -.75. Anker: nachbarin (steht drinnen), bank, fenster"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from e7_g1hilfe import box, bau, neu, licht_egal, wand, tuch, flaechen, verlauf, fein, haengelampe
from e8_g2hilfe import Netz, himmel
from e6_g2hilfe import quelle
import e11_bhilfe as eb
from mathutils import Matrix, noise as mn
VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'f'
assert VIEW in 'fFkKsgelwWdn' and len(VIEW) == 1
reset(20); fein()
R0 = random.Random(20)
AN, EX = {}, 0.0
WEISS, HOLZ, HOLZD, STAHL = '#fff6e6', '#a86d3d', '#7d4c2a', mat('#b9c0cb', .4, .7)


# ================================================================ gemeinsame Teile
def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


def laden(name, bis, ersetzen=()):
    """Bauteile einer alten Kulisse in einen eigenen Namensraum holen, die Datei bleibt unveraendert."""
    g = {'__name__': name, '__file__': os.path.join(ROOT, 'sets', name + '.py')}
    exec(compile(quelle(name, ersetzen, bis=bis), name + '.py', 'exec'), g)
    return g


def dielen(x0, x1, y0, y1, c='#b98149', b=.16, z=0, rough=.45, laengs='x'):
    """Dielenboden mit versetzten Stoessen; laengs = Laufrichtung."""
    q0, q1, l0, l1 = (y0, y1, x0, x1) if laengs == 'x' else (x0, x1, y0, y1)
    n = max(1, round((q1 - q0) / b)); w = (q1 - q0) / n
    for j in range(n):
        q, a = q0 + (j + .5) * w, l0 - R0.uniform(0, 1.4)
        while a < l1:
            l = R0.uniform(1.4, 2.3); p0, p1 = max(a, l0), min(a + l, l1); a += l
            if p1 - p0 < .04: continue
            m = mat(tint(c, R0.choice([.84, .91, .96, 1, 1.05])), rough, wood=True, noise=.2, bump=.12)
            if laengs == 'x': box((p0 + p1) / 2, q, z - .04, p1 - p0 - .005, w - .005, .04, m, .004, seg=2)
            else: box(q, (p0 + p1) / 2, z - .04, w - .005, p1 - p0 - .005, .04, m, .004, seg=2)
    box((x0 + x1) / 2, (y0 + y1) / 2, z - .1, x1 - x0, y1 - y0, .05, '#4a3020', 0)


def fensterrahmen(x0, x1, z0, z1, y, c=WEISS, quer=(.62,), mitte=True, bank=True, tief=.2):
    """Rahmen, Sprossen und Bank in einem Loch der Rueckwand (Vorderflaeche y)."""
    f, xm = mat(c, .5), (x0 + x1) / 2
    for x in (x0 - .035, x1 + .035): box(x, y, z0 - .05, .1, .07, z1 - z0 + .12, f, .012); box(x + (.045 if x < xm else -.045), y + tief / 2, z0, .03, tief, z1 - z0, f, 0)
    for z in (z0 - .08, z1): box(xm, y - .004, z, x1 - x0 + .17, .08, .1, f, .012)
    box(xm, y + tief * .7, z0, x1 - x0, .05, .05, f, .008); box(xm, y + tief * .7, z1 - .05, x1 - x0, .05, .05, f, .008)
    for x in (x0 + .03, x1 - .03): box(x, y + tief * .7, z0, .06, .05, z1 - z0, f, .008)
    if mitte: box(xm, y + tief * .7, z0, .06, .055, z1 - z0, f, .008)
    for q in quer: box(xm, y + tief * .7, z0 + (z1 - z0) * q, x1 - x0, .045, .04, f, .008)
    if bank: box(xm, y - .07, z0 - .06, x1 - x0 + .3, .26, .045, f, .014)


def vorhang(x0, x1, z0, z1, y, c, falten=6, tief=.035, raff=0.0, aussen=0):
    """Stoff mit Falten; raff > 0 bindet ihn auf halber Hoehe zur Seite aussen (-1 links, 1 rechts)."""
    def f(u, v):
        z = z1 + (z0 - z1) * v; k = raff * math.exp(-((v - .62) / .2) ** 2); kante = x0 if aussen < 0 else x1
        x = x0 + (x1 - x0) * u; x += (kante - x) * k
        return x, y + tief * math.sin(u * falten * 6.283 + .6 * math.sin(v * 3)) * (.55 + .45 * v) * (1 - .5 * k), z
    return tuch(f, falten * 10, 22, mat(c, .95, noise=.1, noise_scale=22))


def girlande(p1, p2, haenger=.3, n=12, g=.17, cols=('#e8604c', '#f6c04a', '#4fa58d', '#5b8fd0', '#e88fa8')):
    a, b = Vector(p1), Vector(p2)
    P = lambda k: a.lerp(b, k) - Vector((0, 0, haenger * 4 * k * (1 - k)))
    tube([P(i / 24) for i in range(25)], .006, '#f4e6c8')
    w = math.degrees(math.atan2(b.y - a.y, b.x - a.x))
    for i in range(n):
        q = P((i + .5) / n); prism([(-g * .45, 0), (g * .45, 0), (0, -g * 1.15)], .006, mat(cols[i % len(cols)], .95), q, (R0.uniform(-9, 9), R0.uniform(-5, 5), w))


def lichterkette(p1, p2, haenger=.5, n=14, an=3.2, r=.035):
    a, b = Vector(p1), Vector(p2)
    P = lambda k: a.lerp(b, k) - Vector((0, 0, haenger * 4 * k * (1 - k)))
    tube([P(i / 30) for i in range(31)], .007, '#4a3a34')
    for i in range(n):
        q = P((i + .5) / n); cyl(q.x, q.y, q.z - .045, .013, .045, '#4a3a34', seg=10); ball(q.x, q.y, q.z - .075, r, mat('#ffd890', .4, emit=an), scale=(1, 1, 1.25), sub=2)


def strauss(x, y, z, r=.13, cols=('#f6b7bd', '#fff3e4', '#e88a92', '#f7d59a'), n=16, vase='#dfe9ea', h=.2):
    """Kleiner Blumenstrauss: Blueten aus Blaettern, Laub, Vase."""
    cyl(x, y, z, .045, h, mat(vase, .25), r2=.062, bevel=.008)
    N = Netz(True); lm = [mat(c, .85) for c in ('#6f9a5a', '#5b8450', '#8bae6a')]
    for i in range(n * 2):
        a, q = R0.random() * 6.283, r * R0.uniform(.5, 1.15); N.kugel(x + math.cos(a) * q, y + math.sin(a) * q, z + h + R0.uniform(-.02, .1), .05, R0.choice(lm), (R0.uniform(.4, .9), .35, R0.uniform(.4, .9)))
    for i in range(n):
        a, e = i * 2.4, math.acos(1 - .95 * (i + .5) / n); d = Vector((math.cos(a) * math.sin(e), math.sin(a) * math.sin(e), math.cos(e) * .8)); rose(N, Vector((x, y, z + h + .03)) + d * r, d, r * .33, mat(cols[i % len(cols)], .9), mat(tint(cols[i % len(cols)], .82), .9))
    N.fertig()


def rose(N, p, d, r, m, m2):
    """Bluete mit zwei Blattkraenzen in ein Netz, d = Richtung."""
    d = d.normalized(); u = d.orthogonal().normalized(); w = d.cross(u)
    N.kugel(*(p + d * r * .25), r * .55, m2, sub=2)
    for k, (n, q, h) in enumerate(((5, .5, .2), (7, .85, -.05))):
        for i in range(n):
            a = (i + k * .5) / n * 6.283; c = p + (u * math.cos(a) + w * math.sin(a)) * r * q + d * r * h; t = (u * -math.sin(a) + w * math.cos(a)); o = (u * math.cos(a) + w * math.sin(a))
            V = [c + t * r * .5 * s + (o * .25 + d * .5) * r * e * (1 if e > 0 else .6) for s, e in ((-.7, -1), (.7, -1), (1, .2), (.55, 1), (-.55, 1), (-1, .2))]
            N.netz(V, [(0, 1, 2, 3, 4, 5)], m if i % 2 else m2)


def rand_boden(x0, x1, y, h=.12, c=WEISS):
    box((x0 + x1) / 2, y - .02, 0, x1 - x0, .05, h, mat(c, .6), .012)


def spreu(x, y, rx, ry, n, cols, z=0, g=(.02, .07), hoch=.0):
    """Splitter und Kruemel auf dem Boden."""
    for i in range(n):
        a, q = R0.random() * 6.283, math.sqrt(R0.random()); s = R0.uniform(*g)
        o = box(x + math.cos(a) * q * rx, y + math.sin(a) * q * ry, z + R0.uniform(0, hoch), s * R0.uniform(1, 2.6), s * .6, s * R0.uniform(.2, .5), mat(R0.choice(cols), .85), .003, R0.uniform(0, 180), 1); o.rotation_euler.x += R0.uniform(-.3, .3)


# ================================================================ f, F: Festsaal, Hochzeit
def festsaal():
    global EX
    kaputt = VIEW == 'F'
    X, YB, H, TY = 6.0, 4.6, 5.3, 1.2
    wa, un = mat('#fae8cb', .93, noise=.06, noise_scale=1.3, bump=.1), mat('#8fae9b', .8, noise=.07, noise_scale=2)
    f = mat(WEISS, .55, noise=.04)
    # Fischgraetparkett
    N = Netz(); ms = [mat(tint('#b98249', k), .4, wood=True, noise=.2) for k in (.82, .9, .96, 1, 1.06)]
    B, w = .13, 5; q7 = .70711
    for i in range(-75, 75):
        for j in range(-12, 13):
            ox, oy = -i + j * w, i + j * w
            for x0, y0, x1, y1 in ((ox, oy, ox + w, oy + 1), (ox + w, oy, ox + w + 1, oy + w)):
                Q = [((x - y) * q7 * B, (x + y) * q7 * B) for x, y in ((x0 + .03, y0 + .03), (x1 - .03, y0 + .03), (x1 - .03, y1 - .03), (x0 + .03, y1 - .03))]; mx, my = sum(q[0] for q in Q) / 4, sum(q[1] for q in Q) / 4
                if abs(mx) < X + .3 and -4.4 < my < YB + .3: N.poly([(x, y, 0) for x, y in Q], R0.choice(ms))
    N.fertig(); box(0, .2, -.1, 2 * X + .4, 9, .097, '#6b4527', 0)
    # Rueckwand: zwei hohe Bogenfenster, links drei Fenster fuer die Sonne
    FX, FB, Z0, Z1 = 3.75, 1.7, 1.0, 3.1
    r = FB / 2
    wand(-X - .2, X + .2, YB, H, wa, [(s * FX - r, s * FX + r, Z0, Z1 + r) for s in (-1, 1)], t=.3)
    for s in (-1, 1):
        x = s * FX
        for i in range(16):                      # Zwickel ueber dem Bogen
            t0, t1 = [math.pi * k / 16 for k in (i, i + 1)]; P = [(math.cos(t) * r, math.sin(t) * r) for t in (t0, t1)]
            prism([P[1], P[0], (P[0][0], r + .01), (P[1][0], r + .01)], .3, wa, (x, YB + .15, Z1)); prism([P[1], P[0], (P[0][0] * 1.11, P[0][1] * 1.11), (P[1][0] * 1.11, P[1][1] * 1.11)], .09, f, (x, YB - .02, Z1)); prism([(P[1][0] * .95, P[1][1] * .95), (P[0][0] * .95, P[0][1] * .95), P[0], P[1]], .06, f, (x, YB + .2, Z1))
        for q in (-1, 1): box(x + q * (r + .045), YB - .02, Z0 - .05, .1, .09, Z1 - Z0 + .05, f, .012); box(x + q * (r - .03), YB + .2, Z0, .07, .06, Z1 - Z0, f, .01)
        box(x, YB - .09, Z0 - .09, FB + .36, .3, .06, f, .015); box(x, YB + .2, Z0, .06, .06, Z1 - Z0 + r, f, .01)
        for z in (Z0, Z0 + .72, Z0 + 1.44, Z1 - .02): box(x, YB + .2, z, FB, .05, .05, f, .01)
        for t in (60, 120): tube([(x, YB + .2, Z1), (x + math.cos(math.radians(t)) * r, YB + .2, Z1 + math.sin(math.radians(t)) * r)], .02, f)
        for q in (-1, 1): vorhang(x + q * (r + .1) - .28, x + q * (r + .1) + .28, .12, 4.15, YB - .2, '#d8877c', 5, .05, .6, q)
        tube([(x - 1.35, YB - .2, 4.18), (x + 1.35, YB - .2, 4.18)], .028, mat('#c9973f', .35, .7))
        for q in (-1, 1): ball(x + q * 1.38, YB - .2, 4.18, .055, mat('#c9973f', .35, .7), sub=3)
    wand(-4.3, YB, -X, H, wa, [(y - .7, y + .7, 1.0, 3.7) for y in (-2.6, -.2, 2.3)], t=-.3, achse='y')
    for y in (-2.6, -.2, 2.3):
        for z in (1.0, 1.9, 2.8, 3.64): box(-X - .1, y, z, .06, 1.4, .06, f, .01)
        for q in (-.7, 0, .7): box(-X - .1, y + q, 1.0, .06, .07, 2.7, f, .01)
        for q in (-.76, .76): box(-X + .02, y + q, .95, .08, .1, 2.85, f, .012)
        box(-X + .02, y, 3.72, .08, 1.62, .11, f, .012); box(-X + .07, y, .92, .26, 1.7, .06, f, .012)
    box(X + .1, .15, 0, .2, 9, H, wa, 0)
    # Taefelung mit Feldern
    def feld(u0, u1, an):
        n = max(1, round((u1 - u0) / .72)); w = (u1 - u0) / n
        an(u0, u1, 0, .03, 0, .95, un); an(u0, u1, 0, .06, .95, 1.01, f); an(u0, u1, 0, .055, 0, .16, f)
        for i in range(n): an(u0 + i * w + .08, u0 + (i + 1) * w - .08, .025, .05, .24, .86, mat('#9dbaa8', .75, noise=.05))
    feld(-X, X, eb.an_wand('x', YB, -1)); feld(-4, YB, eb.an_wand('y', -X, 1)); feld(-4, YB, eb.an_wand('y', X, -1))
    # hohe Decke: Bretter, drei Balken mit Streben
    for i in range(24): box(-X + (i + .5) * .5, .2, H, .499, 9, .05, mat(tint('#c08d58', R0.choice([.88, .95, 1, 1.05])), .7, wood=True, noise=.2), .004)
    bh = mat('#8a5a34', .65, wood=True, noise=.25)
    for y in (-1.9, .9, 3.7):
        box(0, y, 4.55, 2 * X, .24, .26, bh, .02)
        for s in (-1, 1):
            o = box(s * (X - .55), y, 4.0, .16, .16, 1.0, bh, .015); o.rotation_euler = (0, s * math.radians(45), 0); o.location.z = 4.22
            for q in (.33, .66): box(s * X * q, y, 4.8, .16, .16, .5, bh, .012)
        box(0, y, 4.8, .18, .18, .5, bh, .012)
    for k, (y0, y1, h) in enumerate(((-1.75, -1.75, .55), (.75, .75, .6), (3.55, 3.55, .5), (-1.9, .9, .45), (.9, 3.7, .45))): lichterkette((-X + .05, y0, 4.5), (X - .05, y1, 4.5), h, 20 if k < 3 else 18)
    # Traubogen aus Tuch und Rosen hinter dem Paar
    st = mat('#fbf3e6', .97, noise=.05, noise_scale=16)
    tube([(-1.55, YB - .5, 3.2), (1.55, YB - .5, 3.2)], .03, bh)
    for s in (-1, 1):
        tube([(s * 1.5, YB - .5, 0), (s * 1.5, YB - .5, 3.25)], .032, bh); vorhang(min(s * 1.5, s * .9), max(s * 1.5, s * .9), .05, 3.2, YB - .42, '#fbf3e6', 6, .05, .55, s)
    for q in range(3): tuch(lambda u, v, q=q: (-1.5 + 1.0 * (q + u), YB - .48 - .03 * math.sin(v * 9), 3.24 - v * .28 - (.34 - .1 * v) * 4 * u * (1 - u) * .7), 20, 8, st)
    N = Netz(True); rc = [(mat(c, .9), mat(tint(c, .84), .9)) for c in ('#f3aeb2', '#fff1e0', '#e58a8c', '#f6d3a4')]; lm = [mat(c, .85) for c in ('#6f9a5a', '#567f4c', '#8bae6a')]
    for i in range(64):
        t = i / 63; x, z = (-1.5, .9 + t * 6.5) if t < .355 else ((-1.5 + (t - .355) / .29 * 3.0, 3.24) if t < .645 else (1.5, 3.2 - (t - .645) * 6.5)); d = Vector((R0.uniform(-.6, .6), -1, R0.uniform(-.3, .7)))
        for j in range(4): N.kugel(x + R0.gauss(0, .09), YB - .55 + R0.uniform(-.04, .06), z + R0.gauss(0, .08), .075, R0.choice(lm), (R0.uniform(.4, 1), .25, R0.uniform(.4, 1)))
        rose(N, Vector((x + R0.gauss(0, .06), YB - .62, z + R0.gauss(0, .05))), d, R0.uniform(.05, .085), *R0.choice(rc))
    N.fertig()
    # ---------- lange Tafel ----------
    HB, T, ZT = 3.3, .5, .76
    def hoehe(x):
        return ZT if not kaputt else ZT - .60 * max(0, 1 - abs(x) / HB) ** 1.0
    lein = mat('#fdf8ee', .96, noise=.05, noise_scale=26, bump=.12)
    luecke = .30 if kaputt else 0
    for s in ((-1, 1) if kaputt else (0,)):
        xa, xb = (luecke, HB) if s else (-HB, HB)
        def rx(u, v=0):
            x = xa + (xb - xa) * u
            return s * (x - (.09 * abs(math.sin(v * 23)) + .06 * math.sin(v * 11)) * (1 - u) ** 6) if s else x
        tuch(lambda u, v: (rx(u, v), TY - T + 2 * T * v, hoehe(rx(u, v)) + .004 + (.012 * math.sin(u * 40 + 3 * v) * (1 - u) ** 2 if kaputt else .002 * math.sin(u * 60) * math.sin(v * 5))), 90, 16, lein)
        for seite in (-1, 1):                    # Schuerze, bis zum Boden; wo die Tafel sinkt, liegt der Stoff in Falten
            def g(u, v, seite=seite):
                x = rx(u); L_ = v * .75; z = hoehe(x) + .004 - L_; ueber = max(0, .015 - z); w = .035 * math.sin(x * 21 + .8 * math.sin(x * 5)) * (.15 + .85 * v)
                return x + .02 * math.sin(x * 17) * v, TY + seite * (T - .001 + .012 * min(1, v * 9) + w * .8 * min(1, v * 6) + .03 * v + ueber * .55), max(z, .015 + .02 * abs(math.sin(ueber * 22 + x * 9)) * min(1, ueber * 9))
            tuch(g, 260 if not s else 150, 18, lein)
    for s in (-1, 1): tuch(lambda u, v: (s * (HB + .01 + .03 * math.sin(u * 19) * v + .02 * v), TY - T + 2 * T * u, hoehe(HB) - v * .74), 30, 10, lein)
    pl = mat('#c08a52', .6, wood=True, noise=.25, bump=.15)
    if kaputt:                                   # gebrochene Platte: Bretter mit Splittern, Bock in der Mitte zerknickt
        wn = math.degrees(math.atan(.60 / HB))
        for s in (-1, 1):
            for j in range(6):
                y = TY - T + .09 + j * .165; e = R0.uniform(-.02, .20); z0 = hoehe(.3)
                def brett(e=e):
                    P = [(1.3, 0), (0, 0), (-e * .6, .012), (-e, .02), (-e * .35, .03), (0, .04), (1.3, .04)]; prism(P if s > 0 else [(-a, b) for a, b in P][::-1], .15, pl, (0, 0, 0))
                bau(brett, s * .3, y, z0 - .085, 0, 1, (0, -s * wn))
        spreu(0, TY - .1, .55, .5, 46, ('#c08a52', '#d9ab74', '#a87442'), .0, (.015, .05), .04)
        for q in (-1, 1): o = box(q * .18, TY + .1, .02, .07, .07, .5, mat(HOLZD, .6, wood=True), .01); o.rotation_euler = (.4, q * 1.15, 0); o.location.z = .12
        for i in range(9): o = box(R0.uniform(-.28, .28), TY + R0.uniform(-.42, .4), .05, .03, R0.uniform(.1, .2), .015, mat('#d9ab74', .8, wood=True), .004, R0.uniform(0, 180)); o.rotation_euler.x = R0.uniform(.3, 1.2)
    gold, glas = mat('#d3a548', .35, .7), mat('#dfe8e8', .1, alpha=.91)
    def aufbau(x, f_):                           # Dinge auf der Tafel sinken und rutschen mit
        s = 1 if x > 0 else -1; x2 = x - s * (.10 * (1 - abs(x) / HB)) if kaputt else x
        bau(f_, x2, TY, hoehe(x2) + .008, 0, 1, (0, -s * wn if kaputt else 0))
    def gedeck(q):
        def f_():
            cyl(0, q * .27, 0, .15, .012, mat('#fffaf0', .25), r2=.165, bevel=.004); cyl(0, q * .27, .012, .098, .01, mat('#fffaf0', .25), r2=.112, bevel=.004); tube([(math.cos(a / 24 * 6.283) * .158, q * .27 + math.sin(a / 24 * 6.283) * .158, .014) for a in range(24)], .0032, gold, True)
            prism([(-.05, 0), (.05, 0), (0, .15)], .05, mat('#e9a9a3', .95, noise=.08, noise_scale=30), (0, q * .27, .022), (0, 0, 20), .006)
            for d in (-.2, .2): box(d, q * .27, 0, .014, .19, .005, STAHL, .002)
            for d, h in ((.17, .13), (.24, .1)): cyl(d, q * .07, 0, .032, .005, glas); cyl(d, q * .07, .005, .004, h * .5, glas, seg=8); cyl(d, q * .07, h * .5, .014, h * .75, glas, r2=.036)
        return f_
    for x in (-2.75, -1.95, -1.15, 1.15, 1.95, 2.75): aufbau(x, gedeck(1)); aufbau(x, gedeck(-1))
    if not kaputt: bau(gedeck(1), -.45, TY, ZT + .008); bau(gedeck(1), .45, TY, ZT + .008)
    for x in (-2.35, -1.55, 1.55, 2.35): aufbau(x, lambda: strauss(0, 0, 0, .12, n=12))
    for x in (-.86, .86, -3.1, 3.1): aufbau(x, lambda: (cyl(0, 0, 0, .05, .02, gold), cyl(0, 0, .02, .016, .1, gold, bevel=.004), cyl(0, 0, .12, .02, .17, mat('#fff3dc', .6)), ball(0, 0, .315, .012, mat('#ffcf7a', emit=6), scale=(.8, .8, 1.9), sub=2)))
    # Stuehle mit Husse und Schleife, Rueckenlehne zum Betrachter = hinten
    def stuhl(rot):
        def f_():
            h = mat('#fbf4e8', .96, noise=.05, noise_scale=20)
            box(0, 0, .43, .44, .44, .06, h, .025); box(0, .2, .45, .42, .07, .55, h, .035)
            for q in range(4): a = q * math.pi / 2; tuch(lambda u, v: tuple(Matrix.Rotation(a, 3, 'Z') @ Vector((-.22 + .44 * u, -.215 - .02 * v - .012 * math.sin(u * 25) * v, .46 - v * .45))), 26, 5, h)
            sl = mat('#e39a96', .85); box(0, .2, .66, .435, .085, .075, sl, .02)
            for s in (-1, 1): o = ball(s * .075, .255, .7, .075, sl, scale=(1, .3, .55), sub=3); o.rotation_euler.y = s * .3; prism([(0, 0), (s * .1, -.27), (s * .03, -.28)][::s], .012, sl, (0, .25, .68))
        return f_
    for x in (-2.75, -1.95, -1.15, -.45, .45, 1.15, 1.95, 2.75): bau(stuhl(0), x + R0.uniform(-.04, .04), TY + .86, 0, R0.uniform(-6, 6))
    # Gaestetische hinten und vorn angeschnitten
    def runder(kerze=True):
        cyl(0, 0, .74, .68, .02, lein, bevel=.006); n = 120
        tuch(lambda u, v: (math.cos(u * 6.2832) * (.685 + .02 * v + .035 * math.sin(u * 6.2832 * 14) * v), math.sin(u * 6.2832) * (.685 + .02 * v + .035 * math.sin(u * 6.2832 * 14) * v), .755 - .73 * v), n, 8, lein); strauss(0, 0, .76, .16, n=18)
        for i in range(5):
            a = i * 1.2566 + .4; c, s = math.cos(a), math.sin(a); cyl(c * .46, s * .46, .76, .13, .014, mat('#fffaf0', .25), r2=.145, bevel=.004); cyl(c * .3 + .06, s * .3, .76, .03, .005, glas); cyl(c * .3 + .06, s * .3, .765, .016, .12, glas, r2=.036)
    for x, y, rr in ((-4.5, 2.6, 10), (4.5, 2.7, 50), (-4.4, -1.2, 80), (4.35, -1.55, 0)):
        bau(runder, x, y, 0, rr)
        for i in range(5):
            a = math.radians(rr) + i * 1.2566 + .4
            if y < 0 and math.sin(a) < -.3: continue
            bau(stuhl(0), x + math.cos(a) * .98, y + math.sin(a) * .98, 0, math.degrees(a) - 90 + R0.uniform(-8, 8))
    # Hochzeitstorte auf einem Tischchen rechts hinten
    def torte():
        cyl(0, 0, .72, .42, .03, lein, bevel=.008); tuch(lambda u, v: (math.cos(u * 6.2832) * (.42 + .03 * math.sin(u * 75) * v), math.sin(u * 6.2832) * (.42 + .03 * math.sin(u * 75) * v), .74 - .72 * v), 100, 6, lein); z = .75; N = Netz(True); a = 0
        for r_, h in ((.27, .17), (.2, .16), (.13, .15)):
            cyl(0, 0, z, r_, h, mat('#fff7ea', .6, noise=.03), bevel=.014)
            for i in range(int(r_ * 90)): t = i / int(r_ * 90) * 6.283; ball(math.cos(t) * r_, math.sin(t) * r_, z + .012, .013, mat('#fffaf0', .6), sub=1)
            for i in range(5): a += .8; rose(N, Vector((math.cos(a) * r_ * .98, math.sin(a) * r_ * .98, z + h * (.3 + .13 * i))), Vector((math.cos(a), math.sin(a), .3)), .036, *R0.choice(rc))
            z += h
        N.fertig()
        for s, c in ((-1, '#3d4258'), (1, '#fffaf0')): cyl(s * .03, 0, z, .026, .07, mat(c, .6), r2=.012); ball(s * .03, 0, z + .085, .018, mat('#e8b890', .6), sub=2)
    bau(torte, 2.45, 3.75)
    # draussen: Garten im Nachmittagslicht
    terrain(70, 40, mat('#8fb765', .95, noise=.25), 0, 25, -.6, .5, .1); licht_egal([o for o in bpy.context.scene.objects][-1])
    for x, y, h in ((-7.5, 13, 5.5), (-3.6, 16, 6), (3.2, 15, 6.2), (6.4, 12, 5), (9.5, 17, 6.5)): licht_egal(neu(lambda: tree(x, y, h, '#7fa650', s=1.5)))
    light_day(sun=(58, 0, -74), power=5.0, sky='#8cc4ee', sky2='#fff0d2', ambient=.42, warm='#ffdca4', soft=1.4)
    area(-5.4, 0, 2.6, 2.6, 90, '#ffe6bd', rot=(0, -78, 0)); area(.5, -3.8, 3.4, 4.0, 190, '#fff0dc', rot=(60, 0, 0)); area(0, 1.2, 4.3, 3.0, 70, '#ffe2b0'); area(0, .5, 2.4, 3.2, 26, '#ffe0b8', rot=(180, 0, 0))
    if kaputt: spreu(0, TY - .75, .7, .25, 26, ('#c08a52', '#fdf8ee', '#e39a96'), 0, (.01, .035))
    AN.update({'braut': (-.45, TY + .72, 0), 'braeutigam': (.45, TY + .72, 0), 'toaster': (0, TY, .77 if not kaputt else .1), 'oma': (0, TY - .85, 0), 'gast': (1.6, TY - .9, 0), 'decke': (0, .6, 4.5), 'schwebe_l': (-2.6, .9, 3.6), 'schwebe_r': (2.6, .9, 3.6), 'platte_l': (-HB, TY - T, ZT), 'platte_r': (HB, TY - T, ZT)}); EX = -.05


KU = laden('kueche', '# ---------- Raum ----------', [('reset(11)', '')])
if VIEW == 'd':
    KZ = laden('kinderzimmer', '# ================= a: Tag')


# ================================================================ g: Garage
def besen(l=1.35, c='#c0483c'):
    """Strohbesen, Borsten unten auf z 0, Stiel nach oben."""
    cyl(0, 0, .16, .0145, l, mat('#c99a5c', .6, wood=True), seg=14); box(0, 0, .13, .38, .065, .055, mat(c, .6), .015)
    N = Netz()
    for i in range(200):
        x, y = R0.uniform(-.17, .17), R0.uniform(-.024, .024); k = 1.15 + abs(x) * .5; m = mat(R0.choice(('#e3c070', '#cfa552', '#efd48c')), .95); N.netz([(x - .003, y, .14), (x + .003, y, .14), (x * k + .003, y * 1.5, 0), (x * k - .003, y * 1.5, 0)], [(0, 1, 2, 3)], m)
    N.fertig()


def garage():
    global EX
    X, Y0, YB, H = 2.75, -2.6, 3.1, 2.42
    wa = mat('#e9dcc2', .93, noise=.09, noise_scale=1.4, bump=.16); un = mat('#b9c0a8', .85, noise=.1, noise_scale=1.8)
    # Boden: Estrich mit Fugen, Oelfleck, sauber gefegte Bahnen
    for i in range(3):
        for j in range(4): box(-X + (i + .5) * X * 2 / 3, -3.2 + (j + .5) * 1.6, -.06, X * 2 / 3 - .012, 1.588, .06, mat(tint('#b4ada0', R0.choice([.95, 1, 1.04])), .7, noise=.13, noise_scale=2.4, bump=.08), .004)
    box(0, 0, -.12, 2 * X + .4, 7, .112, '#8b8477', 0)
    for r_, k, c in ((.34, 1, '#8a8276'), (.2, .8, '#746c62')):
        n = 30; prism([(math.cos(i / n * 6.283) * r_ * (1 + .22 * math.sin(i * 1.3 + r_ * 9)), math.sin(i / n * 6.283) * r_ * k * .6) for i in range(n)], .0012 + .001 * (r_ < .3), mat(c, .35), (.35, .15, .0055), (90, 0, 0))
    N = Netz()
    for i in range(44):                          # Fegespuren: helle Streifen, Boegen zum Haeufchen hin
        P = [(-1.9 + i * .07 + .10 * math.sin(k * .22 + (i // 8)), -1.7 + (i // 8 % 3) * .13 + k * .13, .0011 + .00009 * i) for k in range(20)]
        for p, q in zip(P, P[1:]): N.poly([(p[0], p[1], p[2]), (p[0] + .022, p[1], p[2]), (q[0] + .022, q[1], q[2]), (q[0], q[1], q[2])], mat('#bab3a6', .72))
    N.fertig()
    # Waende: links Fenster, hinten Tuer zum Garten
    wand(-X - .2, X + .2, YB, H, wa, [(1.45, 2.35, 0, 2.02)], t=.2)
    wand(Y0 - .8, YB, -X, H, wa, [(.55, 1.75, 1.15, 2.0)], t=-.2, achse='y'); box(X + .1, -.1, 0, .2, 6.9, H, wa, 0)
    for a, b in ((-X, 1.37), (2.43, X)): box((a + b) / 2, YB - .006, 0, b - a, .012, .98, un, 0)
    box(X - .006, 0, 0, .012, 6.4, .98, un, 0); box(-X + .006, 0, 0, .012, 6.4, .98, un, 0)
    f = mat('#f1e7cf', .6)
    for y in (.52, 1.78): box(-X + .01, y, 1.1, .06, .08, .95, f, .01)
    for z in (1.08, 1.97): box(-X + .01, 1.15, z, .06, 1.3, .08, f, .01)
    box(-X - .08, 1.15, 1.15, .04, .045, .85, f, .006); box(-X - .08, 1.15, 1.55, .04, 1.2, .04, f, .006); box(-X + .06, 1.15, 1.03, .22, 1.4, .05, f, .012)
    for i, c in enumerate(('#c96b3c', '#b8593a', '#c96b3c')): cyl(-X + .06, .8 + i * .3, 1.08, .045, .09, mat(c, .9), r2=.06)
    # Gartentuer aus Latten, einen Spalt offen, hinten Gruen
    for x in (1.41, 2.39): box(x, YB - .01, 0, .09, .08, 2.06, f, .012)
    box(1.9, YB - .01, 2.02, 1.07, .08, .1, f, .012)
    def tuer():
        for i in range(6): box(.075 + i * .148, 0, .02, .143, .035, 1.97, mat(tint('#6f9b86', R0.choice([.94, 1, 1.05])), .65, noise=.12), .006)
        for z in (.3, 1.65): box(.44, .03, z, .84, .03, .12, mat('#5f8a76', .65), .006)
        box(.8, -.03, .98, .03, .02, .13, STAHL, .004); tube([(.8, -.04, 1.05), (.8, -.075, 1.05), (.7, -.075, 1.05)], .011, STAHL)
    bau(tuer, 1.46, YB + .09, 0, 38)
    terrain(30, 20, mat('#83b55c', .95, noise=.3), 0, 13.3, -.05); hedge(-2, 7.5, 6, 7.5, 1.5, .7); tree(3.2, 10, 4.5)
    # niedrige Decke: Bretter und Balken (vorderer Balken bei y -.95, frei bleibt das Feld y -.8..1.0)
    for i in range(20): box(0, Y0 - .6 + (i + .5) * .33, H, 2 * X, .326, .03, mat(tint('#cda878', R0.choice([.9, .96, 1, 1.05])), .8, wood=True, noise=.2), .004)
    bm_ = mat('#9a6a42', .7, wood=True, noise=.28, bump=.15)
    for y in (-2.5, -.95, 1.15, 2.6): box(0, y, H - .19, 2 * X, .14, .19, bm_, .015)
    # Werkbank mit Lochwand
    wb = mat('#b98350', .55, wood=True, noise=.25, bump=.12)
    box(-.75, YB - .34, .84, 2.5, .62, .07, wb, .012)
    for x in (-1.9, -.75, .4): box(x, YB - .55, 0, .09, .09, .84, wb, .01); box(x, YB - .1, 0, .09, .09, .84, wb, .01)
    box(-.75, YB - .34, .22, 2.4, .55, .035, wb, .008)
    box(-.75, YB - .02, 1.06, 2.5, .025, .92, mat('#d9c49a', .85, noise=.05), .006)
    N = Netz(); lo = mat('#8f7a54', .9)
    for i in range(48):
        for j in range(17): N.poly([(-1.96 + i * .052 + dx, YB - .034, 1.1 + j * .052 + dz) for dx, dz in ((-.005, -.005), (.005, -.005), (.005, .005), (-.005, .005))], lo)
    N.fertig(); y = YB - .055; gr = mat('#c8553c', .5)
    def haken(x, z): tube([(x, YB - .03, z), (x, y - .03, z), (x, y - .035, z + .015)], .004, STAHL)
    for i, l in enumerate((.17, .2, .23, .27, .31)): x = -1.8 + i * .095; box(x, y, 1.86 - l, .022, .01, l, STAHL, .004); cyl(x, y + .005, 1.86, .021, .01, STAHL, rot=(90, 0, 0)); cyl(x, y + .005, 1.86 - l - .012, .019, .01, STAHL, rot=(90, 0, 0)); haken(x, 1.86)
    def hammer(): box(0, 0, 0, .025, .022, .27, mat('#c99a5c', .6, wood=True), .008); box(0, 0, .26, .11, .032, .034, STAHL, .006); haken(-.03, .25)
    for x, z in ((-1.2, 1.56), (-1.02, 1.6)): bau(hammer, x, y, z)
    def saege(): prism([(0, 0), (.4, .05), (.4, .08), (0, .13)], .004, STAHL, (0, 0, 0)); prism([(-.13, -.01), (0, -.01), (.02, .13), (-.1, .15), (-.13, .1)], .024, mat('#c99a5c', .55, wood=True), (0, 0, 0), bevel=.006); box(-.055, -.002, .035, .05, .03, .065, mat('#d9c49a', .85), .01)
    bau(saege, -.72, y, 1.72, 0, 1.05); bau(saege, -.72, y, 1.47, 0, .8)
    for i, c in enumerate(('#c8553c', '#e0a83c', '#3f7fb0', '#5f9a5a', '#c8553c')): cyl(-.05 + i * .075, y, 1.66, .013, .1, mat(c, .4), bevel=.004); cyl(-.05 + i * .075, y, 1.66 - .06 - i * .012, .0045, .07 + i * .012, STAHL)
    tube([(.2 + math.cos(a / 24 * 6.283) * (.09 + .004 * (a // 24)), y - .01, 1.35 + math.sin(a / 24 * 6.283) * .09) for a in range(96)], .009, mat('#e07a34', .6))
    for i, (x, c) in enumerate(((-1.75, '#4f8ec0'), (-1.6, '#d9a13c'), (-1.45, '#7fa66a'), (-1.3, '#c8553c'))): cyl(x, YB - .16, .91, .055, .13, mat('#e4eaee', .15, alpha=.35)); cyl(x, YB - .16, .912, .05, .08, mat(c, .6)); cyl(x, YB - .16, 1.04, .058, .022, STAHL)
    def schraubstock(): box(0, 0, 0, .16, .12, .05, gr, .01); box(0, .03, .05, .13, .05, .1, gr, .012); box(0, -.06, .05, .13, .045, .1, gr, .012); cyl(0, -.12, .075, .013, .12, STAHL, rot=(90, 0, 0)); tube([(-.08, -.19, .08), (.08, -.19, .08)], .006, STAHL)
    bau(schraubstock, .25, YB - .5, .91)
    box(-.6, YB - .35, .91, .36, .2, .1, mat('#c8553c', .45), .012); tube([(-.72, YB - .35, 1.01), (-.72, YB - .35, 1.07), (-.48, YB - .35, 1.07), (-.48, YB - .35, 1.01)], .011, STAHL); box(-.05, YB - .42, .91, .3, .02, .012, wb, .003, 25)
    for i, (x, w, h, c) in enumerate(((-1.55, .55, .34, '#c39a63'), (-.92, .5, .3, '#5f8fae'), (-.3, .46, .36, '#c39a63'), (.2, .36, .26, '#7f9a5f'))): bau(lambda: eb.karton(w, .42, h, False, c) if i != 1 and i != 3 else (box(0, 0, 0, w, .42, h, mat(c, .6), .03), box(0, 0, h - .03, w + .03, .45, .035, mat(tint(c, .85), .6), .012)), x, YB - .34, .256, R0.uniform(-3, 3))
    for i, (x, c) in enumerate(((-1.75, '#e8e2d2'), (-1.42, '#4f8ec0'), (-1.1, '#d9a13c'))): cyl(x, YB - .32, 0, .12, .2, STAHL, bevel=.006); cyl(x, YB - .32, .05, .122, .11, mat(c, .6)); tube([(x + math.cos(a) * .115, YB - .32 - .045, .17 - math.sin(a) * .05) for a in [k / 8 * 3.14 for k in range(9)]], .004, STAHL); tube([(x - .05, YB - .32 - .118, .19), (x - .045, YB - .32 - .123, .11)], .012, mat(c, .4))
    # rechts: Regal, Fahrrad, Reifen, Schlitten; alles in Reih und Glied
    def regal():
        for x in (-.6, .6):
            for q in (-.17, .17): box(x, q, 0, .04, .04, 1.9, STAHL, .004)
        for k, z in enumerate((.12, .62, 1.12, 1.62)):
            box(0, 0, z, 1.24, .4, .03, mat('#cbb48a', .7, wood=True), .006)
        for k, z in enumerate((.15, .65, 1.15)):
            for i in range(3): c = ('#4f8ec0', '#e0a83c', '#c8553c', '#7fa66a')[(i + k * 2) % 4]; box(-.4 + i * .4, 0, z, .34, .36, .27, mat(c, .55), .025); box(-.4 + i * .4, 0, z + .27, .36, .38, .035, mat('#efe6d2', .55), .012); box(-.4 + i * .4, -.185, z + .1, .16, .01, .09, mat('#fff6e2', .9), .004); box(-.44 + i * .4, -.191, z + .14, .07, .003, .012, '#5a5a62', 0)
        for i in range(4): cyl(-.45 + i * .22, .02, 1.65, .075, .15, STAHL, bevel=.005); cyl(-.45 + i * .22, .02, 1.69, .077, .08, mat(('#d9a13c', '#c8553c', '#e8e2d2', '#4f8ec0')[i], .6))
        box(.42, 0, 1.65, .26, .3, .2, mat('#c39a63', .95, noise=.1), .008)
    bau(regal, X - .24, 1.55, 0, -90)
    def rad():
        g = mat('#3b3f46', .85)
        for x in (-.5, .5): tube([(x + math.cos(a / 36 * 6.283) * .33, 0, .35 + math.sin(a / 36 * 6.283) * .33) for a in range(36)], .02, g, True); tube([(x + math.cos(a / 36 * 6.283) * .3, 0, .35 + math.sin(a / 36 * 6.283) * .3) for a in range(36)], .008, STAHL, True); [tube([(x, 0, .35), (x + math.cos(a / 14 * 6.283) * .3, 0, .35 + math.sin(a / 14 * 6.283) * .3)], .0018, STAHL) for a in range(14)]; cyl(x, 0, .33, .025, .06, STAHL, rot=(90, 0, 0))
        r = mat('#d9553f', .35)
        for P in (((-.5, 0, .35), (-.08, 0, .33), (.36, 0, .78), (-.18, 0, .82), (-.08, 0, .33)), ((-.5, 0, .35), (-.18, 0, .8)), ((.33, 0, .92), (.5, 0, .35))): tube(P, .017, r)
        tube([(-.18, 0, .8), (-.2, 0, .93)], .012, STAHL); ball(-.21, 0, .955, .1, mat('#4a3428', .6), scale=(1.25, .7, .35)); tube([(.33, 0, .9), (.32, 0, 1.0)], .012, STAHL); tube([(.24, -.24, 1.0), (.33, -.1, 1.02), (.33, .1, 1.02), (.24, .24, 1.0)], .013, STAHL)
        for s in (-1, 1): tube([(.25, s * .22, 1.0), (.17, s * .27, .99)], .019, g)
        cyl(-.08, -.03, .33, .08, .012, STAHL, rot=(90, 0, 0)); tube([(-.08, -.05, .33), (-.02, -.05, .18)], .01, STAHL); box(-.02, -.08, .165, .08, .07, .02, g, .004)
    bau(rad, X - .22, -.35, 0, 90, 1, (4, 0))
    for i in range(3): walze_ = cyl(-X + .33, -.55 - i * .0, .0 + i * .19, .3, .185, mat('#3f4249', .9, noise=.15), bevel=.05); cyl(-X + .33, -.55, .001 + i * .19, .17, .19, mat('#8e959f', .5, .5), bevel=.01)
    def schlitten():
        h = mat('#c99a5c', .6, wood=True)
        for i in range(5): box(0, -.15 + i * .075, .24, 1.0, .05, .018, h, .005)
        for s in (-1, 1): tube([(-.52, s * .15, .04), (.4, s * .15, .02), (.56, s * .15, .09), (.6, s * .15, .22)], .013, STAHL); [box(x, s * .15, .03, .03, .03, .21, h, .004) for x in (-.35, .3)]
    bau(schlitten, -X + .13, -.62, 1.25, 90, 1, (90, 0))
    box(-X + .02, -.3, 1.45, .04, .03, .03, STAHL, .004)
    # Fegehaeufchen vorn, Schaufel, Besen lehnt an der Werkbank
    spreu(.95, -.35, .17, .12, 70, ('#9a8a6a', '#7f7258', '#b9a67c', '#8fa05a', '#c98a3a'), 0, (.01, .03), .035)
    def schaufel(): box(0, 0, .0, .3, .24, .012, mat('#4f8ec0', .45), .004); box(0, .12, 0, .3, .012, .07, mat('#4f8ec0', .45), .004); [box(s * .15, 0, 0, .01, .24, .045, mat('#4f8ec0', .45), .003) for s in (-1, 1)]; tube([(0, .12, .05), (0, .34, .1)], .015, mat('#4f8ec0', .45))
    bau(schaufel, 1.4, -.22, 0, -65)
    bau(besen, .72, YB - .78, 0, 12, 1, (-15, 6))
    # Licht: Sonne durch das offene Tor (hinter der Kamera links) und das Fenster, Gluehlampe
    light_day(sun=(60, 0, -38), power=4.6, sky='#7cc0f0', sky2='#eef6ff', ambient=.42, warm='#ffe0ac', soft=1.2)
    area(-X + .25, 1.15, 1.6, 1.0, 34, '#fff0d6', rot=(0, -80, 0)); area(0, -2.9, 1.9, 3.2, 100, '#fff2de', rot=(72, 0, 0)); area(.2, .4, .5, 2.4, 20, '#ffe6c4', rot=(180, 0, 0)); point(.2, 2.0, 1.95, 9, '#ffd9a0', .08)
    tube([(.2, 2.0, H), (.2, 2.0, 2.16)], .006, '#3b3f4a'); ball(.2, 2.0, 2.11, .045, mat('#fff0c4', emit=2.2), scale=(1, 1, 1.25), sub=3); cyl(.2, 2.0, 2.15, .02, .05, '#3b3f4a')
    AN.update({'papa': (.2, -.35, 0), 'papier': (.25, .15, H - .005), 'papier2': (-.55, .35, H - .005), 'papier3': (-.95, -.15, H - .005), 'haufen': (.95, -.35, 0), 'besen': (.72, YB - .78, 0), 'bank': (-.75, YB - .9, 0), 'bankplatte': (-.3, YB - .4, .91), 'tuer': (1.9, YB - .3, 0)}); EX = .02


# ================================================================ l: Kasse, Juli
def kasse():
    global EX
    X, YB, H = 4.2, 3.4, 3.0
    # Fliesenboden, leicht glaenzend
    N = Netz(); ms = [mat(c, .28, noise=.05, noise_scale=3) for c in ('#e9e1d0', '#e2d8c4', '#ede6d8')]; g = .42
    for i in range(-11, 11):
        for j in range(-10, 9): N.poly([((i + a) * g + (.004 if a == 0 else -.004), (j + b) * g + (.004 if b == 0 else -.004), 0) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], R0.choice(ms))
    N.fertig(); box(0, 0, -.1, 9.4, 8.4, .098, '#a89f8e', 0)
    wa = mat('#f2e6cf', .9, noise=.05, noise_scale=1.4); al = mat('#c9ced4', .4, .6); ro, gb = mat('#d8453a', .45), mat('#f2b63c', .45)
    # Schaufensterfront mit Schiebetuer rechts
    box(0, YB + .1, 0, 2 * X + .4, .2, .42, mat('#d9cbb2', .9, noise=.06), 0); box(0, YB + .1, 2.55, 2 * X + .4, .2, H - 2.55, wa, 0)
    for x in (-X, -2.55, -.95, .65, 2.1, 3.65, X): box(x, YB + .06, .4, .09, .14, 2.2, al, .01)
    for z in (.42, 2.5): box(0, YB + .06, z, 2 * X, .14, .08, al, .01)
    box(2.87, YB + .04, 1.02, 1.5, .08, .05, al, .01); box(2.87, YB + .1, .0, 1.5, .22, .44, mat('#d9cbb2', .9), 0)
    for s in (-1, 1): box(s * (X + .1), 0, 0, .2, 8, H, wa, 0)
    box(0, YB - .02, 2.6, 2 * X, .05, .26, ro, .01); box(0, YB - .05, 2.58, 2 * X, .02, .035, gb, .004)
    # Aushaenge von hinten, Aufkleber
    for x, z, w, h, c in ((-3.35, 1.5, .5, .68, '#fff6e2'), (-3.9, 1.7, .36, .5, '#f7d36a'), (1.15, 1.95, .5, .36, '#fff6e2')): box(x, YB + .0, z, w, .006, h, mat(c, .9), .002); box(x, YB - .006, z + h * .62, w * .7, .004, h * .16, ro if c != '#f7d36a' else mat('#3f7fb0', .6), 0); [box(x, YB - .006, z + h * (.15 + .12 * i), w * .6, .004, h * .04, mat('#9aa0a8', .9), 0) for i in range(3)]
    # Decke mit Platten und Leuchten
    for i in range(14):
        for j in range(13): box(-X + (i + .5) * .6, -3.9 + (j + .5) * .6, H, .592, .592, .03, mat(tint('#f4efe4', R0.choice([.97, 1, 1])), .95), .003)
    for x in (-2.1, .3, 2.7):
        for y in (-1.8, 1.2): box(x, y, H - .012, 1.19, .3, .02, mat('#fff8e8', emit=1.7), .004)
    box(0, 0, H + .03, 9, 9, .1, '#8f8a80', 0)
    # ---------- Kassentisch ----------
    kt, dk = mat('#e8ddc6', .55, noise=.04), mat('#5b6470', .5)
    box(-.35, .1, .06, 3.3, .72, .74, kt, .02); box(-.35, .1, 0, 3.2, .62, .08, dk, .005); box(-.35, -.27, .3, 3.3, .02, .13, ro, .004); box(-.35, -.272, .44, 3.3, .02, .03, gb, .003)
    box(-.35, -.3, .7, 3.34, .07, .1, al, .02); box(-.35, .47, .78, 3.3, .05, .06, al, .01)
    box(-1.0, .1, .79, 1.9, .56, .02, mat('#3e434b', .8, noise=.12, noise_scale=30, bump=.25), .006)       # Band
    for i in range(24): box(-1.93 + i * .081, .1, .8105, .004, .55, .0012, mat('#33373e', .8), 0)
    for x in (-1.97, -.03): cyl(x, -.18, .765, .025, .56, STAHL, rot=(-90, 0, 0)).location = (x, .1, .79)
    box(.38, .1, .795, .62, .56, .012, STAHL, .003); box(.3, .1, .805, .26, .3, .006, mat('#23303c', .08), .002); box(.3, .1, .811, .2, .004, .002, mat('#ff5a4a', emit=1.4), 0)
    bau(lambda: box(0, 0, 0, .6, .56, .02, STAHL, .006), 1.0, .1, .745, 0, 1, (0, 7))
    def trenner(): prism([(-.028, 0), (.028, 0), (0, .05)], .4, ro, (0, 0, 0), bevel=.004); box(0, -.202, .01, .02, .004, .02, gb, 0)
    bau(trenner, -1.72, .1, .812, 0, 1)
    # Kasse mit Schirm, Bonrolle, Kartengeraet
    def reg():
        d = mat('#4b535e', .45); box(0, 0, 0, .42, .4, .13, d, .02); box(0, .202, .03, .36, .01, .07, mat('#3a414a', .5), .003); cyl(0, .0, .13, .025, .14, d)
        bau(lambda: (box(0, 0, 0, .4, .035, .28, d, .015), box(0, .02, .02, .36, .004, .24, mat('#bfe3e6', .3, emit=.7), 0), [box(-.12 + i * .08, .023, .04 + j * .06, .065, .002, .045, mat(c, .5, emit=.5), 0) for i, c in enumerate(('#f2b63c', '#7fc08a', '#e88a7a', '#8ab4e0')) for j in range(2)]), 0, .02, .27, 0, 1, (12, 0))
        cyl(.14, .1, .13, .035, .05, mat('#fffaf0', .9)); box(.14, .14, .14, .06, .002, .11, mat('#fffaf0', .9), 0)
    bau(reg, .52, .46, .84, 8)
    def ec(): box(0, 0, 0, .085, .17, .035, mat('#3c434d', .5), .01); box(0, .04, .036, .065, .05, .003, mat('#a9d8c8', .3, emit=.5), 0); [box(-.022 + (i % 3) * .022, -.005 - (i // 3) * .022, .036, .015, .014, .005, mat('#d9dde2', .6), .002) for i in range(12)]
    bau(lambda: (tube([(0, .05, -.12), (0, .03, 0)], .014, STAHL), bau(ec, 0, 0, 0, 0, 1, (35, 0))), .78, -.16, .96, 12)
    # Kleinkram vor dem Kunden: Kaugummi, Riegel, Feuerzeuge
    BU = ('#e2453a', '#f2b632', '#3f8fd0', '#4fa86b', '#a05fc8', '#ff8a3c', '#ff8ab0', '#40b7b5')
    def staender():
        for k in range(4):
            z, y = .06 + k * .27, .0 + k * .075
            box(0, y + .06, z, .92, .2, .015, al, .004); box(0, y - .04, z, .92, .012, .06, al, .004); box(0, y - .048, z + .005, .9, .004, .045, mat('#fff3c4', .8), 0)
            for i in range(11):
                c = BU[(i * 3 + k * 2) % 8]; x = -.4 + i * .08
                if (i + k * 3) % 13 == 5: continue
                if k == 0: cyl(x, y + .06, z + .015, .03, .11, mat(c, .4), bevel=.004); cyl(x, y + .06, z + .125, .031, .012, WEISS)
                elif k == 3: box(x, y + .06, z + .015, .02, .04, .11, mat(c, .3), .005)
                else: [box(x, y + .02 + q * .045, z + .015, .062, .03, .13 + .02 * (i % 3), mat(c, .35), .008) for q in range(2)]; box(x, y + .003, z + .06, .045, .003, .04, mat('#fff6e2', .6), 0)
        for s in (-1, 1): box(s * .47, .13, 0, .02, .34, 1.14, al, .006)
        box(0, .3, 1.12, .96, .02, .2, ro, .006); 
        for i in range(5): ball(-.32 + i * .16, .286, 1.22, .035, gb, scale=(1, .1, 1), sub=2)
    bau(staender, -1.35, -.84, 0, 0)
    def korb():                                   # Restekorb mit Eiskratzern: dazwischen kauft DU im Juli ein
        for z, r in ((.0, .19), (.3, .235)): tube([(math.cos(a / 28 * 6.283) * r, math.sin(a / 28 * 6.283) * r, z) for a in range(28)], .007, STAHL, True)
        for a in range(22): w = a / 22 * 6.283; tube([(math.cos(w) * .19, math.sin(w) * .19, 0), (math.cos(w) * .235, math.sin(w) * .235, .3)], .003, STAHL)
        for i in range(8):
            def kr(): c = mat(('#3f8fd0', '#59b8d8')[i % 2], .4); box(0, 0, 0, .025, .015, .17, c, .006); prism([(-.045, .17), (.045, .17), (.055, .25), (-.055, .25)], .009, mat('#cfe9f5', .25), (0, 0, 0), bevel=.003)
            bau(kr, R0.uniform(-.1, .1), R0.uniform(-.1, .1), .13 + R0.uniform(-.02, .05), R0.uniform(0, 180), 1, (R0.uniform(-24, 24), R0.uniform(-24, 24)))
        cyl(0, 0, .0, .19, .1, mat('#e8f1f4', .8))
    bau(lambda: (cyl(0, 0, 0, .15, .03, STAHL), cyl(0, 0, .03, .02, .62, STAHL), bau(korb, 0, 0, .62)), .62, -.72)
    def schild(): box(0, 0, 0, .34, .012, .24, mat('#f7d34a', .8), .008); text('-70%', 0, -.008, .135, .12, ro, extrude=.002); [box(-.09 + i * .06, -.008, .035, .04, .003, .012, '#c0483c', 0) for i in range(4)]
    bau(lambda: (tube([(0, 0, 0), (0, 0, .32)], .006, STAHL), bau(schild, 0, 0, .3)), .62, -.60, .92, 0)
    # Kassenschild
    def nr(): box(0, 0, 0, .62, .07, .3, ro, .03); text('KASSE 1', 0, -.04, .15, .125, WEISS, extrude=.003)
    tube([(1.72, .62, .02), (1.72, .62, 2.2)], .02, STAHL); bau(nr, 1.72, .62, 2.12)
    box(1.72, .62, 0, .3, .3, .03, STAHL, .008)
    # hinten: Zeitungen, Getraenkeschrank links, Eistruhe rechts, Regal angeschnitten vorn
    def schrank():
        box(0, .32, 0, 1.3, .06, 2.05, WEISS, .01); [box(s * .64, 0, 0, .05, .66, 2.05, mat('#3f7fb0', .45), .012) for s in (-1, 1)]; box(0, 0, 2.0, 1.33, .68, .3, mat('#3f7fb0', .45), .02); box(0, 0, 0, 1.33, .66, .14, mat('#33658c', .5), .01)
        ball(-.3, -.345, 2.15, .07, '#dff1ff', scale=(1, .1, 1)); [box(-.05 + i * .13, -.343, 2.1, .09, .006, .1, '#dff1ff', .003) for i in range(5)]
        for k in range(5):
            z = .16 + k * .37; box(0, .0, z, 1.23, .56, .015, STAHL, .003)
            for i in range(12): x = -.55 + i * .1; c = BU[(i // 2 + k * 3) % 8]; cyl(x, -.16, z + .015, .034, .17, mat(c, .25), bevel=.01); cyl(x, -.16, z + .185, .03, .05, mat(c, .25), r2=.013); cyl(x, -.16, z + .235, .015, .015, WEISS); cyl(x, .0, z + .015, .034, .17, mat(c, .25)); cyl(x, -.16, z + .06, .0352, .06, mat('#fff6e2', .7))
        for x in (-.32, .32): box(x, -.33, .15, .63, .012, 1.85, mat('#dff2fa', .06, alpha=.12), 0); [box(x + s * .3, -.335, .15, .03, .02, 1.85, STAHL, .004) for s in (-1, 1)]; box(x * .12, -.37, .8, .02, .03, .5, STAHL, .008)
    bau(schrank, -X + .4, 1.35, 0, 90)
    point(-X + .55, 1.35, 1.7, 5, '#dff1ff', .2)
    def truhe():
        box(0, 0, .08, 1.25, .66, .72, WEISS, .04); box(0, 0, 0, 1.18, .6, .1, dk, .01); box(0, -.335, .3, 1.1, .01, .3, mat('#59b8d8', .5), .01); box(0, 0, .8, 1.2, .6, .02, mat('#cfe9f5', .08, alpha=.4), .004); [box(-.45 + (i % 6) * .18, -.15 + (i // 6) * .28, .68, .14, .2, .05, mat(BU[i % 8], .5), .015, R0.uniform(-20, 20)) for i in range(12)]
        for i, c in enumerate(('#ff8ab0', '#f2b632', '#8a5a3c')):                     # Eistueten auf dem Schild
            prism([(-.04, .2), (.04, .2), (0, .04)], .006, mat('#d9a35e', .8), (-.33 + i * .33, -.345, .3)); ball(-.33 + i * .33, -.345, .535, .05, mat(c, .7), scale=(1, .1, 1), sub=3)
    bau(truhe, 2.85, YB - .55)
    def zeitungen():
        for k in range(3): box(0, .1 + k * .06, .2 + k * .32, .8, .16, .015, STAHL, .004); [bau(lambda: eb.zeitung(.24, .32, False, i + k * 3) if hasattr(eb, 'zeitung') else box(0, 0, 0, .24, .32, .012, mat('#f3ead3', .95), .003), -.27 + i * .27, .06 + k * .06, .26 + k * .32, 0, 1, (68, 0)) for i in range(3)]
        for s in (-1, 1): box(s * .42, .16, 0, .02, .3, 1.1, STAHL, .004)
    bau(zeitungen, 3.45, .7, 0, -70)
    def regalvorn():
        for k in range(4):
            z = .12 + k * .42; box(0, 0, z, 1.6, .4, .02, al, .004); box(0, -.2, z - .01, 1.6, .012, .045, mat('#fff3c4', .8), 0)
            for i in range(14): c = BU[(i // 3 + k * 2) % 8]; h = (.26, .2, .3, .22)[(i // 3 + k) % 4]; box(-.74 + i * .113, -.08, z + .02, .1, .2, h, mat(c, .45), .008); box(-.74 + i * .113, -.182, z + .02 + h * .35, .075, .004, h * .4, mat('#fff6e2', .7), .002)
        for s in (-1, 1): box(s * .81, 0, 0, .025, .42, 1.8, al, .006)
    bau(regalvorn, 3.35, -1.55, 0, -78)
    # Waren auf dem Band: eine Tuete Weingummi, sonst frei
    # ---------- draussen: Zapfsaeulen in der Hitze ----------
    terrain(90, 60, mat('#c9bfb0', .95, noise=.12, noise_scale=.7), 0, 33.6, -.02); box(0, 14.5, -.015, 90, 5, .02, mat('#a7a29c', .9, noise=.08), 0); box(0, 14.5, .008, 90, .14, .004, '#f4eedd', 0)
    terrain(90, 40, mat('#cdbd72', .95, noise=.25), 0, 37.5, .0, .6, .1)
    for x in (-3.2, 1.6):
        box(x, 8.2, 0, 1.6, .9, .16, mat('#e4ddd0', .9), .04); box(x, 8.2, .16, .8, .5, 1.55, WEISS, .05); box(x, 7.94, .95, .62, .02, .5, dk, .01); box(x, 7.925, 1.2, .5, .02, .16, mat('#d5ead0', .4, emit=.4), 0); box(x, 8.2, 1.5, .84, .54, .22, ro, .03)
        for s in (-1, 1): box(x + s * .43, 8.1, 1.0, .06, .12, .22, mat(('#3a3f48', '#4fa86b')[s > 0], .6), .015); tube([(x + s * .45, 8.05, 1.05), (x + s * .62, 7.95, .5), (x + s * .5, 8.0, .3), (x + s * .4, 8.0, .7)], .02, '#33373e')
    for x in (-5.2, 3.6): cyl(x, 8.2, 0, .14, 4.1, WEISS)
    box(-.8, 8.4, 4.1, 13, 5.6, .5, WEISS, .03); box(-.8, 5.58, 4.18, 13.05, .04, .34, ro, .01)
    def preis(): box(0, 0, 0, 1.5, .25, 3.4, mat('#3f7fb0', .6), .04); box(0, -.13, 2.35, 1.3, .02, .85, WEISS, .01); text('38°C', 0, -.145, 2.76, .46, ro, extrude=.004); [box(-.18, -.13, .5 + i * .55, .9, .02, .4, WEISS, .008) for i in range(3)]; [box(.05 + (i % 3) * .14 - .3, -.145, .6 + (i // 3) * .55, .09, .01, .2, dk, .004) for i in range(9)]
    bau(preis, -1.05, 11.4, 0, 6, 1.0)
    for x, y, h in ((-11, 24, 5), (-6, 27, 6), (6.5, 24, 5.4), (12, 28, 6.4), (0, 30, 5)): tree(x, y, h, '#8fae48', s=1.5)
    for x, y, c in ((-14, 34, '#eadbb8'), (9, 36, '#e6c7a6'), (19, 34, '#dfe0cc')): house(x, y, 7, 6, 5, c, '#b56a4c')
    # Hitze: ein heller, flirrender Streifen auf dem Asphalt und Dunst davor (durchsichtig)
    N = Netz(); hm = mat('#e9f2f4', .2, emit=.35, alpha=.55)
    for i in range(46): x, y = R0.uniform(-13, 13), R0.uniform(12.6, 16.6); b = R0.uniform(.6, 2.6); N.poly([(x + math.cos(a / 14 * 6.283) * b, y + math.sin(a / 14 * 6.283) * .09 * R0.uniform(.6, 1.2), .014 + .0002 * i) for a in range(14)], hm)
    N.fertig()
    for y, k in ((12, .04), (20, .10), (32, .22)): licht_egal(box(0, y, -.01, 90, .01, 24, mat('#fff0d2', 1, emit=.85, alpha=k), 0))
    light_day(sun=(42, 0, 152), power=5.4, sky='#8ecbf0', sky2='#fff2d8', ambient=.55, warm='#fff0c8', soft=1.0)
    area(-.2, -3.4, 2.5, 4.0, 110, '#fff4e4', rot=(62, 0, 0)); area(0, 0, 2.9, 4, 60, '#fff8ea'); area(.4, 3.2, 1.7, 2.6, 60, '#fff0d0', rot=(-88, 0, 0))
    AN.update({'du': (.25, -.78, 0), 'kassiererin': (.62, .98, 0), 'band': (-.9, .1, .812), 'scanner': (.3, .1, .812), 'korb': (.62, -.72, .62), 'ablage': (1.0, .1, .76), 'draussen': (-.4, 6.2, 0)}); EX = -.03


# ================================================================ e: Emils Wohnzimmer, Kindergeburtstag, Juli
def geburtstag():
    global EX
    X, Y0, YB, H = 3.9, -3.2, 3.0, 2.75
    wa, un, f = mat('#f7ecc9', .93, noise=.05, noise_scale=1.5, bump=.1), mat('#8fb9c9', .8, noise=.07, noise_scale=2), mat(WEISS, .55, noise=.04)
    dielen(-X, X, Y0 - .8, YB, '#c99a62', .17, 0, .4)
    # Rueckwand: breite Terrassentuer links der Mitte, links Fenster fuer die Sonne
    TA, TB = -1.55, .75
    wand(-X - .2, X + .2, YB, H, wa, [(TA, TB, 0, 2.2)], t=.2); wand(Y0 - .8, YB, -X, H, wa, [(-1.5, .3, .85, 2.2)], t=-.2, achse='y'); box(X + .1, -.5, 0, .2, 7.2, H, wa, 0)
    # feine Streifentapete
    S_ = mat('#f3dfae', .93)
    flaechen([[(x, YB - .003, .98), (x + .09, YB - .003, .98), (x + .09, YB - .003, H), (x, YB - .003, H)] for x in [-X + .1 + i * .26 for i in range(30)] if x + .09 < TA - .1 or x > TB + .1], S_)
    flaechen([[(X - .003, y, .98), (X - .003, y + .09, .98), (X - .003, y + .09, H), (X - .003, y, H)] for y in [Y0 + i * .26 for i in range(24)]], S_)
    for a, b in ((-X, TA - .12), (TB + .12, X)): m = (a + b) / 2; box(m, YB - .012, 0, b - a, .024, .92, un, 0); box(m, YB - .03, .92, b - a, .06, .05, f, .01); box(m, YB - .025, 0, b - a, .05, .13, f, .01)
    for s in (-1, 1): box(s * (X - .012), -.5, 0, .024, 7, .92 if s > 0 else .8, un, 0); box(s * (X - .03), -.5, .92 if s > 0 else .8, .06, 7, .05, f, .01); box(s * (X - .025), -.5, 0, .05, 7, .13, f, .01)
    box(0, -.5, H, 2 * X + .4, 7.2, .12, mat('#fbf5e8', .95, noise=.03), 0); box(0, YB - .035, H - .09, 2 * X, .07, .09, f, .02)
    for s in (-1, 1): box(s * (X - .035), -.5, H - .09, .07, 7, .09, f, .02)
    cyl(0, -.1, H - .02, .28, .025, f, bevel=.008)
    # Terrassentuer, offen gestanden, dahinter Garten
    for x in (TA - .05, TB + .05): box(x, YB - .01, 0, .1, .1, 2.25, f, .012)
    box((TA + TB) / 2, YB - .01, 2.2, TB - TA + .2, .1, .1, f, .012)
    def fluegel(w):
        for x in (.04, w - .04): box(x, 0, .02, .08, .05, 2.14, f, .008)
        for z in (.02, 1.0, 2.08): box(w / 2, 0, z, w, .05, .08, f, .008)
        box(w / 2, 0, .1, w - .14, .012, .9, mat('#dff0f6', .06, alpha=.12), 0); tube([(w - .04, -.03, 1.05), (w - .04, -.07, 1.05), (w - .13, -.07, 1.05)], .01, STAHL)
    bw = (TB - TA) / 2
    bau(lambda: fluegel(bw), TA, YB + .1, 0, 62); bau(lambda: fluegel(bw), TB, YB + .1, 0, 180)
    for x0, x1, s in ((TA - .5, TA - .02, -1), (TB + .02, TB + .5, 1)): vorhang(x0, x1, .03, 2.4, YB - .13, '#f2efe2', 6, .045)
    tube([(TA - .6, YB - .13, 2.42), (TB + .6, YB - .13, 2.42)], .018, mat(HOLZ, .5, wood=True))
    f_ = -X + .05
    for y in (-1.55, .35): box(-X + .01, y, .8, .08, .1, 1.45, f, .012); box(-X - .1, y + (.06 if y < 0 else -.06), .85, .05, .06, 1.35, f, .006)
    for z in (.82, 2.2): box(-X + .01, -.6, z, .08, 2.0, .09, f, .012)
    box(-X - .1, -.6, .85, .05, .06, 1.35, f, .006); box(-X - .1, -.6, 1.65, .05, 1.8, .04, f, .006); box(-X + .08, -.6, .8, .26, 2.05, .05, f, .012)
    for i, c in enumerate(('#d9795c', '#5b8fd0', '#d9795c')): KU['pot'](-X + .09, -1.2 + i * .28, .85, c, '#5d9a4e', tall=.14) if i != 1 else KU['pot'](-X + .09, -.9, .85, c, '#7cab5a', tall=.1)
    # Teppich: Kreis fuer vierzehn Kinder (Radius 1.45), Mitte frei fuer den Stein
    for i, (r, c) in enumerate(((1.95, '#cf5f4c'), (1.86, '#f2e3bf'), (1.74, '#4f8f98'), (1.24, '#f2e3bf'), (1.17, '#e2a24a'), (.62, '#f2e3bf'), (.56, '#cf5f4c'))): o = cyl(0, -.1, 0, 1, .012 + i * .0022, mat(c, 1, noise=.18, noise_scale=36, bump=.7), seg=90); o.scale = (r, r * .92, 1)
    N = Netz()
    for i in range(170): a = i / 170 * 6.283; m = mat('#f2e3bf', 1); x, y = math.cos(a), math.sin(a); N.netz([(x * 1.95 - y * .006, -.1 + y * 1.794 + x * .006, .008), (x * 1.95 + y * .006, -.1 + y * 1.794 - x * .006, .008), (x * 2.02 + R0.uniform(-.01, .01), -.1 + y * 1.86, .004)], [(0, 1, 2)], m)
    for i in range(28):                          # Rauten im breiten Ring
        a = i / 28 * 6.283; q = 1.49; P = [(q + dr, a + da) for dr, da in ((-.13, 0), (0, .05), (.13, 0), (0, -.05))]; N.poly([(math.cos(w) * r, -.1 + math.sin(w) * r * .92, .0203) for r, w in P], mat(('#f2e3bf', '#e2a24a')[i % 2], 1))
    N.fertig()
    # Sofa links an die Wand geschoben, Kissen
    def sofa():
        c, k = mat('#6f8f6a', .95, noise=.12, noise_scale=14, bump=.25), mat('#7f9f79', .95, noise=.1, noise_scale=14, bump=.25)
        box(0, 0, .12, 1.9, .86, .3, c, .09); box(0, .34, .34, 1.9, .26, .56, c, .11)
        for s in (-1, 1): box(s * .9, 0, .12, .24, .9, .5, c, .1); box(s * .39, -.05, .4, .78, .7, .16, k, .065); [cyl(s * .82, q, 0, .03, .13, mat(HOLZD, .5)) for q in (-.33, .33)]
        for x, cc, r in ((-.6, '#e2a24a', 12), (.55, '#cf5f4c', -14), (.25, '#f2e3bf', 6)): o = box(x, .14, .56, .4, .14, .38, mat(cc, .95, noise=.1, noise_scale=20), .06, r); o.rotation_euler.x = -.25
    bau(sofa, -2.75, YB - .55, 0, 0)
    # Kuchentisch rechts hinten
    tx, ty = 2.25, 2.25
    holz = mat(HOLZ, .5, wood=True, noise=.2)
    for sx in (-1, 1):
        for sy in (-1, 1): box(tx + sx * .82, ty + sy * .32, 0, .07, .07, .72, holz, .01)
    box(tx, ty, .7, 1.85, .82, .04, holz, .012); D_ = mat('#fbf6ea', .95, noise=.05, noise_scale=26)
    tuch(lambda u, v: (tx - .95 + 1.9 * u, ty - .43 + .86 * v, .747), 30, 8, D_)
    for s in (-1, 1): tuch(lambda u, v: (tx - .95 + 1.9 * u, ty + s * (.43 + .02 * v + .018 * math.sin(u * 60) * v), .747 - .3 * v), 120, 5, D_)
    for s in (-1, 1): tuch(lambda u, v: (tx + s * (.95 + .02 * v + .015 * math.sin(u * 30) * v), ty - .43 + .86 * u, .747 - .3 * v), 50, 5, D_)
    for i in range(17): prism([(-.05, 0), (.05, 0), (0, -.07)], .004, mat(('#e8604c', '#f6c04a', '#4fa58d', '#5b8fd0')[i % 4], .9), (tx - .9 + i * .1125, ty - .462, .52))
    def kuchen():
        cyl(0, 0, 0, .21, .012, mat('#fffaf0', .25), r2=.24, bevel=.004); cyl(0, 0, .012, .17, .1, mat('#c98a4e', .9, noise=.2, noise_scale=20), bevel=.01); cyl(0, 0, .06, .1735, .014, mat('#fff3df', .8)); cyl(0, 0, .105, .176, .03, mat('#f6d1a0', .6), bevel=.012)
        for i in range(14): a = i / 14 * 6.283; ball(math.cos(a) * .168, math.sin(a) * .168, .108 - .016 * (i % 3), .022, mat('#f6d1a0', .6), scale=(1, 1, 1.5), sub=2); ball(math.cos(a) * .145, math.sin(a) * .145, .143, .016, mat(('#d8432f', '#fffaf0')[i % 2], .4), sub=2)
        for i in range(10): a = i * .628; c = ('#5b8fd0', '#e8604c', '#f6c04a', '#4fa58d')[i % 4]; cyl(math.cos(a) * .095, math.sin(a) * .095, .133, .0055, .085, mat(c, .5), seg=10); ball(math.cos(a) * .095, math.sin(a) * .095, .23, .0085, mat('#ffcf7a', emit=5), scale=(.8, .8, 1.8), sub=2)
    bau(kuchen, tx - .3, ty - .02, .75)
    for i in range(7):
        x = tx + .12 + (i % 4) * .2; y = ty - .22 + (i // 4) * .3; c = ('#e8604c', '#5b8fd0', '#f6c04a', '#4fa58d')[i % 4]; cyl(x, y, .75, .03, .085, mat(c, .6), r2=.037); cyl(x, y, .82, .034, .003, mat('#f0a23c', .3)); tube([(x, y, .76), (x + .03, y, .89), (x + .055, y, .9)], .004, WEISS)
    cyl(tx - .72, ty + .1, .75, .085, .012, WEISS); [cyl(tx - .72, ty + .1, .762 + i * .008, .09, .007, mat(('#e8604c', '#fffaf0')[i % 2], .5)) for i in range(6)]
    # Emil ist ordentlich: Buecher nach Farbe, Schachspiel, Globus
    def regal():
        h = mat('#c79257', .55, wood=True, noise=.2)
        for z in (0, .4, .8, 1.2, 1.6): box(0, 0, z, 1.3, .32, .035, h, .008)
        for x in (-.65, 0, .65): box(x, 0, 0, .035, .32, 1.62, h, .008)
        box(0, .15, 0, 1.3, .02, 1.62, mat('#a87642', .8), 0)
        C = ('#c0483c', '#e2843c', '#f0c04a', '#6fa65a', '#4f9aa8', '#4a72b8', '#7a5aa8')
        for k, z in enumerate((.435, .835, 1.235)):
            for i in range(11): box(-.6 + i * .054, -.03, z, .046, .21, .27 - .005 * i, mat(C[(k * 2 + i // 4) % 7], .7), .006)
            if k != 1:
                for i in range(10): box(.06 + i * .056, -.03, z, .047, .2, .24, mat(C[(k * 2 + 3 + i // 4) % 7], .7), .006)
        ball(.33, -.02, .99, .1, mat('#5b9fd0', .4), sub=3); ball(.36, -.07, 1.01, .06, mat('#7fb265', .6), lumpy=.6, sub=3); cyl(.33, -.02, .835, .06, .02, h); tube([(.33 + .115 * math.cos(a), -.02, .99 + .115 * math.sin(a)) for a in [k / 12 * 3.6 - 1.7 for k in range(13)]], .006, STAHL)
        for i, c in enumerate(('#5b8fd0', '#f0c04a')): box(-.32 + i * .65, -.02, .04, .54, .27, .28, mat(c, .9, noise=.08), .03); box(-.32 + i * .65, -.16, .2, .15, .012, .045, WEISS, .008)
        plant_ = KU['pot'](-.4, 0, 1.635, '#f7efe0', '#6a9a55', .085, .2); box(.25, 0, 1.635, .36, .26, .05, mat('#8a5a34', .5, wood=True), .006)
        cyl(.55, 0, 1.635, .035, .02, '#8a4b2d'); cyl(.55, 0, 1.655, .01, .07, mat('#d9a53c', .35, .7)); ball(.55, 0, 1.76, .042, mat('#d9a53c', .35, .7), scale=(1, 1, 1.2))
    bau(regal, X - .18, .55, 0, -90)
    # Geschenke der Gaeste (schwer genug, sie stehen) rechts, Schuhe an der Tuer
    for x, y, a, b, h, c, s_, r in ((3.2, -1.15, .42, .36, .28, '#5b8fd0', '#fff6e2', 10), (3.45, -1.62, .3, .3, .34, '#f6c04a', '#e8604c', -14), (3.18, -1.1, .3, .24, .18, '#e88fa8', '#fff6e2', 30)):
        z = .28 if h == .18 else 0; box(x, y, z, a, b, h, mat(c, .5, noise=.05), .012, r); m = mat(s_, .4); box(x, y, z - .001, .045, b + .008, h + .008, m, .004, r); box(x, y, z - .001, a + .008, .045, h + .008, m, .004, r)
        for q in (-1, 1): o = ball(x + q * .05, y, z + h + .03, .05, m, scale=(1.2, .5, .6), sub=3); o.rotation_euler = (0, q * -.5, math.radians(r))
    # Bilder, Girlanden
    for x, z, w, h, a, b in ((-2.75, 1.5, .8, .56, '#9fcfe0', '#f7e2a4'), (-1.98, 1.62, .32, .4, '#f2b48a', '#fff6e2')): picture(x, YB, z, w, h, a, b, frame='#a8713f')
    picture(2.25, YB, 1.5, .62, .8, '#f3dfae', '#d9795c', frame='#a8713f')
    P = [(-X + .06, -2.6, 2.55), (-X + .06, .6, 2.6), (-1.5, YB - .2, 2.62), (1.3, YB - .2, 2.62), (X - .06, 1.2, 2.6), (X - .06, -2.4, 2.55)]
    for i, (a, b) in enumerate(zip(P, P[1:])): girlande(a, b, .22, 13, .19)
    girlande((-X + .06, .6, 2.62), (0, -.1, H - .03), .26, 14, .16); girlande((0, -.1, H - .03), (X - .06, 1.2, 2.62), .26, 14, .16)
    spreu(0, -.1, 2.6, 2.1, 60, ('#e8604c', '#f6c04a', '#4fa58d', '#5b8fd0', '#e88fa8'), .022, (.012, .02), .0)       # Konfetti
    # Garten draussen
    box(-.4, 5.2, -.12, 9, 4.2, .1, mat('#d8c6a6', .9, noise=.12), .01); terrain(40, 30, mat('#86bf58', .95, noise=.3), 0, 21.5, -.1); hedge(-7, 12, 7, 12, 1.7, .9); tree(-2.6, 10, 4.2); tree(3.4, 15, 5)
    flowers(-4, 7.4, 4, 8.4, 60); 
    for i in range(3): cyl(-3.2 + i * .0, 6.0, 0, .2, .32, mat('#c96b3c', .9), r2=.26) if i == 0 else None
    bush(-3.2, 6.0, .35, '#6fae4c', 5)
    light_day(sun=(47, 0, -76), power=5.6, sky='#6fc0f2', sky2='#eef8ff', ambient=.52, warm='#ffe8b8', soft=1.0)
    area(-X + .3, -.6, 1.6, 1.5, 70, '#fff0d0', rot=(0, -84, 0)); area(-.4, YB - .3, 1.4, 1.9, 46, '#fff6e2', rot=(-84, 0, 0)); area(.3, -3.6, 2.3, 3.6, 105, '#fff4e0', rot=(64, 0, 0)); area(0, 0, .9, 3.4, 22, '#fff0d4', rot=(180, 0, 0))
    AN.update({'mitte': (0, -.1, .03), 'emil': (0, 1.1, 0), 'du': (.62, 1.05, 0), 'kuchen': (tx - .3, ty, .9), 'tisch': (tx, ty - .85, 0), 'decke': (.05, -.35, H - .005), 'tuer': (.1, YB - .2, 0)})
    for i in range(14):                          # Plaetze im Kreis: 1 vorn rechts der Mitte, dann gegen den Uhrzeiger; vorn bleibt eine Luecke fuer die Kamera
        a = math.radians(-60 + i * 300 / 13); AN['kind%d' % (i + 1)] = (math.cos(a) * 1.45, -.1 + math.sin(a) * 1.34, .02)
    EX = -.02


# ================================================================ n: Nachbars Dachfenster
def dachfenster():
    """Gaube mit offenem Fenster; z 0 = Boden der Dachkammer, Fensterbank z .92. Dach mit echten Biberschwaenzen."""
    global EX
    WI, GB, GY, FZ0, FZ1 = 40, 1.05, -.75, .92, 2.02       # Dachneigung, halbe Gaubenbreite, Vorderseite, Fenster
    t = math.tan(math.radians(WI)); FL = lambda y: (y - GY) * t + .42                         # Dachflaeche: Hoehe ueber y
    N = Netz(); zs = [mat(tint(c, k), .8, noise=.15, noise_scale=9) for c in ('#c4603f', '#b9553a', '#cf7048') for k in (.88, .97, 1.05)]
    XL, XR, YA, YE = 7.5, 4.4, GY - 2.6, GY + 3.7
    nx, ny = int((XL + XR) / .185), int((YE - YA) / .2)
    for j in range(ny):
        for i in range(nx):
            x, y = -XL + (i + (.5 if j % 2 else 0)) * .185, YA + j * .2
            if abs(x) < GB + .05 and y > GY - .05 and FL(y) < 2.55 - 0: continue
            m, k = R0.choice(zs), R0.uniform(-.006, .008); y1, z0, z1 = y + .26, FL(y) + .034 + k, FL(y + .26) + .006
            P = [(-.088, .05), (-.05, .012), (0, 0), (.05, .012), (.088, .05), (.088, .26), (-.088, .26)]
            V = [(x + a, y + b, z0 + (z1 - z0) * b / .26) for a, b in P]; W = [(a, b, c - .02) for a, b, c in V]; n = 7
            N.netz(V + W, [tuple(range(n))] + [(q, n + q, n + (q + 1) % n, (q + 1) % n) for q in range(5)], m)
    N.fertig()
    flaechen([[(a, c, FL(c) - .02), (b, c, FL(c) - .02), (b, d, FL(d) - .02), (a, d, FL(d) - .02)] for a, b, c, d in ((-XL, -GB, YA, YE), (GB, XR, YA, YE), (-GB, GB, YA, GY), (-GB, GB, GY + 2.5, YE))], mat('#6b3a2a', .9))
    for i in range(30): cyl(-XL + .2 + i * .4, YE + .06, 0, .11, .43, mat(R0.choice(('#b9553a', '#c4603f', '#ad5036')), .8, noise=.15), rot=(0, 90, 0), seg=20).location.z = FL(YE) + .06
    flaechen([[(-XL, YE, FL(YE)), (XR, YE, FL(YE)), (XR, YE + 5, FL(YE) - 4), (-XL, YE + 5, FL(YE) - 4)]], mat('#b9553a', .9))
    prism([(YA, FL(YA) + .07), (YE, FL(YE) + .07), (YE, FL(YE) - .16), (YA, FL(YA) - .16)][::-1], .06, mat('#fffaf0', .6), (XR + .05, 0, 0), (0, 0, 90)); flaechen([[(XR, YA, FL(YA)), (XR, YE, FL(YE)), (XR, YE, -8), (XR, YA, -8)]], mat('#f0e2c4', .9))
    # Dachrinne vorn, Schneefang, Moos
    tube([(-XL, YA - .06, FL(YA) - .06), (XR, YA - .06, FL(YA) - .06)], .075, mat('#9aa7ad', .45, .6))
    N = Netz(True); mo = [mat(c, .95) for c in ('#7f9a4a', '#94a857', '#6b8740')]
    for i in range(260): x = R0.choice((-1, 1)) * R0.uniform(GB + .1, 4.2); y = YA + R0.randrange(ny) * .2 + .03 + R0.gauss(0, .015); N.kugel(x, y, FL(y) + .04, R0.uniform(.012, .035), R0.choice(mo), (1.5, 1, .5))
    N.fertig()
    # Gaube: Holzschalung, Satteldaechlein
    hz, f = mat('#f0e2c4', .75, noise=.06, noise_scale=3), mat('#fffaf0', .5)
    FB = .62
    for a, b, z0, z1 in ((-GB, -FB, .28, 2.3), (FB, GB, .28, 2.3), (-FB, FB, .28, FZ0), (-FB, FB, FZ1, 2.3)):
        n = max(1, round((b - a) / .15)); [box(a + (i + .5) * (b - a) / n, GY + .06, z0, (b - a) / n - .008, .1, z1 - z0, mat(tint('#f0e2c4', R0.choice([.95, .98, 1, 1.02])), .75, noise=.05), .005) for i in range(n)]
    prism([(-GB, 0), (GB, 0), (0, .8)], .1, hz, (0, GY + .06, 2.3))
    for s in (-1, 1): prism([(0, 0), (2.6, 2.6 * t), (0, 2.6 * t)], .08, mat('#e2d2b0', .8, noise=.06), (s * (GB - .04), GY + .02, FL(GY) - .1), (0, 0, 90)).location.y = GY + .02
    cyl(0, GY + .0, 2.5, .13, .02, f, rot=(90, 0, 0)).location = (0, GY - .0, 2.62); cyl(0, 0, 0, .1, .02, mat('#7fa6b8', .15), rot=(90, 0, 0)).location = (0, GY - .006, 2.62)
    N = Netz(); w2 = math.atan2(.8, GB); L_ = math.hypot(GB, .8) + .22
    for s in (-1, 1):
        for j in range(8):
            for i in range(20):
                y, d = GY - .22 + (i + (.5 if j % 2 else 0)) * .185, L_ - j * .2; q = lambda e, dy, h: (s * (e * math.cos(w2) + h * math.sin(w2)), y + dy, 3.16 - e * math.sin(w2) + h * math.cos(w2)); P = [(-.088, .05), (-.05, .012), (0, 0), (.05, .012), (.088, .05), (.088, .26), (-.088, .26)]
                if d < .15: continue
                m = R0.choice(zs); V = [q(d - b, a, .055 - b * .1) for a, b in P]; W = [q(d - b, a, .035 - b * .1) for a, b in P]; N.netz(V + W, [tuple(range(7)) if s < 0 else tuple(range(6, -1, -1))] + [(k, 7 + k, 7 + (k + 1) % 7, (k + 1) % 7) for k in range(5)], m)
    N.fertig()
    for s in (-1, 1): prism([(0, .86), (s * (GB + .2), .86 - .8 / GB * (GB + .2)), (s * (GB + .2), .74 - .8 / GB * (GB + .2)), (0, .74)][::s], .05, f, (0, GY - .2, 2.3), bevel=.005)
    for i in range(9): cyl(0, 0, 0, .085, .4, mat('#b9553a', .8, noise=.15), rot=(90, 0, 0), seg=18).location = (0, GY - .02 + i * .38, 3.2)
    # Blech am Fuss der Gaube
    box(0, GY - .05, .2, 2 * GB + .2, .2, .1, mat('#8fa0a6', .5, .5), .02)
    # Fenster offen, Fluegel nach innen; Blumenkasten
    for x in (-FB, FB): box(x, GY - .01, FZ0 - .05, .09, .1, FZ1 - FZ0 + .1, f, .012)
    for z in (FZ0 - .06, FZ1 - .02): box(0, GY - .01, z, 2 * FB + .09, .1, .08, f, .012)
    box(0, GY - .1, FZ0 - .08, 2 * FB + .3, .26, .045, f, .014)
    def fl():
        for x in (.03, .55): box(x, 0, 0, .06, .045, 1.06, f, .008)
        for z in (0, .52, 1.0): box(.29, 0, z, .56, .045, .055, f, .008)
        box(.29, 0, .05, .48, .008, .96, mat('#cfe6f0', .06, alpha=.22), 0)
    bau(fl, -FB + .04, GY + .1, FZ0 + .02, 78); bau(fl, FB - .04, GY + .1, FZ0 + .02, 102)
    def kasten():
        box(0, 0, 0, 1.2, .2, .17, mat('#6f9b86', .7, noise=.1), .015); N = Netz(True); lm = [mat(c, .85) for c in ('#5f9a48', '#4c8a3e', '#7fb25a')]; rc = [(mat(c, .85), mat(tint(c, .82), .85)) for c in ('#e2483c', '#f0705c', '#fff1e4', '#e2483c')]
        for i in range(230): x = R0.uniform(-.6, .6); h = R0.uniform(-.22, .14); N.kugel(x, -.05 - (.1 if h < 0 else 0) + R0.uniform(-.07, .05), .17 + h, .04, R0.choice(lm), (R0.uniform(.5, 1), .35, R0.uniform(.5, 1)))
        for i in range(34): x = -.57 + i * .0345; h = R0.uniform(-.16, .15); rose(N, Vector((x, -.11 - (.07 if h < 0 else 0), .19 + h)), Vector((R0.uniform(-.4, .4), -1, R0.uniform(0, .8))), R0.uniform(.026, .042), *R0.choice(rc))
        N.fertig()
    bau(kasten, 0, GY - .22, FZ0 - .27)
    # Dachkammer dahinter: warm, Schraege, Bild, Lampe, Regal
    iw = mat('#f0cf9c', .9, noise=.06)
    box(0, 2.3, 0, 4.2, .1, 2.6, iw, 0); box(0, .8, -.06, 4.2, 3, .06, mat('#a8713f', .6, wood=True), 0)
    for s in (-1, 1): box(s * .97, .85, 0, .06, 2.9, 2.32, iw, 0)
    box(0, .8, 2.32, 1.9, 2.6, .05, mat('#f3d9b0', .9), 0)
    picture(-.42, 2.24, 1.35, .42, .5, '#9fcfe0', '#f7e2a4', frame='#8a5a34'); box(.55, 2.05, 0, .7, .36, 1.05, mat(HOLZ, .5, wood=True), .015); [box(.3 + i * .055, 2.02, 1.05, .045, .17, .2 + .03 * (i % 3), mat(('#c0483c', '#f0c04a', '#4f8f98', '#7a5aa8')[i % 4], .7), .005) for i in range(6)]
    cyl(.8, 2.0, 1.05, .06, .02, '#8a5a34'); cyl(.8, 2.0, 1.07, .012, .2, '#c9973f'); cyl(.8, 2.0, 1.24, .13, .15, mat('#ffe2a4', .6, emit=1.1), r2=.08)
    for s in (-1, 1): vorhang(min(s * FB, s * .40), max(s * FB, s * .40), FZ0 - .02, FZ1, GY + .16, '#f6e7c4', 4, .025, .45, s)
    # Schornstein mit Storchenkorb leer, Antenne, Wetterhahn
    cx, cy = 2.9, 1.9; box(cx, cy, FL(cy) - .6, .75, .6, 2.1, mat('#a8573f', .9, noise=.2, noise_scale=12, bump=.4), .01); N = Netz(); fm = mat('#d8c4a8', .95)
    for k in range(15): z = FL(cy) - .4 + k * .125; N.quader(cx, cy, z, .756, .606, .012, fm); [N.quader(cx - .3 + (i + (.5 if k % 2 else 0)) * .25, cy, z, .012, .606, .125, fm) for i in range(3)]
    N.fertig(); box(cx, cy, FL(cy) + 1.5, .86, .71, .09, mat('#b9b0a2', .9, noise=.1), .015); [cyl(cx + s * .18, cy, FL(cy) + 1.59, .1, .24, mat('#b9553a', .8), r2=.085) for s in (-1, 1)]
    ax, ay = -3.4, 2.3; tube([(ax, ay, FL(ay) - .1), (ax, ay, FL(ay) + 1.9)], .02, STAHL); tube([(ax - .5, ay, FL(ay) + 1.75), (ax + .5, ay, FL(ay) + 1.75)], .012, STAHL); [tube([(ax - .45 + i * .15, ay - .28 + .02 * i, FL(ay) + 1.75), (ax - .45 + i * .15, ay + .28 - .02 * i, FL(ay) + 1.75)], .008, STAHL) for i in range(7)]
    # zweites Dachfenster, liegend, links
    def liegend(): box(0, 0, 0, .8, 1.0, .07, mat('#7f8a90', .5, .4), .012); box(0, 0, .055, .66, .86, .02, mat('#9fd0ea', .08, .3), .004)
    bau(liegend, -3.0, GY + 1.2, FL(GY + 1.2) + .05, 0, 1, (WI, 0))
    # ferne Daecher, Baumkronen, Huegel, Wolken
    for x, y, z, w, c, d, r in ((-15, 22, -7, 8, '#f0d9ac', '#b4553a', 0), (-5, 27, -7.5, 8, '#dfe6ea', '#8f4a3c', 0), (6, 24, -7.4, 7.5, '#f2c6a6', '#c0633f', 0), (16, 28, -7, 8, '#dbe4c4', '#a8503c', 0), (-26, 32, -7.5, 8, '#e8c8b0', '#8f4a3c', 0), (27, 34, -7.5, 8, '#f0d9ac', '#b4553a', 0), (13, 15, -8.2, 7, '#dfe6ea', '#a8503c', 0), (21, 20, -8, 8, '#f2c6a6', '#8f4a3c', 0), (34, 26, -7.5, 8, '#dbe4c4', '#c0633f', 0)):
        [setattr(o, 'location', o.location + Vector((0, 0, z + 2.2))) for o in neu(lambda: house(x, y, w, 7, 5.4, c, d, r))]
    for x, y, h in ((-10, 17, 5.5), (10.5, 18, 6), (1, 21, 5), (21, 22, 6), (-20, 24, 6.5)): [setattr(o, 'location', o.location + Vector((0, 0, -4.2))) for o in neu(lambda: tree(x, y, h, '#6fa648', s=1.6))]
    terrain(320, 250, mat('#93b86a', .95, noise=.3, noise_scale=.4), 0, 110, -7, 7, .02, 90)
    for i, (x, y, z, s) in enumerate(((-14, 40, 11.5, 2.2), (9, 48, 15, 2.8), (22, 44, 10, 1.9), (-30, 52, 16, 2.8))): cloud(x, y, z, s)
    light_day(sun=(55, 0, -48), power=3.5, sky='#4fa9ee', sky2='#e9f4ff', ambient=.6, warm='#ffe6b8', soft=1.2)
    area(-1.5, -4.5, 3.2, 3.0, 90, '#fff0d8', rot=(62, 0, -15)); point(0, .5, 2.05, 40, '#ffd9a8', .2)
    AN.update({'nachbarin': (0, GY + .42, 0), 'bank': (0, GY - .08, FZ0), 'fenster': (0, GY, 1.5)}); EX = -.04


# ================================================================ d: DUs Zimmer nachts
def nachtzimmer():
    """Raum x -3..3, y -2.6..2.4, Decke 2.75. Fenster links in der Rueckwand, Bett rechts davon laengs an der Rueckwand, darueber freie Wand fuer den Zeigerschatten."""
    global EX
    X, YB, H = 3.0, 2.4, 2.75
    wa, un, f = mat('#7fb4da', .93, noise=.06, noise_scale=1.5, bump=.1), mat('#3f74b0', .8, noise=.06), mat('#f3ecdc', .55)
    FA, FE, Z0, Z1 = -.35, 1.05, .98, 2.2
    dielen(-X, X, -3.4, YB, '#c08a56', .17, 0, .45)
    box(0, YB + .1, 0, 2 * X + .4, .2, H, wa, 0); wand(-3.7, YB, -X, H, wa, [(FA, FE, Z0, Z1)], t=-.2, achse='y'); box(X + .1, -.5, 0, .2, 6.4, H, wa, 0)
    for s in (-1, 1): box(s * (X - .012), -.5, 0, .024, 6.2, .86, un, 0); box(s * (X - .03), -.5, .86, .06, 6.2, .05, f, .01); box(s * (X - .025), -.5, 0, .05, 6.2, .13, f, .01)
    box(0, YB - .012, 0, 2 * X, .024, .86, un, 0); box(0, YB - .03, .86, 2 * X, .06, .05, f, .01); box(0, YB - .025, 0, 2 * X, .05, .13, f, .01)
    box(0, -.5, H, 2 * X + .4, 6.4, .12, mat('#dbe4ec', .95), 0); box(0, YB - .035, H - .09, 2 * X, .07, .09, f, .02); [box(s * (X - .035), -.5, H - .09, .07, 6.2, .09, f, .02) for s in (-1, 1)]
    def fenster():
        fensterrahmen(-.7, .7, Z0, Z1, 0, '#f3ecdc')
        for s, a, b in ((-1, -1.14, -.70), (1, .70, 1.14)): vorhang(a, b, .75, 2.42, -.14, '#e2a83e', 6, .035)
        tube([(-1.25, -.14, 2.44), (1.25, -.14, 2.44)], .017, mat('#a8713f', .5))
    bau(fenster, -X, (FA + FE) / 2, 0, 90)
    KZ['dots'](-2.9, -1.0, 1.05, H - .15, .3, YB - .003, '#cfe4f2', .024, True)       # Sterntapete nur links, rechts bleibt die Wand ruhig
    bau(KZ['bett'], 1.02, YB - .54)
    # zerwuehlte Decke am Fussende, Teddy sitzt am Kopfteil
    bau(KZ['regal'], X - .2, -.75, 0, -90); bau(lambda: KZ['schreibtisch'](True), -2.62, .35, 0, 90); picture(-1.95, YB, 1.35, .56, .72, '#26356f', '#ffd98a', frame='#d99a52')
    def nacht_():
        h = mat('#d99a52', .6, wood=True); box(0, 0, 0, .42, .38, .46, h, .015); box(0, 0, .46, .46, .42, .03, h, .01); box(0, -.195, .25, .34, .02, .16, mat('#ecc07e', .6, wood=True), .01); ball(0, -.215, .33, .018, mat('#3f7fd1', .4), sub=3)
        box(-.09, .02, .49, .18, .07, .11, mat('#c94a3c', .45), .025); box(-.09, -.017, .505, .14, .006, .075, mat('#20304a', .4), .002); [box(-.14 + i * .034 + (.008 if i > 1 else 0), -.022, .52, .02, .003, .045, mat('#9fe8c0', emit=1.6), .002) for i in range(4)]
        cyl(.1, .0, .49, .035, .1, mat('#cfe6f0', .1, alpha=.4), r2=.04); box(.08, -.12, .49, .15, .1, .02, mat('#5b8fd0', .8), .004, 12)
    bau(nacht_, -.35, YB - .28)
    rug(-.2, -.35, 1.45, .85, '#c9663f', '#e9d9b4')
    KZ['football'](1.55, .35, .115); 
    for s in (0, 1): bau(lambda: eb.schuh('#d63c30'), .35 + s * .17, .95 + s * .05, 0, 70 + s * 22)
    # ueber dem Stuhl haengt eine Hose, kleines Regalbrett links
    KZ['poster'](X - .02, 0, 1.4, .01, .01, '#26356f', pins=False)
    bau(lambda: (KZ['poster'](0, 0, 0, .6, .82, '#26356f'), KZ['rocket'](0, -.03, .2, 1.25, flat=.12)), -X + .004, -1.75, 1.35, 90)
    # Himmel mit Mond (links oben im Fenster), Daecher der Strasse
    himmel([(0, '#5f7fd0'), (.18, '#3b55b0'), (.5, '#243a8c'), (1, '#182a70')], .5)
    c0 = Vector((1.05, -2.8, 1.4)); m = c0 + (Vector((-X, .30, 1.93)) - c0).normalized() * 60
    ball(*m, 3.1, mat('#fff4d2', emit=1.5)); licht_egal([ball(*(m + Vector((0, 3, 0))), 3.1 * k, mat('#cfdcff', emit=.55, alpha=a)) for k, a in ((1.25, .22), (1.6, .12))])
    N = Netz(); st = mat('#ffffff', emit=1.6); R9 = random.Random(4)
    for i in range(130): a, e = R9.uniform(1.6, 3.6), R9.uniform(.03, .6); N.kugel(math.cos(a) * math.cos(e) * 120, math.sin(a) * math.cos(e) * 120, math.sin(e) * 120, R9.uniform(.08, .22), st)
    N.fertig()
    for x, y in ((-22, 12), (-20, 20), (-23, 28)): [setattr(o, 'location', o.location + Vector((0, 0, -6))) for o in neu(lambda: house(x, y, 6, 6, 5.2, '#8a93b8', '#4a3f66', 90, 2, 3, lit=.25))]
    tree(-13, 18.5, 3.0, '#3f6a5a')
    # Mondlicht: von links durch das Fenster auf Bett und Wand; dazu ein kuehler Raumton, warm nur der Tuerspalt
    bl._sun([math.degrees(q) for q in Vector((.80, .42, -.14)).to_track_quat('-Z', 'Y').to_euler()], 5.2, '#c4d4ff', .9)
    area(-X + .25, .35, 1.6, 1.2, 26, '#a4bcff', rot=(0, -78, 0)); area(-1.0, -2.8, 2.2, 2.4, 20, '#8ea6f0', rot=(62, 0, -20)); area(.4, -.2, .5, 2.6, 5, '#7f98ea', rot=(180, 0, 0)); area(2.7, -2.6, 1.0, .5, 9, '#ffb871', rot=(80, 0, 20))
    AN.update({'du': (.2, YB - .54, .62), 'kissen': (.26, YB - .54, .62), 'schatten': (.75, YB - .004, 1.4), 'bettkante': (.9, YB - 1.25, 0), 'mitte': (-.2, -.35, 0), 'fenster': (-X, .35, 1.6)}); EX = .22


# ================================================================ k, K: Kindergarten (Raum, Fenster, Regenbogen und Regal aus sets/kindergarten.py)
def kita():
    """Raum x -4.2..4.2, y -2.8..2.8, Decke 3.1. Mitteltisch (0, .1), 1.5 x .8, Platte .5; zwei Tische dahinter an den Seiten."""
    global EX
    s = quelle('kindergarten', [('reset(5)', 'random.seed(5)'), (re.compile(r"note\(nx, Y - \.02.*"), 'pass'), (re.compile(r"note\(px - \.04.*"), '')], bis='# --- Teppich mit bunten Segmenten')
    a, b = s.index('# --- Instrumente hinten Mitte ---'), s.index('# --- links: Bauklotzturm'); s = s[:a] + s[b:]
    a, b = s.index('# --- rechts: niedriger Tisch'), s.index('plant(3.85, 2.3'); s = s[:a] + s[b:]
    s = s.replace("wall='#ffd27a', floor='#e3a968', wall2='#3fb0a4'", "wall='#fbdb98', floor='#d9a468', wall2='#5aa99c'")
    g = {'__name__': 'kita'}; exec(compile(s, 'kindergarten.py', 'exec'), g)
    st, bild, HZ, BU = g['stuhl'], g['zeichnung'], mat('#d9a662', .55, wood=True, noise=.18), ['#e8553f', '#f2b03a', '#4a9f6c', '#4189c8', '#8e64c0', '#ef86a4']
    kaputt = VIEW == 'K'

    def platte(w, d, c, z=.47, kante='#f7efdc'):
        box(0, 0, z, w, d, .03, mat(c, .5, noise=.04), .012); box(0, 0, z - .006, w - .02, d - .02, .012, mat(kante, .6), .003)

    def beine(xs, ys, h=.465):
        for x in xs:
            for y in ys: cyl(x, y, 0, .026, h, HZ, bevel=.004); cyl(x, y, 0, .03, .02, '#5a4a44')

    def stifte(x, y, n=6, z=.501):
        for i in range(n): a = R0.uniform(0, 180); o = cyl(0, 0, 0, .0085, .12, mat(BU[i % 6], .6), rot=(90, 0, a), seg=10); o.location = (x + R0.uniform(-.13, .13), y + R0.uniform(-.07, .07), z + .008); q = math.radians(a); v = o.location; cyl(0, 0, 0, .0085, .02, mat('#f0d9b0', .8), r2=.002, rot=(90, 0, a), seg=10).location = (v.x + math.sin(q) * .07, v.y - math.cos(q) * .07, v.z)

    def becher(x, y, z=.5, c='#f2b03a'):
        cyl(x, y, z, .04, .09, mat(c, .5), r2=.046, bevel=.004)
        for i in range(6): cyl(x + (i % 3 - 1) * .016, y + (i // 3 - .5) * .02, z + .03, .0075, .13, mat(BU[i], .6), rot=(R0.uniform(-10, 10), R0.uniform(-10, 10), 0), seg=8)

    def blatt(x, y, r, c, n, z=.501):              # gemaltes Blatt, liegt flach: Kringel und Sonne in Wachsstift
        box(x, y, z, .27, .2, .003, mat('#fffaf0', .95), 0, r); w = math.radians(r); P = lambda u, v: (x + u * math.cos(w) - v * math.sin(w), y + u * math.sin(w) + v * math.cos(w), z + .004); m = mat(c, .9)
        if n == 0: tube([P(.03 * math.cos(t) * (1 + .0 * t), .035 * math.sin(t)) for t in [i / 16 * 6.283 for i in range(16)]], .003, m, True); [tube([P(.045 * math.cos(t), .05 * math.sin(t)), P(.065 * math.cos(t), .075 * math.sin(t))], .0025, m) for t in [i * .785 for i in range(8)]]
        elif n == 1: tube([P(-.1 + i * .01, .02 + .03 * math.sin(i * 1.1)) for i in range(21)], .003, m); tube([P(-.1 + i * .01, -.04 + .02 * math.sin(i * .8)) for i in range(21)], .003, mat('#4a9f6c', .9))
        else: tube([P(-.06, -.06), P(-.06, .02), P(0, .07), P(.06, .02), P(.06, -.06)], .003, m, True); tube([P(-.015, -.06), P(-.015, -.01), P(.02, -.01), P(.02, -.06)], .0025, m)
    # Mitteltisch
    if not kaputt:
        bau(lambda: (platte(1.5, .8, '#f3c65a'), beine((-.66, .66), (-.31, .31)), blatt(-.5, .16, 14, '#4189c8', 1), stifte(-.42, -.16, 5), becher(.52, .2), stifte(.5, -.12, 5), blatt(.52, -.22, -12, '#e8553f', 2)), 0, .1)
    else:                                        # in der Mitte durchgebrochen: beide Haelften kippen nach innen, Bruch splittert, alles rutscht hinein
        wn = 31
        for q in (-1, 1):
            def h_():
                n = 12; Z = [0 if i in (0, n) else R0.uniform(-.045, .05) for i in range(n + 1)]
                P = [(0 + Z[i], -.4 + .8 * i / n) for i in range(n + 1)] + [(.75, .4), (.75, -.4)]
                for z, c, d, e in ((.004, '#f3c65a', .014, 0), (-.022, '#e0b277', .026, .02)):
                    o = prism([(q * (x - (e if k <= n else 0) * R0.uniform(.4, 1.6)), y) for k, (x, y) in enumerate(P)][::q], d, mat(c, .5 if d < .02 else .85, noise=.05, wood=d > .02), (0, 0, z), (90, 0, 0))
                for y in (-.31, .31): o = cyl(q * .66, y, -.47, .026, .455, HZ, bevel=.004)
                for i in range(7): prism([(0, 0), (-.05 - R0.random() * .06, .006), (0, .012)], .02, mat('#e8c08a', .9, wood=True), (q * .03, -.34 + i * .11, -.02), (0, 0, 0 if q > 0 else 180))
            bau(h_, q * .075, .1, .075, 0, 1, (0, -q * wn))
        spreu(0, .06, .42, .42, 44, ('#e8c08a', '#d9a662', '#f3c65a'), .002, (.012, .045), .02)
        blatt(-.36, .3, 40, '#4189c8', 1, .004); blatt(.5, -.52, -30, '#e8553f', 2, .004); bau(lambda: becher(0, 0, 0), .34, -.36, .05, 0, 1, (0, 88)); [stifte(x, y, 4, .003) for x, y in ((.5, -.3), (-.42, -.42), (.15, -.6), (-.6, .55))]
    P_ = ((-.42, .82, 4, '#4189c8'), (.42, .84, -6, '#e8553f'), (-1.12, .12, 86, '#4a9f6c'), (1.14, .05, -84, '#8e64c0')) if not kaputt else ((-.62, 1.02, 14, '#4189c8'), (.6, 1.06, -16, '#e8553f'), (-1.42, .15, 74, '#4a9f6c'), (1.42, .0, -98, '#8e64c0'))
    for x, y, r, c in P_: st(x, y, c, r)
    # zwei runde Tische hinten an den Seiten, einer vorn angeschnitten
    def rund(c, k):
        cyl(0, 0, .47, .5, .032, mat(c, .5, noise=.04), bevel=.012, seg=56); beine((-.3, .3), (-.3, .3)); blatt(-.15, -.12, 20, BU[k], k % 3); blatt(.2, .1, -35, BU[(k + 2) % 6], (k + 1) % 3); stifte(.05, -.28, 5); becher(-.12, .24, .5, BU[(k + 3) % 6])
    for x, y, c, k in ((-2.55, .62, '#8cc4b8', 0), (2.6, .55, '#f0a58e', 3), (-2.75, -1.55, '#a9c98a', 4), (2.85, -1.6, '#9fc0e0', 1)):
        bau(lambda: rund(c, k), x, y, 0, R0.uniform(0, 90))
        for i in range(4): a = i * 1.57 + (.5 if y > 0 else .9); (y > 0 or math.sin(a) > -.5) and st(x + math.cos(a) * .78, y + math.sin(a) * .78, BU[(i + k) % 6], math.degrees(a) - 90 + R0.uniform(-12, 12))
    # Teppich nur hinten in der Leseecke, noch mehr Bilder in Augenhoehe der Kinder
    cyl(.05, 1.95, 0, 1, .014, mat('#d9695a', 1, noise=.15, noise_scale=30, bump=.6), seg=64).scale = (1.15, .55, 1); cyl(.05, 1.95, 0, 1, .017, mat('#f4e2b8', 1, noise=.12, noise_scale=30, bump=.6), seg=64).scale = (.98, .44, 1)
    for x, c in ((-.4, '#4189c8'), (.45, '#f2b03a')): ball(x, 2.05, .16, .26, mat(c, .95, noise=.08, noise_scale=20), scale=(1.1, 1, .62), lumpy=.06)
    for i, (a, x, z) in enumerate((('sonne', -.95, .78), ('boot', -.35, .8), ('haus', .28, .78))): bild(x, 2.77, z, .44, .36, a, ['#fff6e0', '#dff1ff', '#ffe9ef'][i], (3, -4, 2)[i])
    bild(-1.55, 2.8, 1.55, .46, .56, 'blume', '#eaf8dc', -4)
    for i in range(6):                            # Haken mit Turnbeuteln links an der Wand
        y = -1.6 + i * .36; box(-4.17, y, 1.12, .03, .3, .05, HZ, .008) if i % 2 == 0 else None; ball(-4.13, y, 1.12, .018, STAHL, sub=2); ball(-4.08, y, .82, .13, mat(BU[i], .95, noise=.1, noise_scale=20), scale=(.55, .9, 1.25), lumpy=.12); tube([(-4.12, y, 1.12), (-4.08, y - .04, .96)], .005, WEISS); tube([(-4.12, y, 1.12), (-4.08, y + .04, .96)], .005, WEISS)
    light_day(sun=(52, 0, -48), power=3.3, sky='#8ed0ff', sky2='#fff4e2', ambient=.5, warm='#ffe6b6', soft=1.6)
    area(-2.7, 2.45, 1.8, 1.5, 34, '#fff3d8', rot=(-70, 0, 0)); area(.3, -3.4, 2.6, 3.6, 70, '#fff0da', rot=(62, 0, 0)); area(0, .3, 2.9, 3, 26, '#fff1d8')
    AN.update({'tisch': (0, .1, .5 if not kaputt else .12), 'blatt': (0, .06, .505 if not kaputt else .1), 'kind': (.02, -.68, 0), 'erzieherin': (1.55, 1.35, 0), 'kind_l': (-1.5, -.35, 0), 'kind_r': (1.55, -.45, 0), 'strauss': (-1.6, 1.5, 2.0), 'fenster': (-2.75, 2.7, 1.7)}); EX = -.04


# ================================================================ Kuechen aus sets/kueche.py: w, W (eure, hell gruenweiss) und s (Schnitt, andere Familie, blau)
def kueche_bauen(farben, y0=-3.42, boden=None, ohne_kuehl=False, rueckwand_zu=True):
    """Raum, Zeile, Herd, Kuehlschrank der alten Kueche in neuen Farben, ohne Tuer, Tisch und Lampe. Gibt den Namensraum zurueck."""
    s = quelle('kueche', [('reset(11)', 'random.seed(11)')], bis='# ---------- Lampe ----------')
    a, b = s.index('# ---------- Tuer + heller Flur dahinter'), s.index('# Wand rechts, Uhr ueber der Tuer?'); s = s[:a] + s[b:]
    a, b = s.index('# Wand rechts, Uhr ueber der Tuer?'), s.index('# rechte Wand: Hakenleiste'); s = s[:a] + s[b:]
    s = s.replace(', (DX - DW / 2, DX + DW / 2, 0, DH)])', '])')
    s = s.replace("box(1.24, YB - .012, 0, .2, .024, .13, '#fff3dc', .01)", '').replace('box(2.98, YB - .012, 0, 1.04, .024, .13,', 'box(2.32, YB - .012, 0, 2.36, .024, .13,')
    a, b = s.index('# Draussen vor dem Fenster'), s.index('# Kacheln\n'); s = s[:a] + s[b:]
    t, ym = 2.6 - y0, (2.6 + y0) / 2
    s = s.replace('box(s * 3.6, -.6, 0, .2, 6.4, H, WALL, 0)', 'box(s * 3.6, %f, 0, .2, %f, H, WALL, 0)' % (ym, t)).replace("box(s * 3.485, -.6, 0, .03, 6.2, .13, '#fff3dc', .01)", "box(s * 3.485, %f, 0, .03, %f, .13, '#fff3dc', .01)" % (ym, t - .1))
    s = s.replace("box(0, -.6, H, 7.4, 6.6, .1, mat('#fbe6bd'), 0)", "box(0, %f, H, 7.4, %f, .1, mat('#f7f1e2', .95, noise=.05), 0)" % (ym, t))
    if boden: s = s.replace("tilefloor(-3.6, 3.6, -3.42, 2.52, .36, '#f6dcae', '#dd8a5c')", 'BODEN()')
    if ohne_kuehl:
        a, b = s.index('# Kuehlschrank links mit Zetteln'), s.index('# rechte Wand: Hakenleiste'); s = s[:a] + s[b:]
    else:
        a, b = s.index("for i, (ch, c) in enumerate(zip('KIND'"), s.index('box(-3.12, 2.15, 1.92'); s = s[:a] + s[b:]
    for k, v in farben: assert k in s, k; s = s.replace(k, v)
    g = {'__name__': 'kueche', 'BODEN': boden}; exec(compile(s, 'kueche.py', 'exec'), g)
    return g


def garten_vorm_fenster():
    terrain(40, 24, mat('#84b85a', .95, noise=.3), 0, 15, -.35); hedge(-6, 9.5, 6, 9.5, 1.3, .7); tree(-1.9, 8.6, 3.6); tree(2.6, 13, 4.6)


def werkstatt_tisch():
    """Eigener Tisch, 1.7 x .85, Platte z .75, Beine unten auf 0: alte Holzplatte mit Kratzern, Leimtropfen und Ringen."""
    for j in range(5): box(0, -.34 + j * .17, .71, 1.7, .167, .045, mat(tint('#b57a45', (.95, 1.03, .98, 1.05, .93)[j]), .45, wood=True, noise=.22, bump=.14), .008)
    h = mat('#9a6236', .5, wood=True, noise=.2)
    for y in (-.36, .36): box(0, y, .6, 1.5, .03, .11, h, .006)
    for x in (-.76, .76): box(x, 0, .6, .03, .7, .11, h, .006)
    for x in (-.77, .77):
        for y in (-.36, .36): box(x, y, .38, .08, .08, .33, h, .012); cyl(x, y, 0, .024, .39, h, r2=.036, bevel=.003); ball(x, y, .385, .043, h, scale=(1, 1, .5), sub=3)
    r = mat('#8a552e', .5)
    for x, y, q in ((-.52, .12, .045), (.38, -.2, .042)): tube([(x + math.cos(a / 24 * 6.283) * q, y + math.sin(a / 24 * 6.283) * q, .7545) for a in range(24)], .0022, r, True)
    for x, y, q, w in ((.1, .2, .2, 20), (-.2, -.25, .14, -12), (.55, .1, .11, 50), (-.62, -.2, .09, 80)): box(x, y, .7545, q, .003, .0012, mat('#dcae7c', .8), 0, w)


TISCH = []


def tisch_png():
    """Nur den Tisch rechnen, freigestellt mit Alpha, Kamera = Anfang von tot_w: ep20-geschenke/platten/tisch.png (1920 x 1080)."""
    from PIL import Image
    sc = bpy.context.scene; p = os.path.join(ROOT, 'ep20-geschenke', 'platten', 'tisch.png'); os.makedirs(os.path.dirname(p), exist_ok=True)
    for o in sc.objects:
        if o.type != 'LIGHT' and o not in TISCH: o.visible_camera = False
    camera((.15, -3.35, 1.42), (.3, 1.0, 1.32), 20); r = sc.render
    r.film_transparent, r.resolution_x, r.resolution_y, r.filepath = True, 1920, 1080, p
    r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA'; r.image_settings.color_depth, r.image_settings.compression = '8', 100; sc.cycles.samples = 24; sc.view_settings.exposure = EX
    bpy.ops.render.render(write_still=True)
    import numpy as np
    A = np.array(Image.open(p).convert('RGBA')); A[A[..., 3] == 0] = 0; A[..., :3] = np.clip((A[..., :3].astype(int) + 1) // 3 * 3, 0, 255); Image.fromarray(A).save(p, optimize=True)      # Farbstufen zu 3: unsichtbar, spart ein Drittel
    print('TISCH', os.path.getsize(p), flush=True)


def kueche_w():
    """Unsere Kueche: Farben wie hinter dem Durchgang in e20_flur. Raum x -3.5..3.5, y -3.42..2.5, Decke 2.85. Tisch (.35, -.15)."""
    global EX
    WX_ = .1
    g = kueche_bauen([("'#4c9a78', '#5fae8a', '#c98748'", "'#d3ddcd', '#e6ede0', '#a86d3d'"), ("'#37584c'", "'#8f9a8c'"), ("WALL = mat('#f4cd84'", "WALL = mat('#e9f1dc'"), ("'#f6dcae', '#dd8a5c')", "'#eadfc6', '#cdb793')"),
                      ("(-.4, .1)], .5, mat('#f0604d', .4), (HX", "(-.4, .1)], .5, mat('#f4f1e6', .4), (HX"), ("box(HX, 2.3, 2.2, .36, .36, .65, mat('#e4553f', .4), .012)", "box(HX, 2.3, 2.2, .36, .36, .65, mat('#ebe7da', .4), .012)"),
                      ("FR = mat('#ffc24a', .32)", "FR = mat('#a9cdbb', .32)"), ("mat('#5fb0d8', .3), .04)", "mat('#d9534a', .3), .04)"), ("'#f0604d'", "'#d9534a'"), ("mat('#ff9a3c', .5, emit=.55)", "mat('#4a3a34', .3)"), ("['#ffe3a0', '#f6c86a', '#bfe0c8']", "['#f3ead0', '#d6e4cf', '#e6efe0']")])
    garten_vorm_fenster()
    if any('k04_karte' in q for q in sys.argv):      # rechter Fensterfluegel steht einen Spalt offen, nach innen
        f_ = mat('#fbf7ea', .5)
        def fluegel():
            for q in (-.03, -.61): box(q, 0, 0, .06, .045, 1.06, f_, .008)
            for q in (0, 1.0): box(-.32, 0, q, .64, .045, .06, f_, .008)
            box(-.32, 0, .6, .6, .035, .035, f_, .006); ball(-.6, -.04, .5, .022, mat('#d9b04a', .3, .7), sub=2)
        bau(fluegel, .1 + .67, 2.46, 1.16, 32)
    # rote Toepfe auf dem Herd
    rt = mat('#cf4a40', .32, .1); HX = -1.62
    for x, y, r, h in ((HX - .16, 2.06, .1, .13), (HX + .16, 2.31, .12, .16)):
        cyl(x, y, .926, r, h, rt, bevel=.012); cyl(x, y, .926 + h, r * 1.03, .014, mat('#e8ddd0', .35, .3)); cyl(x, y, .94 + h, r * .96, .012, rt, r2=r * .6); ball(x, y, .965 + h, .018, '#3a2c28', sub=2)
        for s in (-1, 1): tube([(x + s * r, y - .03, .926 + h * .75), (x + s * (r + .035), y - .02, .926 + h * .78), (x + s * (r + .035), y + .02, .926 + h * .78), (x + s * r, y + .03, .926 + h * .75)], .008, rt)
    # rechts: altes Buffet mit Tellern, Durchgang zum Flur deutet sich als Rahmen an der rechten Wand an
    bf, bf2, hz = mat('#cfdccb', .55, noise=.05), mat('#e6ede0', .5), mat('#a86d3d', .5, wood=True, noise=.2)
    def buffet():
        box(0, 0, .06, 1.5, .46, .8, bf, .012); box(0, 0, 0, 1.44, .4, .07, '#8f9a8c', .004); box(0, -.01, .86, 1.56, .52, .045, hz, .012)
        for i in range(3): x = -.49 + i * .49; box(x, -.235, .1, .46, .025, .5, bf2, .01); box(x, -.25, .15, .34, .012, .4, bf, .006); ball(x + .17, -.265, .4, .017, mat('#d9a53c', .35, .7), sub=2); box(x, -.235, .63, .46, .025, .19, bf2, .01); ball(x, -.26, .725, .017, mat('#d9a53c', .35, .7), sub=2)
        for x in (-.74, .74): box(x, .1, .9, .03, .26, 1.05, bf, .008)
        box(0, .21, .9, 1.5, .025, 1.05, mat('#dbe5d2', .7), 0); box(0, .08, 1.93, 1.6, .34, .05, hz, .012)
        for k, z in enumerate((1.26, 1.6)):
            box(0, .1, z, 1.46, .24, .025, hz, .006)
            for i in range(6): x = -.6 + i * .24; c = ('#d9534a', '#fffaf0', '#7fae9f')[(i + k) % 3]; o = cyl(x, .15, z + .025, .1, .012, mat(c, .3), bevel=.004); o.rotation_euler = (math.radians(80), 0, 0); o.location = (x, .165, z + .127); o = cyl(x, .15, z, .066, .014, mat('#fffaf0', .3)); o.rotation_euler = (math.radians(80), 0, 0); o.location = (x, .157, z + .126)
            for i in range(5): x = -.5 + i * .25; tube([(x, .0, z), (x, .0, z - .02), (x, -.01, z - .035)], .004, STAHL); cyl(x, -.01, z - .12, .034, .075, mat(('#fffaf0', '#d9534a')[i % 2], .3), r2=.04, bevel=.004)
        g['jar'](-.55, .02, .905, '#e9d9a8'); g['jar'](-.4, .05, .905, '#c98a4e', h=.14); strauss(.42, .02, .905, .1, ('#fff3e4', '#f7d59a', '#d9534a'), 10, '#7fae9f', .16)
        box(.02, .02, .905, .3, .22, .08, mat('#c39a63', .9, noise=.2, noise_scale=30), .02); [ball(-.06 + i * .075, .02 + (i % 2) * .05, 1.0, .042, mat(('#d8432f', '#8ccb3e', '#e2a24a')[i % 3], .4), sub=3) for i in range(3)]
    bau(buffet, 2.2, 2.24)
    cyl(3.0, 2.44, 0, .001, .001, WEISS); bau(lambda: eb.zeitung(.3, .4) if hasattr(eb, 'zeitung') else None, -.9, 2.1, .93, 20)
    for x, y, r in ((-.95, -.35, 82), (.5, .72, 4), (1.65, .1, -78)): bau(lambda: g['chair']('#c08a55'), x, y, 0, r)
    # Werkstatt: Papierrollen im Korb, Reste am Boden, Leine mit Baendern vor dem Fenster
    cyl(2.95, .55, 0, .2, .38, mat('#c99a5c', .95, noise=.3, noise_scale=30, bump=.6), r2=.24)
    for i, c in enumerate(('#d9534a', '#5b8fd0', '#f2c24a', '#4fa58d', '#e88fa8')): cyl(2.95 + math.cos(i * 1.3) * .1, .55 + math.sin(i * 1.3) * .1, .05, .032, .78 - .06 * (i % 3), mat(c, .6), rot=(math.sin(i * 1.3) * -7, math.cos(i * 1.3) * 7, 0))
    spreu(.2, -.35, 1.3, .7, 60, ('#d9534a', '#5b8fd0', '#f2c24a', '#4fa58d', '#fff6e2'), .003, (.015, .045), .0)
    for i, (x, y, c) in enumerate(((-.5, -.95, '#5b8fd0'), (1.05, -.75, '#d9534a'))): tube([(x + .16 * math.cos(t * .7) * (1 - t * .035), y + .12 * math.sin(t * .9), .012 + .02 * abs(math.sin(t * .7))) for t in range(16)], .008, mat(c, .4))
    # Haengelampe, sichtbare Decke mit Leiste
    haengelampe(.35, -.15, 2.12, 2.85, '#d9534a', .22, .5, 0)
    box(0, 2.46, 2.75, 7, .08, .1, mat('#fbf7ea', .6), .02); [box(s * 3.46, -.6, 2.75, .08, 6.2, .1, mat('#fbf7ea', .6), .02) for s in (-1, 1)]
    light_day(sun=(54, 0, -50), power=3.4, sky='#7cc4f2', sky2='#eef7ff', ambient=.44, warm='#ffe6bc', soft=1.6)
    area(WX_, 2.3, 1.7, 1.2, 40, '#fff6e2', rot=(-72, 0, 0)); area(.3, -3.3, 2.4, 3.6, 62, '#fff2de', rot=(64, 0, 0)); area(0, 0, 2.7, 3.2, 20, '#fff4e0'); area(0, -.4, .8, 3.0, 12, '#fff0d8', rot=(180, 0, 0))
    AN.update({'tisch': (.35, -.15, .756), 'tischfuss': (.35, -.15, 0), 'du': (.35, -.95, 0), 'du_hinten': (.1, .95, 0), 'papa': (-1.15, .55, 0), 'herd': (HX, 1.45, 0), 'decke': (.95, .1, 2.845), 'fenster': (WX_, 2.5, 1.7)}); EX = -.04
    if VIEW == 'w': TISCH[:] = bau(werkstatt_tisch, .35, -.15)


def schnitt():
    """Haus der Kindergarten-Familie im Schnitt, vorn offen bei y -1. Kueche z 0..2.85, Boden .3 stark, Keller z -2.75..-.3. Loch x 1.15..2.95, y -1..1.05."""
    global EX
    Y0, LX0, LX1, LY, KZ0 = -1.0, 1.15, 2.95, 1.05, -2.75
    be, est, es2 = mat('#b9b1a2', .9, noise=.14, noise_scale=7, bump=.3), mat('#d8cbb0', .9, noise=.08), mat('#c9a06a', .85, wood=True)
    def rand(y):                                 # ausgefranster Lochrand je Tiefe
        k = math.sqrt(max(0, 1 - max(0, (y - .15) / (LY - .15)) ** 3)); m = (LX0 + LX1) / 2; w = (LX1 - LX0) / 2 * k; return m - w, m + w
    def boden():
        ma = [mat('#f3e6cc', .38, noise=.10, noise_scale=3), mat('#7fa9b8', .38, noise=.12, noise_scale=3)]; q = .3; r = random.Random(8)
        for i in range(24):
            for j in range(12):
                x, y = -3.6 + (i + .5) * q, Y0 + (j + .5) * q; a, b = rand(y)
                if y < LY and a < x < b: continue
                nah = y < LY + .15 and a - .3 < x < b + .3; o = box(x, y, -.03, q - .014, q - .014, .03, ma[(i + j) % 2], .008, seg=2)
                if nah and r.random() < .6: s = 1 if x < 2 else -1; o.rotation_euler = (0, math.radians(s * r.uniform(3, 11)), math.radians(r.uniform(-6, 6))); o.location.z -= .02
        n = 26                                   # Decke in Streifen, jeder Streifen endet etwas anders
        for j in range(n):
            y = Y0 + (j + .5) * (2.6 - Y0) / n; h = (2.6 - Y0) / n + .004
            for z, d, m, e in ((-.075, .045, est, .02), (-.25, .175, be, .09), (-.3, .05, mat('#e6dcc6', .92, noise=.08), .03)):
                if y < LY: a, b = rand(y); a -= r.uniform(0, e); b += r.uniform(0, e); box((-3.7 + a) / 2, y, z, a + 3.7, h, d, m, 0); box((b + 3.7) / 2, y, z, 3.7 - b, h, d, m, 0)
                else: box(0, y, z, 7.4, h, d, m, 0)
        for j, y in enumerate((-.75, -.35, .05, .45, .8)):                                       # verbogene Bewehrung
            a, b = rand(y)
            for x, s in ((a, 1), (b, -1)): tube([(x - s * .1, y, -.17), (x + s * .08, y, -.18), (x + s * .19, y + .02, -.27), (x + s * R0.uniform(.2, .28), y + .03, -.42)], .009, mat('#8a5a40', .6, .4))
    kueche_bauen([("'#4c9a78', '#5fae8a', '#c98748'", "'#4f7f9e', '#6696b4', '#c08a50'"), ("'#37584c'", "'#34566c'"), ("WALL = mat('#f4cd84'", "WALL = mat('#f6dfae'"), ("mat('#ff9a3c', .5, emit=.55)", "mat('#4a3a34', .3)")], y0=Y0, boden=boden, ohne_kuehl=True)
    garten_vorm_fenster()
    # heller Fleck, wo der Kuehlschrank stand, Steckdose, Rutschspuren zum Loch
    box(2.35, 2.492, 0, .74, .012, 1.92, mat('#fdf0cf', .9), 0); box(2.35, 2.482, 0, .8, .012, .13, mat('#e6cf9c', .9), 0); box(2.92, 2.485, .3, .09, .02, .09, WEISS, .008); tube([(2.92, 2.46, .34), (2.86, 2.3, .06), (2.6, 1.9, .012), (2.4, 1.4, .012), (2.36, 1.02, -.02), (2.35, .95, -.5)], .008, '#3b3f4a')
    for x in (2.08, 2.62): box(x, 1.62, .001, .02, 1.0, .002, mat('#8a7a66', .8), 0)
    # kleiner Tisch mit Stuhl links, Bilder, Lampe; oben der Schnitt durch die Decke
    kt = mat('#c08a50', .5, wood=True, noise=.2); cyl(-1.7, .35, .7, .5, .04, kt, bevel=.012); cyl(-1.7, .35, 0, .045, .7, kt); cyl(-1.7, .35, 0, .25, .05, kt, r2=.12, bevel=.01); cyl(-1.62, .3, .74, .04, .09, mat('#d9534a', .3), r2=.045); cyl(-1.88, .42, .74, .11, .012, WEISS, r2=.13)
    bau(lambda: KU['chair']('#c08a50'), -2.45, .4, 0, 84); bau(lambda: KU['chair']('#c08a50'), -.92, .28, 0, -80)
    haengelampe(-1.7, .35, 2.0, 2.85, '#4f7f9e', .22, 2.2, 16, '#ffdca0')
    picture(1.75, 2.5, 1.55, .5, .4, '#9fcfe0', '#f7e2a4', frame='#a8713f')
    dk = mat('#e9dcc2', .9, noise=.08)
    box(0, .8, 2.95, 7.4, 3.6, .22, be, .0); box(0, .8, 3.17, 7.4, 3.6, .05, es2, 0); box(0, 2.6, 3.2, 7.6, .2, 2.2, mat('#d9e4d6', .93, noise=.06), 0); box(0, 2.48, 3.2, 7.2, .05, .12, WEISS, .01); [box(x, 1.9, 3.22, .5, .9, .42, mat(c, .8), .03) for x, c in ((-2.3, '#8a5a34'), (-1.6, '#8a5a34'))]; cyl(1.2, 1.3, 3.22, .9, .02, mat('#c9663f', 1, noise=.15, noise_scale=30))
    # Aussenwaende im Schnitt: Ziegel und Putz
    zi, fu = mat('#c0765a', .9, noise=.16, noise_scale=8), mat('#dccdb4', .95)
    for s in (-1, 1):
        box(s * 3.88, .8, -.3, .36, 3.6, 6.2, fu, 0); box(s * 4.08, .8, -.3, .05, 3.62, 6.2, mat('#f3e3bd', .95, noise=.08, bump=.15), 0)
        for k in range(48): z = -.28 + k * .125; [box(s * (3.7 + .09 + q * .18), Y0 - .005, z, .165 if k % 2 else .35, .03, .11, zi, .006) for q in ((0, 1) if k % 2 else (.5,))]
    # ---------- Keller ----------
    kw = mat('#cdbfa6', .95, noise=.14, noise_scale=2.2, bump=.25)
    box(0, .8, KZ0 - .22, 8.1, 3.6, .22, be, 0); box(0, 2.7, KZ0, 7.6, .25, 2.46, kw, 0); [box(s * 3.88, .8, KZ0 - .1, .36, 3.6, 2.6, be, .0) for s in (-1, 1)]
    N = Netz(); st = [mat(c, .92, noise=.12, noise_scale=6) for c in ('#c98f6e', '#bd8262', '#d3a07e')]        # Ziegel scheinen links durch den Putz
    for k in range(9):
        for i in range(14):
            x = -3.3 + i * .25 + (.12 if k % 2 else 0); z = KZ0 + .25 + k * .125
            if (x + 2.6) ** 2 / 1.0 + (z + 2.1) ** 2 / .35 < 1 + R0.uniform(-.15, .15): N.quader(x, 2.565, z, .235, .03, .11, R0.choice(st))
    N.fertig()
    # Kellerfenster links oben mit Lichtschacht
    box(-2.4, 2.56, -.95, .9, .04, .45, mat('#e6f3ff', .2, emit=1.5), 0); [box(-2.4 + x, 2.54, -.95, .05, .06, .45, WEISS, .006) for x in (-.45, 0, .45)]; [box(-2.4, 2.54, z, .95, .06, .05, WEISS, .006) for z in (-.97, -.52)]
    def regal():
        h = mat('#a8794a', .7, wood=True, noise=.2)
        for x in (-.75, .75): box(x, 0, 0, .05, .4, 1.75, h, .008)
        for k in range(4):
            z = .15 + k * .5; box(0, 0, z, 1.52, .42, .035, h, .006)
            for i in range(8):
                c = ('#d8432f', '#e2a24a', '#8a4a6a', '#7fa65a')[(i + k) % 4]; x = -.63 + i * .18
                if k < 3: cyl(x, -.05, z + .035, .062, .16, mat(c, .35), bevel=.008); cyl(x, -.05, z + .195, .058, .02, mat('#d9d2c0', .5)); box(x, -.114, z + .08, .06, .006, .06, mat('#fff6e2', .9), .002)
        box(-.35, 0, 1.685, .5, .36, .25, mat('#c39a63', .95, noise=.1), .01); box(.3, 0, 1.685, .42, .34, .2, mat('#6696b4', .7), .02)
    bau(regal, -.75, 2.32, KZ0)
    def kiste_():
        h = mat('#b98a55', .8, wood=True, noise=.2)
        for z in (.02, .13, .24): [box(0, y, z, .7, .025, .09, h, .004) for y in (-.22, .22)]; [box(x, 0, z, .025, .44, .09, h, .004) for x in (-.35, .35)]
        for i in range(26): ball(R0.uniform(-.29, .29), R0.uniform(-.17, .17), .26 + R0.uniform(-.03, .06), R0.uniform(.04, .06), mat(R0.choice(('#c9a06a', '#b98f5c', '#d3ad7a')), .9, noise=.2, noise_scale=20), scale=(1.25, 1, .9), sub=2)
    bau(kiste_, -2.75, 1.85, KZ0, 6)
    bau(lambda: (cyl(0, 0, .12, .38, 1.35, mat('#8fa9a0', .5, .2), bevel=.07), cyl(0, 0, 0, .3, .14, '#5a5f66'), tube([(0, 0, 1.45), (0, 0, 2.05), (0, .5, 2.05)], .05, STAHL), box(0, -.38, .7, .22, .05, .22, WEISS, .02), cyl(.0, -.41, .77, .06, .02, mat('#fff6e2', .5), rot=(90, 0, 0)), cyl(-.17, -.33, 1.05, .05, .03, mat('#c8553c', .5), rot=(90, 0, 0))), -3.1, .7, KZ0)
    tube([(-3.6, 2.4, -.5), (3.55, 2.4, -.5)], .045, mat('#b9907a', .5, .3)); [box(x, 2.45, -.6, .03, .12, .15, STAHL, .004) for x in (-1.6, .6, 3.0)]
    # Kuehlschrank: durchgefallen, steht schief im Schutt
    FR, FR2, CH = mat('#fbf6e8', .3), mat('#efe8d6', .3), mat('#c9d3dc', .25, .8)
    def kuehl():
        box(0, 0, .05, .72, .66, 1.85, FR, .07, seg=5); box(0, -.33, .1, .68, .05, 1.1, FR, .03); box(0, -.33, 1.24, .68, .05, .62, FR, .03); box(0, .0, 0, .6, .5, .06, '#4a4f58', .01)
        for z, h in ((.8, .32), (1.32, .22)): box(-.27, -.385, z, .03, .04, h, CH, .012)
        o = box(.36, .1, .5, .012, .22, .3, FR2, .004)
    bau(kuehl, 2.38, .72, KZ0 + .02, 7, 1, (-4, 11))
    for i in range(46):                          # Schutt: Beton, Fliesen, Holz
        a, q = R0.random() * 6.283, math.sqrt(R0.random()); x, y = 2.2 + math.cos(a) * q * 1.15, .45 + math.sin(a) * q * .95; g = R0.uniform(.05, .2); o = ball(x, y, KZ0 + g * .35, g, be if i % 3 else mat(('#f3e6cc', '#7fa9b8')[i % 2], .4), scale=(1, .8, .55) if i % 3 else (1.1, 1.1, .12), lumpy=.5 if i % 3 else 0, sub=2 if i % 3 else 1); o.rotation_euler = (R0.uniform(-.5, .5), R0.uniform(-.5, .5), a)
    spreu(2.1, .3, 1.5, 1.0, 90, ('#b9b1a2', '#a59c8c', '#f3e6cc', '#7fa9b8'), KZ0, (.015, .05), .02)
    for i in range(5): tube([(2.38 + math.cos(w) * .3, .5 + math.sin(w) * .3, KZ0 + .003), (2.38 + math.cos(w + .15) * .7, .5 + math.sin(w + .15) * .65, KZ0 + .003), (2.38 + math.cos(w) * 1.1, .5 + math.sin(w) * .95, KZ0 + .003)], .008, '#7d766a') if (w := 3.5 + i * .55) else None
    # Leiter vom Keller durch das Loch, lehnt hinten am Lochrand
    h = mat('#c9964f', .6, wood=True, noise=.2); lx, A, B = 1.52, Vector((0, -.18, KZ0)), Vector((0, .74, 1.0)); D = B - A
    for s in (-1, 1): o = box(0, 0, 0, .05, .085, D.length, h, .01); o.matrix_basis = Matrix.Translation(Vector((lx + s * .2, 0, 0)) + (A + B) / 2) @ D.to_track_quat('Z', 'X').to_matrix().to_4x4() @ Matrix.Rotation(math.pi / 2, 4, 'Z')
    for i in range(13): p = A + D * ((i + .7) / 13.6); cyl(lx - .2, p.y, p.z, .017, .4, h, rot=(0, 90, 0), seg=14).location = (lx, p.y, p.z)
    # Gluehbirne im Keller
    tube([(.35, .6, -.3), (.35, .6, -.72)], .008, '#3b3f4a'); cyl(.35, .6, -.78, .022, .07, '#3b3f4a'); ball(.35, .6, -.83, .055, mat('#ffe9b0', emit=4), scale=(1, 1, 1.2), sub=3); point(.35, .5, -1.0, 62, '#ffcf8c', .1)
    # Erde links und rechts, Rasen, Wurzeln, Steine
    e1, e2, e3 = mat('#7a5236', .95, noise=.3, noise_scale=3, bump=.5), mat('#9a6d47', .95, noise=.25, noise_scale=2.4, bump=.5), mat('#b98d60', .95, noise=.25, noise_scale=2.4, bump=.5)
    for s in (-1, 1):
        for z0, z1, m in ((-.62, -.3, e1), (-1.9, -.62, e2), (-6, -1.9, e3)): box(s * 8.1, 2.0, z0, 8.08, 6.0, z1 - z0, m, .0)
        box(s * 8.1, 2.0, -.31, 8.1, 6.02, .07, mat('#6fae48', .95, noise=.3, noise_scale=6), .02)
        N = Netz(True)
        for i in range(60): N.kugel(s * R0.uniform(4.2, 8.5), Y0 - .01, R0.uniform(-3.6, -.5), R0.uniform(.03, .13), mat(R0.choice(('#b9b1a2', '#a59c8c', '#cfc4ae')), .9), (1.2, .25, .8), 2, .12)
        N.fertig(); grass(min(s * 4.12, s * 8.6), Y0, max(s * 4.12, s * 8.6), 4.5, 1500, '#7fbf50', .1)
    box(0, 2.0, -6, 8.3, 6.0, 6 + KZ0 - .22, e3, 0)
    for x, y, h_ in ((-6.4, 2.6, 3.4), (6.3, 2.2, 3.0)): tree(x, y, h_, '#74ab4c', s=.95)
    for i in range(12): [prism([(-.05, 0), (.05, 0), (.05, .8), (0, .88), (-.05, .8)], .03, mat('#f7f0e0', .8), (s * (4.5 + i * .36), 3.6, -.25)) for s in (-1, 1)]
    light_day(sun=(44, 0, -30), power=3.2, sky='#79c3f2', sky2='#eef7ff', ambient=.6, warm='#ffe9c4', soft=1.6)
    area(0, -4.5, 3.2, 5, 150, '#fff2de', rot=(68, 0, 0)); area(-2.3, 2.3, -.8, .8, 14, '#dcecff', rot=(-60, 0, 0)); area(0, .8, 2.75, 3.4, 45, '#fff4e0'); area(.4, -3.2, 1.7, 3.6, 60, '#fff0da', rot=(88, 0, 0))
    AN.update({'mutter_leiter': (lx, .32, -.75), 'leiter_oben': (lx, .74, 1.0), 'leiter_unten': (lx, -.3, KZ0), 'kuehlschrank': (2.55, .30, -1.95), 'loch': ((LX0 + LX1) / 2, 0, 0), 'kueche_l': (-.35, .1, 0), 'keller_l': (-.3, .3, KZ0)}); EX = -.02


BAU = {'f': festsaal, 'F': festsaal, 'g': garage, 'l': kasse, 'e': geburtstag, 'n': dachfenster, 'd': nachtzimmer, 'k': kita, 'K': kita, 's': schnitt, 'w': kueche_w, 'W': kueche_w}
BAU[VIEW]()
eb.stoffe()
if os.environ.get('E20_TISCH') and VIEW == 'w':
    tisch_png(); os._exit(0)
camera((0, -4, 1.5), (0, 1, 1.5), 22)
render('e20_klein', VIEW, AN, exposure=EX)
