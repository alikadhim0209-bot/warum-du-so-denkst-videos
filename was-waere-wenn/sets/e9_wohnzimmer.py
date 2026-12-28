"""Folge 9: Wohnzimmer am Abend (Umbau von e5_wohnzimmer a, ohne Schnee, Waesche, Buegelbrett). Ansicht a, zwei Zustaende = erster Buchstabe der Fahrt:
l Stehlampe an | f nur der Fernseher leuchtet (Raum dunkelblau, Fensterlaeden zu). Raum x -3.5..3.5, y -4.4..2.5, Boden z 0. Zimmertuer links ist zu.
Fernseher auf der Kommode vor der vorderen Wand, Bild 1,1 x .65 m nach +y, Mitte (0, -3.57, .98); Ecken in ANKER (tv_lu, tv_ru, tv_ro, tv_lo = von vorn gesehen).
Linke Wand y .2..2.4 ist leer: Schattenwand (x -3.48). Stehlampe (.95, 1.9), Schirm Mitte z 1.62."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
from e5_winter import quelle, zustand, drin, fort, grenzen, neu, stelle, geist
from bl import _world, _sun
ZU9 = zustand('lf')
AN9 = ZU9 == 'l'
LX, LY = .95, 1.9

_s = open(os.path.join(ROOT, 'sets', 'e5_wohnzimmer.py')).read()
_a, _b = _s.index('# ---------- Buegelecke ----------'), _s.index('# Messlatte: noch')
_s = _s[:_a] + _s[_b:_s.index('# ---------- Licht ----------')]
for a, b in (("ZU = zustand('ta')", "ZU = 'a'"), ("wulst(fx0 + .06, 2.63, fx1 - .06, 2.63, FZ0 - .005, .07)", ""), ("geist(neu(flur))", ""),
             ("stelle(blatt, -3.44, TY1 - .06, 0, 4)", "stelle(blatt, -3.5, TY1 - .05, 0, -90)"),
             ('"cyl(.42, 2.2,"', '"cyl(%.2f, %.2f,"' % (LX, LY)), ("(.42, 2.2, .3, .34, '#ffb0a0', '#fff3d6')", "(LX, LY, .3, .34, '#ffd9a0', '#fff3d6')"),
             ("'.5' if TAG else '2.2'", "'1.1' if AN9 else '.0'"), ("'.3' if TAG else '1.4'", "'1.4' if AN9 else '.0'"),
             ("e_('#a9b8ec', .5)", "e_('#35518c', .5)"), ("e_('#4d62b0', .5)", "e_('#3c5096', .5)"), ("e_('#dfe6ff', .7)", "e_('#8a4a64', .5)"),
             ("rr.uniform(FZ0 + .04, FZ1 - .06), rr.uniform(.006, .014)", "rr.uniform(FZ0 + .72, FZ1 - .06), rr.uniform(.003, .007)")):
    assert a in _s, a
    _s = _s.replace(a, b)
exec(compile(_s, 'e5_wohnzimmer.py', 'exec'), globals())
from e9_g1hilfe import Q, walze, bau, tuch
fein()


# ---------- linke Wand frei raeumen ----------
fort([o for o in drin(-3.45, -2.75, .3, 1.8, -.004, 2.75)])
box(-3.8, -.4, -.2, .2, 1.3, 2.5, mat('#4a2f28', .9), 0)                          # dunkel hinter der Tuer
fort([o for o in drin(-.5, -.3, 2.385, 2.41, 2.2, 2.4) if max(b - a for a, b in grenzen(o)) < .14])          # Wanduhr: Viertel nach neun
for w_, l_, b_ in ((277.5, .07, .022), (90, .1, .016)):
    a_ = math.radians(w_)
    o = box(-.42 + math.sin(a_) * l_ / 2, 2.392, 0, b_, .008, l_, '#2b2f45', 0); o.location.z = 2.25 + math.cos(a_) * l_ / 2; o.rotation_euler = (0, a_, 0)
def bild(y, z, w, h, c, d):
    """Bild an der linken Wand"""
    box(-3.462, y, z, .04, w, h, mat('#c98a4e', .7, wood=True), .01); box(-3.44, y, z + .045, .006, w - .09, h - .09, mat('#fff6e4', .9), 0)
    box(-3.435, y, z + .08, .006, w - .17, h - .17, mat(c, .9), 0); ball(-3.432, y + w * .12, z + h * .62, h * .13, mat('#ffd76a', .9), (.05, 1, 1), sub=3)
    o = prism([(-w * .32, 0), (w * .32, 0), (w * .3, h * .2), (w * .08, h * .34), (-w * .1, h * .18), (-w * .3, h * .28)], .006, mat(d, .9), (-3.428, y, z + .085), (0, 0, 90))
bild(-1.75, 1.42, .62, .5, '#a9dcf0', '#5fae6a'); bild(-2.55, 1.55, .42, .54, '#f7b8a0', '#c65a3a')
def pflanze():
    cyl(0, 0, 0, .17, .3, mat('#d9714a', .8, noise=.1), r2=.21, bevel=.015); cyl(0, 0, .28, .19, .015, mat('#6b4630', .95))
    for i in range(13):
        a, q, h = i * 2.4, .16 + .018 * i, .95 - .035 * i
        tube([(0, 0, .28), (math.cos(a) * q * .4, math.sin(a) * q * .4, .28 + h * .6), (math.cos(a) * q, math.sin(a) * q, .28 + h)], .009, mat('#4d8f36', .8))
        o = ball(math.cos(a) * q * 1.25, math.sin(a) * q * 1.25, .28 + h, .12, mat(('#5fae42', '#4f9f3a')[i % 2], .7), (1.35, .75, .16), sub=3); o.rotation_euler = (0, .55, a)
bau(pflanze, -3.05, -1.55, 0, 0)

# ---------- Papas Sessel neben der Lampe ----------
def sessel():
    s1, s2, hz = mat('#3f8f88', .9, noise=.05), mat('#4fa39b', .9, noise=.05), mat('#8a5a33', .7, wood=True)
    box(0, 0, .12, .62, .62, .2, s1, .05); box(0, -.02, .3, .54, .58, .14, s2, .06)
    box(0, .3, .16, .66, .17, .82, s1, .08); box(0, .22, .42, .5, .12, .46, s2, .055)
    for q in (-1, 1):
        box(q * .35, -.01, .12, .15, .66, .47, s1, .06)
        for y in (-.25, .27):
            cyl(q * .3, y, 0, .03, .14, hz, r2=.022, seg=16)
SES = (.42, 1.42, 0)
bau(sessel, *SES, -22)
def tischchen():
    hz = mat('#c98a4e', .6, wood=True)
    cyl(0, 0, .46, .2, .03, hz, bevel=.01); cyl(0, 0, .02, .022, .45, hz); cyl(0, 0, 0, .13, .025, hz, bevel=.008)
    cyl(.05, .03, .49, .04, .085, mat('#e8705a', .4), r2=.045, bevel=.006); cyl(.05, .03, .566, .038, .006, mat('#6b3f22', .3))
    box(-.07, -.03, .49, .13, .18, .02, mat('#3f7fd1', .6), .004, 20)
bau(tischchen, 1.42, 1.5, 0, 0)

# ---------- Fernseher auf der Truhe ----------
TVY, TVZ, TVB, TVH = -3.57, .98, 1.1, .65
def fernseher():
    hz, hz2, d = mat('#b8763a', .6, wood=True), mat('#a3642e', .65, wood=True), mat('#2f3350', .5)
    box(0, -3.84, .07, 1.66, .56, .46, hz, .02); box(0, -3.84, .53, 1.72, .6, .04, hz2, .012)
    for q in (-1, 1):
        box(q * .41, -3.555, .11, .77, .02, .38, hz2, .01); ball(q * .09, -3.535, .31, .02, mat('#e2ab3c', .3, .7), sub=3)
        for y in (-4.05, -3.63):
            box(q * .74, y, 0, .07, .07, .08, hz2, .01)
    z0 = TVZ - TVH / 2
    box(0, -3.82, z0 - .055, TVB + .16, .44, TVH + .13, d, .05); box(0, -4.06, z0 + .06, TVB - .2, .2, TVH - .12, mat('#262a44', .6), .06)
    box(0, TVY - .028, z0 - .03, TVB + .07, .03, TVH + .06, mat('#191c33', .4), .02)
    box(0, TVY - .005, z0, TVB, .01, TVH, mat('#232a4a', .25) if AN9 else mat('#b4ccff', 1, emit=1.5), .004)
    for q in (-.44, .44):
        box(q, -3.82, .57, .12, .3, .05, d, .01)
    ball(.55, TVY - .0, z0 - .036, .009, mat('#ff5a4a', 1, emit=1.5), sub=2)
    for q in (-1, 1):                                          # Zimmerantenne
        tube([(q * .02, -3.9, z0 + TVH + .08), (q * .24, -3.94, z0 + TVH + .42)], .006, mat('#c9cdd6', .3, .6)); ball(q * .24, -3.94, z0 + TVH + .42, .013, mat('#c9cdd6', .3, .6), sub=2)
    cyl(0, -3.9, z0 + TVH + .07, .06, .03, d, bevel=.008)
    box(-.74, -3.75, .57, .1, .22, .02, mat('#3a3f55', .5), .008, 12)                              # Fernbedienung
fernseher()

# ---------- Licht ----------
if AN9:
    _sun((48, 0, -30), .7, '#ffdcb4', 8); _world('#a59ad2', '#ffe0c0', .4)
    area(0, -1.2, 2.75, 3.2, 26, '#ffe0bc'); point(LX, LY, 1.62, 52, '#ffcf94', .12)
    for o in drin(LX - .4, LX + .4, LY - .4, LY + .4, 1.3, 2.2):                   # Lampenschirm haelt das Licht nicht auf
        o.visible_shadow = False
    point(-2.85, -3.95, 1.25, 12, '#ffb866', .12)
    EXP = .3
else:
    for x in (WX - .375, WX + .375):                               # Fensterlaeden zu
        box(x, 2.562, FZ0 + .01, .735, .03, FZ1 - FZ0 - .07, mat('#4a6f9c', .8, wood=True), .006)
        for k in range(9):
            o = box(x, 2.54, FZ0 + .1 + k * .125, .58, .012, .1, mat('#5a82b0', .8), .003); o.rotation_euler.x = math.radians(-14)
    _world('#222c78', '#36439c', 1.25)
    area(0, TVY + .06, TVZ, 1.0, 52, '#94b0ff', rot=(90, 0, 0))
    area(0, -.8, 2.8, 4.5, 20, '#4a5ee0')
    EXP = .35
z0, z1 = TVZ - TVH / 2, TVZ + TVH / 2
AN_ = {'du': (-.4, .5, 0), 'du_sofa': (-.9, 1.75, .46), 'papa': (.42, 1.36, 0), 'sessel': (*SES[:2], .44), 'wiebke': (-.55, -.6, 0), 'lampe': (LX, LY, 1.62), 'schattenwand': (-3.48, .75, 0),
       'tv_lu': (.55, TVY, z0), 'tv_ru': (-.55, TVY, z0), 'tv_ro': (-.55, TVY, z1), 'tv_lo': (.55, TVY, z1), 'tv': (0, TVY, TVZ)}
camera((2.7, -2.9, 1.65), (-1.4, .9, 1.05), 26)
render('e9_wohnzimmer', 'a', AN_, exposure=EXP)
