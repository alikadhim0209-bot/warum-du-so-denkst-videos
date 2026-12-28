"""Folge 7: der Flur am Tag, mit Standspiegel und offener Haustuer. Umbau von sets/flur.py (bleibt unveraendert, wird geladen und an wenigen Stellen ersetzt). Nur Ansicht a.
Welt: Raum x -3.2..3.2, y -4.2..1.7, z 0. Standspiegel (-2.7, .1), Glas schaut nach +x (Glasmitte (-2.62, .1, 1.05), .62 x 1.5 m, gemalt; das Spiegelbild kommt als 2D).
Haustuer rechts: Oeffnung in der Wand x 3.2, y -.45...65, z 0..2.12, Fluegel liegt innen offen an der Wand (y -1.55..-.5). Dahinter eben weiter (z 0): Weg y -.45...65 bis zum Tor bei x 6.0, Gehweg x 6.2..7.9, Strasse, Jules weisses Haus.
Platz frei: x -1.95..6, y -.45...65 (die Schlange). DU (-1.85, .1), MAMA (-1.0, .15), PAPA (-.2, .1), KRANZ (.7, .1), HUND (1.6, .05), alle blick 180; weitere Leute (2.5, .1), (3.4, .1), (4.2, .05), (5.0, .15) bis vors Tor.
Bei der Fahrt spiegel ist der Standspiegel ausgeblendet (SPIEGEL)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e7_g2hilfe import quelle, fahrten
T0, T1, TH = -.45, .65, 2.12                                                 # Haustuer: y von, bis, Hoehe


def rechte_wand():
    """Rechte Wand mit Loch fuer die Haustuer, samt Vertaefelung."""
    for y0, y1, z0, z1 in ((-4.2, T0, 0, H), (T1, 1.8, 0, H), (T0, T1, TH, H)):
        noshadow(box(RW + .1, (y0 + y1) / 2, z0, .2, y1 - y0, z1 - z0, WALL, 0))
    for y0, y1 in ((-4.1, T0 - .16), (T1 + .16, 1.7)):
        box(RW - .012, (y0 + y1) / 2, 0, .024, y1 - y0, .92, BL, 0); box(RW - .03, (y0 + y1) / 2, .92, .06, y1 - y0, .06, CR, .012); box(RW - .03, (y0 + y1) / 2, 0, .06, y1 - y0, .14, CR, .012)
    for y in (T0 - .08, T1 + .08):
        box(RW - .02, y, 0, .08, .16, TH + .02, CR, .015); box(RW + .1, y + (.07 if y < 0 else -.07), 0, .22, .03, TH, CR, .006)
    box(RW - .02, (T0 + T1) / 2, TH, .08, T1 - T0 + .34, .16, CR, .015); box(RW + .1, (T0 + T1) / 2, TH - .02, .22, T1 - T0, .03, CR, .006)
    box(RW + .1, (T0 + T1) / 2, -.04, .24, T1 - T0, .046, mat('#a8683a', .5, wood=True), .01)


_ERS = [
    ("for s in (-1, 1):\n    noshadow(box(s * (RW + .1), -1.2, 0, .2, 6, H, WALL, 0))", "rechte_wand()\nfor s in (-1,):\n    noshadow(box(s * (RW + .1), -1.2, 0, .2, 6, H, WALL, 0))"),
    ("laeufer(-.1, .25, 4.3, .95)", "laeufer(.35, .1, 4.7, .95)"),
    # Tuerrahmen leer: die alten Messstriche mit DU, JULE, Mama, Papa, Hund gehoeren nicht in diese Folge
    ("def strich(x, z, L, m, tilt=0.0, d=.01):\n", "def strich(x, z, L, m, tilt=0.0, d=.01):\n    return\n"),
    ("def zahl(s, x, z, m, size=.036, tilt=0):\n", "def zahl(s, x, z, m, size=.036, tilt=0):\n    return\n"),
    ("    ball(JX + .075, FY, 1.45 + i * .034, .007, PR, (1, .3, 1), sub=1)", "    pass"),
]
exec(compile(quelle('flur', _ERS, bis="camera((.0, -3.9, 1.45), (.0, 1, 1.12), 30)"), 'flur.py', 'exec'), globals())
from bl import *


def tint(c, k):
    return '#%02x%02x%02x' % tuple(max(0, min(255, int(int(c[j:j + 2], 16) * k))) for j in (1, 3, 5))


# ---------- Standspiegel: Holzrahmen auf zwei Fuessen, leicht gekippt ----------
def spiegel():
    """um (0, 0), Glas schaut nach -y"""
    hz = mat('#b5703a', .5, wood=True)
    for s in (-1, 1):
        box(s * .41, .03, 0, .05, .06, 1.35, hz, .012); box(s * .41, .03, 0, .07, .46, .05, hz, .015); ball(s * .41, .03, 1.38, .04, BRASS, sub=3)
        cyl(s * .385, .03, 0, .022, .03, BRASS, rot=(0, 90, 0), seg=14).location.z = 1.05
    box(0, .03, .1, .8, .04, .04, hz, .01)
    N = []
    N.append(box(0, 0, .25, .74, .05, 1.62, hz, .03)); N.append(box(0, -.024, .31, .62, .012, 1.5, mat('#a9d3e6', .12, emit=.28), 0))
    for x, w in ((-.12, .13), (.05, .04)):
        N.append(prism([(-w / 2 - .12, 0), (w / 2 - .12, 0), (w / 2 + .14, 1.2), (-w / 2 + .14, 1.2)], .002, mat('#e4f6ff', .2, emit=.45), (x, -.032, .46)))
    N.append(prism([(-.37, 0), (.37, 0), (.3, .12), (.12, .15), (0, .2), (-.12, .15), (-.3, .12)], .05, hz, (0, 0, 1.86), bevel=.01)); N.append(ball(0, -.02, 1.97, .035, BRASS, sub=3))


with cap() as _c:
    group(spiegel, -2.7, .1, 0, 90)
SPIEGEL = _c.o

# ---------- Haustuer: rot wie von aussen (sets/strasse.py), liegt innen offen an der Wand ----------
with cap() as _c:
    box(RW - .05, -1.03, .02, .06, 1.04, 2.06, mat('#d9482f', .5), .02)
    for z, h in ((.2, .7), (1.05, .8)):
        box(RW - .085, -1.03, z, .02, .72, h, mat('#e8644a', .5), .02)
    ball(RW - .13, -1.42, 1.02, .045, BRASS, sub=3); cyl(RW - .09, -1.42, 1.0, .03, .04, BRASS, rot=(0, 90, 0), seg=16)
    box(RW - .1, -1.03, 1.55, .02, .3, .1, mat('#e2ab3c', .3, .6), .01)
    box(2.78, .1, .001, .62, .95, .02, mat('#8f6a45', 1, noise=.25, noise_scale=30), .008)                 # Fussmatte
    for i in range(3):                                                       # Schluesselbrett neben der Tuer
        ball(RW - .05, .98 + i * .09, 1.5, .014, BRASS, sub=2)
    box(RW - .03, 1.07, 1.46, .03, .34, .12, mat('#c98748', .55, wood=True), .01)
    for i, c in enumerate(('#cfd6e2', '#e2ab3c')):
        cyl(RW - .06, .98 + i * .18, 1.36, .02, .012, c, rot=(0, 90, 0), seg=14); box(RW - .06, .98 + i * .18, 1.27, .008, .012, .09, c, .002)

# ---------- vierte Wand: nur fuer zurueck und spiegel im Anschnitt ----------
gegenwand(-4.1, 2 * RW, H, WALL, sockel=BL, sockelh=.92, leiste='#fff3dc', bilder=[(-2.3, 1.45, .6, .7, '#a9e0b0'), (-1.2, 1.55, .7, .5, '#ffb38a'), (.9, 1.5, .6, .7, '#8fd0ff')])
_k = box(-1.7, -3.85, 0, 1.3, .4, .8, mat('#c98748', .55, wood=True), .02); group(lambda: plant(0, 0, .8, '#4f8fc0'), -1.9, -3.85, .8)
for o in (_k,):
    o.visible_shadow = False

# ---------- linke Wand: Bilder, Bank mit Kissen, Topfpflanze ----------
def links():
    """um (0, 0), Wand bei y 0, schaut nach -y"""
    for x, z, w, h, c in ((-1.35, 1.3, .62, .78, '#8fd0ff'), (-.62, 1.5, .5, .5, '#ffb38a'), (.0, 1.3, .5, .66, '#a9e0b0'), (.62, 1.45, .44, .54, '#ffd98a')):
        picture(x, 0, z, w, h, c)
    box(-.75, -.24, .4, 1.5, .42, .07, mat('#c98748', .55, wood=True), .02); box(-.75, -.24, .47, 1.42, .38, .07, mat('#e07a5a', .9), .03)
    for sx in (-1.42, -.08):
        box(sx, -.24, 0, .06, .36, .4, mat('#c98748', .55, wood=True), .012)
    for i, c in enumerate(('#ffd23e', '#2fa9a0')):
        o = box(-1.15 + i * .75, -.1, .56, .4, .14, .36, mat(c, .9), .06); o.rotation_euler = (math.radians(-14), 0, 0)
    for i, c in enumerate(('#3f7fd1', '#ffc02e')):
        for q in (-.07, .07):
            ball(-1.1 + i * .6 + q, -.26, .05, .06, c, (.75, 1.6, .75), sub=3)
    group(lambda: plant(0, 0, 1.15, '#4f8fc0'), .62, -.3, 0)


group(links, -RW, -2.15, 0, 90)

# ---------- draussen: Vorgarten, Weg bis zum Tor, Strasse, Jules Haus ----------
with cap() as AUSSEN:
    box(4.75, .1, -.09, 2.9, 40, .06, mat('#74bf47', .95, noise=.2, noise_scale=3), 0)
    grass(3.45, -4.2, 6.0, -.55, 900, '#6cbd38', .08); grass(3.45, .75, 6.0, 4.5, 900, '#7fca48', .08)
    for i in range(6):
        box(3.62 + i * .46, .1, -.05, .43, 1.12, .05, mat(tint('#e0c7a2', (.93, 1)[i % 2]), .9), .02)
    for s, y in ((-1, -.75), (1, .95)):                                      # Blumen am Weg
        flowers(3.7, y - .12, 5.7, y + .12, 46, h=.3, cols=('#ff6f91', '#ffd23e', '#ffffff', '#b06fe0'))
    for y in (-.62, .82):                                                    # Torpfosten, Zaun
        box(6.0, y, -.05, .3, .28, 1.35, mat('#d9b48c', .9, noise=.08), .03); box(6.0, y, 1.3, .4, .38, .09, '#fff0d8', .02); ball(6.0, y, 1.47, .11, '#fff0d8')
    pm = mat('#fff4de', .7)
    for y0, y1 in ((-7, -.85), (1.05, 7)):
        n = int((y1 - y0) / .2)
        for i in range(n):
            box(6.0, y0 + (i + .5) * .2, .05, .035, .11, .82, pm, .008)
        for z in (.25, .66):
            box(5.96, (y0 + y1) / 2, z, .035, y1 - y0, .07, pm, .006)
    box(5.62, 1.02, .1, .66, .04, .8, mat('#3f8f88', .7), .01)               # Torfluegel, offen
    for i in range(6):                                                       # Gehweg, Bordstein, Strasse
        for j in range(26):
            box(6.45 + (i % 4) * .5, -6.2 + j * .5 + (i % 2) * .25, -.09, .485, .485, .06, mat(tint('#dcc6a4', (.92, 1, 1.04)[(i + j * 2) % 3]), .9, noise=.07), .012, seg=2) if i < 4 else None
    box(8.42, 0, -.2, .16, 60, .17, '#c3c1c4', .02); box(11, 0, -.24, 5.2, 80, .06, mat('#737a92', .95, noise=.1), 0); box(13.62, 0, -.2, .16, 60, .17, '#c3c1c4', .02)
    box(15.2, 0, -.18, 3.0, 60, .13, mat('#dcc3a0', .9, noise=.1), 0); box(40, 0, -.2, 47, 120, .1, mat('#6fb944', .95, noise=.2), 0)
    for i in range(-3, 4):
        box(11, i * 1.9, -.18, .11, 1.0, .006, '#f3f0e2', 0)
    for y, w, r_, sh in ((-2.2, '#eef2ee', '#c2503c', '#3f6f9a'), (7.4, '#a8d4ea', '#cf5638', '#fff0d8'), (-9.4, '#ffd9a0', '#a9483a', '#3f8f88')):
        group(lambda: house(0, 3, 6.4, 6, 5.6, w, r_, 0, 2, 3, True, sh), 20.0, y, -.1, -90)
    for y0, y1 in ((-9, -3.0), (-1.2, 10)):
        hedge(17.0, y0, 17.0, y1, .8, .6, '#4a9a3c')
    for x, y in ((23, 2.6), (30, 4.2), (30, 1.0), (18.6, -9.8), (19, 12.5)):
        group(lambda: tree(0, 0, 6.2, '#4f9e35', s=1.5), x, y, -.1)
    for i in range(10):                                                      # Himmel als grosse Tafel, unten heller
        k = i / 9; c = '#%02x%02x%02x' % tuple(int(a + (b - a) * k) for a, b in zip((0xd4, 0xee, 0xff), (0x62, 0xb8, 0xf6)))
        box(60, 0, -4 + i * 4, .1, 160, 4.02, mat(c, 1, emit=1.0), 0)
for o in AUSSEN.o:
    o.visible_diffuse = False
    if o.type == 'MESH' and o.matrix_basis.translation.x > 25:
        o.visible_shadow = False
_co = bpy.data.collections.new('aussen'); bpy.context.scene.collection.children.link(_co)
for o in AUSSEN.o:
    if o.type in ('MESH', 'CURVE'):
        _co.objects.link(o)
_d = bpy.data.lights.new('aussensonne', 'SUN'); _d.energy, _d.angle, _d.color = 2.4, .03, rgb('#fff0d2')[:3]
_o = bpy.data.objects.new('aussensonne', _d); _o.rotation_euler = (math.radians(20), math.radians(-48), 0); bpy.context.scene.collection.objects.link(_o)
_o.light_linking.receiver_collection = _co
area(2.5, .1, 2.6, 1.0, 14, '#fff4e0')

camera((.0, -3.9, 1.45), (.0, 1, 1.12), 30)
render('e7_flur', 'a', {'du': (-1.85, .1, 0), 'mama': (-1.0, .15, 0), 'papa': (-.2, .1, 0), 'kranz': (.7, .1, 0), 'hund': (1.6, .05, 0), 'tuer': (3.2, .1, 0), 'draussen': (4.2, .05, 0), 'spiegel': (-2.7, .1, 0)})
