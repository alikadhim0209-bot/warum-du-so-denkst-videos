"""Folge 11, Kapitel 22: Ortsausgang im spaeten Abendgold (Umbau von e3c_schild). Ansicht a.
Dorf liegt bei -x (Turm (-104, 30)), die Landstrasse laeuft ab x = 0 schnurgerade nach +x und steigt sanft an: bis x = 150 ist jemand auf ihr zu sehen. Strasse y -2..2, x < 0 Pflaster, x > 0 Asphalt, Grenze = Granitstreifen x 0.
Ortsschild: Ebene x = 0, Mitte y 2.75, zwei Eichenpfosten bei (0, 1.86) und (0, 3.64), Tafel z 1.24..2.14, Sitzbalken Oberkante SITZ = 2.34, Trittstangen z .42 und .84 (zum Klettern).
Vom Dorf aus (Blick nach +x) sieht man die Ausgangsseite: oben "Weit weg 51 km", unten der Ortsname rot durchgestrichen. Von draussen (Blick nach -x) der Ortsname.
Nils: klettert bei (-.35, 2.75), sitzt bei (0, 2.75, 2.34), landet bei (1.1, 2.6), geht auf y = .6 nach +x davon (gh(x, y) = Bodenhoehe; ANKER s10..s140). Holzkeil faellt bei (38, .6).
Zuschauer (5): DU (-1.0, 1.55), Mama (-1.9, .75), Frau Becker (-2.5, -.35), Herr Brandt (-1.7, -1.35), Platz 5 (-3.2, 1.45). DU klopft ans Schild: (-.42, 2.35), Hand an der Tafel.
Sonne tief vorn rechts, Richtung (.77, -.64), 17 Grad: Gesichter der Zuschauer im warmen Licht."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e11_ahilfe import *
from e11_ahilfe import nebel as dunst, _testtuer
from e7_g2hilfe import quelle, ROOT as _R

ORT = 'Lindenau'                                                        # Ortsname: nur hier aendern (in Folge 5-10 wird keiner genannt; e3c_schild hiess Obernicken)
_s = open(os.path.join(_R, 'sets', 'e3c_schild.py')).read(); _alt = _s[_s.index('# ---------- Ortsschild ----------'):_s.index('# ---------- Zaun ----------')]
_ERS = [(_alt, ''),
        ("        return 13 * math.sin(t / 27) * sm(0, 45, t)", "        return 30 * sm(150, 330, t) * math.sin(t / 90)"),
        ("    return h * k\n", "    w = math.exp(-(abs(y) / 30) ** 4) * sm(2, 30, x) * (1 - sm(190, 260, x))        # gerade Strasse steigt sanft an\n    return h * k * (1 - w) + w * (.030 * max(0, x - 15) + .00012 * max(0, x - 15) ** 2)\n"),
        ("    if not k:\n        return 0\n", "    if r < 15:\n        return 0\n"),
        ("for i in range(34):  ", "for i in range(60):  "),
        ("for x in range(48, 170, 13): ", "for x in range(52, 200, 15): ")]
exec(compile(quelle('e3c_schild', _ERS, bis="ANK = {'schild'"), 'e3c_schild.py', 'exec'), globals())

# ---------- neues, stabiles Ortsschild ----------
YS, SITZ = 2.75, 2.34
GELB, SCHW, ROT, STAHL = lack('#ffc61a', '#c98a1a', .12, .42), mat('#1f1d24', .6), mat('#d8261c', .45), mat('#a9b0ba', .35, .6)
EICHE, QUER = holz('#a87c52', '#6f4f35', 'z', alt=.5), holz('#b98a5c', '#7c5a3c', 'y', alt=.5)
for s in (-1, 1):
    y = YS + s * .89; cyl(0, y, -.3, .078, 2.5, EICHE, bevel=.012, seg=24); cyl(0, y, -.02, .2, .07, mat('#b9ae9f', .95, noise=.25, bump=.5), r2=.15, seg=28)
    for z in (1.36, 1.98):                                               # Schellen mit Schrauben
        cyl(0, y, z, .086, .05, STAHL, seg=24); box(0, y - s * .1, z + .004, .05, .1, .042, STAHL, .006)
        for q in (-1, 1):
            cyl(q * .03, y - s * .11, z + .012, .012, .02, STAHL, rot=(0, 90, 0), seg=8)
kisten([(0, YS, SITZ - .11, .17, 2.14, .11, .4)], QUER, .022)
for z in (.42, .84):
    cyl(0, YS - .86, z, .026, 1.72, STAHL, rot=(-90, 0, 0), seg=16).location = (0, YS, z)
    for s in (-1, 1):
        cyl(0, YS + s * .89, z - .03, .088, .06, STAHL, seg=24)
SB, SH, SM = 1.56, .9, 1.69


def tafel(b, h, d, x, m, r, z=SM):
    P = []
    for cx, cz, a0 in ((b / 2 - r, h / 2 - r, 0), (-b / 2 + r, h / 2 - r, 90), (-b / 2 + r, -h / 2 + r, 180), (b / 2 - r, -h / 2 + r, 270)):
        P += [(cx + math.cos(math.radians(a0 + k * 11.25)) * r, cz + math.sin(math.radians(a0 + k * 11.25)) * r) for k in range(9)]
    return prism(P, d, m, (x, YS, z), (0, 0, 90))


tafel(SB, SH, .03, 0, GELB, .09)
for s in (-1, 1):
    tafel(SB - .06, SH - .06, .006, s * .0155, SCHW, .07); tafel(SB - .10, SH - .10, .008, s * .0165, GELB, .052)
f_ = text(ORT, .024, YS, SM, .40, SCHW, (90, 0, 90), .003, 'Baloo2-ExtraBold.ttf').data.font.filepath.split('/')[-1]
text('Weit weg', -.024, YS + .12, SM + .245, .215, SCHW, (90, 0, -90), .003, f_); text('51 km', -.024, YS - .47, SM + .235, .13, SCHW, (90, 0, -90), .003, f_)
prism([(-.09, -.05), (.0, .07), (.09, -.05), (.03, -.05), (.03, -.1), (-.03, -.1), (-.03, -.05)], .006, SCHW, (-.0235, YS + .60, SM + .235), (0, 0, 90), 0)
box(-.0225, YS, SM + .03, .007, SB - .10, .022, SCHW, 0)
text(ORT, -.024, YS, SM - .205, .32, SCHW, (90, 0, -90), .003, f_)
o = box(-.0295, YS, SM - .205, .006, 1.44, .058, ROT, 0); o.location.z = SM - .205; o.rotation_euler.x = math.radians(-13.5)
for y, z in ((.62, .33), (-.62, .33), (.62, -.33), (-.62, -.33)):        # Schrauben auf der Tafel, Aufkleber, Kratzer
    ball(-.024, YS + y * 1.08, SM + z * 1.12, .014, STAHL, (.5, 1, 1), sub=3); ball(.024, YS + y * 1.08, SM + z * 1.12, .014, STAHL, (.5, 1, 1), sub=3)
R4 = random.Random(4)
halme(60, lambda g, n: (g.normal(0, .16, n), YS + g.choice([-.89, .89], n) + g.normal(0, .14, n)), lambda x, y: 0 * x, GC, (.12, .42), 6, .007, 9)
halme(420, lambda g, n: (g.uniform(.5, 34, n), 2.75 + g.normal(0, .28, n) * 1.1), lambda x, y: np.array([gh(a, b) for a, b in zip(x, y)]), GC, (.1, .5), 7, .009, 10)
halme(420, lambda g, n: (g.uniform(.5, 34, n), -2.95 + g.normal(0, .3, n)), lambda x, y: np.array([gh(a, b) for a, b in zip(x, y)]), GC, (.1, .55), 7, .009, 11)
AEH = ('#e8cf7a', '#d9b85a', '#c9d068')                                  # hohe Rispen am Wegrand, im Gegenlicht
halme(300, lambda g, n: (g.uniform(1.5, 60, n), np.where(g.random(n) < .5, 3.05, -3.2) + g.normal(0, .25, n)), lambda x, y: np.array([gh(a, b) for a, b in zip(x, y)]), AEH, (.45, .95), 4, .006, 12, .35)
steine([(x, y, gh(x, y) + .005, R4.uniform(.015, .05)) for x, y in ((R4.uniform(.5, 26), R4.choice((-1, 1)) * R4.uniform(2.0, 2.5)) for _ in range(120))], ['#c9b49a', '#a8957f', '#8f8377'], 1)
dunst('#ffdca6', .0011, 8, 80, 45, .4, 1., ohne=[SCHEIBE.data.materials[0].name] + [m.name for m in WOLKEN])

ANK = {'schild': (0, YS, 0), 'sitz': (0, YS, SITZ), 'klettern': (-.35, YS, 0), 'landen': (1.1, 2.6, 0), 'du': (-1.0, 1.55, 0), 'mama': (-1.9, .75, 0), 'becker': (-2.5, -.35, 0), 'brandt': (-1.7, -1.35, 0), 'platz5': (-3.2, 1.45, 0), 'klopfen': (-.42, 2.35, 0), 'keil': (38, .6, gh(38, .6))}
ANK.update({'s%d' % x: (x, .6, round(gh(x, .6) + .012, 3)) for x in (4, 10, 20, 30, 50, 75, 100, 140)})
camera((-6.2, -.4, 1.6), (3, 1.6, 1.7), 26)
render('e11_schild', 'a', ANK)
