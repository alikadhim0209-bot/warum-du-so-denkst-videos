"""Folge 13: der Marktplatz mit dem einzigen Klo der Stadt. Umbau von sets/e10_markt.py (bleibt unveraendert): im Turmfuss sitzt die Klotuer.
  python3 sets/klomarkt.py --view a [--final]            Uebersicht      --fahrt <id|alle> [--final]   Fahrten aus sets/fahrten/klomarkt.py
Welt wie e10_markt: Platz x -12..12, y -10..9, Turm Front y 8, Brunnen (0, -2.6), Rathaus Front x -13.2, Kiosk/Marktstand (6.4, 3.75).
Klotuer: Oeffnung x -.55..+.55, z .02..2.30, Blatt bei y 7.62, Angel LINKS (-.55), geht nach AUSSEN auf (zu dir). Klinke (.40, 7.52, 1.08). Dahinter Kacheln und Licht.
Tuerstein: x -1.75..1.05, y 7.28..8.0, Unterkante z 2.32, haengt rechts durch und liegt auf der Tuer. stein(0) = gerutscht, stein(1) = einen Fingerbreit gehoben.
Nische links neben der Tuer: x -1.55..-.98, y 7.35..7.95, z .02..2.32 (Wagenheber auf den Boden, Balken senkrecht unter den Stein, DU hockt davor bei (-1.25, 6.9)).
Riss: riss(0..3), beginnt ueber dem Stein bei (.45, 7.97, 2.9): 0 = heute frueh (.45 m), 1 = Kapitel 10 (.9 m), 2 = Kapitel 12 (1.9 m), 3 = Kapitel 13 (2.1 m).
Rechts neben der Tuer: Tagesplan (1.52, 7.93, 1.25..2.15), darunter Lores Stuhl mit Kissen (1.62, 7.35), dahinter das Rad mit plattem Vorderreifen (2.9, 7.55). Eieruhr am Haken (2.12, 7.93, 1.7).
Rathausschild EINWOHNER 481: am Balkongelaender (-11.95, .42, 3.45). Busch: Gasse links neben dem Rathaus (-11.2, 5.2), Polizist davor (-10.4, 4.7)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_A = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
if '--view' in sys.argv:
    sys.argv[sys.argv.index('--view') + 1] = 'a'
from e7_g2hilfe import quelle
_ob = [("    ('", "    ('")]
_src = quelle('e10_markt', [], bis="EXPO = {'a': 0.0")
# Turmfuss: Rundbogentuer weg, Turm und Sockel mit Oeffnung. Die Ersetzungen haengen sich an die Liste von e10_markt an.
_neu = '''_ERS += [
    ("box(TX, TY + TW / 2, 0, TW, TW, 11.3, wm, .04)", "turmfuss()"),
    ("box(TX, TY + TW / 2, -.1, TW + .4, TW + .4, .75, sm, .06)", "pass"),
    ("prism([(-.95, 0), (.95, 0), (.95, 2.1), (.55, 2.8), (0, 3.1), (-.55, 2.8), (-.95, 2.1)], .4, sm, (TX, TY - .12, 0))", "pass"),
    ("prism([(-.72, 0), (.72, 0), (.72, 2.0), (.4, 2.55), (0, 2.8), (-.4, 2.55), (-.72, 2.0)], .34, mat('#6b3a5a', .7, wood=True), (TX, TY - .17, 0))", "pass"),
    ("    box(TX, TY - .36, z, 1.3, .05, .1, mat('#3a2f4a', .5, .3), .01)", "    pass"),
    ("ball(TX + .42, TY - .4, 1.15, .07, mat('#ffcf4a', .3, .7))", "pass"),
    ("        if abs(z - 4.5) < .3 or z > 10.3:", "        if abs(z - 4.5) < .3 or z > 10.3 or (sx > 0 and z < 2.4):"),
    ("TX, TY, TW = 0.0, 8.0, 4.4", TURMFUSS + "TX, TY, TW = 0.0, 8.0, 4.4"),
]
exec(compile(quelle('obernicken', _ERS'''
TURMFUSS = '''
def turmfuss():
    """Turm mit Oeffnung fuer die Klotuer (x -.55..+.55, z 0..2.3) und Nische links daneben."""
    H0, HT = 2.62, 11.3
    box(0, 10.2, H0, 4.4, 4.4, HT - H0, wm, .04)
    box(-1.875, 8.35, 0, .65, .7, H0, wm, .02); box(-.765, 8.35, 0, .43, .7, H0, wm, .02); box(1.375, 8.35, 0, 1.65, .7, H0, wm, .02)
    box(-1.265, 8.62, 0, .6, .16, H0, mat('#c79a72', .95, noise=.2, noise_scale=4), 0)     # Rueckwand der Nische
    box(0, 10.45, 0, 4.4, 3.9, H0, wm, .02) if False else None
    for s in (-1, 1):
        box(s * 2.15, 10.5, 0, .1, 3.8, H0, wm, .01)
    box(0, 12.35, 0, 4.4, .1, H0, wm, .01)
    # Sockel, vorn unterbrochen
    box(-1.99, 7.95, -.1, .82, .5, .75, sm, .04); box(1.5, 7.95, -.1, 1.8, .5, .75, sm, .04)
    for s in (-1, 1):
        box(s * 2.3, 10.2, -.1, .2, 4.4, .75, sm, .04)

'''
assert _src.count("exec(compile(quelle('obernicken', _ERS") == 1
_src = _src.replace("exec(compile(quelle('obernicken', _ERS", _neu)
exec(compile(_src, 'e10_markt.py', 'exec'), globals())
from e7_g2hilfe import fahrten
VIEW = _A
sm = mat('#cfa67f', .9, noise=.18, noise_scale=3)
sm2, sm3 = mat('#d9b48c', .9, noise=.18, noise_scale=4), mat('#bd9270', .9, noise=.2, noise_scale=4)
EICHE, EICHE2, EISEN, MESSING = mat('#7a4a2a', .6, wood=True), mat('#8c5833', .55, wood=True), mat('#3a3348', .45, .5), mat('#e2ab3c', .3, .7)


def quader(x0, x1, z0, z1, y0, y1, reihen, m=(None,), versatz=0):
    """Mauer aus einzelnen Steinen."""
    m = [q or sm for q in m]; h = (z1 - z0) / reihen
    for r in range(reihen):
        n = 1 if (x1 - x0) < .5 else 2
        t = [x0, x1] if n == 1 else [x0, x0 + (x1 - x0) * (.42 if (r + versatz) % 2 else .6), x1]
        for i in range(len(t) - 1):
            box((t[i] + t[i + 1]) / 2, (y0 + y1) / 2, z0 + r * h + .004, t[i + 1] - t[i] - .012, y1 - y0, h - .012, m[(r * 2 + i + versatz) % len(m)], .028)


BEWEGT = {}


def gruppe(name, loc, fn):
    e = bpy.data.objects.new(name, None); e.location = loc; bpy.context.scene.collection.objects.link(e); a = set(bpy.data.objects); fn()
    for o in [o for o in bpy.data.objects if o not in a]:
        o.parent = e if o.parent is None else o.parent
    BEWEGT[name] = e; return e


# ---------- Vorbau: zwei Pfeiler, Mittelpfeiler, Schwelle, Tuerstein ----------
with At():
    quader(-2.0, -1.58, 0, 2.31, 7.36, 8.02, 6, (sm, sm2, sm3)); quader(-.96, -.56, 0, 2.31, 7.36, 8.02, 6, (sm2, sm3, sm), 1); quader(.56, 1.0, 0, 2.31, 7.36, 8.02, 6, (sm3, sm, sm2))
    box(0, 7.62, -.05, 1.12, .62, .07, mat('#b7a08c', .9, noise=.2), .015); box(0, 7.16, -.06, 1.7, .34, .09, mat('#c8b4a0', .9, noise=.2), .02)
    box(-1.27, 7.68, -.05, .6, .62, .07, mat('#a88f7a', .95, noise=.25), .01)
    # Innen: Kacheln, Licht
    kw, kb = mat('#eef4f2', .3), mat('#6fb3c9', .3)
    box(0, 9.66, 0, 2.4, .1, 2.6, kw, 0); box(0, 9.0, -.02, 2.4, 1.6, .05, mat('#d8d2c4', .5), 0)
    for i in range(12):
        for j in range(12):
            box(-1.1 + i * .2, 9.6, .02 + j * .2, .19, .02, .19, kb if j < 5 and (i + j) % 2 else kw, .004)
    for s in (-1, 1):
        box(s * 1.2, 9.0, 0, .1, 1.5, 2.6, kw, 0)
        for i in range(6):
            for j in range(12):
                box(s * 1.14, 8.45 + i * .2, .02 + j * .2, .02, .19, .19, kb if j < 5 and (i + j) % 2 else kw, .004)
    box(0, 9.0, 2.55, 2.4, 1.5, .06, kw, 0)
    cyl(.62, 9.42, .72, .22, .16, mat('#ffffff', .2), r2=.27, bevel=.02); tube([(.62, 9.58, .98), (.62, 9.5, 1.06), (.62, 9.4, 1.04)], .022, MESSING)   # Waschbecken mit Hahn
    box(.62, 9.58, 1.3, .5, .02, .6, mat('#bfe0ea', .08, .3), .02); ball(0, 9.0, 2.42, .1, mat('#fff0c8', emit=6), sub=3)
_v = set(bpy.data.objects); point(0, 8.9, 2.1, 26, '#ffe9b8', .15); LICHT_KLO = (set(bpy.data.objects) - _v).pop()


def _blatt():
    # Angel links (Ursprung), Blatt laeuft nach +x: 1.08 breit, 2.27 hoch, 10 cm Eiche
    for i in range(5):
        box(.108 + i * .216, 0, .02, .21, .1, 2.27, (EICHE, EICHE2)[i % 2], .012)
    for z in (.32, 1.02, 1.86):
        box(.5, -.06, z, .94, .025, .1, EISEN, .01); cyl(.96, -.06, z, .05, .001, EISEN)
        for q in range(5):
            ball(.12 + q * .19, -.075, z + .05, .018, MESSING, (1, .6, 1), sub=2)
    box(.95, -.065, .92, .1, .03, .3, MESSING, .012)                          # Schild
    ball(.95, -.1, 1.1, .035, MESSING, sub=3); tube([(.95, -.1, 1.1), (.95, -.15, 1.1), (.86, -.155, 1.1), (.8, -.15, 1.09)], .018, MESSING)      # Klinke
    box(.95, -.085, .97, .02, .01, .05, EISEN, .003)
    cyl(.54, -.075, 1.62, .13, .02, mat('#ffffff', .4), rot=(90, 0, 0)); cyl(.54, -.085, 1.62, .105, .02, mat('#d8322c', .5), rot=(90, 0, 0)); box(.54, -.1, 1.605, .15, .01, .032, mat('#ffffff', .5), .004)  # rot = besetzt


BLATT = gruppe('blatt', (-.55, 7.62, 0), _blatt)


def tuer(g):
    """0 = zu, 100 = weit offen nach aussen."""
    BEWEGT['blatt'].rotation_euler = (0, 0, math.radians(-g)); bpy.context.view_layer.update()


def _stein():
    # Ursprung am linken Auflager (-1.75, 2.32): dreht sich um diesen Punkt
    box(1.4, .36, 0, 2.8, .74, .56, mat('#c79a72', .9, noise=.2, noise_scale=3), .05, seg=3)
    box(1.4, -.02, .1, 2.45, .03, .36, mat('#d6ad86', .9, noise=.16, noise_scale=4), .02)
    text('KLO', 1.75, -.045, .17, .27, mat('#5a3426', .8), extrude=.012)
    for i in range(7):
        box(.35 + i * .37 + .05 * (i % 2), .3, .555, .2, .2, .015, mat('#b98a64', .95), .006)


gruppe('stein', (-1.75, 7.28, 2.32), _stein)


def stein(k):
    """0 = gerutscht (rechts 4 cm tief, liegt auf dem Tuerblatt), 1 = gehoben."""
    BEWEGT['stein'].rotation_euler = (0, math.radians(1.15 * (1 - k) - .25 * k), 0); BEWEGT['stein'].location.z = 2.335 + .012 * k; bpy.context.view_layer.update()


# ---------- Riss ----------
_P = [(.45, 2.9), (.36, 3.05), (.44, 3.2), (.3, 3.36), (.36, 3.52), (.22, 3.66), (.27, 3.84), (.12, 4.0), (.18, 4.2), (.02, 4.38), (.07, 4.6), (-.08, 4.78), (-.02, 5.0)]
RISS = []


def _risse():
    dk_ = mat('#3a2430', 1)
    for st in range(len(_P) - 1):
        (x0, z0), (x1, z1) = _P[st], _P[st + 1]
        w0, w1 = (.034 * (1 - st / 13) + .006, .034 * (1 - (st + 1) / 13) + .004)
        y = 7.965 if 4.5 < z0 < 4.8 else 7.985
        y = 7.875 if 4.45 < (z0 + z1) / 2 < 4.8 else y
        RISS.append(prism([(x0 - w0, z0), (x0 + w0, z0), (x1 + w1, z1), (x1 - w1, z1)], .03, dk_, (0, y, 0)))
        if st in (2, 5, 8):
            RISS.append(prism([(x1 - .012, z1), (x1 + .012, z1 + .02), (x1 + (.2 if st % 2 else -.18), z1 + .13)], .03, dk_, (0, y, 0)))


_risse()
RSTUFE = [(.45, 3), (.9, 7), (1.9, 12), (2.1, 14)]


def riss(n):
    h = 2.9 + RSTUFE[n][0]
    for o in RISS:
        z = min((o.matrix_world @ Vector(c)).z for c in o.bound_box)
        o.hide_render = z > h - .02


# ---------- Tagesplan, Eieruhr, Stuhl, Rad ----------
with At():
    pw, pr = mat('#fff8e8', .85), mat('#8a5a33', .7, wood=True)
    box(1.55, 7.965, 1.2, .98, .05, 1.02, pr, .02); box(1.55, 7.935, 1.25, .88, .02, .92, pw, .004)
    text('TAGESPLAN', 1.55, 7.92, 2.06, .1, mat('#c4302b', .7), extrude=.003)
    for c in range(6):
        for r in range(20):
            box(1.19 + c * .144, 7.922, 1.275 + r * .036, .118, .004, .012, mat(('#5a6a8a', '#8a94aa', '#6a7898')[(c * 7 + r * 3) % 3], .9), 0, seg=1)
    text('480', 1.9, 7.92, 2.065, .075, mat('#5a3426', .7), extrude=.003)
    tube([(2.12, 7.97, 1.8), (2.12, 7.9, 1.8), (2.12, 7.88, 1.83)], .01, EISEN)
    cyl(2.12, 7.88, 1.6, .075, .06, mat('#ffcf4a', .4), rot=(90, 0, 0), bevel=.01); cyl(2.12, 7.85, 1.6, .055, .01, mat('#ffffff', .5), rot=(90, 0, 0)); box(2.12, 7.838, 1.6, .012, .006, .045, '#c4302b', 0)
    box(2.12, 7.9, 1.36, .2, .01, .13, pw, .003); text('NACHTS', 2.12, 7.89, 1.4, .045, mat('#5a3426', .7), extrude=.002)


def _stuhl():
    h_, bl_ = mat('#b5703a', .6, wood=True), mat('#3f6fb8', .85, noise=.1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box(sx * .19, sy * .18, 0, .045, .045, .44 if sy < 0 else .92, h_, .01)
    box(0, 0, .43, .44, .42, .035, h_, .012)
    for z in (.62, .78):
        box(0, .185, z, .36, .025, .085, h_, .01)
    box(0, -.01, .465, .42, .39, .11, bl_, .05, seg=4)                       # Kissen, Name oben aufgestickt
    tube([(-.2, -.195, .52), (.2, -.195, .52), (.2, .175, .52), (-.2, .175, .52)], .009, mat('#fff2c8', .7), True)
    text('LORE', 0, -.05, .578, .155, mat('#fff2c8', .7), rot=(0, 0, 0), extrude=.004)


STUHL = gruppe('stuhl', (1.62, 7.3, 0), _stuhl)
STUHL.rotation_euler = (0, 0, math.radians(-8))


def _rad():
    # Ursprung Hinterrad-Aufstandspunkt, Vorderrad nach +x bei 1.02
    g, r_, dk_ = mat('#2f8f86', .4, .3), .33, mat('#2a2436', .8)
    for x, platt in ((0, 0), (1.02, 1)):
        P = []
        for q in range(40):
            a = q / 40 * 6.283; px, pz = math.cos(a) * r_, math.sin(a) * r_
            if platt and pz < -.27:
                pz = -.272; px *= 1.16
            P.append((x + px, 0, r_ + pz - (.055 if platt else 0)))
        tube(P, .024, dk_, True); tube([(x + math.cos(q / 30 * 6.283) * .295, 0, r_ + math.sin(q / 30 * 6.283) * .295 - (.055 if platt else 0)) for q in range(30)], .008, mat('#c8d2da', .3, .7), True)
        for q in range(12):
            a = q / 12 * 6.283; beam(x, r_ - (.055 if platt else 0), x + math.cos(a) * .29, r_ - (.055 if platt else 0) + math.sin(a) * .29, 0, .006, mat('#c8d2da', .3, .7), .006)
    v = -.055
    for A, B in (((0, 0, .33), (.42, 0, .29)), ((.42, 0, .29), (.3, 0, .78)), ((0, 0, .33), (.32, 0, .7)), ((.32, 0, .7), (.86, 0, .74 + v)), ((.42, 0, .29), (.88, 0, .66 + v)), ((.84, 0, .9 + v), (1.02, 0, .33 + v))):
        tube([A, B], .02, g)
    tube([(.84, -.24, .96 + v), (.8, -.12, .98 + v), (.84, 0, .95 + v), (.8, .12, .98 + v), (.84, .24, .96 + v)], .014, mat('#c8d2da', .3, .7)); box(.29, 0, .78, .26, .13, .06, dk_, .025)
    box(-.12, 0, .68, .34, .22, .02, mat('#c8d2da', .3, .7), .005); box(-.12, 0, .7, .36, .26, .2, mat('#c98a4a', .9, noise=.3, noise_scale=20), .03)   # Korb hinten


RAD = gruppe('rad', (1.98, 7.62, 0), _rad)
RAD.rotation_euler = (math.radians(-9), 0, math.radians(-3))

# ---------- Einwohnerschild am Rathaus, Busch in der Gasse ----------
with At(-11.92, .42, 0, 90):                                                 # haengt am Balkongelaender, rechts neben RATHAUS
    bl_ = mat('#2f5fae', .35)
    box(0, 0, 2.94, 1.56, .05, 1.0, bl_, .03); box(0, -.025, 2.98, 1.48, .03, .92, mat('#ffffff', .4), .02); box(0, -.04, 3.01, 1.42, .03, .86, bl_, .02)
    text('EINWOHNER', 0, -.062, 3.66, .2, mat('#ffffff', .5), extrude=.006); text('481', 0, -.062, 3.27, .47, mat('#ffffff', .5), extrude=.006)
    for s_ in (-1, 1):
        tube([(s_ * .62, .02, 3.94), (s_ * .62, .06, 4.0), (s_ * .62, .1, 3.9)], .012, EISEN)
with At():
    for q, (x, y, r) in enumerate(((-11.25, 5.25, .34), (-11.0, 5.35, .28), (-11.48, 5.4, .27))):
        ball(x, y, r * .85, r, mat(('#5a9a3c', '#6aa848', '#4f8c36')[q], .9, noise=.3, noise_scale=9), lumpy=.35, sub=4)
    cyl(-11.25, 5.3, -.02, .62, .05, mat('#7a5238', 1, noise=.3), seg=28)


# ---------- Papas Auto (ab Kapitel 05 mit plattem Vorderreifen auf dem Platz) ----------
AUTO_ORT = (8.2, -1.2, 0)                                                      # parkt rechts, Schnauze zeigt zur Kamera-Seite links (Westen)


def _auto(platt=True):
    """Kleines rundes Auto, Schnauze +x, 3.3 m lang. Fenster sind offen (Figur dahinter setzen und mit dem Fenster beschneiden: Fahrerfenster lokal x -.30...45, z .95..1.36, y -.70)."""
    la, du_, ch, gl_ = mat('#6fb7c9', .28, .1), mat('#2b2a3a', .8), mat('#d5dde4', .25, .8), mat('#bfe3ee', .1)
    neig = -.075 if platt else 0
    U = [(-1.62, .34), (1.60, .34 + neig), (1.68, .52 + neig), (1.62, .74 + neig), (1.30, .86 + neig), (.72, .93 + neig / 2), (-1.18, .93), (-1.58, .84), (-1.68, .60)]
    prism(U, 1.50, la, (0, 0, 0), bevel=.10)
    prism([(-1.60, .30), (1.60, .30 + neig), (1.60, .42 + neig), (-1.60, .42)], 1.54, du_, (0, 0, 0), bevel=.03)
    D = [(.72, .92 + neig / 2), (.34, 1.38), (.06, 1.44), (-.72, 1.44), (-1.02, 1.36), (-1.30, .92)]
    for y in (-.66, .66):                                                      # Dachrahmen und Saeulen
        tube([(x, y * (1 if z < 1.2 else .93), z) for x, z in D], .036, la); tube([(-.36, y, .92), (-.36, y * .93, 1.43)], .032, la); tube([(-1.30, y, .93), (.72, y, .93 + neig / 2)], .03, ch)
    prism([(.36, 1.37), (.06, 1.42), (-.72, 1.42), (-1.02, 1.34), (-1.0, 1.40), (-.70, 1.50), (.08, 1.50), (.40, 1.42)], 1.27, la, (0, 0, 0), bevel=.03)
    box(-.55, 0, .62, .5, 1.2, .36, mat('#8a5a4a', .9), .06); box(-.80, 0, .9, .14, 1.2, .34, mat('#8a5a4a', .9), .06); box(.55, 0, .80, .22, 1.3, .16, du_, .04)     # Sitz, Armaturenbrett
    ring_ = [(.40 + .05 * math.sin(q / 24 * 6.283), .33 + .17 * math.cos(q / 24 * 6.283), 1.02 + .16 * math.sin(q / 24 * 6.283)) for q in range(24)]; tube(ring_, .016, du_, True)
    for x, pl in ((-1.02, 0), (1.04, 1)):
        for s_ in (-1, 1):
            p_ = platt and pl and s_ > 0; r_ = .31; q = .075 if p_ else 0
            P = [(x + math.cos(i / 36 * 6.283) * r_ * (1.10 if p_ and math.sin(i / 36 * 6.283) < -.6 else 1), max(.012, r_ - q + math.sin(i / 36 * 6.283) * r_)) for i in range(36)]
            prism(P, .20, du_, (x * 0, s_ * .69, 0), bevel=.03)
            with At(x, s_ * .69 + s_ * .105, r_ - q):
                ball(0, 0, 0, .17, ch, scale=(1, .32, 1)); ball(0, s_ * .045, 0, .055, mat('#f3f6f8', .4), scale=(1, .5, 1))
    for s_ in (-1, 1):
        ball(1.60, s_ * .50, .70 + neig, .125, mat('#fff6d8', .15)); ball(-1.62, s_ * .56, .70, .08, mat('#d8453a', .3)); tube([(.55, s_ * .72, 1.0), (.60, s_ * .84, 1.03)], .014, ch); box(.60, s_ * .89, .97, .05, .16, .11, la, .02)
        box(-.08, s_ * .765, .80, .14, .02, .025, ch, .008)
    box(1.715, 0, .47 + neig, .02, .46, .11, mat('#ffffff', .5), .008); box(1.68, 0, .60 + neig, .03, .7, .10, du_, .02)     # Kennzeichen, Kuehlergrill
    for y in (-.752, .752):                                                    # Tuerfugen
        tube([(.50, y, .46), (.52, y, .90)], .006, du_); tube([(-.36, y, .46), (-.36, y, .90)], .006, du_)
    box(1.67, 0, .40 + neig, .07, 1.4, .10, ch, .03); box(-1.67, 0, .42, .07, 1.4, .10, ch, .03)


AUTO = gruppe('auto', AUTO_ORT, _auto)
AUTO.rotation_euler = (math.radians(-2.2), 0, math.radians(200))


def tag(uhr):
    """Sonnenstand 9 bis 12 Uhr."""
    q = (uhr - 9) / 3; sonne(37 + 23 * q, 30 - 44 * q, 3.4 + .3 * q, ('#ffe0ae', '#ffe8c2', '#fff0d6', '#fff4e2')[min(3, int(q * 3.01))])


ZUST = dict(uhr=9, t=0, st=0, r=0, stuhl=True)


def zustand(uhr=9, t=0, st=0, r=0, stuhl=True, gegen=None, auto=False):
    """vorher-Funktion fuer Fahrten: Uhrzeit, Tuerwinkel, Stein, Risslaenge."""
    def f():
        tag(uhr); tuer(t); stein(st); riss(r)
        if gegen is not None:
            sonne(38, gegen, 3.3, '#ffeccb')
        LICHT_KLO.hide_render = t == 0
        for e in (STUHL, RAD):
            for o in e.children:
                o.hide_render = not stuhl
        for o in AUTO.children:
            o.hide_render = not auto
    # auto=True: Papas Auto steht auf dem Platz (ab Kapitel 05 Ende in JEDER Einstellung)
    return {'vorher': f}


zustand()['vorher']()
bpy.context.scene.view_settings.exposure = 0.0
ANKER = {'du': (0, 6.95, 0), 'tuer': (0, 7.6, 0), 'nische': (-1.25, 6.9, 0), 'stuhl': (1.62, 7.3, 0), 'bgm': (-1.0, 6.4, 0), 'brunnen': (0, -4.4, 0), 'schlange': (0, 5.0, 0), 'polizist': (-10.4, 4.7, 0), 'schild': (-11.95, .42, 3.45)}
if '--fahrt' in sys.argv:
    from bl import *
    import importlib.util
    _s = importlib.util.spec_from_file_location('fk', os.path.join(ROOT, 'sets', 'fahrten', 'klomarkt.py')); _m = importlib.util.module_from_spec(_s); _m.__dict__['zustand'] = zustand; _s.loader.exec_module(_m)
    for k, p in ANKER.items():
        bl.ANKER[k] = p
    fahrten('klomarkt', _m.F)
else:
    V = {'a': ((1.6, 1.2, 1.7), (-.1, 8, 1.9), 26), 'b': ((0.2, 4.4, 1.5), (0, 8, 1.5), 27), 'c': ((-3.5, 4.5, 2.2), (-13, .6, 2.9), 27), 'd': ((-7.4, 3.2, 1.5), (-11.2, 5.3, .9), 27), 'e': ((2.4, 5.3, 1.3), (1.7, 7.8, .9), 27), 'f': ((7.5, -9, 8.5), (-1, 4, .5), 24)}
    zustand(r=3 if VIEW == 'b' else 0, t=70 if VIEW == 'b' else 0)['vorher']()
    camera(*V[VIEW]); sys.argv[sys.argv.index('--view') + 1] = VIEW if '--view' in sys.argv else 'a'
    render('klomarkt', VIEW, ANKER)
