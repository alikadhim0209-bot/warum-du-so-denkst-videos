"""Folge 9: die Aula am Theaterabend. Raum und Bauteile (Stuhl, Fenster, Wimpel) aus der Kulisse 'klasse' (Datei bleibt unveraendert), Tische und Tafel weg. Zwei Zustaende (erster Buchstabe der Fahrt):
v_ = Vorstellung: dunkler Saal, vor der Buehne ein Bettlaken, von hinten warm beleuchtet; b_ = Buffet: Saallicht, Laken an der Stange aufgerollt, Seitenvorhaenge offen, langer Tisch mit Tuch.
Raum x -3.8..3.8, y -3.5..3.5, Hoehe 3.3, Boden z 0 (kein Podest). Laken: Ecken (-1.9, 1.4, 2.45), (1.9, 1.4, 2.45), (-1.9, 1.4, .45), (1.9, 1.4, .45), haengt ganz glatt; darunter dunkler Stoff bis zum Boden.
Lampe hinten (0, 3.2, 1.2). Stuhlreihen y -2.4 / -1.4 / -.4 (Sitz z .465, Blick +y), x -3.0..3.0 alle .6; bei b_ fehlen in der Reihe -.4 die Stuehle x > -.5.
Buffet: Tisch x .5..2.7, y .22..1.02, Platte z .76, Frikadellenberg (2.12, .5), Teller (.72, .45). Saaluhr mit leerem Zifferblatt an der rechten Wand: ANKER uhr, Normale (-1, 0, 0), Halbmesser .23."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from e9_g2hilfe import *
import e9_g2hilfe as g2

getrennt(('v_laken', 'v_saal', 'v_hinten', 'b_tisch', 'b_saal'))
DUNKEL = zustand('vb') == 'v'
gbau = bau
exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'klasse.py')).read().split('# ================= Ansicht a: Blick zur Tafel =================\n')[0], 'klasse.py', 'exec'), globals())
box = g2.box
reset(31)
fein()
B, L_, H = 3.5, 3.8, 3.3
OBEN_, UNTEN_ = '#c4755a', '#7a3a2c'
HZ, HZ2 = mat('#a8623a', .6, wood=True), mat('#7d4326', .6, wood=True)
room(7.6, 7, H, wall=OBEN_, floor='#a9683e', skirting='#e9c48e', wall2=UNTEN_)
ceiling(7.6, 7, H, '#f0d6ae', '#e9c48e')
ROT, ROT2, GOLD = mat('#b23440', .95, noise=.06), mat('#8f2633', .95), mat('#e2ab3c', .35, .6)


def vorhang9(x0, x1, y, z0=.03, z1=3.05, m=None, n=9, amp=.06, eng=0.0):
    c = curtain(x0, x1, z0, z1, m or ROT, n, amp, y, eng)
    tube([(x0, y, z1 + .03), (x1, y, z1 + .03)], .022, HZ2)
    return c


# ---------- Buehne: hinterer Vorhang, Schabracke ----------
vorhang9(-3.75, 3.75, 3.32, m=mat('#3f5f8f' if not DUNKEL else '#4a62a0', .95, noise=.06), n=22)
for i in range(13):
    x = -3.5 + i * .583
    gbau(lambda: prism([(-.29, 0), (.29, 0), (.29, -.12), (.2, -.27), (0, -.34), (-.2, -.27), (-.29, -.12)], .05, ROT if i % 2 else ROT2, bevel=.012), x, 1.3, H)
    ball(x, 1.27, H - .36, .03, GOLD, sub=3)
if DUNKEL:                                                                        # Seitenvorhaenge zu
    vorhang9(-3.78, -1.93, 1.44); vorhang9(1.93, 3.78, 1.44)
else:
    vorhang9(-3.78, -3.2, 1.44, n=6); vorhang9(3.45, 3.78, 1.44, n=4)
# Stange fuer das Laken, haengt an zwei Seilen von der Decke
g2.box(0, 1.4, 2.5, 4.0, .05, .05, HZ, .012)
for x in (-1.7, 1.7):
    tube([(x, 1.4, 2.54), (x, 1.4, H)], .009, '#f0dcb0')


def lakenstoff():
    """leuchtet in der Mitte am hellsten"""
    m = bpy.data.materials.new('laken9'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    N = lambda n: nt.nodes.new('ShaderNode' + n)
    out, em, geo, d, r = N('OutputMaterial'), N('Emission'), N('NewGeometry'), N('VectorMath'), N('ValToRGB')
    d.operation, d.inputs[1].default_value = 'DISTANCE', (0, 1.4, 1.35)
    nt.links.new(geo.outputs['Position'], d.inputs[0])
    mu = N('Math'); mu.operation, mu.inputs[1].default_value = 'DIVIDE', 2.3
    nt.links.new(d.outputs['Value'], mu.inputs[0]); nt.links.new(mu.outputs[0], r.inputs['Fac'])
    e = r.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = 0, rgb('#fff6d8'), 1, rgb('#eda85a')
    q = e.new(.5); q.color = rgb('#ffdf9c')
    nt.links.new(r.outputs['Color'], em.inputs['Color']); em.inputs['Strength'].default_value = 1.0
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


if DUNKEL:
    lk_ = tuch(lambda u, v: (-1.9 + 3.8 * u, 1.4, .45 + 2.0 * v), 2, 2, lakenstoff())
    lk_.visible_diffuse = lk_.visible_shadow = False
    SM = mat('#fff0cc', .9, emit=.35)
    for z in (.45, 2.42):
        g2.box(0, 1.4, z, 3.82, .012, .03, SM, .003)
    for i in range(9):                                                             # Klammern
        g2.box(-1.8 + i * .45, 1.385, 2.41, .025, .03, .1, mat(('#e8553c', '#ffbf3a', '#4fa8d8')[i % 3], .6), .006)
    curtain(-1.93, 1.93, .02, .46, ROT2, 20, .03, 1.44)
else:
    cyl(0, 1.4, 2.42, .075, 3.8, mat('#fff3dc', .9), rot=(0, 90, 0), seg=28).location.z = 2.42
    for x in (-1.3, 0, 1.3):
        cyl(x, 1.4, 2.42, .08, .05, mat('#e8553c', .8), rot=(0, 90, 0), seg=28).location.z = 2.42

# ---------- hinter der Buehne ----------
def lampe():
    cyl(0, 0, 0, .2, .05, mat('#3a3f55', .5, .3), bevel=.015); cyl(0, 0, .05, .02, 1.0, mat('#8b93a8', .4, .5))
    cyl(0, .06, 0, .15, .26, mat('#3a4488', .5), r2=.1, rot=(90, 0, 0), seg=28).location = (0, .0, 1.2)
    ball(0, -.11, 1.2, .115, mat('#fff3cc', emit=9 if DUNKEL else .6), (1, .6, 1), sub=4).visible_shadow = False


gbau(lampe, 0, 3.12, 0)
# Pappkulissen: Burgturm und Baum rechts hinten, Kiste mit Requisiten
def turm(c, c2, h):
    g2.box(0, 0, 0, .8, .05, h, mat(c, .9, noise=.08), .006)
    for i in range(4):
        g2.box(-.33 + i * .22, 0, h, .13, .05, .16, mat(c, .9), .006)
    for j in range(int(h / .2)):
        for i in range(4):
            g2.box(-.29 + i * .2 + (j % 2) * .06 - .03, -.027, .04 + j * .2, .15, .004, .13, mat(c2, .9), .002)
    prism([(-.13, 0), (.13, 0), (.13, .26), (0, .42), (-.13, .26)], .012, mat('#3a2c4a', .9), (0, -.034, h * .5))
    tube([(0, 0, h), (0, 0, h + .55)], .012, HZ); prism([(0, 0), (.34, .1), (0, .2)], .01, mat('#ffcf3a', .8), (.01, 0, h + .33))


gbau(lambda: turm('#b8b0c8', '#a59cb8', 1.75), 2.75, 3.0, 0, -38)
gbau(lambda: (prism([(-.5, 0), (-.16, .1), (-.12, .75), (.12, .75), (.16, .1), (.5, 0)], .04, mat('#9a6232', .9)), [prism([(math.cos(a) * r * (1 + .08 * (k % 2)), math.sin(a) * r) for k, a in enumerate([q / 18 * 6.283 for q in range(18)])], .045, mat(c, .9), (x, y, z)) for x, y, z, r, c in ((0, .0, 1.15, .55, '#4da85c'), (-.35, -.012, .95, .34, '#5fbd68'), (.36, -.014, 1.0, .36, '#5fbd68'))]), 3.25, 2.1, 0, -78)
def truhe():
    g2.box(0, 0, 0, .85, .5, .42, HZ, .025)
    for x in (-.3, .3):
        g2.box(x, -.005, 0, .06, .52, .43, mat('#e2ab3c', .4, .5), .01)
    o = g2.box(0, .26, .42, .85, .06, .5, HZ, .025); o.rotation_euler = (math.radians(-14), 0, 0)
    for x, c, r in ((-.25, '#8a5fd0', .16), (.0, '#ffbf3a', .15), (.24, '#4fa8d8', .16), (.1, '#e8553c', .13)):
        ball(x, -.05, .44, r, mat(c, .95), (1, .9, .7), lumpy=.25)
gbau(truhe, 2.1, 1.95, 0, -20)
def kleiderstange():
    for x in (-.6, .6):
        tube([(x, -.22, .03), (x, 0, .12), (x, .22, .03)], .016, mat('#8b93a8', .4, .5)); tube([(x, 0, .1), (x, 0, 1.6)], .016, mat('#8b93a8', .4, .5))
    tube([(-.66, 0, 1.6), (.66, 0, 1.6)], .016, mat('#8b93a8', .4, .5))
    for i, c in enumerate(('#e8553c', '#ffcf3a', '#5fbd68', '#8a5fd0', '#4fa8d8', '#ff8fb0')):
        x = -.47 + i * .19
        tube([(x, 0, 1.6), (x, 0, 1.52)], .007, '#8b93a8'); prism([(-.05, 0), (.05, 0), (.2, -.12), (.17, -.22), (.21, -.85), (-.21, -.85), (-.17, -.22), (-.2, -.12)], .06, mat(c, .95, noise=.08), (x, 0, 1.52), (0, 0, 72), bevel=.02)
gbau(kleiderstange, 1.5, 3.0, 0, 3)
g2.box(-1.3, 3.02, 0, .5, .4, .42, HZ, .02); book(-1.33, 3.0, .42, .24, .32, .03, '#e8553c', 12); ball(-1.17, 3.02, .5, .07, mat('#ffcf3a', .3, .5), (1, 1, 1.1))

# ---------- Saal: Stuehle ----------
SF = ('#4f86c6', '#d9604a', '#f0b23c')
for j, y in enumerate((-2.4, -1.4, -.4)):
    for i in range(11):
        x = -3.0 + i * .6
        if not DUNKEL and y > -1 and x > -.5:
            continue
        place(lambda: chair(SF[j]), x, y, 0, 180 + (i * 7 % 5 - 2))

# ---------- Waende ----------
for y in (-2.2, -.1):                                                              # Fenster links, draussen Nacht
    place(lambda: (outlook(1.35, 1.5, night=True), tube([(-.98, -.12, 1.66), (.98, -.12, 1.66)], .02, HZ2),
                   curtain(-1.0, -.62, -.25, 1.66, mat('#e0a040', .95), 4, .035, -.12), curtain(.62, 1.0, -.25, 1.66, mat('#e0a040', .95), 4, .035, -.12)), -L_ + .02, y, 1.35, 90)


def sprossen():
    for x in (-.45, .45):
        g2.box(x, -.07, 0, .06, .12, 2.5, HZ, .01)
    for i in range(14):
        cyl(0, -.09, .14 + i * .17, .02, .9, mat('#d99a5c', .5, wood=True), rot=(0, 90, 0), seg=14).location.z = .14 + i * .17


for y in (-2.6, -1.62):
    gbau(sprossen, L_, y, 0, -90)
UHR = (L_, .5, 1.95)
gbau(lambda: zifferblatt(.23, '#e2ab3c', .05 if not DUNKEL else 0), *UHR, -90)
gbau(lambda: picture(0, 0, 0, .62, .8, '#ffd98a', '#d9604a', frame='#7d4326'), L_, -.5, 1.42, -90)
gbau(lambda: picture(0, 0, 0, .5, .62, '#8fd0ff', '#ffcf3a', frame='#7d4326'), L_, 1.15, 1.45, -90)


def wandlampe():
    g2.box(0, -.03, -.08, .1, .05, .16, GOLD, .015); ball(0, -.14, .05, .085, mat('#ffe9b8', emit=.5 if DUNKEL else 2.2), (1, 1, 1.15), sub=4).visible_shadow = False


for x, y, r in ((L_, -1.05, -90), (-L_, -1.15, 90), (-L_, 1.05, 90)):
    gbau(wandlampe, x, y, 2.35, r)
# Rueckseite des Saals (b_saal schaut dorthin)
gegenwand(-3.5, 7.6, H, OBEN_, UNTEN_, H * .36, '#e9c48e')


def rueckseite():
    W_ = mat('#e9c48e', .6)
    g2.box(0, -.04, 0, 2.05, .08, 2.3, W_, .015)
    for s in (-1, 1):
        g2.box(s * .46, -.09, .02, .88, .05, 2.16, mat('#3f7f8f', .55), .012)
        g2.box(s * .46, -.12, .2, .62, .02, .7, mat('#569aa8', .55), .01); g2.box(s * .46, -.12, 1.1, .62, .02, .86, mat('#ffdf9a', .3, emit=.55), .01)
        tube([(s * .1, -.12, .98), (s * .1, -.18, .98), (s * .1, -.18, 1.2), (s * .1, -.12, 1.2)], .014, GOLD)
    g2.box(0, -.06, 2.42, .8, .05, .28, mat('#3faa58', .5, emit=.5), .02); prism([(-.16, .05), (.02, .05), (.02, 0), (.16, .09), (.02, .18), (.02, .13), (-.16, .13)], .02, mat('#ffffff', emit=.8), (0, -.095, 2.47))
    g2.box(2.35, -.03, 1.4, 1.9, .05, 1.0, HZ, .02); g2.box(2.35, -.06, 1.46, 1.78, .01, .88, mat('#dfa863', 1, noise=.2, noise_scale=30), 0)
    for i in range(8):
        gbau(lambda: drawing(0, 0, 0, i * 3 + 1), 1.74 + i % 4 * .41, -.07, 1.52 + i // 4 * .42)
    for s in (0, 1):
        for i, (w, h, c, c2) in enumerate(((.5, .66, '#ffd98a', '#4fa8d8'), (.5, .66, '#a8dcc0', '#e8553c'))[s:s + 1]):
            picture(-1.75 - s * .85, -.0, 1.45, w, h, c, c2, frame='#7d4326')
    for i, c in enumerate(('#3f7fd1', '#e8553c', '#ffbf3a', '#5fbd68')):              # Garderobe: Jacken links
        pass
for o in neu(lambda: gbau(rueckseite, 0, -3.5, 0, 180)):
    o.visible_shadow = o.visible_diffuse = False
P_ = [(-3.75 + i * .375, -3.38, 3.05 - .15 * math.sin((i % 7) / 7 * 3.14)) for i in range(21)]
tube(P_, .008, '#8a5a33')
for i, p in enumerate(P_[:-1]):
    prism([(-.11, 0), (.11, 0), (0, -.24)], .008, mat(['#ff6f5a', '#ffd23e', '#59b8e6', '#7cc65c', '#f08aa8'][i % 5]), (p[0] + .19, p[1], p[2] - .01))


# ---------- Buffet ----------
def frikadelle(x, y, z, r=.055):
    ball(x, y, z, r, FM[int(abs(x * 997 + y * 613)) % 3], (1, 1, .58), lumpy=.14, sub=4)


def buffet():
    x0, x1, y0, y1, Z = .5, 2.7, .22, 1.02, .76
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    TU, TR = mat('#fff6e6', .9), mat('#e8553c', .9)
    g2.box(cx, cy, Z - .03, x1 - x0, y1 - y0, .03, TU, .01)
    f = lambda u, v: None
    def rock(a, b):                                                                # Tuch haengt in Falten
        L = math.dist(a, b); d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (d[1], -d[0])
        return tuch(lambda u, v: (a[0] + d[0] * L * u + n[0] * (.012 + .035 * (1 - v) * (1 + math.sin(u * L * 17)) / 2), a[1] + d[1] * L * u + n[1] * (.012 + .035 * (1 - v) * (1 + math.sin(u * L * 17)) / 2), .16 + (Z - .165) * v), int(L * 44), 8, TU)
    g2.box(cx, cy, .19, x1 - x0 + .005, y1 - y0 + .005, Z - .22, TU, .01)
    rock((x0, y0), (x1, y0)); rock((x1, y0), (x1, y1)); rock((x1, y1), (x0, y1)); rock((x0, y1), (x0, y0))
    for y in (y0 + .1, y1 - .1):
        g2.box(cx, y, Z + .0005, x1 - x0, .05, .0012, TR, 0)
    for x in (x0 + .1, x1 - .1):
        g2.box(x, cy, Z + .0008, .05, y1 - y0, .0012, TR, 0)
    # Frikadellenberg
    X, Y = 2.12, .5
    cyl(X, Y, Z, .33, .02, mat('#8fd0e8', .25), r2=.36, seg=48, bevel=.008); cyl(X, Y, Z + .018, .3, .006, mat('#fffaf0', .3), seg=48)
    for k, (n, r) in enumerate(((14, .265), (8, .155), (12, .215), (6, .11), (8, .15), (4, .07), (4, .08), (1, 0))):
        z = Z + .05 + (0, 0, .055, .055, .11, .11, .165, .215)[k]
        for i in range(n):
            a = i / n * 6.283 + k * .7
            frikadelle(X + math.cos(a) * r, Y + math.sin(a) * r, z)
    cyl(X, Y, Z + .25, .004, .14, '#c98d55'); prism([(0, 0), (.12, .04), (0, .08)], .004, mat('#4fa8d8'), (X, Y, Z + .31))
    # Schuesseln
    def schuessel(x, y, r, c, inhalt):
        cyl(x, y, Z, r * .55, .02, mat(c, .3), seg=36); cyl(x, y, Z + .015, r * .6, .1, mat(c, .3), r2=r, seg=40, bevel=.006)
        for i in range(34):
            a, q = random.uniform(0, 6.28), math.sqrt(random.random()) * r * .82
            ball(x + math.cos(a) * q, y + math.sin(a) * q, Z + .115 + .04 * (1 - q / r), random.uniform(.022, .036), mat(random.choice(inhalt), .6), (1, 1, .75), lumpy=.2, sub=2)
    schuessel(1.5, .45, .17, '#ffcf3a', ('#6fbf45', '#8fd05c', '#4f9e35', '#e8553c')); schuessel(2.5, .84, .13, '#4fa8d8', ('#f3dc8a', '#ecd078', '#f8e8b0')); schuessel(1.98, .87, .12, '#e8705a', ('#ff8a3a', '#ff9f4a', '#f07a2a'))
    # Teller, Glaeser, Gabeln, Brot, Servietten
    for i in range(9):
        cyl(.72, .45, Z + i * .012, .085, .011, mat('#fffaf0', .3), r2=.125, seg=36)
    cyl(1.0, .82, Z, .05, .12, mat('#5fbd68', .5), bevel=.006)
    for i in range(6):
        a = i * 1.05
        tube([(1.0 + math.cos(a) * .02, .82 + math.sin(a) * .02, Z + .05), (1.0 + math.cos(a) * .045, .82 + math.sin(a) * .045, Z + .22)], .005, mat('#d9dde6', .25, .7)); ball(1.0 + math.cos(a) * .046, .82 + math.sin(a) * .046, Z + .235, .014, mat('#d9dde6', .25, .7), (1, .5, 1.6), sub=2)
    for i in range(6):
        x, y = 1.2 + i % 3 * .11, .8 + i // 3 * .11
        cyl(x, y, Z, .03, .1, mat('#cdeaf5', .15, alpha=.55), r2=.038, seg=20); cyl(x, y, Z + .008, .029, .06, mat('#ff8a5a', .3), r2=.034, seg=20)
    cyl(1.75, .87, Z, .06, .26, mat('#ff9a4a', .25), r2=.05, bevel=.01); cyl(1.75, .87, Z + .26, .03, .05, '#fffaf0')
    g2.box(1.02, .4, Z, .3, .2, .015, HZ, .006, 10)
    for i in range(5):
        ball(.93 + i * .045, .385 + i * .008, Z + .055, .05, mat('#d99a55', .8, noise=.2), (.32, 1.1, .9), sub=3)
    for i in range(7):
        g2.box(.74, .8, Z + i * .006, .14, .14, .005, mat(('#ffcf3a', '#e8553c', '#4fa8d8')[i % 3], .9), .001, i * 5)


if not DUNKEL:
    FM = [mat(c, .7, noise=.25, noise_scale=14, bump=.4) for c in ('#8a4f2a', '#9c5b31', '#7c4524')]
    buffet()
# Wimpel quer durch den Saal
for y, z in ((.95, 3.1), (-1.6, 3.15)):
    P_ = [(-3.75 + i * .375, y, z - .2 * math.sin(i / 20 * 3.14)) for i in range(21)]
    tube(P_, .007, '#8a5a33')
    for i, p in enumerate(P_[:-1]):
        prism([(-.1, 0), (.1, 0), (0, -.22)], .008, mat(['#ffd23e', '#59b8e6', '#ff6f5a', '#7cc65c'][i % 4]), (p[0] + .19, p[1], p[2] - .01))

# ---------- Licht ----------
if DUNKEL:
    bl._world('#6a5ab0', '#6a5ab0', .3)
    q = bpy.data.lights.new('laken', 'AREA'); q.energy, q.color, q.shape, q.size, q.size_y = 58, rgb('#ffd48a')[:3], 'RECTANGLE', 3.6, 1.8
    o = bpy.data.objects.new('laken', q); o.location, o.rotation_euler = (0, 1.3, 1.5), (math.radians(-82), 0, 0); bpy.context.scene.collection.objects.link(o)      # nach -y
    o.rotation_euler = Vector((0, -1, -.12)).to_track_quat('-Z', 'Y').to_euler()
    q = bpy.data.lights.new('lampe', 'AREA'); q.energy, q.color, q.size = 46, rgb('#ffd88f')[:3], .3
    o = bpy.data.objects.new('lampe', q); o.location, o.rotation_euler = (0, 2.9, 1.25), Vector((0, -1, 0)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
    area(.6, 2.4, 3.1, 2.4, 34, '#ffc98a')
    EXP = .05
else:
    bl._world('#ffe6c4', '#ffe6c4', .5)
    area(0, -.6, 3.15, 3.2, 165, '#ffecd0'); area(1.6, .3, 3.0, 1.2, 46, '#fff4e2')
    EXP = .2
camera((0, -2.9, 1.55), (0, 1.4, 1.4), 30)
render('e9_aula', 'a', {'du': (-.75, 2.1, 0), 'jule': (.9, 2.5, 0), 'brandt': (-2.5, 2.0, 0), 'lampe': (0, 3.0, 1.2), 'laken_ol': (-1.9, 1.39, 2.45), 'laken_or': (1.9, 1.39, 2.45), 'laken_ul': (-1.9, 1.39, .45), 'laken_ur': (1.9, 1.39, .45),
                        'dubuffet': (1.0, -.05, 0), 'frikadellen': (2.12, .5, .9), 'uhr': (UHR[0] - .085, UHR[1], UHR[2]), 'uhr_n': (-1, 0, 0)}, exposure=EXP)
