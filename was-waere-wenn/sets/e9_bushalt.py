"""Folge 9: Bushaltestelle Marktweg am Morgen (Umbau von bushalt). Ansicht b. Sonne 26 Grad von der Strasse her (Licht nach -.5/+.75).
Gehweg y -.9..2.7 (z 0), Bordstein y -1, Fahrbahn z -.12 (y -8.5..-1.1), gegenueber Gehweg, Vorgaerten und Haeuser (Front y -16, damit ihr Schatten die Haltestelle nicht erreicht).
Haltestellenmast (-.9, .35) mit H und Fahrplan, Wartehaeuschen ab x 2.4, undichter Hydrant (-2.3, -.75), Tropfspur, Pfuetze x -.8..1.2, y -1.9..-1.3 (z -.108). Keine Baeume auf dem Gehweg."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g1hilfe import *
import e9_g1hilfe as g9
from e5_winter import quelle

exec(quelle('bushalt', "light_day(sun=(50, 0, 50), power=5.2)", (
    ("sx, sy, sw, sd = 1.95, 1.55, 3.5, 1.35", "sx, sy, sw, sd = 4.15, 1.55, 3.5, 1.35"),
    ("bin_(4.15, 1.75)", "bin_(6.5, 1.75)"), ("pot(4.75, 1.95)", "pot(7.1, 1.95); pot(1.95, 2.35)"),
    ("hx, hy = -1.75, .15", "hx, hy = -.9, .35"),
    ("text('STADTFEST', qx, yy - .07, 1.84, .13,", "text('FEUERWEHRTAG', qx, yy - .07, 1.84, .088,"),
    ("box(-.8, 25.52, 7.2, .08, .03, .48, '#3b2b2b', 0)", ""), ("box(-.62, 25.52, 7.2, .38, .03, .08, '#3b2b2b', 0)", ""),
    ("cyl(2.6, -2.9, -.125, .34, .012, mat('#5b5866', .6, .3, noise=.2))", "fein()"),
    ("curb(-14, 14, -1.0)", "curb(-45, 45, -1.0)"), ("paving(-14, -.9, 14, 2.7,", "paving(-15, -.9, 24, 2.7,"),
)), globals())
sonne, haus = g9.sonne, g9.haus
from e5_winter import drin
SCHILDER = drin(-1.35, -.45, .1, .345, 1.1, 3.0)                                  # H, Linie, Fahrplan am Mast (Fahrt mastfrei blendet sie aus: dann als 2D schaukeln lassen)
print('SCHILDER', len(SCHILDER))

# ---------- Hydrant ----------
def hydrant():
    r, ms, d = mat('#d8322a', .4), mat('#e6b041', .3, .6), mat('#a8221e', .5)
    cyl(0, 0, 0, .15, .06, d, bevel=.015, seg=32)
    for i in range(6):
        cyl(math.cos(i * 1.047) * .125, math.sin(i * 1.047) * .125, .055, .014, .02, ms, seg=8)
    cyl(0, 0, .05, .098, .5, r, r2=.09, bevel=.01, seg=36); cyl(0, 0, .52, .125, .05, d, bevel=.015, seg=36)
    ball(0, 0, .57, .108, r, (1, 1, .95), sub=4); cyl(0, 0, .66, .034, .06, ms, bevel=.008, seg=6)
    for s in (-1, 1):
        walze(s * .115, 0, .4, .05, .09, r, bevel=.01); walze(s * .165, 0, .4, .058, .035, ms, bevel=.01, seg=8)
    walze(0, -.12, .37, .064, .09, r, 'y', bevel=.01); walze(0, -.175, .37, .073, .04, ms, 'y', bevel=.01, seg=8)
    tube([(0, -.2, .35), (.03, -.21, .3), (.05, -.2, .345), (.09, -.16, .36)], .005, mat('#8a8f9f', .4, .5))
    w = mat('#8fd0ee', .08, emit=.18)                                          # Tropfen am Stutzen
    ball(0, -.19, .283, .017, w, (1, 1, 1.4), sub=3); ball(.004, -.19, .15, .013, w, (1, 1, 1.5), sub=3); ball(-.004, -.19, .06, .011, w, (1, 1, 1.4), sub=3)
bau(hydrant, -2.3, -.75, 0, 0)


# ---------- Wasser ----------
def lache(cx, cy, z, a, b, m, seed=0, wild=.16, n=90):
    V = [(cx, cy, z)]
    for i in range(n):
        t = i / n * 6.2832
        k = 1 + wild * mn.noise(Vector((math.cos(t) * 1.4, math.sin(t) * 1.4, seed * 3.3))) + wild * .5 * mn.noise(Vector((math.cos(t) * 4, math.sin(t) * 4, seed)))
        V.append((cx + math.cos(t) * a * k, cy + math.sin(t) * b * k, z))
    me = bpy.data.meshes.new('la')
    me.from_pydata(V, [], [(0, i + 1, (i + 1) % n + 1) for i in range(n)])
    return lk(bpy.data.objects.new('la', me), m)


nass, wasser = mat('#5d5a68', .3), mat('#7db4d8', .04, .25)
nassg = mat('#b59a78', .35)
lache(.2, -1.6, -.1115, 1.13, .37, nass, 1); lache(.2, -1.6, -.1085, 1.0, .29, wasser, 1)
lache(-2.27, -.98 + .06, .004, .16, .1, nassg, 2)                                  # unter dem Hydranten
lache(-2.28, -.95, .006, .09, .05, wasser, 3)
box(-2.26, -1.105, -.115, .13, .012, .13, wasser, .004)                                 # ueber den Bordstein
for i in range(9):                                                              # Rinnsal zur Pfuetze
    x = -2.2 + i * .185
    lache(x, -1.2 - i * .028 + .02 * math.sin(i * 2.1), -.1112 + i * .0001, .15, .062 + .012 * (i % 3), nass, i + 4); lache(x, -1.2 - i * .028 + .02 * math.sin(i * 2.1), -.1092 + i * .0001, .115, .036 + .01 * (i % 2), wasser, i + 4)

# ---------- Gegenueber und Strassenende ----------
box(0, -34, -.16, 140, 51, .12, mat('#7cc24a', .95, noise=.25, noise_scale=.8), 0)
curb(-45, 45, -8.45); box(0, -9.35, -.1, 90, 1.7, .1, mat('#e0c9a4', .9, noise=.12, noise_scale=1.5), 0)
box(30, .9, -.1, 14, 3.5, .099, mat('#e0c9a4', .9, noise=.12, noise_scale=1.5), 0); box(-30, .9, -.1, 32, 3.5, .099, mat('#e0c9a4', .9, noise=.12, noise_scale=1.5), 0)
for i, (x, w, r, s, t) in enumerate(((-21, '#f2b98a', '#a8482f', '#fff3dc', False), (-13.5, '#c9cdf0', '#8f4a5a', '#3f8f88', True), (-6, '#ffe09a', '#c65a3a', '#e8705a', False), (1.5, '#a9d8d0', '#b3533a', '#fff3dc', False), (9, '#f7b8a0', '#a8482f', '#3f8f88', True), (16.5, '#f6dfb2', '#c65a3a', '#e8705a', False), (24, '#c9cdf0', '#8f4a5a', '#fff3dc', False), (31.5, '#ffe09a', '#a8482f', '#3f8f88', True))):
    haus(x, -16, 180, 5.4, 4.6, 4.2 + i % 2 * .3, w, r, 0, cols=3, shutters=s, timber=t)
    bl.hedge(x - 3.3, -10.8, x + .1, -10.8, .7, .5); bl.hedge(x + 1.4, -10.8, x + 3.6, -10.8, .7, .5)
    for k in range(5):
        cyl(x + .75 + random.uniform(-.1, .1), -11.1 - k * .85, -.03, .3, .035, mat('#d9c3a0', .9, noise=.12), seg=9)
    bl.bush(x - 2.3, -13.6, .5); bl.bush(x + 2.7, -13.9, .45)
haus(41, 4.5, -90, 6.5, 5, 4.6, '#f7dca4', '#c65a3a', 0, cols=3, shutters='#3f8f88'); haus(44, -4.8, -90, 7.5, 5, 4.8, '#f7b8a0', '#a8482f', 0, cols=3, shutters='#fff3dc'); haus(41, -13.5, -78, 6, 5, 4.4, '#a9d8d0', '#b3533a', 0, cols=3)
bl.hedge(37.2, -8, 37.2, 1.4, .9)
haus(-41, -4, 90, 7, 5, 4.8, '#ffe09a', '#a8482f', 0, cols=3); haus(-40, 5, 80, 6, 5, 4.5, '#c9cdf0', '#8f4a5a', 0, cols=3)
bl.lamp_post(9.5, -9.2, 3.6); bl.lamp_post(-9.5, -9.2, 3.6); bl.lamp_post(12, 2.2, 3.5)
huegelring(56, 88, 9, '#86c25a', 4, -.1, 150, 390); huegelring(84, 116, 17, '#7fb39a', 7, -.1, 150, 390, wellen=2.0)
wolken([(70, -18, 20, 5), (80, 14, 26, 6), (30, -80, 28, 6), (-20, -82, 24, 6)], k=.4)

ZUR = sonne(26, (-.5, .75), 4.3, '#fff0d2', .3)
himmelrund([(0, '#e2f4ff'), (.12, '#b4e0ff'), (.5, '#4fa8f4'), (1, '#4093e2')], .72, ZUR, '#fff2c4', 90, .6)
camera((-4.4, -4.2, 1.7), (.4, .5, 1.1), 26)
render('e9_bushalt', 'b', {'du': (.2, .35, 0), 'wiebke': (.2, -.35, 0), 'wiebke_mast': (-.75, .55, 0), 'frau': (-1.55, .75, 0), 'mast': (-.9, .35, 0), 'hydrant': (-2.3, -.75, 0), 'pfuetze': (.2, -1.6, -.108), 'laster': (0, -2.6, -.12), 'bank': (4.3, 1.7, .49)})
