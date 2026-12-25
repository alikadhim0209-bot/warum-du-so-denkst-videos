"""Folge 9: die Klasse. Umbau der Kulisse 'klasse' a und b (Datei bleibt unveraendert).
a = Tafel und Tuer: rechte Haelfte der Tafel frei (fuer den Igel, x -.1..1.05, z 1.15..2.25, Kreideebene y 3.38), rechts daneben statt Karte und Regal eine echte Tuer (Loch x 2.5..3.4, z 0..2.05), zu oder bei tuerauf offen, dahinter der Flur. Lehrerpult jetzt links von der Tuer (.7, 2.1).
b = Pult fuer zwei mit Rueckwand: drei Nebentische, linkes vorderes Fenster mit offenem Fluegel (bei fensterzu geschlossen), rechte Wand x 3.8 frei als Schattenwand.
Alle Uhren mit leerem Zifferblatt: ANKER uhr (b, hinten links; nicht in beide und du), uhr2 (b, hinten rechts), uhr (a, ueber der Tuer). Normale (0, -1, 0).
Sonne von links, 14 Grad; nur bei wand 7 Grad, damit ein grosses helles Feld auf der Schattenwand liegt (dort x 3.8, y -.8..3.2, z .15..2.1)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *
from e9_g2hilfe import _g1
import e9_g2hilfe as g2

VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'a'
WUNSCH = getrennt(('tafel', 'tuer', 'tuerauf') if VIEW == 'a' else ('beide', 'du', 'jule', 'fenster', 'fensterzu', 'fensterz1', 'fensterz2', 'klasse', 'wand'), lambda w: w if w in ('tuerauf', 'wand', 'fensterzu', 'fensterz1', 'fensterz2') else 'beide' if w in ('beide', 'du') else '')
RECHTS = any(w in ('beide', 'du') for w in WUNSCH)      # dort waere die linke Uhr angeschnitten neben der rechten zu sehen: ein Bild statt ihrer
AUF, WAND, FZU, FZ1, FZ2 = [any(w.startswith(p) for w in WUNSCH) for p in ('tuerauf', 'wand', 'fensterzu', 'fensterz1', 'fensterz2')]   # z1, z2: Fluegel halb und fast zu (Teil A, 01)
SONNE = '#ffd9a0'
gbau = bau


def tauschen(t, L):
    for a, b in L:
        assert t.count(a) == 1, (t.count(a), a)
        t = t.replace(a, b)
    return t


def uhr9(x, y, z, r, c):
    gbau(lambda: zifferblatt(r, c), x, y, z)


def tuerwand():
    """Rueckwand mit echtem Loch, Rahmen, Tuerblatt, Flur dahinter"""
    x0, x1, h = 2.5, 3.4, 2.05
    for o in list(bpy.context.scene.objects):                                    # Wand, Sockel, Leisten der Rueckwand
        if o.type == 'MESH' and o.dimensions.x > 7 and o.dimensions.y < .3 and 3.4 < o.location.y < 3.7 and o.location.z < 3.0:
            bpy.data.objects.remove(o)
    wand(-4.0, 4.0, B, 3.3, mat('#f3c877', noise=.05, noise_scale=1.5), [(x0, x1, 0, h)], t=.2)
    for a, b in ((-3.8, x0 - .09), (x1 + .09, 3.8)):
        g2.box((a + b) / 2, B - .012, 0, b - a, .025, 3.3 * .36, mat('#5fae9a', noise=.05), 0)
        g2.box((a + b) / 2, B - .03, 3.3 * .36, b - a, .06, .06, '#ffffff', .01); g2.box((a + b) / 2, B - .03, 0, b - a, .06, .12, '#ffffff', .01)
    W_ = mat('#fff6e6', .6)
    for x in (x0 - .045, x1 + .045):
        g2.box(x, B + .08, 0, .12, .28, h + .02, W_, .015)
    g2.box((x0 + x1) / 2, B + .08, h, x1 - x0 + .21, .28, .12, W_, .015)
    g2.box((x0 + x1) / 2, B + .08, -.02, x1 - x0, .3, .035, mat('#b8763a', .6, wood=True), .005)

    def blatt():                                                                 # Band rechts im Ursprung, Blatt nach -x
        c, c2, w = mat('#cf5a3c', .55), mat('#e27a56', .55), x1 - x0 - .02
        g2.box(-w / 2, 0, .012, w, .05, h - .016, c, .012)
        for s in (-1, 1):
            g2.box(-w / 2, s * .028, .2, w - .24, .012, .62, c2, .01); g2.box(-w / 2, s * .028, 1.0, w - .24, .012, .86, c2, .01)
            tube([(-w + .07, 0, .98), (-w + .07, s * .075, .98), (-w + .19, s * .08, .98)], .014, mat('#e0a83a', .3, .7)); g2.box(-w + .07, s * .03, .88, .05, .012, .2, mat('#e0a83a', .3, .7), .004)
        prism([(-.15, 0), (.15, 0), (.15, .2), (0, .27), (-.15, .2)], .012, mat('#ffd23e', .8), (-w / 2, -.04, 1.38)); ball(-w / 2, -.052, 1.5, .055, mat('#ff8a4a', .8), (1, .1, 1), sub=3)
    gbau(blatt, x1 - .01, B + (.0 if AUF else .06), 0, 97 if AUF else 0)
    # Flur
    g2.box(3.0, 5.0, -.1, 4.4, 2.6, .1, mat('#d9a86a', .5, noise=.05), 0)
    F1 = mat('#ffdca0', .9, noise=.05)
    g2.box(3.0, 6.0, 0, 4.4, .1, 3.0, F1, 0); g2.box(3.0, 5.93, 0, 4.4, .03, 1.2, mat('#6aa9c9', .8), 0); g2.box(3.0, 5.92, 1.2, 4.4, .05, .06, '#ffffff', .01)
    for x in (.85, 5.15):
        g2.box(x, 4.9, 0, .1, 2.3, 3.0, F1, 0)
    g2.box(3.0, 4.9, 3.0, 4.4, 2.4, .1, mat('#fff3dc'), 0)
    gbau(lambda: picture(0, 0, 0, .8, .6, '#8fd0ff', '#ffe28a', frame='#c98748'), 2.75, 5.94, 1.5)
    for i, c in enumerate(('#e8553c', '#8a5fd0')):
        ball(3.55 + i * .42, 5.8, 1.05, .24, mat(c, .95, noise=.1), (.62, .34, 1.2), lumpy=.1)
        cyl(3.55 + i * .42, 5.9, 1.36, .015, .1, mat('#e0a83a', .3, .7), rot=(90, 0, 0))
    area(3.0, 4.8, 2.9, 1.4, 34, '#fff0d4')


def pult_zwei():
    """Hauptpult fuer DU (x -.42) und JULE (x .42): zwei Hefte, Stifte, ein Buch"""
    desk(1.7, top='#d2904c')
    for x, r, c in ((-.44, 184, '#5db04a'), (.4, 175, '#ffb52e')):
        def heft():
            box(0, 0, 0, .44, .3, .006, mat(c, .8), .002)
            for s in (-1, 1):
                box(s * .108, 0, .006, .208, .286, .007, '#fffaf0', .002)
                for i in range(6):
                    box(s * .108, .1 - i * .038, .013, .17, .0025, .0006, '#a9c4ea', 0)
        place(heft, x, -.04, .706, r)
    pencils(.0, .16, .705, '#3f7fd1')
    o = cyl(-.12, -.1, .70, .0075, .17, mat('#ffcf3a'), rot=(0, 90, 38), seg=8); o.location.z = .714
    book(.02, -.16, .705, .19, .25, .03, '#e8553c', 12)
    box(.74, .1, .705, .07, .04, .03, mat('#ff9ab0'), .01, 20)


def fluegel():
    """Fensterfluegel, Band im Ursprung, laeuft nach -x"""
    w, h = 1.27, 1.33
    for x in (-.04, -w + .04):
        box(x, 0, 0, .08, .05, h, '#ffffff', .012)
    for z, q in ((0, .08), (h * .6, .05), (h - .08, .08)):
        box(-w / 2, 0, z, w - .02, .05, q, '#ffffff', .012)
    box(-w / 2, 0, .04, .05, .045, h - .08, '#ffffff', .01)
    box(-w / 2, .0, .05, w - .1, .008, h - .1, mat('#d8f1ff', .1, alpha=.25), 0)
    tube([(-w + .04, -.03, h * .5), (-w + .04, -.07, h * .5), (-w + .04, -.075, h * .5 - .11)], .012, mat('#e0a83a', .3, .7))


def seite_links():
    """linke Wand: Fensterfluegel (nicht bei wand, sonst liegt sein Schatten im hellen Feld), Heizkoerper, zwei Bilder"""
    if not WAND:
        place(fluegel, -W / 2 + .115, .4 + .64, 1.33, 90 if FZU else 90 + (24 if FZ1 else 10 if FZ2 else 38))
    for y in (.4, 2.3):
        for i in range(9):
            cyl(-W / 2 + .1, y - .5 + i * .125, .18, .045, .62, mat('#fff3dc', .4), bevel=.02, seg=14)
        box(-W / 2 + .12, y, .16, .1, 1.1, .04, '#fff3dc', .01)
    place(lambda: picture(0, 0, 0, .95, .68, '#8fd0ff', '#ffe28a', frame='#c98748'), -W / 2, -1.45, 1.62, 90)
    place(lambda: picture(0, 0, 0, .62, .8, '#ffd98a', '#ff8a5c', frame='#c98748'), -W / 2, -2.5, 1.56, 90)


_q = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klasse.py')).read()
_kopf, _rest = _q.split('# ================= Ansicht a: Blick zur Tafel =================\n')
_a, _b = _rest.split('# ================= Ansicht b: Pult von vorn, Blick zur Rueckwand =================\n')
exec(compile(_kopf, 'klasse.py', 'exec'), globals())
if VIEW == 'a':
    i0, i1 = _a.index('# rechts: Landkarte'), _a.index('# Fenster links (Seitenwand)')
    _a = _a[:i0] + 'tuerwand()\n' + _a[i1:]
    j0, j1 = _a.index('# Geometrie auf der Tafel'), _a.index("text('Mathe', tx + 2.02")
    _a = _a[:j0] + _a[j1:]
    _a = tauschen(_a, [
        ("clock(2.62, B, 2.72, .24)", "uhr9(2.95, B - .01, 2.68, .24, '#e8553c')"),
        ("place(pult, 1.95, 2.35, 0, -6)", "place(pult, .7, 2.1, 0, -4)"),
        ("cyl(.95, 3.1, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(.95, 3.1, .34, .09,", "cyl(2.12, 3.2, 0, .13, .34, mat('#3f7fd1'), r2=.17); ball(2.12, 3.2, .34, .09,"),
        ("-W / 2, 4.2, 33, slant=-.12", "-W / 2, 4.2, 14, SONNE, slant=-.02"),
        ("render('klasse', 'a', {", "render('e9_klasse', 'a', {'brandt': (-.5, 2.5, 0), 'tuerschwelle': (2.95, 3.45, 0), 'uhr': (2.95, B - .085, 2.68), 'pult_oben': (.7, 2.1, .77), 'igel': (.45, 3.38, 1.7), ")])
    exec(compile(_a, 'klasse.py', 'exec'), globals())
else:
    B, F = 3.5, 'Baloo2-ExtraBold.ttf'
    m0, m1 = _b.index('def main():'), _b.index('old = set(')
    _b = _b[:m0] + 'main = pult_zwei\n' + _b[m1:]
    p0, p1 = _b.index('# 1x1-Poster rechts'), _b.index('# Wimpelkette')
    _b = _b[:p0] + "uhr9(2.95, B - .01, 2.3, .25, '#e8553c')\npicture(2.95, B - .02, 1.36, .86, .52, '#8fd0ff', '#ffe28a', frame='#c98748')\n" + _b[p1:]
    _b = tauschen(_b, [
        ("clock(-2.1, B, 2.32, .25, '#3f7fd1')", "picture(-2.1, B - .02, 2.32, .6, .46, '#ffd98a', '#ff8a5c', frame='#c98748') if RECHTS else uhr9(-2.1, B - .01, 2.32, .25, '#3f7fd1')"),
        ("outlook(1.35, 1.4)", "outlook(1.35, 1.4, cross=0 if y < 1 else 2)"),
        ("# hintere Tische\n", "seite_links()\n"),
        ("enumerate(((-1.55, 1.55), (1.55, 1.55))):", "enumerate(((-2.3, .88), (1.95, 1.75), (-.2, 1.98))):"),
        ("place(lambda: (desk(), chair(['#ffb52e', '#5db04a'][i]),", "place(lambda: (desk(), place(lambda: chair(['#ffb52e', '#5db04a', '#8a5fd0'][i]), 0, .62, 0),"),
        ("['#e8553c', '#3f7fd1'][i], 10)", "['#e8553c', '#3f7fd1', '#ffb52e'][i], 10)"),
        ("['#6cc4e8', '#ff6f91'][i])), x, y, 0, (-3, 4)[i])", "['#6cc4e8', '#ff6f91', '#ffd23e'][i])), x, y, 0, (0, 3, -2)[i])"),
        ("place(lambda: chair('#e8553c'), 0, .62, 0)", "place(lambda: chair('#e8553c'), -.42, .62, 0); place(lambda: chair('#3f8fd0'), .42, .62, 0)"),
        ("sunpatch([(-.3, 1.35, 1.05, 2.65), (1.65, 1.35, 2.95, 2.65)], -W / 2, 4.0, 33, slant=-.12,", "sunpatch([(-.85, 1.1, 1.1, 3.05), (1.25, 1.1, 3.2, 3.05)] if WAND else [(-.3, 1.35, 1.05, 2.65), (1.65, 1.35, 2.95, 2.65)], -W / 2, 4.4 if WAND else 4.2, 7 if WAND else 14, SONNE, slant=-.02,"),
        ("render('klasse', 'b', {", "render('e9_klasse', 'b', {'du': (-.42, .62, 0), 'jule': (.42, .62, 0), 'jule24': (-2.3, 1.5, 0), 'neben1': (1.95, 2.37, 0), 'neben2': (-.2, 2.6, 0), 'uhr': (-2.1, B - .085, 2.32), 'uhr2': (2.95, B - .085, 2.3), 'griff': (-3.0, .1, 2.0), ")])
    exec(compile(_b, 'klasse.py', 'exec'), globals())
