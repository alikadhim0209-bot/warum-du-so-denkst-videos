"""Haus auf der Eisscholle (Folge 6). Nullpunkt = Tuerschwelle. Ansicht t = kalter heller Tag, Abend nur ueber tint.
Vorn quer eine breite dunkle Schiffsrinne, y -9 bis -18 (Raender gezackt, frisch gebrochen, tuerkis), dahinter wieder Eis bis zum Horizont mit Eisbergen.
Schnee auf Dachkante, Stufe, Fensterbaenken. Keine Reifenspuren. Robbe und Kabel sind Requisiten."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bl import *
import bl
import e6_haus_bau as H
from e6_haus_bau import mesh, tupfen

reset(6)
SN = mat('#f3f8fd', .92, noise=.05, color2='#dbe8f5', noise_scale=.35, bump=.08)
KANTE = mat('#8fdbe6', .35, noise=.18, color2='#c4f0f4', noise_scale=1.6, emit=.12)


def scholle(kante, hinten, d=.62):
    """Eisplatte: kante = gezackte Linie am Wasser (x aufsteigend), hinten = y des fernen Randes."""
    V, F = [], []
    n = len(kante)
    for x, y in kante:
        V += [(x, y, 0), (x + .04, y, -.12), (x, y, -d), (x, hinten, 0)]
    for i in range(n - 1):
        a, b = 4 * i, 4 * i + 4
        F.append((a, b, b + 3, a + 3) if hinten > 0 else (b, a, a + 3, b + 3))
    o = mesh(V, F, SN, 'eis')
    F = []
    for i in range(n - 1):
        a, b = 4 * i, 4 * i + 4
        F += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1)]
    mesh([(p[0], p[1], p[2]) for p in V], F, KANTE, 'bruch')


def zacken(y, s, x0=-120, x1=120):
    P, x = [], x0
    while x < x1:
        weit = abs(x) > 25
        P.append((x, y + s * random.uniform(-.1, .75) * (2 if weit else 1)))
        x += random.uniform(.35, 1.2) * (3 if weit else 1)
    return P


K1, K2 = zacken(-9.0, -1), zacken(-18.0, 1)
scholle(K1, 260)
scholle(K2, -260)
box(0, -13.5, -1.4, 400, 14, .9, mat('#124463', .28, color2='#1f6384', noise=.2, noise_scale=.5, bump=.12), 0)      # Wasser, Spiegel bei z -.5
# Bruchstuecke in der Rinne und auf den Raendern
for i in range(150):
    x = random.uniform(-26, 28)
    rand_ = random.random() < .72
    y = random.choice([-9.9 - random.random() ** 2 * 2.4, -17.2 + random.random() ** 2 * 2.4]) if rand_ else random.uniform(-16, -11)
    r = random.uniform(.12, .55) if rand_ else random.uniform(.08, .24)
    k = random.randint(5, 7)
    pts = [(math.cos(q / k * 6.283 + random.uniform(-.25, .25)) * r * random.uniform(.7, 1.1), math.sin(q / k * 6.283) * r * random.uniform(.7, 1.1)) for q in range(k)]
    h = random.uniform(.08, .2)
    o = prism(pts, h, random.choice([SN, KANTE, SN]), (x, y, -.5 + h * .3), (90, 0, 0), .015)
    o.rotation_euler = (math.radians(90 + random.uniform(-9, 9)), math.radians(random.uniform(-9, 9)), 0)
for i in range(120):                                                                # hochgedrueckte Kanten
    s = random.random() < .6
    x = random.uniform(-20, 22)
    P = K1 if s else K2
    y = min(P, key=lambda p: abs(p[0] - x))[1] + (random.uniform(.05, .6) if s else -random.uniform(.05, .6))
    if s and abs(x + .9) < 1.0:
        continue
    r = random.uniform(.08, .26)
    o = box(x, y, 0, r * 1.7, r * 1.3, r * .7, random.choice([KANTE, SN]), .03, random.uniform(0, 90)); o.rotation_euler[0] = random.uniform(-.45, .45); o.rotation_euler[1] = random.uniform(-.45, .45)
for i in range(16):                                                                # Risse im Eis, laufen von der Rinne weg
    x, s = random.uniform(-16, 18), random.choice([-1, 1])
    P, y = [], -9.3 if s > 0 else -17.6
    for j in range(random.randint(4, 8)):
        P.append((x, y, .004)); x += random.uniform(-.5, .5); y += s * random.uniform(.2, .55)
        if y > -1.9 and -3 < x < 5:
            break
    if len(P) > 1:
        tube(P, .016, mat('#a9d8e6', .5))
# Schneewehen, Haus halb eingeschneit
for x, y, r, a, b, h in ((-4.6, .2, 1, 1.2, 1.1, .5), (5.9, .5, 1, 1.4, 1.2, .6), (-3.0, -.12, 1, .75, .35, .3), (2.9, -.12, 1, 1.4, .36, .3), (-2.0, -.1, 1, .6, .3, .22), (4.6, -.1, 1, .7, .5, .4),
                         (-9, 4, 1, 3.4, 2, .7), (11, 5, 1, 3.8, 2.2, .8), (-14, -3, 1, 3, 1.6, .5), (16, -2.5, 1, 3.2, 1.6, .55), (8.5, -4.8, 1, 1.4, .8, .22), (-7.4, -6.2, 1, 1.3, .7, .2), (-6, 14, 1, 6, 3, 1.1), (9, 16, 1, 6, 3, 1.2)):
    ball(x, y, -.02, r, SN, scale=(a, b, h), lumpy=.18)
for i in range(26):                                                                # Eisbloecke und Presseisruecken im Mittelgrund
    x, y = random.uniform(-40, 42), random.uniform(16, 40)
    r = random.uniform(.5, 1.7)
    o = box(x, y, -.2, r * 1.6, r, r * random.uniform(.5, 1.1), random.choice([SN, SN, KANTE]), .1, random.uniform(0, 90)); o.rotation_euler[0] = random.uniform(-.35, .35); o.rotation_euler[1] = random.uniform(-.3, .3)
tupfen([(random.uniform(-9, 10), random.uniform(-8.6, -1.4), 0) for _ in range(900)], SN, .035, 1, (1.4, 1, .5), .5)      # Schneekoerner
for i in range(12):                                                                # Windriffel
    x, y = random.uniform(-13, 15), random.choice([random.uniform(-8.2, -1.8), random.uniform(8, 20)])
    ball(x, y, -.015, 1, SN, scale=(random.uniform(.6, 1.6), random.uniform(.16, .3), .035), lumpy=.25, sub=3)


def berg(ang, dist, w, h, seed):
    """Eisberg: kantiger Klotz mit hellen Kuppen und blauem Fuss."""
    r = random.Random(seed)
    a = math.radians(ang)
    x, y = math.cos(a) * dist, math.sin(a) * dist
    n = 9
    pts = [(-w / 2, 0)] + [(-w / 2 + w * (i + .5) / n, h * (1 - abs((i + .5) / n - r.uniform(.3, .6)) * 1.3) * r.uniform(.65, 1.05)) for i in range(n)] + [(w / 2, 0)]
    pts = [(p, max(0, q)) for p, q in pts]
    for k, (f, c) in enumerate(((1, '#dcecf8'), (.8, '#f3f9ff'), (.55, '#c4e0f2'))):
        prism([(p * f + r.uniform(-.06, .06) * w, q * (f ** .7)) for p, q in pts], w * .3, mat(c, .8, noise=.08, noise_scale=.05), (x - math.cos(a) * k * w * .22, y - math.sin(a) * k * w * .22, -.4), (0, 0, ang - 90), .5)
    box(x - math.cos(a) * w * .4, y - math.sin(a) * w * .4, -.3, w * 1.25, w * .7, .55, mat('#7fc4dc', .4), .1, ang - 90)


for i, (a, d, w, h) in enumerate(((112, 150, 34, 17), (128, 190, 46, 26), (72, 165, 40, 20), (56, 200, 50, 30), (96, 230, 40, 15), (146, 160, 30, 13), (38, 170, 34, 16), (160, 210, 50, 25), (20, 220, 50, 24),
                                  (-52, 150, 34, 17), (-68, 210, 48, 27), (-88, 175, 30, 12), (-104, 230, 50, 26), (-122, 160, 34, 16), (-30, 190, 40, 21), (-150, 190, 44, 22), (-8, 200, 40, 16), (178, 200, 44, 18))):
    berg(a, d, w, h, i)
H.haus(schnee=True, kueche='zu', matti='zu', du='zu')
for s in (-1, 1):                                                                  # Trampelpfad: festgetretene Mitte vor der Stufe
    ball(s * 1.55, -1.1, -.02, 1, SN, scale=(.5, .45, .16), lumpy=.2, sub=3)
H.wolken([(118, 230, 74, 5), (60, 230, 66, 6), (-70, 230, 66, 6)], e=.35)
light_day(sun=(58, 0, -48), power=2.35, sky='#8fc8f0', sky2='#eaf6ff', ambient=.66, warm='#fff2e0', soft=1.6)
camera(*H.KAM['tot'][0])
render('e6_eis', 't', {**H.ANKER, 'robbe': (6.2, -7.8, 0), 'mama': (-2.2, -5.6, 0), 'matti': (-.9, -7.8, 0), 'rinne': (.6, -13.5, -.5), 'rinnevorn': (.6, -9, 0), 'rinnehinten': (.6, -18, 0), 'laptop': (0, -.45, .30), 'robbenah': (1.1, -.9, 0)}, exposure=-.06)
