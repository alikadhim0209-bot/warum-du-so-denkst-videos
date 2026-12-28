"""Kreisverkehr (Folge 6), rundum gebaut. Nullpunkt = Tuerschwelle des Hauses.
Ringmitte (.6, 10). Mittelinsel Radius 15.2 (Kante vorn y -5.2), Fahrbahn bis Radius 21.4 (y -11.4), Spuren Radius 16.5 und 19.5 (vor dem Haus y -6.5 und -9.5),
Gehweg aussen bis Radius 24.6, Haeuser ab Radius 28. Vier Ausfahrten bei -50, -130, 38 und 142 Grad. Autos fahren vorn von links nach rechts.
Reiterdenkmal rechts vom Haus: Sockel bis z 1.9, Pferd mit nur einem Ohr, Nase 12 cm neben der Hauswand.
Ansichten: t Morgen/Tag, n Abend mit Licht im Haus, o Abend OHNE Haus, an derselben Stelle Papas Laster, Front zur Kamera (Raeder x 1.6 und 3.6).
Autos, die alte Muelltonne (Platz bei (-2.3, -.7)), Papa und sein Lenkrad sind Requisiten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H
from e6_haus_bau import mesh, leafify, made, tint, tupfen, kneten, kreisring, gruppe, laterne, nachbar, neu

CX, CY, RI, RA, RG = .6, 10.0, 15.2, 21.4, 24.6
AUS = (-50, -130, 38, 142)


def pol(a, r):
    return CX + math.cos(math.radians(a)) * r, CY + math.sin(math.radians(a)) * r


def frei(x, y):
    """True = hier darf Rasen oder Beet wachsen"""
    if H.HL - .15 < x < H.HR + .15 and -.05 < y < 7.1:
        return False
    if -1.75 < x < 1.35 and y < .1:                                                # Vorplatz und Trampelweg zur Strasse
        return False
    return not (y < .1 and any(abs(x - s) < .36 for s in (1.6, 3.6))) and not (5.7 < x < 8.5 and -.4 < y < 1.6)


def insel():
    kreisring(CX, CY, 0, RI - .2, mat('#79c24e', .95, noise=.2, noise_scale=1.1), .0, name='wiese')
    for i in range(110):
        a = i * 360 / 110
        x, y = pol(a, RI - .1)
        box(x, y, -.06, .2, .85, .17, mat(tint('#d2cfd0', random.choice([.93, 1, 1.05])), .9), .025, a)
    # Beet: Erde und Blumenreihen, Lage fuer Lage
    kreisring(CX, CY, 12.3, RI - .22, mat('#7a5236', .97, noise=.25, noise_scale=7, bump=.4), .004, name='erde')
    B = {}
    for r, c in ((12.55, '#fff6e0'), (12.85, '#fff6e0'), (13.2, '#ffd23e'), (13.5, '#ffd23e'), (13.85, '#ff6f91'), (14.15, '#ff6f91'), (14.5, '#e2453a'), (14.8, '#e2453a')):
        n = int(6.283 * r / .24)
        for i in range(n):
            x, y = pol(360 * i / n + r * 40 % 7, r + random.uniform(-.05, .05))
            if frei(x, y):
                B.setdefault(c, []).append((x, y, random.uniform(.13, .19)))
    G = [(x + random.uniform(-.09, .09), y + random.uniform(-.09, .09), random.uniform(.04, .1)) for L in B.values() for x, y, z in L for _ in range(2)]
    tupfen(G, mat('#4d9a3a', .9, noise=.2), .085, 1, (1, 1, .8), .3)
    for c, L in B.items():
        nah = [p for p in L if p[1] < 1]
        tupfen([p for p in L if p[1] >= 1], mat(c, .7), .085, 1, (1, 1, .7), .2)
        for d, col in ((0, c), (.6, tint(c, .9))):                                     # nah am Haus richtige Blueten: sechs Blaetter, gelbe Mitte
            tupfen([(x + math.cos(k * 2.094 + d + x * 9) * .052, y + math.sin(k * 2.094 + d + x * 9) * .052, z + (.0 if d else .012)) for x, y, z in nah for k in range(3)], mat(col, .7), .046, 2, (1, 1, .6), .12)
        tupfen([(x, y, z + .03) for x, y, z in nah], mat('#ffcf3a' if c != '#ffd23e' else '#e8893a', .8), .024, 1)
    # Rasen
    for c in ('#6cbd38', '#97d64c', '#4fa233'):
        V, F = [], []
        while len(F) < 9000:
            r, a = 12.3 * math.sqrt(random.random()), random.uniform(0, 360)
            x, y = pol(a, r)
            if y > 9 and random.random() < .8 or not frei(x, y):
                continue
            q, k, b = random.uniform(.035, .09), len(V), random.random() * 6.28
            V += [(x - math.cos(b) * .012, y - math.sin(b) * .012, 0), (x + math.cos(b) * .012, y + math.sin(b) * .012, 0), (x + random.uniform(-.03, .03), y + random.uniform(-.03, .03), q)]
            F.append((k, k + 1, k + 2))
        mesh(V, F, mat(c, .9), 'lawn')
    # Baeume, Buesche, Pfeiltafeln
    L = []
    for x, y, h, s in ((-7.6, 9, 5.2, 1.2), (9.6, 10.5, 5.4, 1.2), (-4.5, 17, 6, 1.4), (5.5, 18, 6.2, 1.4), (12, 5.6, 3.6, .8), (-10.6, 5.2, 3.6, .8)):
        L += made(tree, x, y, h, random.choice(['#4f9e35', '#5aad3e']), s=s)
    for x, y, r in ((-6.2, 3.4, .6), (-8.2, 1.6, .5), (10.8, 2.2, .55), (-5.6, 7.5, .6), (6.6, 6.2, .6), (0, 13, .8), (9.4, 4.6, .5)):
        L += made(bush, x, y, r, '#3f8a33')
    leafify(L, .13, 1.2)
    for a in (-152, -32, 12, 168, 62, 118):
        x, y = pol(a, RI - .75)

        def tafel():
            for s in (-1, 1):
                cyl(s * .5, .04, 0, .03, .7, '#9aa3b5')
            box(0, 0, .5, 1.6, .05, .5, mat('#f6f2ea', .6), .02)
            for i in range(3):
                prism([(-.12, 0), (.02, 0), (.18, .2), (.02, .4), (-.12, .4), (.04, .2)], .02, mat('#e2453a', .6), (-.5 + i * .5, -.03, .55))
        gruppe(tafel, x, y, 0, a + 90)


def strassen():
    terrain(420, 420, mat('#7bbf58', .95, noise=.2, noise_scale=.9), z=-.07, res=4)
    asph = mat('#737a92', .95, color2='#656b83', noise=.1, noise_scale=1.4, bump=.12)
    kreisring(CX, CY, RI - .05, RA + .1, asph, .0, name='ring')
    weiss = mat('#f3f0e2', .9, noise=.13, noise_scale=12)
    for i in range(44):
        kreisring(CX, CY, 17.94, 18.06, weiss, .006, i * 360 / 44, i * 360 / 44 + 4.2, 900)
    pf = mat('#dcc3a0', .9, noise=.08, noise_scale=3)
    g = sorted(a % 360 for a in AUS)
    for i, a in enumerate(g):                                                      # Gehwege zwischen den Ausfahrten
        b = g[(i + 1) % 4] + (360 if i == 3 else 0)
        h0, h1 = math.degrees(4.3 / RA), math.degrees(4.3 / RG)
        n = int((b - a - 2 * h0) / 360 * 134)
        for j in range(n):
            q = a + h0 + (b - a - 2 * h0) * (j + .5) / n
            x, y = pol(q, RA + .08)
            box(x, y, -.05, .16, .985, .19, mat(tint('#c3c1c4', random.choice([.93, 1, 1.05])), .9), .025, q)
        V = kreisring(CX, CY, RA + .1, RG, pf, .13, a + h0, b - h0, 300, name='gehweg')
        for r in (22.2, 23.0, 23.8):                                               # Plattenfugen
            kreisring(CX, CY, r - .012, r + .012, '#a98f70', .133, a + h0, b - h0, 300)
        kreisring(CX, CY, RG, 28.5, mat('#6fb944', .95, noise=.2), .1, a + h0, b - h0, 200)
        for j in range(int((b - a) / 2.1)):
            q = a + h0 + 1 + j * 2.1
            if q < b - h0 - .5:
                for k, r in enumerate((21.8, 22.6, 23.4, 24.2)):
                    x, y = pol(q + (1.05 if k % 2 else 0), r)
                    box(x, y, .1295, .8, .02, .004, '#a98f70', 0, q)
    for a in AUS:                                                                  # Ausfahrten
        def arm():
            box(0, -34, -.09, 7.0, 27, .0895, asph, 0)
            for s in (-1, 1):
                box(s * 3.6, -36.5, -.05, .16, 28, .19, '#c3c1c4', .02); box(s * 4.7, -36.5, -.024, 2.1, 28, .15, pf, .01)
                box(s * 3.6, -21.7, -.05, .16, 1.6, .185, '#c3c1c4', .02); box(s * 4.75, -22.75, -.05, 2.2, 3.6, .172, pf, 0)      # Zwickel an der Einmuendung
            for i in range(9):
                box(0, -25 - i * 2.4, 0, .11, 1.2, .006, weiss, 0)
            for i in range(6):                                                     # Haltelinie
                box(.6 + i * .5, -21.9, 0, .32, .4, .006, weiss, 0)
            for s in (-1, 1):                                                      # blaues Schild mit drei Pfeilen
                cyl(s * 4.1, -22.3, 0, .035, 2.6, '#b9c0cf'); 
            cyl(4.1, -22.3, 2.4, .34, .04, mat('#2f6fd6', .5), rot=(90, 0, 0)); cyl(4.1, -22.27, 2.4, .37, .03, '#f6f2ea', rot=(90, 0, 0))
            for k in range(3):
                q = k * 2.094
                tube([(4.1 + math.cos(q + t * .28) * .2, -22.335, 2.42 + math.sin(q + t * .28) * .2) for t in range(6)], .022, '#ffffff')
        gruppe(arm, CX, CY, 0, a + 90)


def rundherum(nacht):
    """Haeuserring, Laternen, Baeume am Gehweg."""
    lit = .4 if nacht else 0
    F = (('#f7a48c', '#a9483a', '#fff0d8'), ('#9fd2c0', '#d1573a', '#fff0d8'), ('#ffe09a', '#8a4a5a', '#3f7fd1'), ('#bcd8ea', '#c65a3a', '#e8a53a'), ('#f3c98a', '#a9483a', '#3f9f98'), ('#f2b8c0', '#8a4a5a', '#fff0d8'), ('#d8e6a8', '#c65a3a', '#fff0d8'))
    for i, a in enumerate((-90, -73.5, -106.5, -30, -14, 2, 18, 57, 73, 90, 107, 123, 162, 178, 194, 210)):
        x, y = pol(a, 28.6)
        w, b, c = F[i % 7]
        nachbar(x, 7.2 if i % 3 else 7.8, w, b, c, y=y, rot=a - 90, lit=lit, h=(5.6, 6.4, 6.0)[i % 3], blumen=i in (0, 1, 2))
    L = []
    for a in (-82, -98.5, -62, -118, -22, -6, 10, 26, 49, 65, 82, 99, 115, 131, 154, 170, 186, 202):
        x, y = pol(a, 26.6 if a not in (-82, -98.5) else 27.2)
        L += made(tree, x, y, random.uniform(4.2, 5.2), random.choice(['#4f9e35', '#66b548']), s=.95)
    for a in (-86, -94.5, -77.5, -102.5, -69, -111, 90, 86, 94, 75, 105):
        x, y = pol(a, 27.4)
        L += made(bush, x, y, .55, '#3f8a33')
    leafify(L, .14, 1.0)
    for a in (-68, -112, -20, 5, 62, 90, 118, 175, 200):
        x, y = pol(a, 22.0)
        laterne(x, y, nacht, 4.4, watt=90)
    x, y = pol(-80, 25.4); gruppe(lambda: bench(0, 0), x, y, .1, 190)               # Bank und Papierkorb gegenueber
    x, y = pol(-76.5, 25.4); cyl(x, y, .1, .2, .7, mat('#3f9f98', .6), bevel=.02)
    x, y = pol(-84, 25.2); cyl(x, y, .1, .55, 2.7, mat('#fff0d8', .8), bevel=.03); cyl(x, y, 2.8, .66, .16, mat('#3f7fd1', .6), r2=.4, bevel=.02)   # Litfasssaeule
    for q, c, h in ((-100, '#ffd23e', .9), (-60, '#ff8a5c', 1.0), (-140, '#8fd0ea', .8), (-20, '#f2b8c0', .8)):
        o = box(x + math.cos(math.radians(-q - 180 + 90)) * .548, y + math.sin(math.radians(-q - 180 + 90)) * .548, 1.2, .5, .03, h, c, .005, -q - 180 + 180)


def denkmal():
    """Reiterdenkmal: Pferd blickt nach -x zum Haus, Nase bei x 4.90, nur das rechte Ohr. Vorderbein erhoben."""
    st = mat('#cdb894', .9, noise=.12, noise_scale=3)
    box(7.1, .6, 0, 3.0, 2.0, .28, st, .05); box(7.1, .6, .28, 2.6, 1.6, .2, st, .05); box(7.1, .6, .48, 2.3, 1.3, 1.24, st, .04); box(7.1, .6, 1.72, 2.55, 1.55, .18, st, .05)
    box(7.1, -.06, .85, 1.1, .04, .5, mat('#a8823c', .4, .5), .02)
    for i, w in enumerate((.7, .85, .5)):
        box(7.1, -.085, 1.18 - i * .13, w, .01, .035, '#6b5024', 0)
    for i in range(16):                                                            # Blumenkranz um den Sockel
        a = i / 16 * 6.283
        ball(7.1 + math.cos(a) * 1.65, .6 + math.sin(a) * 1.15, .08, .15, mat(('#ff6f91', '#ffd23e', '#ffffff')[i % 3], .8), scale=(1, 1, .8), lumpy=.3, sub=2)
    br = mat('#6fa08f', .5, .25, noise=.22, noise_scale=3)
    Z = 1.9
    y = .6
    K = [((6.55, y, Z + 1.32, .36), (7.0, y, Z + 1.27, .37), (7.65, y, Z + 1.34, .38)),                       # Rumpf
         ((6.4, y, Z + 1.42, .29), (6.1, y - .06, Z + 1.75, .21), (5.82, y - .14, Z + 2.05, .165)),           # Hals
         ((5.8, y - .16, Z + 2.1, .16), (5.5, y - .26, Z + 1.96, .135), (5.16, y - .34, Z + 1.77, .1), (5.02, y - .37, Z + 1.70, .108)),   # Kopf, Nase bis x 4.90
         ((5.86, y - .24, Z + 2.2, .05), (5.9, y - .27, Z + 2.36, .035), (5.9, y - .28, Z + 2.43, .012)),     # das eine Ohr
         ((7.95, y, Z + 1.5, .12), (8.18, y, Z + 1.35, .11), (8.25, y, Z + .95, .1), (8.2, y, Z + .6, .04))]   # Schweif
    for s, x0, dx in ((-1, 6.5, -.45), (1, 6.55, 0), (-1, 7.75, .1), (1, 7.7, -.02)):
        yy = y + s * .2
        if dx < -.3:                                                               # erhobenes Vorderbein
            K.append(((6.5, yy, Z + 1.1, .16), (6.05, yy, Z + .98, .1), (6.0, yy, Z + .6, .07), (6.08, yy, Z + .5, .085)))
        else:
            K.append(((x0, yy, Z + 1.05, .17), (x0 + dx + .03, yy, Z + .58, .09), (x0 + dx, yy, Z + .22, .07), (x0 + dx - .03, yy, Z + .07, .1)))
    for i in range(7):                                                             # Maehne
        u = i / 6
        K.append((6.42 - .55 * u, y + .02 - .12 * u, Z + 1.75 + .55 * u, .1))
    # Reiter mit Hut, rechte Hand gruessend am Hut (nichts ueber dem Pferdekopf, sonst liest es sich als zweites Ohr)
    K += [((7.05, y, Z + 1.62, .24), (7.02, y, Z + 2.0, .2), (7.0, y, Z + 2.24, .19)), (6.97, y, Z + 2.62, .19),
          ((7.0, y - .22, Z + 2.2, .08), (6.75, y - .34, Z + 2.12, .065), (6.52, y - .2, Z + 1.98, .06)),
          ((7.0, y + .22, Z + 2.2, .08), (6.9, y + .5, Z + 2.36, .065), (6.84, y + .36, Z + 2.62, .06), (6.84, y + .3, Z + 2.68, .07))]
    for s in (-1, 1):
        K.append(((7.0, y + s * .3, Z + 1.55, .13), (6.75, y + s * .42, Z + 1.2, .1), (6.82, y + s * .43, Z + .8, .075), (6.66, y + s * .43, Z + .72, .07)))
    kneten(K, br, .028, 5)
    prism([(-.42, 0), (.42, 0), (.18, .1), (0, .34), (-.18, .1)], .36, br, (6.97, y, Z + 2.74), (0, 0, 0), .03)     # Dreispitz
    box(7.05, y, Z + 1.56, .62, .82, .1, mat('#5a8a7a', .6, .2), .04)
    dk = mat('#2f4a44', .6)
    ball(5.62, y - .385, Z + 2.07, .032, dk, sub=3); ball(5.62, y - .055, Z + 2.07, .032, dk, sub=3)                 # Augen
    for s in (-1, 1):
        ball(4.955, y - .37 + s * .055, Z + 1.735, .018, dk, sub=2)
    ball(5.8, y - .02, Z + 2.24, .045, mat('#8fb8a8', .8), scale=(1, 1, .5), lumpy=.5, sub=2)                         # Bruchstelle statt linkem Ohr
    tube([(5.2, y - .455, Z + 1.8), (5.62, y - .4, Z + 1.88), (6.2, y - .28, Z + 1.75), (6.52, y - .2, Z + 1.98)], .013, dk)


WANT = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else None
A = {'pferd': (7.1, .6, 1.9), 'pferdekopf': (5.35, .3, 3.8), 'muell': (-2.3, -.7, 0), 'rand': (0, -5.2, 0), 'spurinnen': (.6, -6.5, 0), 'spuraussen': (.6, -9.5, 0), 'ringmitte': (CX, CY, 0),
     'drueben': (0, -13, .13), 'fahrerhaus': (3.05, .9, 1.75)}
for v in ('t', 'n', 'o'):
    if WANT and v != WANT:
        continue
    reset(12)
    NACHT = v != 't'
    strassen()
    insel()
    rundherum(NACHT)
    denkmal()
    if v == 'o':
        H.laster(2.6, 0, 0, licht=True)
        H.spur([(2.6, 9.6), (2.6, 24.6)], anfang=False)
    else:
        H.haus(fenster='licht' if NACHT else 'tag', kueche='offen', matti='offen' if v == 't' else 'zu')
        H.spur([(2.6, -.12), (2.6, -5.0)])
        flowers(-3.5, -.35, -1.7, -.15, 26, h=.36, cols=('#ff6f91', '#ffd23e', '#ffffff'))
    for ang, w, h, c in [(20, 60, 17, '#86c069'), (62, 56, 17, '#92c871'), (90, 60, 20, '#7ab765'), (118, 58, 17, '#92c871'), (160, 60, 19, '#86c069'), (205, 60, 17, '#92c871'), (-20, 60, 17, '#7ab765'),
                         (-55, 60, 18, '#92c871'), (-90, 60, 19, '#86c069'), (-125, 60, 18, '#7ab765')]:
        H.hill(ang, 135, w, h, c, lump=.2)
    if NACHT:
        light_day()
        nacht(mond=2.0, himmel=('#4a4f9a', '#c98a9a'), amb=.95, rot=(50, 0, -40))
    else:
        H.wolken([(112, 170, 62, 5), (64, 170, 58, 5), (-70, 170, 55, 5), (-105, 170, 66, 5)])
        light_day(sun=(52, 0, -42), power=3.6, sky='#6cbcf8', sky2='#d6eeff', ambient=.72, warm='#fff0d2', soft=1.5)
        bl._sun((58, 0, 150), .7, '#e4eeff', 6)                                         # Aufhellung fuer die Haeuser gegenueber
    camera(*H.KAM['tot'][0])
    render('e6_kreisel', v, {**H.ANKER, **A}, exposure=.1 if NACHT else -.12)
