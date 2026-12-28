"""Folge 5: Bushaltestelle Marktweg im tiefen Schnee, minus acht Grad, tiefe Morgensonne (Umbau von bushalt b). Nur ein Zustand, Fahrten b1-b4.
Gehweg y -.9..2.7 (z 0), vor der Haltestelle festgetreten; Schneewall am Bordstein mit Luecke x -2.5..2.3; Fahrbahn geraeumt und nass; gegenueber Haeuserzeile bei y -9.8 (fuer b3)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bl
from bl import *
from bl import _world, _sun
from e5_winter import *
ZU = zustand('b')
SCHNEE[0] = '#eceffc'
_H = {}


def _ohne(*a, **k):
    pass


def _haus(x, y, w=6, d=5, h=5.2, wall='#f6dfb2', roof='#c65a3a', rot=0, floors=2, cols=3, lit=0, **k):
    winterhaus(x, y, w, d, h, wall, roof, rot, floors, cols, lit=.35, **k)


def _hecke(x1, y1, x2, y2, h=1.0, t=.6, c='#3d7a4a'):
    bl.hedge(x1, y1, x2, y2, h, t, '#3f7d4f')
    decke(x1 - .05, y1 - t * .62, x2 + .05, y1 + t * .62, h - .06, .24, rand=.2)


def _baum(x, y, h=4.0, c='', trunk='', s=1.0):
    _H['n'] = _H.get('n', 0) + 1
    if _H['n'] in (2, 4):
        tanne(x, y, h, 1.2)
    else:
        kahl(x, y, h * 1.15, s, seed=_H['n'])


def _busch(x, y, r=.4, *a, **k):
    ball(x, y, r * .55, r, mat('#3f7d4f', .9, noise=.3), lumpy=.25, sub=3); ball(x, y, r * .8, r * .98, schnee(), scale=(1, 1, .72), lumpy=.14, sub=4)


exec(quelle('bushalt', "light_day(sun=(50, 0, 50), power=5.2)", (
    ("mat('#7cc24a', .95, noise=.25, noise_scale=.8)", 'schnee()'),
    ("mat('#77737f', .9, noise=.12, noise_scale=1.3, bump=.05)", "mat('#6b6b7c', .22, noise=.25, noise_scale=.7)"),
    ("# ---------- Szene ----------\nreset(11)", "reset(11)\nhouse, hedge, tree, bush, grass, flowers, bike, pot = _haus, _hecke, _baum, _busch, _ohne, _ohne, _ohne, _ohne\n"
     "def flowerbox(x, y, z, w, **k):\n    box(x, y, z, w, .2, .17, mat('#9a5a30', wood=True), .02); decke(x - w / 2, y - .1, x + w / 2, y + .1, z + .16, .09)\n"),
    ("mat('#e0c9a4', noise=.12), 0)\ntree", "schnee(), 0)\ntree"),
    ("'#86c25a', seed=2", "'#cfd9f2', seed=2"), ("'#7fb39a', seed=5", "'#b4c3e6', seed=5"),
    ("woods(-34, 34, 33, 1.5, 34, 1.7)", "woods(-34, 34, 33, 1.5, 34, 1.7, ('#a9c4cc', '#94b3c0', '#dfe7f6'))"),
    ("clouds([", "clouds(c='#fff0ea', lst=["),
    ("ball(gx, gy, z0 + .11, .1,", "ball(gx, gy, z0 + .11, .1,"),
)), globals())

# ---------- Gehweg: Schnee, an der Haltestelle festgetreten ----------
def weg(x, y):
    frei = max(0, 1 - max(abs(x - .55) / 3.1, abs(y + .1) / 1.25) ** 4)                              # Trittflaeche
    haus = 1 if .22 < x < 3.68 and .95 < y < 2.24 else 0
    pfad = math.exp(-((y - .15 - .2 * math.sin(x * .7)) / .5) ** 2)                                      # Trampelpfad den Gehweg entlang
    z = .15 + .05 * rausch(x, y, .9) + .02 * rausch(x, y, 4)
    z *= (1 - frei) * (1 - .72 * pfad)
    z += (.016 * rausch(x, y, 3.2) - .001) * frei + .008 * rausch(x, y, 9) * max(frei, pfad)
    z += .16 * max(0, (y - 2.3) / .4) * (0 if haus else 1)
    return -.03 if haus else z
feld(-14, -.95, 14, 2.74, weg, .055)
def wall_(x0, x1, y, h, b, k):
    """Schneewall vom Raeumen"""
    feld(x0, y - b, x1, y + b, lambda x, v: -.14 + (h + .14) * max(0, 1 - ((v - y) / b) ** 2) ** .8 * min(1, (x - x0) / .7, (x1 - x) / .7) ** .6 * (1 + .3 * rausch(x, v, 1.8, k) + .12 * rausch(x, v, 5, k)), .06)
wall_(-14, -2.55, -1.28, .42, .5, 1); wall_(2.35, 14, -1.28, .46, .5, 2); wall_(-45, 45, -8.35, .4, .6, 3)
for i in range(60):
    x = random.uniform(-13, 13)
    if not -2.3 < x < 2.1:
        ball(x, -1.28 + random.uniform(-.45, .3), random.uniform(.0, .3), random.uniform(.05, .13), schnee(), lumpy=.35, sub=2)
# Reste auf der nassen Fahrbahn
for i in range(26):
    x, y = random.uniform(-12, 12), random.choice((-4.8, -4.75, -7.4, -1.95)) + random.uniform(-.16, .16)
    a, b, k = random.uniform(.5, 1.5), random.uniform(.05, .12), random.uniform(0, 60)
    feld(x - a, y - b * 2, x + a, y + b * 2, lambda u, v: -.13 + .035 * min(1, max(0, 1 - ((u - x) / a) ** 2 - ((v - y) / b / 1.6) ** 2 + .8 * rausch(u, v, 5, k))), .05)
# ---------- Wartehaus: Schnee, Eiszapfen ----------
decke(sx - sw / 2 - .17, sy - .12 - (sd + .47) / 2, sx + sw / 2 + .17, sy - .12 + (sd + .47) / 2, 2.545, .27, rand=.2)
zapfen(sx - sw / 2 - .2, sy - .12 - (sd + .6) / 2, sx + sw / 2 + .2, sy - .12 - (sd + .6) / 2, 2.35, 24, (.07, .3), .022)
zapfen(sx - sw / 2 - .22, sy - .9, sx - sw / 2 - .22, sy + .6, 2.35, 8, (.08, .3), .022)
wulst(sx - .95, sy - sd / 2 - .47, sx + .95, sy - sd / 2 - .47, 2.635, .045)
decke(sx + .15 - 1.12, sy + .22 - .2, sx + .15 + 1.12, sy + .22 + .2, .475, .1, frei=lambda x, y: 1.4 - abs(x + .25) / .34)
for px in (-1, 1):
    wulst(sx + px * sw / 2, sy - .4, sx + px * sw / 2, sy + .5, .28, .05)
wulst(sx - sw / 2, sy + sd / 2 + .04, sx + sw / 2, sy + sd / 2 + .04, .28, .06)
# Haltestellenschild, Muelleimer, Briefkasten, Laterne, Zaun
wulst(hx - .16, hy - .08, hx + .16, hy - .08, 2.96, .07); wulst(hx - .3, hy - .05, hx + .3, hy - .05, 2.19, .035); wulst(hx - .19, hy - .05, hx + .19, hy - .05, 1.77, .035)
haufen(hx, hy + .02, 0, .3, .24, .16)
haufen(4.15, 1.75, .82, .25, .25, .13); haufen(4.15, 1.9, .02, .45, .35, .2)
decke(-.51, 2.77, -.19, 3.19, 1.155, .11); haufen(-4.6, 2.3, 3.72, .22, .22, .12); haufen(-4.6, 2.35, .05, .4, .35, .2)
for i in range(38):
    haufen(-4.7 + i * .25, 3.25, .895, .075, .06, .055, .1, 2)
wulst(-4.7, 3.24, 0, 3.24, .69, .04); wulst(0, 3.24, 4.6, 3.24, .69, .04)
feld(-16, 2.7, 16, 9, lambda x, y: .24 + .10 * rausch(x, y, .6) + .03 * rausch(x, y, 2), .2)
for x, y, r in ((-2.3, 4.6, .5), (1.4, 4.3, .42), (6.4, 5.0, .6), (-6.0, 5.8, .55)):
    haufen(x, y, .2, r, r * .8, r * .8)
stelle(lambda: ([tube([(-.5, s * .16, .06), (.45, s * .16, .06), (.6, s * .16, .14), (.62, s * .16, .26)], .02, mat('#b8703a', wood=True)) for s in (-1, 1)], [box(-.1, -.15 + i * .1, .2, .95, .075, .02, mat('#e8483c' if i == 1 else '#d99a5c', wood=True), .006) for i in range(4)],
                [box(x, 0, .07, .04, .34, .13, mat('#b8703a', wood=True), .006) for x in (-.4, .2)], decke(-.5, -.17, .36, .17, .22, .06)), -3.3, 2.5, .3, 12, 1, (70, 0, 0))      # Schlitten am Zaun
# Kirche
ball(-.8, 27, 12.0, 1, schnee(), scale=(.62, .62, 1.35), sub=4)

# ---------- gegenueber (fuer b3): Gehweg, Haeuserzeile, Baeume ----------
def gegenueber():
    feld(-45, -30, 45, -8.7, lambda x, y: .06 + .05 * rausch(x, y, .5) + max(0, -y - 10.5) * .05, .8)
    for x, w, h, wa, ro, sh in ((-15.4, 6, 4.8, '#bfe0d4', '#b3533a', None), (-8.7, 5.8, 4.6, '#ffe09a', '#c65a3a', '#e8705a'), (-2.4, 5.6, 4.9, '#f7b8a0', '#a8482f', '#fff3dc'), (3.9, 5.8, 4.5, '#c9cdf0', '#8f4a5a', '#ffffff'), (10.3, 5.6, 4.9, '#fbe3b8', '#c65a3a', '#3f8f88'), (16.8, 6, 4.7, '#a9d8d0', '#b3533a', None)):
        for q in neu(winterhaus, -x, 12.5, w, 5, h, wa, ro, 0, lit=.4, shutters=sh):
            q.matrix_basis = Matrix.Rotation(math.pi, 4, 'Z') @ q.matrix_basis
    for i, (x, y, h) in enumerate(((-11.9, -9.35, 3.6), (.8, -9.3, 3.8), (13.6, -9.4, 3.6))):
        kahl(x, y, h, .8, seed=20 + i)
    for x in (-5.6, 7.1):
        bl.lamp_post(x, -8.95, 3.4); haufen(x, -8.95, 3.62, .22, .22, .12)
    for x in (-24, -12, 1, 13, 25):
        ball(x, -48, -4, 1, mat('#c6d2ee', 1), scale=(13, 9, 15 + (x % 5)), sub=5, lumpy=.1)
geist(neu(gegenueber))

# ---------- Licht ----------
_sun((66, 0, -44), 3.4, '#ffdcae', 1.6); _sun((50, 0, 60), .5, '#cfe0ff', 20)
sky([(0, '#ffe6cf'), (.10, '#ffdccb'), (.28, '#bcdcfa'), (.7, '#5ba6ee')], .72, (-.65, -.65, .3), '#fff0c8', 30, .7)
AN = {'du': (.4, .35, 0), 'jule': (-.05, .25, 0), 'frau': (.8, .7, 0), 'mann': (1.35, .45, 0), 'hund': (1.3, -.05, 0), 'bus': (.4, -2.0, -.12), 'bustuer': (-.9, -1.25, -.05), 'schild': (-1.75, .15, 0), 'bank': (2.1, 1.35, 0)}
camera((-2.6, -4.6, 1.5), (.9, .5, 1.05), 27)
render('e5_bushalt', 'a', AN, exposure=-.04)
