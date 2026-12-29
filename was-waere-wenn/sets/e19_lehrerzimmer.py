"""Folge 19: das Lehrerzimmer (06). Klein, warm, voll leerer Sitze. Moebelart wie e9_wohnzimmer, neu gestellt. Meter, x rechts, y hinten, z hoch. Raum x -3.2..3.2, y -3.2..2.6, H 2.8. Ansicht a.
ELF SITZPLAETZE, jeder mit einer MULDE im Polster (Sitz z .44, Stuehle .47):
  Sofa fuer vier an der Rueckwand, Blick -90: s1 (-1.75, 1.72) s2 (-1.1, 1.72) s3 (-.45, 1.72) = FRAU PROBST, DU setzt sich auf sie, s4 (.2, 1.72)
  Sessel: s5 links (-2.45, .55) Blick 0, s6 rechts (1.42, 1.25) Blick 200      Stuehle: s7 (1.95, .15) Blick 180, s8 (1.75, -.65) Blick 165, s9 (-2.25, -.55) Blick 15, s10 (-.95, -1.15) Blick 90, s11 (.35, -1.2) Blick 90
TISCH Mitte (-.6, .45), 1.3 x .62, Platte z .47. KUCHEN auf der Platte (-.55, .42), Halbmesser .17, ein Stueck fehlt schon, das naechste nimmt DU: es steht einzeln auf dem Teller (-.2, .58, .485), Requisite malt die Engine.
Fahrten: sets/fahrten/e19_lehrerzimmer.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
from bl import _world, _sun
from e9_g1hilfe import bau, tuch
reset(19)
HZ, HZ2, HZ3 = mat('#b8763a', .6, wood=True), mat('#8a5a33', .65, wood=True), mat('#c98a4e', .6, wood=True)
WAND, SOCKEL, LE = mat('#f2dcae', .95, noise=.03), mat('#8fb0a0', .9, noise=.03), mat('#fff8ea', .7)
XW, YV, YR, HO = 3.2, -3.2, 2.6, 2.8
# ---------- Raum ----------
for i in range(24):                                                       # Dielen
    x = -XW + (i + .5) * 2 * XW / 24
    box(x, (YV + YR) / 2, -.08, 2 * XW / 24 - .008, YR - YV, .08, mat(('#c08a55', '#b98049', '#c89460')[i * 7 % 3], .7, wood=True), .004)
box(0, YR + .05, 0, 2 * XW + .2, .1, HO, WAND, 0); box(-XW - .05, (YV + YR) / 2, 0, .1, YR - YV, HO, WAND, 0); box(XW + .05, (YV + YR) / 2, 0, .1, YR - YV, HO, WAND, 0); box(0, (YV + YR) / 2, HO, 2 * XW + .2, YR - YV, .1, LE, 0)
box(0, YR - .012, 0, 2 * XW, .03, 1.0, SOCKEL, 0); box(0, YR - .02, 1.0, 2 * XW, .05, .06, LE, .01); box(0, YR - .02, 0, 2 * XW, .05, .12, LE, .01)
for s in (-1, 1):
    box(s * (XW - .012), (YV + YR) / 2, 0, .03, YR - YV, 1.0, SOCKEL, 0); box(s * (XW - .02), (YV + YR) / 2, 1.0, .05, YR - YV, .06, LE, .01); box(s * (XW - .02), (YV + YR) / 2, 0, .05, YR - YV, .12, LE, .01)
# Teppich, Rand mit Streifen
for w, d, z, c in ((4.5, 3.1, .012, '#b9573f'), (4.2, 2.8, .015, '#e9c98a'), (4.05, 2.65, .018, '#c96a4a')):
    box(-.35, .15, 0, w, d, z, mat(c, 1, noise=.12, noise_scale=30, bump=.25), .006)


def kissen(b, t, z, h, c, tief=.05, bx=.17, by=.15):
    """Polster b x t, Oberkante z + h, mit einer Mulde, als haette sich eben jemand gesetzt"""
    m = mat(c, .95, noise=.06, noise_scale=40, bump=.15); r = .05
    def f(u, v):
        x, y = (u - .5) * b, (v - .5) * t; ex, ey = max(0, abs(x) - b / 2 + r) / r, max(0, abs(y) - t / 2 + r) / r
        rand = 1 - min(1, math.hypot(ex, ey)) ** 2; m_ = math.exp(-((abs(x) - .075) / .1) ** 2 - ((y + .01) / by) ** 2) * (.8 if abs(x) < .075 else 1)
        return x, y, z + h - r + r * math.sqrt(max(0, rand)) - tief * m_
    tuch(f, 48, 44, m); box(0, 0, z, b - .015, t - .015, h - r * .7, m, .02)


def sofa():
    c, c2 = '#5f86a8', '#6f97b8'; m = mat(c, .95, noise=.06, noise_scale=40, bump=.15); B = 2.62
    box(0, .02, .1, B, .72, .2, m, .05); box(0, .34, .12, B, .2, .78, m, .08)
    for q in (-1, 1):
        box(q * (B / 2 + .06), .0, .1, .17, .8, .54, m, .07)
        for y in (-.28, .3):
            cyl(q * (B / 2 - .1), y, 0, .03, .11, HZ2, r2=.022, seg=16)
    for i in range(4):
        bau(lambda: kissen(.64, .6, .28, .19, c2, .095), -.975 + .65 * i, -.03, 0, 0)
        o = box(-.975 + .65 * i, .22, .46, .62, .14, .4, mat(c2, .95, noise=.06, noise_scale=40, bump=.15), .06); o.rotation_euler.x = math.radians(-10)


def sessel(c, c2):
    m = mat(c, .95, noise=.06, noise_scale=40, bump=.15); box(0, .02, .1, .66, .66, .2, m, .05); box(0, .32, .12, .7, .18, .8, m, .08)
    for q in (-1, 1):
        box(q * .37, 0, .1, .15, .7, .5, m, .06)
        for y in (-.25, .28):
            cyl(q * .3, y, 0, .03, .12, HZ2, r2=.022, seg=16)
    kissen(.58, .56, .28, .19, c2, .095)


def stuhl(c):
    for q in (-1, 1):
        for y in (-.18, .19):
            cyl(q * .19, y, 0, .02, .42, HZ3, r2=.024, seg=14)
        o = box(q * .19, .215, .4, .036, .03, .5, HZ3, .01); o.rotation_euler.x = math.radians(-6)
    box(0, 0, .39, .46, .44, .035, HZ3, .012); kissen(.42, .4, .42, .065, c, .045)
    for z in (.62, .76):
        box(0, .235 + (z - .6) * .1, z, .4, .025, .09, HZ3, .012)


PL = [('s1', -1.75, 1.72, -90, 0), ('s2', -1.1, 1.72, -90, 0), ('s3', -.45, 1.72, -90, 0), ('s4', .2, 1.72, -90, 0), ('s5', -2.45, .55, 0, '#c9843f'), ('s6', 1.42, 1.25, 200, '#7a9a5a'),
      ('s7', 1.95, .15, 180, '#d9604a'), ('s8', 1.75, -.65, 165, '#e0b04a'), ('s9', -2.25, -.55, 15, '#d9604a'), ('s10', -.95, -1.15, 90, '#6f97b8'), ('s11', .35, -1.2, 90, '#e0b04a')]
bau(sofa, -.775, 1.75, 0, 0)
for n, x, y, w, c in PL[4:]:
    if n in ('s5', 's6'):
        bau(lambda: sessel(c, {'#c9843f': '#d9964f', '#7a9a5a': '#8bab6a'}[c]), x, y, 0, w + 90)
    else:
        bau(lambda: stuhl(c), x, y, 0, w + 90)


def tisch():
    box(0, 0, .43, 1.3, .62, .04, HZ, .014); box(0, 0, .16, 1.1, .46, .025, HZ2, .01)
    for q in (-1, 1):
        for y in (-.24, .24):
            cyl(q * .57, y, 0, .026, .43, HZ2, r2=.03, seg=16)
    for i, (x, y) in enumerate(((-.5, .16), (.56, .22), (.52, -.2), (-.5, -.12))):                # abgestellte Becher
        c = ('#e8705a', '#7fb0c8', '#f0c860', '#8fb070')[i]; cyl(x, y, .47, .034, .075, mat(c, .4), r2=.038, bevel=.006); cyl(x, y, .54, .032, .005, mat('#5a3420', .3))


bau(tisch, -.6, .45, 0, 0)


def kuchen():
    te, gu, cr = mat('#fffaf0', .3), mat('#8a4a2a', .5, noise=.1), mat('#fff2d8', .6); cyl(0, 0, 0, .23, .016, te, bevel=.006, r2=.24, seg=48)
    a0, a1 = math.radians(20), math.radians(325); n = 44
    for z0, h, r, m in ((.016, .045, .17, mat('#e0a860', .9, noise=.15)), (.061, .014, .168, cr), (.075, .04, .17, mat('#e0a860', .9, noise=.15)), (.115, .02, .174, gu)):
        P = [(0, 0)] + [(math.cos(a0 + (a1 - a0) * i / n) * r, math.sin(a0 + (a1 - a0) * i / n) * r) for i in range(n + 1)]; prism(P, h, m, (0, 0, z0 + h / 2), (-90, 0, 0), .002)
    for i in range(9):
        a = a0 + (a1 - a0) * (i + .5) / 9; ball(math.cos(a) * .125, -math.sin(a) * .125, .15, .02, mat('#d8303a', .25), sub=3); ball(math.cos(a) * .125, -math.sin(a) * .125, .138, .026, cr, (1, 1, .5), sub=2)


bau(kuchen, -.6, .43, .47, 0)
# ---------- Rueckwand: Faecher, Brett, Uhr, Fenster ----------
def faecher():
    m = mat('#d9a262', .7, wood=True); r = random.Random(4); box(0, .1, 1.18, 1.5, .02, 1.1, HZ2, 0)
    for i in range(6):
        box(-.75 + i * .3, 0, 1.18, .022, .26, 1.12, m, .004)
    for j in range(5):
        box(0, 0, 1.18 + j * .275, 1.52, .26, .022, m, .004)
        if j < 4:
            for i in range(5):
                for q in range(r.randint(1, 5)):
                    box(-.6 + i * .3 + r.uniform(-.01, .01), -.01, 1.204 + j * .275 + q * .014, .22, .2, .012, mat(r.choice(('#fffdf5', '#f4e6c8', '#cfe3f0', '#f5c9c0', '#e8e0a8')), .9), .001, r.uniform(-5, 5))
bau(faecher, -2.2, 2.44, 0, 0)
box(-.55, 2.575, 1.32, 1.3, .03, .82, HZ3, .012); box(-.55, 2.565, 1.36, 1.22, .03, .74, mat('#cf9d66', 1, noise=.2, noise_scale=50), 0)
_r = random.Random(9)
for i in range(11):
    x, z = -1.05 + (i % 5) * .25 + _r.uniform(-.02, .02), 1.42 + (i // 5) * .22 + _r.uniform(-.02, .02); o = box(x, 2.546, z, .17, .004, .2, mat(('#fffdf5', '#ffe07a', '#bfe0f0', '#f7b8b0', '#d8ecb0')[i * 3 % 5], .9), .001); o.rotation_euler.y = _r.uniform(-.1, .1); ball(x, 2.54, z + .18, .011, mat(('#d8303a', '#3f7fd1', '#4da85c')[i % 3], .3), sub=2)
bl.window(1.75, 2.58, 1.12, 1.4, 1.25, frame='#fffaf0', glass='#bfe3f4')
for s in (-1, 1):
    for i in range(4):
        cyl(1.75 + s * (.86 - i * .07), 2.5, .95, .045, 1.55, mat('#e9b04a', .95), r2=.038)
tube([(.85, 2.48, 2.53), (2.65, 2.48, 2.53)], .018, HZ2)
# rechte Wand: Anrichte mit Kaffeemaschine, linke Wand: Tuer zum Flur
def anrichte():
    box(0, 0, .06, 1.5, .5, .78, HZ, .02); box(0, 0, .84, 1.56, .55, .04, HZ2, .01)
    for q in (-.5, 0, .5):
        box(q, -.255, .12, .46, .02, .66, HZ3, .012); ball(q + .16, -.275, .46, .018, mat('#e2ab3c', .3, .7), sub=2)
    d = mat('#3a3f50', .4); box(-.4, 0, .88, .3, .3, .06, d, .02); box(-.4, .1, .88, .3, .1, .42, d, .02); box(-.4, 0, 1.24, .3, .3, .1, d, .03); cyl(-.4, -.04, .94, .09, .2, mat('#4a2a1a', .1), r2=.075, bevel=.01)
    for i in range(5):
        cyl(.1 + i * .12, .05 * (i % 2), .88, .038, .085, mat(('#e8705a', '#fffaf0', '#7fb0c8', '#f0c860', '#8fb070')[i], .4), r2=.042, bevel=.006)
bau(anrichte, 2.9, 1.35, 0, 90 + 180)
bau(lambda: (box(0, 0, 0, .95, .05, 2.1, mat('#6f9f8f', .6), .012), box(0, -.03, .2, .7, .02, .7, mat('#80b0a0', .6), .012), box(0, -.03, 1.1, .7, .02, .8, mat('#80b0a0', .6), .012), tube([(.36, -.03, 1.0), (.36, -.09, 1.0), (.25, -.09, 1.0)], .014, mat('#e9c46a', .3, .7))), -3.17, 1.35, 0, 90)
plant(-2.85, 2.1, .95); plant(2.85, .3, .8)
# Stehlampe zwischen Sofa und Sessel
cyl(.98, 2.2, 0, .15, .03, HZ2); cyl(.98, 2.2, .02, .016, 1.45, HZ2); cyl(.98, 2.2, 1.42, .22, .3, mat('#ffe2ae', .9, emit=.9), r2=.15)
_sun((52, 0, -28), 1.6, '#ffe6bc', 5); _world('#cfe0ea', '#ffe8cc', .5); area(0, -1.0, 2.7, 3.4, 60, '#fff0d8'); area(1.75, 2.3, 1.75, 1.2, 26, '#d8ecff', rot=(-90, 0, 0)); point(.98, 2.2, 1.6, 12, '#ffcf94', .12)
A = {n: (x, y, .44 if i < 6 else .47) for i, (n, x, y, w, c) in enumerate(PL)}; A.update({'kuchen': (-.6, .43, .47), 'stueck': (-.2, .58, .485)})
camera((.5, -2.9, 1.7), (-.35, 1.2, .75), 24)
render('e19_lehrerzimmer', 'a', A, exposure=.1)
