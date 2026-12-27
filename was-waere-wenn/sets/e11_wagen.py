"""Folge 11, Kapitel 23: Montag, sieben Uhr frueh. Bauwagen auf einer Wiese am Rand einer Baustelle, Bodennebel, tiefe Sonne von rechts vorn. Ansicht m.
Nullpunkt = unter der Mitte der Bauwagentuer; Schwelle (0, 0, .55), Tuer schaut nach -y (Blick -90). Loch x -.5...5, z .55..2.62; dahinter warm beleuchteter Raum (Lichtspalt). Holztreppe mit zwei Stufen: Oberkante z .37 (y -.36..-.04) und .185 (y -.70..-.38), x -.6...6.
Wagen x -1.7..3.9, y 0..2.3, Dach gewoelbt bis z 3.25, Schornstein (3.2, 1.5) bis z 4.05 (Rauch: Engine). Fenster x 1.45..2.45, z 1.5..2.2, warmes Licht.
Klohaeuschen (blau): Schwelle (-4.2, 0, .14), Blick -90, Loch .70 x 2.00 (x -4.55..-3.85, z .14..2.14).
Freie Wiese davor: x -5.5..2, y -1..-7; Boden hoehe(x, y), nahe 0. DU kommt aus dem Klo (-4.2, -.8), geht nach (.05, -1.5), klopft oder wartet vor der Treppe. Keil unter der Tuer bei (.3, -.02, .55)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *
from e6_haus_bau import tupfen

reset(23)
ZB, KX, KZ = .55, -4.2, .14


# ---------- Wiese mit Trampelpfad, Fahrspuren, Pfuetzen ----------
def pfad(x, y):
    a = np.abs(y + 1.35 + .35 * np.sin(x * .9 + 1)) / (.42 + .1 * rau(x * 1.3, y * 1.3, 3)); a = np.where(x < -4.6, a + (-4.6 - x) * 2, a); a = np.where(x > .5, a + (x - .5) * 2, a)
    b = np.hypot((x + 4.2) / .7, (y + .7) / .9); c = np.hypot(x / .75, (y + 1.0) / .8); return 1 - sm(.75, 1.35, np.minimum(a, np.minimum(b, c)) + .3 * rau(x * 2.2, y * 2.2, 4))


def spur(x, y):
    m = -4.6 + .035 * (x - 1) ** 2 * np.where(x > 1, .6, .45) + .25 * np.sin(x * .5); d = np.minimum(np.abs(y - m - .8), np.abs(y - m + .8)); return (1 - sm(.12, .34, d + .07 * rau(x * 2, y * 2, 5)))


def hoehe(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float); r = np.hypot(x, y)
    z = .10 * fbm(x / 3.4, y / 3.4, 6, 3) * sm(1.5, 7, np.hypot(x + 1.2, y + .4)) + .025 * fbm(x / .7, y / .7, 7, 3) + 1.3 * fbm(x / 32, y / 32, 8, 2) * sm(14, 50, r) + 7 * sm(45, 170, y) + 3 * sm(60, 200, np.abs(x))
    return z - .03 * pfad(x, y) - spur(x, y) * (.09 + .05 * rau(x / 1.2, y / 1.2, 9)) + .25 * np.exp(-((x - 9.5) / 2.2) ** 2 - ((y - 1.5) / 1.8) ** 2) * 0


def farb(x, y, z):
    c = misch(misch(hexf('#6f9a45'), hexf('#93b552'), np.clip(.5 + .7 * fbm(x / 2.6, y / 2.6, 11, 3), 0, 1)), hexf('#b9b364'), .5 * sm(.1, .6, fbm(x / 7, y / 7, 12, 2)))
    e = misch(hexf('#7d5c40'), hexf('#a07a55'), np.clip(.5 + .8 * fbm(x * 1.4, y * 1.4, 13, 3), 0, 1)); w = np.hypot((x - 6.5) / 5.4, (y - 11.5) / 5.) + .16 * rau(x / 1.4, y / 1.4, 14)
    return misch(c, e, np.clip(np.maximum(np.maximum(pfad(x, y) * .95, spur(x, y) * .95), 1 - sm(.85, 1.1, w)), 0, 1))


gelaende(hoehe, punktfarbe(.95, .12, 3, bump=.5, bscale=11, spec=.25), farb, (-1, -2), 420, 280, 560, .1)
H_ = lambda x, y: float(hoehe(np.array([x]), np.array([y]))[0])
WASSER = mat('#c3ccd8', .05, .85)
def pfuetze(x, y, a, b, rot, sd):
    V = [(x, y, 0)]; n = 40; c, s = math.cos(rot), math.sin(rot); zz = max(H_(x, y) + .035, .0 + H_(x, y) + .03)
    for i in range(n):
        q = i / n * 6.283; k = 1 + .28 * float(rau(math.cos(q) * 1.4, math.sin(q) * 1.4, sd)); u, v = math.cos(q) * a * k, math.sin(q) * b * k; V.append((x + u * c - v * s, y + u * s + v * c, 0))
    netz([(p, r_, zz) for p, r_, _ in V], [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)], WASSER, True)
for P in ((-2.6, -5.0, .85, .20, .0, 1), (1.6, -5.45, 1.1, .22, .08, 2), (3.4, -3.5, .8, .2, .15, 3), (-6.3, -3.0, .7, .2, -.3, 4), (-1.7, -1.75, .34, .2, .4, 5)):
    pfuetze(*P)

# ---------- Bauwagen ----------
GRUEN, GRUEN2 = holz('#4f8f5b', '#356a45', 'z', rough=.62, alt=.28), holz('#5b9c66', '#3d754d', 'z', rough=.62, alt=.28)
CREM, ROH, DUNK = holz('#f2e6c6', '#cbb78c', 'x', alt=.35), holz('#c39a66', '#8f6b45', 'x', alt=.4), holz('#5a4636', '#3d2f25', 'x', alt=.3)
CREMZ, EI = holz('#f2e6c6', '#cbb78c', 'z', alt=.35), lack('#4a505c', '#8f5638', .55, .55, .5)
X0, X1, WD, ZO = -1.7, 3.9, 2.3, 2.84
def wechsel(a, b, L, seed, **k):
    wand(a, b, ZB - .08, ZO, (GRUEN, GRUEN2), .125, .028, L, .005, seed=seed, **k)
wechsel((X0, 0), (X1, 0), [(-X0 - .5, -X0 + .5, 0, ZB + TH), (-X0 + 1.45, -X0 + 2.45, 1.5, 2.2)], 3)
wechsel((X1, 0), (X1, WD), (), 4); wechsel((X1, WD), (X0, WD), (), 5); wechsel((X0, WD), (X0, 0), (), 6)
for x, w in (((X0 - .5) / 2, -.5 - X0 - .03), ((.5 + X1) / 2, X1 - .5 - .03)):   # Innenschale um das Loch, Fenster liegt davor
    box(x, .066, ZB - .05, w, .07, ZO - ZB, mat('#8a6a48', .95), 0) if x < 0 else [box(a, .066, z, b, .07, h, mat('#8a6a48', .95), 0) for a, b, z, h in ((.97, .93, ZB - .05, ZO - ZB), (3.17, 1.42, ZB - .05, ZO - ZB), (1.95, 1.0, ZB - .05, .98), (1.95, 1.0, 2.21, .57))]
box(0, .066, ZB + TH, 1.0, .07, ZO - ZB - TH - .05, mat('#8a6a48', .95), 0)
box((X0 + X1) / 2, WD / 2, ZB - .09, X1 - X0 - .08, WD - .08, .07, DUNK, 0); box((X0 + X1) / 2, WD / 2, ZO - .04, X1 - X0 - .08, WD - .08, .03, DUNK, 0)
# Innen: warm, ein Brett mit Tassen, Werkzeug an der Wand (nur durch den Spalt zu sehen)
dunkelraum(-1.5, 1.25, .11, 2.1, ZB, ZO - .06, '#a5794c', '#b98d5c'); lampe(.25, 1.0, ZO - .45, 34, '#ffbf74', .1)
kisten([(0, 1.98, 1.62, 1.5, .2, .035), (0, 1.98, 2.02, 1.5, .2, .035)], ROH, .006)
for i, c in enumerate(('#e2503c', '#fff3dc', '#3f86c9', '#59b38a', '#ffcf3a')):
    cyl(-.55 + i * .26, 1.97, 1.656, .045, .1, mat(c, .5), seg=18)
# Ecken, Leisten, Tuer- und Fensterrahmen
kisten([(x, y, ZB - .1, .09, .09, ZO - ZB + .1) for x in (X0 - .005, X1 + .005) for y in (-.012, WD + .012)] + [(s * .555, -.036, ZB, .1, .03, TH + .0) for s in (-1, 1)], CREMZ, .012)
kisten([((X0 + X1) / 2, -.035, ZB - .115, X1 - X0 - .1, .045, .11), (0, -.038, ZB + TH + .004, 1.3, .036, .1), ((X0 + X1) / 2, WD + .035, ZB - .115, X1 - X0 - .1, .045, .11)], CREM, .01)
kisten([(1.95, -.05, 1.42, 1.22, .09, .06), (1.95, -.034, 2.205, 1.2, .035, .085)], CREM, .01); kisten([(1.95 + s * .55, -.034, 1.48, .09, .034, .725) for s in (-1, 1)] + [(1.95, -.02, 1.5, .04, .03, .7)], CREMZ, .008); box(1.95, -.02, 1.86, 1.0, .028, .035, CREM, 0)
box(1.95, .075, 1.49, 1.0, .012, .72, mat('#ffc56a', emit=1.5), 0)       # Fensterlicht, Vorhang, Blumentopf als Schatten
KARO = mat('#e0604a', .95, emit=.25, noise=.15)
for s in (-1, 1):
    V = []
    for j in range(6):
        t = j / 5
        for i in range(15):
            u = i / 14; V.append((1.95 + s * (.5 - u * (.30 - .10 * math.sin(t * 3.0))), .035 + .016 * math.sin(u * 22), 2.2 - t * .68))
    netz(V, [(j * 15 + i, j * 15 + i + 1, j * 15 + i + 16, j * 15 + i + 15) for j in range(5) for i in range(14)], KARO, True)
cyl(1.83, .03, 1.5, .05, .1, mat('#b5573a', .9), r2=.065, seg=18); halme(1, lambda g, n: (np.array([1.83]), np.array([.03])), lambda x, y: 0 * x + 1.6, ('#4f7f3a',), (.1, .2), 16, .008, 3)
LADEN = holz('#c9503a', '#93392b', 'z', rough=.6, alt=.3)
for s in (-1, 1):                                                        # offene Fensterlaeden
    gruppe(lambda: (kisten([(-.15 + k * .1, 0, 0, .094, .022, .78) for k in range(4)], LADEN, .004), kisten([(0, -.02, .1, .37, .02, .06), (0, -.02, .62, .37, .02, .06)], LADEN, .004)), 1.95 + s * .81, -.046, 1.46, 0)
def kasten():                                                            # Blumenkasten unter dem Fenster
    kisten([(0, -.1, 0, 1.1, .2, .17)], ROH, .01); g = np.random.default_rng(3)
    halme(60, lambda g, n: (g.uniform(-.5, .5, n), g.uniform(-.17, -.03, n)), lambda x, y: 0 * x + .16, ('#5f9a3e', '#7fb54c', '#477a34'), (.08, .2), 7, .01, 5)
    for c, sd in (('#ff6f5a', 1), ('#ffd23e', 2), ('#fff6ee', 3)):
        g = np.random.default_rng(sd); tupfen(np.stack([g.uniform(-.5, .5, 14), g.uniform(-.19, -.04, 14), g.uniform(.24, .36, 14)], 1), mat(c, .8), .026, 1, (1, 1, .7), .4)
gruppe(kasten, 1.95, -.07, 1.22)
# Dach: gewoelbtes Blech mit Rippen
DB = lack('#8f9aa3', '#a5613f', .6, .5, .35, 1.6); n = 20; V = []
for x in np.linspace(X0 - .2, X1 + .2, 41):
    for i in range(n + 1):
        u = i / n; V.append((x, -.22 + (WD + .44) * u, ZO - .02 + .40 * math.sin(u * math.pi) ** .8 + (.014 if round((x - X0) * 7.14) % 3 == 0 else 0)))
netz(V, [(a * (n + 1) + i, a * (n + 1) + i + 1, (a + 1) * (n + 1) + i + 1, (a + 1) * (n + 1) + i) for a in range(40) for i in range(n)], DB, True).modifiers.new('s', 'SOLIDIFY').thickness = .02
for x in (X0 - .02, X1 + .02):                                           # Giebelbogen
    prism([(-.0, 0)] + [(WD * u, .36 * math.sin(u * math.pi) ** .8) for u in np.linspace(.02, .98, 15)] + [(WD, 0)], .05, GRUEN2, (x, 0, ZO - .03), (0, 0, 90), 0)
kisten([((X0 + X1) / 2, -.215, ZO - .075, X1 - X0 + .4, .03, .09)], CREM, .008)
cyl(3.2, 1.5, ZO + .1, .075, 1.0, lack('#6d6a6c', '#8a5236', .8), seg=24); cyl(3.2, 1.5, ZO + 1.1, .16, .1, lack('#6d6a6c', '#8a5236', .9), r2=.02, seg=24); cyl(3.2, 1.5, ZO + .28, .12, .05, EI, seg=24)
# Fahrgestell, Raeder, Deichsel
kisten([((X0 + X1) / 2, y, ZB - .24, X1 - X0 - .1, .09, .13) for y in (.35, WD - .35)] + [(x, WD / 2, ZB - .23, .09, WD - .2, .11) for x in (-1.2, .3, 1.8, 3.4)], EI, .01)
GUM = mat('#33323a', .9, noise=.25, bump=.4)
for x in (-1.12, 3.2):
    for y in (.16, WD - .16):
        z = H_(x, y) - .02; o = cyl(x, y, z + .27, .33, .17, GUM, rot=(90, 0, 0), bevel=.05, seg=40); o.location = (x, y, z + .33); o = cyl(x, y, z, .19, .19, lack('#d9c06a', '#a5613f', .5), rot=(90, 0, 0), bevel=.01, seg=28); o.location = (x, y, z + .33); o = cyl(x, y, z, .05, .215, EI, rot=(90, 0, 0), seg=16); o.location = (x, y, z + .33)
rohre([[(3.8, .5, ZB - .17), (5.1, WD / 2, .36)], [(3.8, WD - .5, ZB - .17), (5.1, WD / 2, .36)], [(4.9, WD / 2, .38), (4.9, WD / 2, H_(4.9, 1.1))]], .035, EI); ring(5.18, WD / 2, .36, .07, .02, EI, 'z')
for x in (-1.5, 3.7):                                                    # Unterlegkloetze
    kisten([(x, .3, H_(x, .3) - .03, .3, .3, .16, 8), (x, .3, H_(x, .3) + .131, .26, .26, .14, -6)], ROH, .012)
# Holztreppe, zwei Stufen
TRE = holz('#cda06a', '#96704a', 'x', alt=.45)
kisten([(0, -.115, .315, 1.24, .145, .055), (0, -.275, .315, 1.24, .155, .055, .5), (0, -.455, .13, 1.24, .145, .055), (0, -.615, .13, 1.24, .155, .055, -.5)], TRE, .01)
for s in (-1, 1):
    prism([(-.03, 0), (-.72, 0), (-.72, .128), (-.385, .128), (-.385, .313), (-.03, .313)][::-1], .045, TRE, (s * .55, 0, -.0), (0, 0, 90), .004)
# Lampe, Hufeisen, Schild, Werkzeug an der Wand
tube([(-.78, -.02, 2.42), (-.78, -.2, 2.47)], .012, EI); cyl(-.78, -.2, 2.29, .1, .1, lack('#c9503a', '#7a4a34', .4), r2=.03, seg=24); ball(-.78, -.2, 2.29, .045, mat('#ffdf9a', emit=7), sub=3); lampe(-.78, -.26, 2.2, 16, '#ffc27c', .05)
tube([(math.cos(a) * .07, -.045, 2.74 + math.sin(a) * .075) for a in np.linspace(-.9, 4.04, 14)], .013, EI)
def schildchen():
    kisten([(0, 0, 0, .62, .024, .3)], CREM, .006); text('MONTAG IST', 0, -.018, .205, .078, mat('#3d5a46', .9), extrude=.001); text('AUCH EIN TAG', 0, -.018, .09, .066, mat('#3d5a46', .9), extrude=.001)
gruppe(schildchen, -1.16, -.05, 1.62, 0, neig=(0, -2))
def saege():                                                             # Fuchsschwanz haengt am Haken
    prism([(0, 0), (.5, .05), (.5, .11), (0, .16)], .006, mat('#c3c9d0', .25, .8), bevel=0); prism([(-.14, -.01), (.01, -.02), (.01, .17), (-.13, .15)], .03, holz('#b5793f', '#80502a'), bevel=.01)
gruppe(saege, 2.98, -.05, 1.35, 0, neig=(0, -84)); gruppe(lambda: (tube([(0, 0, 0), (0, 0, .34)], .014, ROH), box(0, 0, .32, .14, .04, .045, EI, .008)), 3.3, -.055, 1.4, 0, neig=(0, 4)); gruppe(lambda: (box(0, 0, 0, .7, .022, .07, mat('#e8c23a', .5), .006), box(0, -.012, .025, .06, .006, .03, '#9fe07a', 0)), 3.32, -.045, 1.98, 0, neig=(0, 2))
for x, z in ((3.02, 1.92), (3.3, 1.78), (3.1, 2.03), (3.54, 2.05)):
    cyl(x, -.05, z, .008, .05, EI, rot=(90, 0, 0), seg=8)
# Regentonne mit Fallrohr
tube([(X0 - .1, -.16, ZO - .1), (X0 - .16, .1, ZO - .3), (X0 - .3, .25, 1.35), (X0 - .3, .25, 1.0)], .035, EI); fass(X0 - .42, .3, H_(X0 - .42, .3) - .02, '#3f6f8f', r=.3, h=.92, rost=.3); cyl(X0 - .42, .3, H_(X0 - .42, .3) + .88, .27, .01, WASSER, seg=32)

# ---------- Klohaeuschen ----------
def klo():
    bl_, wei = mat('#2f7fd0', .38, noise=.10, noise_scale=1.5, bump=.08), mat('#eef2f2', .5, noise=.08); W, D = .60, 1.16
    box(0, D / 2, .02, 1.26, 1.24, .1, mat('#4a5058', .8, noise=.2), .02); box(0, .05, .11, .74, .12, .03, mat('#4a5058', .7), .006)
    for s in (-1, 1):
        box(s * .475, .035, .12, .25, .07, 2.1, bl_, .02); box(s * W, D / 2, .12, .06, D - .02, 2.1, bl_, .012)
        kisten([(s * (W + .028), .16 + k * .14, .2, .03, .075, 1.55) for k in range(7)], bl_, .012)
        kisten([(s * (W + .034), D / 2, 1.88 + k * .06, .02, .8, .022, 0, 0, s * 25) for k in range(4)], mat('#1d4f8a', .6), .003)
        for y in (.02, D - .02):
            box(s * W, y, .1, .1, .1, 2.15, wei, .025)
    box(0, D, .12, 1.2, .06, 2.1, bl_, .012); box(0, .033, KZ + 2.0, .7, .066, .08, bl_, .006); box(0, D / 2, 2.21, 1.3, 1.24, .05, wei, .015)
    V = [(x * .63, .0 + (D + .0) * v, 2.25 + .17 * math.sin(v * math.pi) ** .7 * (1 - .25 * x * x)) for x in np.linspace(-1, 1, 13) for v in np.linspace(0, 1, 15)]; netz(V, [(i * 15 + j, i * 15 + j + 1, i * 15 + j + 16, i * 15 + j + 15) for i in range(12) for j in range(14)], wei, True).modifiers.new('s', 'SOLIDIFY').thickness = .02
    cyl(.42, D - .12, 2.2, .055, .5, mat('#4a5058', .7), seg=20); cyl(.42, D - .12, 2.68, .085, .06, mat('#4a5058', .7), r2=.04, seg=20)
    box(0, .004, 2.155, .56, .01, .075, wei, 0); text('ÖRTCHEN', 0, -.004, 2.1935, .062, mat('#1d4f8a', .6), extrude=.001)
    box(0, D - .06, .12, 1.12, .02, 2.05, mat('#8fb4d8', .7), 0); box(0, D / 2 + .04, .125, 1.12, 1.0, .02, mat('#6a7078', .8), 0); box(0, .86, .14, 1.08, .5, .46, mat('#c9d2d8', .5), .03); cyl(0, .8, .6, .21, .04, mat('#2f3640', .5), seg=28)
    cyl(.4, .7, 1.05, .06, .12, wei, rot=(0, 90, 0), seg=20); box(-.44, .4, 1.3, .14, .2, .25, wei, .03)
gruppe(klo, KX, 0, 0)
for s in (-1, 1):                                                        # Paletten unter dem Klo
    kisten([(KX, .3 + s * .22, H_(KX, .3) - .04, 1.34, .12, .1)], ROH, .01)
kisten([(KX, -.32, H_(KX, -.32) - .01, .9, .26, .05, 3), (KX + .04, -.66, H_(KX, -.66) - .02, .95, .26, .045, -4)], TRE, .01)

# ---------- Baustelle ringsum ----------
def bretterstapel():
    q = random.Random(4); kisten([(x, 0, 0, .1, .95, .09) for x in (-1.1, 0, 1.1)], ROH, .008); L = []
    for k in range(7):
        for i in range(6):
            L.append((q.uniform(-.09, .09), -.39 + i * .157, .09 + k * .062, 2.9 + q.uniform(-.2, .2), .146, .045, q.uniform(-.5, .5)))
        if k % 2:
            L += [(x, 0, .09 + k * .062 - .0165, .05, .95, .016) for x in (-1.1, 0, 1.1)]
    kisten(L[:len(L) // 2], holz('#e0b87f', '#b08650', 'x', alt=.35), .005); kisten(L[len(L) // 2:], holz('#d3a56a', '#a0753f', 'x', alt=.35), .005)
gruppe(bretterstapel, 6.4, -.7, H_(6.4, -.7) - .01, 9)
def saegebock():
    h = holz('#c99a62', '#94693c', 'z', alt=.4); L = []
    for s in (-1, 1):
        L += [(s * .42, -.0, -.02, .06, .075, 1.0, 0, 33, 0), (s * .42 + .062 * s, 0, -.02, .06, .075, 1.0, 0, -33, 0)]
    L = [(x, y + (-.26 if k > 0 else .26), z, a, b, c, r_, k, k2) for x, y, z, a, b, c, r_, k, k2 in L]; kisten(L, h, .008)
    kisten([(0, s * .2, .28, 1.0, .03, .08) for s in (-1, 1)], holz('#c99a62', '#94693c', 'x'), .008)
    o = cyl(0, 0, 0, .10, 1.7, mat('#efe6d6', .95, noise=.2, bump=.5, noise_scale=6), rot=(0, 90, 0), seg=28); o.location = (-.1, 0, .66)
    q = random.Random(2)
    for i in range(16):
        a, x = q.uniform(0, 6.28), q.uniform(-.9, .7); o = box(x, math.sin(a) * .1, .66 + math.cos(a) * .1, q.uniform(.03, .1), .035, .008, '#3a332e', 0); o.location.z = .66 + math.cos(a) * .099; o.rotation_euler = (-a, 0, 0)
    for x in (-.952, .752):
        o = cyl(x, 0, 0, .09, .004, mat('#d9b27a', .9, noise=.2), rot=(0, 90, 0), seg=28); o.location = (x, 0, .66)
    gruppe(lambda: (tube([(-.42, 0, .12), (-.36, 0, .36), (0, 0, .43), (.36, 0, .36), (.42, 0, .12)], .013, mat('#e2503c', .4)), box(0, 0, .095, .86, .003, .03, mat('#c3c9d0', .25, .8), 0)), .28, 0, .60, 90, neig=(0, 5))
gruppe(saegebock, 3.35, -2.0, H_(3.35, -2.0), -16)
SPAN = np.random.default_rng(6); tupfen(np.stack([(a := SPAN.normal(3.55, .32, 520)), (b := SPAN.normal(-2.05, .22, 520)), hoehe(a, b) + .006], 1), mat('#ecd09a', .95), .016, 1, (1.5, .8, .25), .7)
def schubkarre():
    g = lack('#59a36a', '#a5613f', .4); V = [(x * a, y * b, z) for z, a, b in ((.32, .28, .2), (.62, .46, .33)) for x, y in ((-1, -1), (1, -1), (1.15, 0), (1, 1), (-1, 1))]
    netz(V, [(0, 1, 2, 3, 4)] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)], g).modifiers.new('s', 'SOLIDIFY').thickness = .018
    for s in (-1, 1):
        tube([(.72, s * .06, .17), (.2, s * .2, .3), (-.4, s * .26, .36), (-1.0, s * .3, .56)], .018, EI); tube([(-1.0, s * .3, .56), (-.86, s * .29, .51)], .026, '#33323a'); tube([(-.3, s * .24, .33), (-.42, s * .27, .01)], .016, EI)
    ring(.72, 0, .18, .14, .045, GUM, 'y', 28); cyl(.72, -.04, .15, .05, .08, EI, rot=(90, 0, 0)); ball(0, 0, .58, .3, mat('#c9a878', 1, noise=.3, bump=.5, noise_scale=8), (1.25, .9, .5), lumpy=.12, sub=4)
    gruppe(lambda: (tube([(0, 0, .2), (0, 0, 1.15)], .017, ROH), box(0, 0, -.05, .22, .02, .28, EI, .01)), -.05, .05, .66, 30, neig=(-38, 12))
gruppe(schubkarre, -2.95, -.55, H_(-2.95, -.55), 62)
def mischer():
    o = lack('#f0882f', '#a5613f', .4); rohre([[(-.5, -.35, 0), (-.1, 0, .95), (-.5, .35, 0)], [(.5, -.3, .02), (.1, 0, .95), (.5, .3, .02)], [(-.36, -.24, .33), (.36, -.22, .33)]], .028, EI)
    def trommel():
        for z, r1, r2, h, m in ((-.42, .22, .38, .2, o), (-.22, .38, .38, .3, o), (.08, .38, .2, .36, o)):
            cyl(0, 0, z, r1, h, m, r2=r2, seg=32)
        ring(0, 0, .44, .2, .02, EI, 'z'); cyl(0, 0, .43, .17, .012, '#3a3530', seg=24); ring(0, 0, -.06, .39, .022, EI, 'z')
    gruppe(trommel, 0, 0, 1.0, 0, neig=(48, 0))
    ring(.55, 0, .85, .2, .016, EI, 'x')
    for s in (-1, 1):
        ring(-.5, s * .36, .14, .12, .035, GUM, 'y', 24)
gruppe(mischer, 8.3, -2.9, H_(8.3, -2.9), -35)
ball(9.7, 1.4, H_(9.7, 1.4) - .15, 1.35, mat('#b9ab98', 1, noise=.35, noise_scale=14, bump=.9), (1.35, 1.0, .72), lumpy=.1, sub=5); KS = np.random.default_rng(8)
steine([(x, y, H_(x, y) + .01, KS.uniform(.02, .07)) for x, y in zip(KS.normal(9.5, 1.3, 90), KS.normal(.9, 1.0, 90))], ['#b9ab98', '#a09282', '#cdbfa9'], 1)
def rohbau():                                                            # Holzhaus im Entstehen: Staender, Rahm, halber Dachstuhl
    a, b = holz('#e0b87f', '#b08650', 'z', alt=.3), holz('#d9ae72', '#a67c46', 'x', alt=.3); L, M, D = [], [], .14; B, T_ = 6., 7.
    for y in (0, T_):
        L += [(x, y, .1, D, D, 2.7) for x in np.linspace(0, B, 5)]; M += [(B / 2, y, 2.8, B + .5, D, .18), (B / 2, y, 0, B + .1, .2, .1)]
        L += [(.62, y, .15, .1, .1, 2.75, 0, 0, 26), (B - .62, y, .15, .1, .1, 2.75, 0, 0, -26)]
    for x in (0, B):
        L += [(x, y, .1, D, D, 2.7) for y in np.linspace(0, T_, 6)[1:-1]]; M += [(x, T_ / 2, 2.98, D, T_ + .8, .18), (x, T_ / 2, .0, .2, T_ - .2, .1)]
    kisten(L, a, .01); kisten(M, b, .01); S = [[], []]
    for i, y in enumerate(np.linspace(0, T_, 8)[:5]):
        for s in (-1, 1):
            tube([(B / 2 + s * (B / 2 + .45), y, 2.9), (B / 2 + s * .02, y, 5.9)], .07, b, False)
        kisten([(B / 2, y + .09, 4.4, 3.0, .05, .16)], b, .005)
    kisten([(B / 2, T_ * .28, 5.86, .12, 4.6, .2)], a, .01); rohre([[(-.7, -.7, 0), (-.7, -.7, 5.2)], [(2.6, -.7, 0), (2.6, -.7, 5.2)], [(-.7, -.7, 5.0), (2.6, -.7, 5.0)], [(-.7, -.7, 3.0), (2.6, -.7, 3.0)], [(-.7, -.7, .2), (2.6, -.7, 3.0)]], .03, EI); kisten([(.95, -.62, 2.75, 3.6, .3, .05)], b, .006)
    halt = [(B / 2, T_ * .28, 6.05)]; gruppe(lambda: (tube([(0, 0, 0), (0, 0, .9)], .02, ROH), ball(0, 0, 1.0, .3, mat('#4f8a45', .9, noise=.3), (1, 1, .8), lumpy=.3, sub=3), [fahne(.0, 0, .9 - k * .02, .8, .06, c, 30 + k * 60, .1) for k, c in enumerate(('#e2503c', '#ffcf3a', '#3f86c9'))]), *halt[0])
gruppe(rohbau, 3.4, 9.2, H_(6, 12) - .05, 6)
def bautafel():
    kisten([(s * .8, 0, -.3, .09, .09, 2.5) for s in (-1, 1)], holz('#a9825a', '#7c5c3e', 'z'), .008); kisten([(0, -.06, .95 + k * .243, 1.95, .03, .236) for k in range(5)], CREM, .006); T1 = mat('#3d5a46', .9)
    text('HIER ENTSTEHT', 0, -.08, 1.98, .15, T1, extrude=.001); text('EIN HAUS', 0, -.08, 1.68, .28, mat('#c9503a', .9), extrude=.001); text('mit neun Türen', 0, -.08, 1.38, .15, T1, extrude=.001); text('Bitte klopfen.', 0, -.08, 1.13, .12, T1, extrude=.001)
gruppe(bautafel, -7.0, 2.2, H_(-7.0, 2.2), 20)
def kran():
    g = mat('#e8b83a', .6); h, a = 30, 26; E = [(-.6, -.6), (.6, -.6), (.6, .6), (-.6, .6)]; L = []
    for i in range(4):
        L.append([(*E[i], 0), (*E[i], h)])
        for k in range(15):
            L.append([(*E[i], k * 2), (*E[(i + 1) % 4], k * 2 + 2)])
    L += [[(-9, 0, h), (a, 0, h)], [(-9, 0, h + .1), (0, 0, h + 5)], [(a * .7, 0, h + 1.2), (0, 0, h + 5)], [(0, 0, h), (0, 0, h + 5)], [(0, 0, h + 1.3), (a, 0, h)]] + [[(k * 2, 0, h), (k * 2 + 1, 0, h + 1.2 - k * .05)] for k in range(12)] + [[(k * 2 + 1, 0, h + 1.2 - k * .05), (k * 2 + 2, 0, h)] for k in range(12)]
    rohre(L, .11, g); box(-8, 0, h - 1.8, 2, 1, 1.8, mat('#8f8a84', .9), .05); box(.9, 0, h - 2, 1.2, 1.2, 1.7, mat('#e2503c', .6), .1)
gruppe(kran, -16, 46, H_(-16, 46), -18)
R6 = random.Random(6); P = []                                            # Pfosten mit rot-weissem Band
for x, y in ((-8.8, -1.0), (-8.6, -3.6), (-7.4, -6.6), (-4.6, -8.6)):
    z = H_(x, y); kisten([(x, y, z - .3, .06, .06, 1.35, R6.uniform(0, 40), R6.uniform(-4, 4), R6.uniform(-4, 4))], ROH, .006); P.append((x, y, z + .95))
for a, b in zip(P, P[1:]):
    V, I = [], []; n = 36
    for i in range(n + 1):
        t = i / n; x, y, z = (p + (q - p) * t for p, q in zip(a, b)); z -= .16 * math.sin(t * math.pi); tw = .5 * math.sin(t * 9 + a[0]); w = .05 * math.sin(t * 14 + a[1]) * math.sin(t * 3.14); V += [(x + w, y + w, z - .035 * math.cos(tw)), (x + w + .035 * math.sin(tw), y + w, z + .035 * math.cos(tw))]
    netz(V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], [mat('#e2402f', .5), mat('#f6f2ea', .5)], True, [i // 2 % 2 for i in range(n)])


# ---------- Baeume, Graeser, Blumen ----------
def laub(K, dichte, gr, cols, seed=1):
    """Blattwolken: K = [(x, y, z, r)]"""
    g = np.random.default_rng(seed); P = []
    for x, y, z, r_ in K:
        n = int(dichte * r_ * r_ * 60); d = g.normal(0, 1, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); P.append(np.array([x, y, z]) + d * r_ * g.uniform(.45, 1.08, (n, 1)) * np.array([1, 1, .85]))
    P = np.concatenate(P); n = len(P); a = g.normal(0, 1, (n, 3)); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(a, g.normal(0, 1, (n, 3))); b /= np.linalg.norm(b, axis=1, keepdims=True); s = gr * g.uniform(.6, 1.3, (n, 1))
    Q = np.stack([P - a * s, P + b * s * .55, P + a * s, P - b * s * .55], 1); c = g.integers(0, len(cols), n)
    for j, k in enumerate(cols):
        roh(Q[c == j].reshape(-1, 3), np.arange((c == j).sum() * 4), mat(k, .8), 4, 'laub')


BIRKE = mat('#ece6da', .85, noise=.12, noise_scale=3, bump=.4)
def birke(x, y, h, sd, cols=('#a9bd52', '#c9c95a', '#8aa746', '#dcc760')):
    q = random.Random(sd); z = H_(x, y); nx, ny = q.uniform(-.6, .6), q.uniform(-.5, .5); S = [(x + nx * t * t, y + ny * t * t, z - .2 + h * t) for t in np.linspace(0, 1, 8)]; K = []
    for (a, b), r_ in zip(zip(S, S[1:]), np.linspace(.13, .035, 7) * h / 7):
        tube([a, tuple((p + w) / 2 for p, w in zip(a, b)), b], r_, BIRKE)
    M = []
    for _ in range(46):
        t = q.random() ** 1.3 * .8; i = min(6, int(t * 7)); f = t * 7 - i; p = [S[i][k] + (S[i + 1][k] - S[i][k]) * f for k in range(3)]; a = q.uniform(0, 6.28); r_ = (.13 - .095 * t) * h / 7; M.append((p[0] + math.cos(a) * r_, p[1] + math.sin(a) * r_, p[2]))
    tupfen(M, mat('#3a3431', .95), .035, 1, (1.1, 1.1, .35), .6)
    for i in range(9):
        t = .38 + .06 * i; p = S[min(7, int(t * 7))]; a = i * 2.4 + q.uniform(-.3, .3); l = h * .24 * (1.25 - t); e = (p[0] + math.cos(a) * l, p[1] + math.sin(a) * l, z + h * t + l * .5); tube([(p[0], p[1], z + h * t - .1), tuple((u + v) / 2 + (.05 if k == 2 else 0) for k, (u, v) in enumerate(zip(p, e))), e], .014 * h / 7, BIRKE); K += [(*e, h * .105), (e[0] + math.cos(a) * .3, e[1] + math.sin(a) * .3, e[2] - h * .08, h * .075)]
    K.append((*S[-1], h * .11)); laub(K, 2.6, .075, cols, sd)
ZAUN = []
for i in range(15):                                                      # alter Weidezaun gegenueber, dahinter Heuballen (Gegenblick)
    x, y = -17 + i * 2.5, -13.5 - .9 * math.sin(i * .5); z = H_(x, y); h = 1.05 + .12 * math.sin(i * 2.3); kisten([(x, y, z - .3, .1, .1, h + .3, i * 25, 4 * math.sin(i * 1.7), 4 * math.cos(i * 2.1))], ROH, .012); ZAUN.append((x, y, z))
for zz in (.45, .85):
    rohre([[(a[0], a[1], a[2] + zz), (b[0], b[1], b[2] + zz + .05 * math.sin(a[0] * 3))] for i, (a, b) in enumerate(zip(ZAUN, ZAUN[1:])) if i != 9], .04, ROH, 1)
for x, y, a in ((-3.5, -19, 20), (3.2, -22, -30), (7.5, -18.5, 70), (-9, -25, 0)):
    o = cyl(x, y, 0, .75, 1.3, mat('#d9bf77', .95, noise=.35, noise_scale=9, bump=.6), rot=(90, 0, a), bevel=.07, seg=36); o.location = (x, y, H_(x, y) + .7)
for x, y, h, sd in ((11, -21, 9, 11), (-13, -20, 8.4, 12), (-6.4, 4.4, 8.2, 1), (-8.4, 6.6, 9.4, 2), (-5.3, 7.4, 7.2, 3), (-11.4, 3.4, 7.8, 4), (13.2, 5.2, 8.6, 5), (15.0, 8.6, 9.8, 6), (14.4, -6.8, 7.6, 7)):
    birke(x, y, h, sd)
FT = np.random.default_rng(12); K = []                                    # Waldsaum im Nebel
for a in np.linspace(-60, 240, 120):
    d = FT.uniform(44, 95); x, y = math.cos(math.radians(a)) * d, math.sin(math.radians(a)) * d
    if y < -30 and abs(x) < 9:
        continue
    s = FT.uniform(2.2, 4.2); z = H_(x, y); tube([(x, y, z - .5), (x, y, z + s * 1.4)], .2, '#6f5d4c')
    if FT.random() < .4:
        cyl(x, y, z + 1.2, s * .75, s * 3.2, mat('#5b7d58', .95, noise=.3, bump=.6), r2=.05, seg=14)
    else:
        for k in range(4):
            ball(x + FT.normal(0, s * .4), y + FT.normal(0, s * .4), z + s * (1.4 + FT.uniform(0, .9)), s * FT.uniform(.55, .85), mat(('#7d9a55', '#8fa65a', '#6f8c50', '#b3a555')[k], .95, noise=.25, bump=.6), lumpy=.35, sub=3)
frei = lambda x, y: (pfad(x, y) < .35) & (spur(x, y) < .4) & ~((x > X0 - .05) & (x < X1 + .1) & (y > -.02) & (y < WD)) & ~((np.abs(x) < .72) & (y > -.8) & (y < 0)) & ~((np.abs(x - KX) < .7) & (y > -.85) & (y < 1.25)) & (np.hypot((x - 6.5) / 5.2, (y - 11.5) / 4.8) > 1)
def wo(x0, x1, y0, y1):
    def f(g, n):
        x, y = g.uniform(x0, x1, n), g.uniform(y0, y1, n); m = frei(x, y); return x[m], y[m]
    return f
def horst(n, x0, x1, y0, y1, s, je):                                      # Horste: Gras in Bueschen
    def f(g, m):
        cx, cy = g.uniform(x0, x1, n), g.uniform(y0, y1, n); x, y = (np.repeat(cx, je) + g.normal(0, s, n * je)), (np.repeat(cy, je) + g.normal(0, s, n * je)); q = frei(x, y); return x[q], y[q]
    return f
GG = ('#7fa84a', '#99bd58', '#668f3f', '#b3bf66', '#87a86a')
halme(5200, wo(-8, 7, -7.5, 2.8), hoehe, GG, (.05, .13), 6, .007, 21); halme(5200, wo(-15, 15, -13, 9), hoehe, GG, (.08, .2), 6, .011, 22); halme(5000, wo(-34, 34, -26, 40), hoehe, GG, (.15, .36), 5, .025, 23)
halme(1, horst(95, -10, 11, -9, 6, .09, 9), hoehe, GG, (.18, .46), 5, .009, 24); halme(1, horst(26, X0 - .2, X1 + .5, -.12, .35, .10, 12), hoehe, GG, (.15, .4), 5, .008, 25); halme(1, horst(14, KX - .9, KX + .9, .9, 1.6, .12, 10), hoehe, GG, (.2, .5), 5, .008, 26)
halme(320, wo(-14, 14, -11, 8), hoehe, ('#d9c98a', '#c9b56a', '#e3d7a5'), (.4, .85), 4, .005, 27, .35)
BG = np.random.default_rng(31)
for c, n, r_, z in (('#fffaf0', 240, .024, .19), ('#ffd23e', 260, .026, .12), ('#c79be0', 130, .022, .24), ('#f08a7a', 80, .026, .26)):
    x, y = BG.uniform(-11, 10, n), BG.uniform(-9.5, 6, n); m = frei(x, y); x, y = x[m], y[m]; q = z * BG.uniform(.7, 1.3, len(x)); h = hoehe(x, y); tupfen(np.stack([x, y, h + q], 1), mat(c, .8), r_, 2, (1, 1, .55), .4); roh(np.stack([np.stack([x - .004, y, h], 1), np.stack([x + .004, y, h], 1), np.stack([x, y, h + q], 1)], 1).reshape(-1, 3), np.arange(len(x) * 3), mat('#7fa84a', .9), 3, 'stiel')
x, y = BG.uniform(-7, 6, 1500), BG.uniform(-7, 1, 1500); m = frei(x, y); tupfen(np.stack([x[m], y[m], hoehe(x[m], y[m]) + BG.uniform(.05, .16, m.sum())], 1), mat('#ffffff', .05, emit=.55), .0055, 1)   # Tau
steine([(x, y, H_(x, y) + .004, BG.uniform(.015, .05)) for x, y in zip(BG.uniform(-7, 8, 70), BG.uniform(-6.2, -.6, 70))], ['#a8988a', '#8f8378', '#bfb09c'], 1)

# ---------- Licht, Nebel in Schichten ----------
S = sonne(-26, 11, 4.0, '#ffc288', 1.6); bl._sun((48, 0, -30), .75, '#c3d3ee', 40)
himmel([(0., '#ffe3c4'), (.07, '#fbdcc8'), (.2, '#dcd5de'), (.45, '#aebfda'), (1, '#8aa6cf')], .74, S, '#ffe2a8', 9., .85)
wolken([(75, 520, 150, 16), (115, 540, 118, 12), (25, 540, 120, 14)], '#ffe6d6', .45, .28, 9)
nebel('#efe2da', .034, .6, 5.5, 7, .0, .98); nebel('#ecdcd6', .0135, 7, 60, 10, .35, .98)

A = {'tuer': (0, 0, ZB), 'stufe1': (0, -.2, .37), 'stufe2': (0, -.54, .185), 'du': (.05, -1.35, 0), 'keil': (.3, -.02, ZB), 'klo': (KX, 0, KZ), 'duklo': (KX, -.95, 0), 'schornstein': (3.2, 1.5, ZO + 1.2), 'fenster': (1.95, 0, 1.85), 'mitte': (-2.1, -1.5, 0)}
A = {k: (v[0], v[1], v[2] or round(H_(v[0], v[1]), 3)) for k, v in A.items()}
camera((-3.2, -8.2, 1.6), (-.3, 0, 1.6), 25)
render('e11_wagen', 'm', A)
