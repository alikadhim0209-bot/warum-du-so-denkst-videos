"""Folge 20: euer Haus haengt in der Luft (Umbau von e14_haus, ohne Haltestelle). Zustaende (--view):
 b am Boden, 16:05, heil, Zaun ganz | h hebt ab, 4 m hoch, gerade, Kamera von der Strasse | l haengt am Seil, 16:12, Zettel als Knaeuel | z wie l, Zettel aufgezogen, Schrift lesbar
 f wie l, dazu Feuerwehr mit neun Meter Leiter (Anker leiter = oberster Platz, korb = Fuss)
 t fast unten, 17:15, goldenes Licht, Ecke rechts (Regenrinne) noch oben | e gelandet, etwas schief, Abendsonne
In b h t e steht das Haus mit der Front zur Strasse (wie E14), in l z hat es sich um das Seil gedreht.
Unten bleibt die Bodenplatte (x -4.4..4.8, y 9.5..17, Oberkante z .04), darauf der ZETTEL (ZX, ZY). Das SEIL (drei Straenge) geht von dort zum Loch im Flur.
Das Haus selbst ist um das Loch gedreht: Hausort (x, y, z) wie in sets/E14.md -> Weltort mit OBEN(x, y, z). Anker: zettel, loch, fenster (DU steht im Zwerchhaus), tuer."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e14_haus.py')).read()
_s = _s[_s.index('import e8_g2hilfe'):_s.index('EX = 0\nif VIEW in')]
_h0, _h1, _n = _s.index('# ---------- Haus ----------'), _s.index('# ---------- Haltestelle ----------'), _s.index('# ---------- Nachbarn ----------')
_s = _s[:_h0] + "\n_VOR = set(o.name for o in bpy.data.objects)\n" + _s[_h0:_h1] + "\n_HAUS = [o for o in bpy.data.objects if o.name not in _VOR]\n" + _s[_n:]
ZU0 = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'l'
ZAUN = (("latten(-4.95, -.8, 5.0); latten(.8, 5.3, 5.0)", "latten(-4.95, -2.9, 5.0); latten(2.7, 5.3, 5.0)"),
        ("for s in (-1, 1):                                # Torpfosten; Torfluegel steht nach innen offen", "for s in ():"), ("latten(5.12, 6.1, -.66, True, '#6fb0a6')", "")) if ZU0 in 'lzfte' else ()
for a, b in (("VIEW = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 's'", "VIEW = 's'"),
             ("text('BUS', -2.05, 3.83, .005, .78, GELB_, rot=(0, 0, 0), extrude=.001)", ""),
             ("for zz in Z_:", "for zz in ():"), ("text('7', .88, WY - .06, 1.84, .19, '#ffffff')", "text('22', .88, WY - .06, 1.84, .17, '#ffffff')"), ("(-5.5, 13.5, 6.4, 1.3), (6.0, 14, 6.6, 1.3), ", "")) + ZAUN:
    assert a in _s, a
    _s = _s.replace(a, b)
exec(compile(_s, 'e14_haus.py', 'exec'), globals())
R2 = random.Random(20)
ZU = sys.argv[sys.argv.index('--view') + 1] if '--view' in sys.argv else 'l'
assert ZU in 'bhlzfte'
OFFEN = ZU in 'zte'
ZEIT = (10, 20) if any(q in ' '.join(sys.argv) for q in ('k02_', 'k03_', 'k04_')) else {'b': (16, 5), 't': (17, 15), 'e': (17, 15)}.get(ZU, (16, 12))
ZX, ZY = .35, 11.2                               # hier liegt der Zettel, darueber war das Loch im Flur
LOCH = Vector((ZX, ZY, -.12))

# ---------- Unterseite des Hauses (noch am Boden gebaut) ----------
_v = set(o.name for o in bpy.data.objects)
bal, erde, roh = mat('#8a5f3c', .9, wood=True, noise=.25), mat('#6d4c34', .97, noise=.4, noise_scale=6, bump=.8), mat('#c9a071', .8, wood=True, noise=.2)
box(.2, 13.25, -.12, 9.0, 7.3, .13, mat('#7b5a40', .95, noise=.35, noise_scale=3, bump=.5), .02)
for i in range(13):                              # Balken quer
    box(-4.0 + i * .7, 13.25, -.32, .16, 7.1, .2, bal, .015)
for y in (10.0, 13.2, 16.4):
    box(.2, y, -.42, 9.0, .2, .14, bal, .02)
for i in range(150):                             # Erdklumpen und Wurzeln haengen noch dran
    x, y = (R2.uniform(-4.4, 4.8), R2.choice((9.6, 16.9)) + R2.uniform(-.15, .15)) if R2.random() < .6 else (R2.choice((-4.3, 4.7)) + R2.uniform(-.12, .12), R2.uniform(9.6, 16.9))
    ball(x, y, -.12 - R2.uniform(0, .18), R2.uniform(.07, .2), erde, lumpy=.5, sub=2)
for x, y, l in ((-2.6, 12.1, .9), (3.6, 10.9, .7), (2.2, 15.2, 1.1)):   # abgerissene Rohre
    tube([(x, y, 0), (x, y, -l * .7), (x + .12, y + .05, -l)], .055, mat('#b9c2cc', .35, .7)); cyl(x + .12, y + .05, -l - .04, .075, .08, mat('#8f98a6', .4, .7))
tube([(-1.2, 11.9, -.1), (-1.25, 11.8, -.7), (-1.0, 11.75, -1.1), (-.75, 11.7, -.85)], .02, '#2f3550')
prism([(math.cos(i / 14 * 6.283) * R2.uniform(.4, .62), math.sin(i / 14 * 6.283) * R2.uniform(.4, .62)) for i in range(14)], .02, mat('#ffcf8a', .8, emit=.55), (ZX, ZY, -.335), (90, 0, 0))   # Loch: drinnen brennt Licht
for i in range(16):                              # Splitter rundum
    a = i / 16 * 6.283 + R2.uniform(-.15, .15); q = R2.uniform(.5, .62)
    o = box(0, 0, 0, .1, .34 * R2.uniform(.7, 1.3), .035, roh, .004); o.location = (ZX + math.cos(a) * q, ZY + math.sin(a) * q, -.42); o.rotation_euler = (R2.uniform(.5, 1.0), 0, a + math.pi / 2 + math.pi)
# Haustuer zu, Geschenke druecken von innen ans Wohnzimmerfenster
rot = mat('#c93a34', .45, noise=.06)
box(0, WY + .08, .15, .98, .07, 2.05, rot, .012)
for z, h in ((.3, .7), (1.15, .85)):
    for s in (-1, 1):
        box(s * .23, WY + .035, z, .34, .03, h, mat('#b02f2c', .5), .015)
ball(.38, WY - .01, 1.12, .035, mat('#e2ab3c', .3, .7))
GF = (('#e2453a', '#ffe28a'), ('#2f8fdc', '#ffffff'), ('#f2b632', '#d63c30'), ('#37a86b', '#ffffff'), ('#a05fc8', '#ffd23e'), ('#ff8ab0', '#ffffff'), ('#40b7b5', '#e2453a'))
for i in range(0 if ZU in 'te' or any(q in ' '.join(sys.argv) for q in ('k02_', 'k03_', 'k04_')) else 5):   # Kapitel 02 bis 04: noch keine Geschenke im Fenster
    for j in range(4):
        w, h = R2.uniform(.24, .3), R2.uniform(.26, .32); x, z = 2.7 - .6 + i * .3, 1.02 + j * .3; a, b = R2.choice(GF)
        box(x, WY - .05, z, w, .02, h, mat(a, .5), .01, 0); box(x, WY - .064, z, .035, .006, h, mat(b, .4), 0); box(x, WY - .066, z + h * .45, w, .006, .035, mat(b, .4), 0)
for w_, l_, b_ in ((ZEIT[0] % 12 * 30 + ZEIT[1] / 2, .1, .02), (ZEIT[1] * 6, .15, .013)):
    a = math.radians(w_); o = box(0, 0, 0, b_, .006, l_, '#2a2f4a', .003); o.location = (UX + math.sin(a) * l_ / 2, WY - .07, UZ + math.cos(a) * l_ / 2); o.rotation_euler = (0, a, 0)
_HAUS += [o for o in bpy.data.objects if o.name not in _v]

# ---------- anheben, drehen, kippen ----------
LAGE = {'l': ((-1.1, 1.6, 9.3), 158, 9, -5), 'b': (tuple(LOCH), 0, 0, 0), 'h': ((ZX, ZY, 4.0), 0, 1.5, 0), 't': ((ZX, ZY, .26), 0, -3.2, 0), 'e': ((ZX, ZY, -.07), 0, 1.6, 0)}[{'z': 'l', 'f': 'l'}.get(ZU, ZU)]   # Ort des Lochs, Drehung, Kippen
HOCH = Vector(LAGE[0])
T_ = Matrix.Translation(HOCH) @ Matrix.Rotation(math.radians(LAGE[2]), 4, 'Y') @ Matrix.Rotation(math.radians(LAGE[3]), 4, 'X') @ Matrix.Rotation(math.radians(LAGE[1]), 4, 'Z') @ Matrix.Translation(-LOCH)
bpy.context.view_layer.update()
for o in _HAUS:
    if o.parent is None:
        o.matrix_world = T_ @ o.matrix_world


def OBEN(x, y, z):
    return tuple(T_ @ Vector((x, y, z)))


# ---------- Bodenplatte, wo das Haus stand ----------
ZU == 'b' or gelaende(-5.2, 9.0, 5.6, 17.8, mat('#7a5a3e', .97, noise=.4, noise_scale=5, bump=.9), lambda x, y: -.05 + .05 * mn.noise(Vector((x * 2.4, y * 2.4, 5))), .09)
PL = mat('#b9b3aa', .93, noise=.2, noise_scale=3, bump=.35)
for i in range(0 if ZU == 'b' else 10):
    for j in range(8):
        if (i, j) in ((0, 7), (9, 0), (9, 7), (0, 0)):
            continue
        o = box(-3.95 + i * .92, 9.95 + j * .94, -.1, .915, .935, .13 + R2.uniform(-.008, .008), mat(tint('#b9b3aa', R2.uniform(.9, 1.04)), .93, noise=.18, noise_scale=3, bump=.35), .02, R2.uniform(-.5, .5))
for i in range(0 if ZU == 'b' else 170):                             # Broesel, Putz, Splitter
    a, q = R2.random() * 6.283, abs(R2.gauss(0, 2.6)) + .62; x, y = ZX + math.cos(a) * q, ZY + math.sin(a) * q
    if -4.6 < x < 5 and 9.3 < y < 17.2:
        if i % 3: ball(x, y, .045, R2.uniform(.015, .05), mat(R2.choice(('#d9b98a', '#a89f95', '#8a6a4c', '#f0d9a8')), .95), lumpy=.5, sub=2)
        else: box(x, y, .035, R2.uniform(.05, .09), R2.uniform(.2, .5), .02, roh, .004, R2.uniform(0, 180))
for x, y, w in () if ZU in 'bh' else ((-2.2, 6.0, 25), (-1.3, 7.3, -50), (1.5, 6.4, 70), (2.2, 7.6, 10), (.6, 5.2, -15), (-2.5, 4.9, 80)):      # Zaun mitgerissen: Latten liegen im Gras
    for q in range(3): box(x + q * .16, y + q * .05, .05 + q * .02, .1, .86, .028, mat(tint('#fbf3e2', R2.uniform(.88, 1)), .75, noise=.13), .006, w + R2.uniform(-14, 14))
for x, y in () if ZU == 'b' else ((-2.6, 12.1), (3.6, 10.9), (2.2, 15.2)):
    cyl(x, y, 0, .06, .32, mat('#b9c2cc', .35, .7)); cyl(x, y, .28, .08, .07, mat('#8f98a6', .4, .7))
for i in range(4):                               # ein Stueck Flurdiele liegt noch unter dem Zettel
    box(ZX - .27 + i * .18, ZY + R2.uniform(-.05, .05), .03, .172, .8 * R2.uniform(.75, 1.1), .045, mat(tint('#b57a48', R2.choice((.9, 1, 1.06))), .5, wood=True), .006, R2.uniform(-3, 3))


# ---------- Zettel und Seil ----------
from e20_zettel import papier, knaeuel, blatt, seil
ZR = .115
if OFFEN:
    blatt(ZX, ZY + .187, .082, .42, .457, 180 + 5); ZH = (ZX + .014, ZY - .025, .175)
else:
    knaeuel(ZX, ZY, .075 + ZR * .84, ZR)
    area(ZX + .7, ZY + 1.5, .75, .5, 5, '#fff6e2', rot=(66, 0, 155))                      # Aufheller: der Zettel ist das Wichtigste im Bild
SM = mat('#d9b071', .95, noise=.25, noise_scale=30, bump=.6)
if OFFEN:
    for q in range(3): tube([(ZH[0] + math.cos(a / 20 * 6.283) * .036, ZH[1] + math.sin(a / 20 * 6.283) * .03, ZH[2] - .012 + q * .013 + .004 * math.sin(a + q)) for a in range(20)], .008, SM, True)
    ball(*ZH, .028, SM, lumpy=.4, sub=3)
else:
    for w_ in (0, 90):                               # Seil um den Zettel, Knoten oben
        q = math.radians(w_ + 20); tube([(ZX + math.cos(t / 24 * 6.283) * math.cos(q) * ZR * 1.0, ZY + math.cos(t / 24 * 6.283) * math.sin(q) * ZR * 1.0, .155 + math.sin(t / 24 * 6.283) * ZR * .9) for t in range(24)], .0075, SM, True)
    ball(ZX, ZY, .155 + ZR * .98, .024, SM, lumpy=.4, sub=3)
if ZU in 'lzfh': seil(ZH if OFFEN else (ZX, ZY, .155 + ZR), OBEN(ZX, ZY, -.3))

if ZU in 'lzf': light_day(sun=(44, 0, 152), power=3.5, sky='#4fa8f2', sky2='#d6edff', ambient=.74, soft=1.4); EX = -.12
elif ZU in 'bh': light_day(sun=(48, 0, -34), power=3.5, sky='#4fa8f2', sky2='#d6edff', ambient=.72, soft=1.4); EX = -.12
else: light_day(sun=(66 if ZU == 't' else 74, 0, -52), power=3.4, sky='#7fb4ea', sky2='#ffdca8', ambient=.68, soft=2.2, warm='#ffc27a'); EX = -.02
FUSS, KOPF = Vector((5.0, 8.2, 2.35)), Vector((1.0, 5.0, 6.35))   # Leiter endet deutlich unter dem Haus: ueber dem Feuerwehrmann bleibt eine klare Luecke
if ZU == 'f':
    rt, sb, dk = mat('#d2322b', .35, noise=.05), mat('#cfd6de', .3, .7), mat('#2a2f42', .5)
    def auto():
        box(0, 0, .55, 5.6, 2.2, .35, dk, .04); box(-1.95, 0, .8, 1.7, 2.2, 1.45, rt, .12); box(.95, 0, .85, 3.7, 2.15, .95, rt, .06); box(.95, 0, 1.8, 3.6, 2.0, .06, sb, .01)
        box(-2.72, 0, 1.35, .2, 1.85, .72, mat('#9fd0ee', .08, emit=.2), .05); box(-1.95, 0, 2.25, .5, 1.5, .14, mat('#3f8fff', .2, emit=1.4), .04)
        for s in (-1, 1):
            box(-1.95, s * 1.1, 1.4, .95, .03, .62, mat('#9fd0ee', .08, emit=.2), .03); box(.95, s * 1.085, 1.1, 3.6, .02, .16, mat('#fff4dc', .5), 0)
            for i in range(3): box(-.3 + i * 1.22, s * 1.09, 1.3, 1.05, .02, .42, sb, .01)
            for x in (-1.9, 1.7): cyl(x, s * .98, .1, .48, .3, mat('#23232c', .9), rot=(90, 0, 0), bevel=.05); cyl(x, s * 1.1, .33, .22, .12, sb, rot=(90, 0, 0), bevel=.02)
        cyl(1.6, 0, 1.86, .5, .42, dk, r2=.4, bevel=.03)
    gruppe(auto, 6.2, 7.4, 0, -28)
    d = KOPF - FUSS; L = d.length; d = d.normalized(); q = Vector((-d.y, d.x, 0)).normalized()
    for s in (-1, 1): tube([tuple(FUSS + q * s * .24), tuple(KOPF + q * s * .24)], .035, sb); tube([tuple(FUSS + q * s * .27 + Vector((0, 0, -.1))), tuple(FUSS + d * L * .55 + q * s * .27 + Vector((0, 0, -.1)))], .045, sb)
    for i in range(int(L / .3) + 1): c_ = FUSS + d * (i * .3); tube([tuple(c_ - q * .24), tuple(c_ + q * .24)], .018, sb)
p_ = OBEN(DX, 9.95, PODEST)
camera((1, 13, .3), (0, 5, 8), 16)
render('e20_haus', ZU, {'zettel': (ZX, ZY, .16), 'loch': OBEN(ZX, ZY, -.3), 'fenster': p_, 'fenster_u': OBEN(DX, WY - .02, FZ0), 'fenster_o': OBEN(DX, WY - .02, FZ1), 'tuer': OBEN(0, 9.4, .15), 'rinne': OBEN(HR - .1, WY - .6, HH), 'wzfenster': OBEN(2.7, WY - .1, 1.6), 'uhr': OBEN(UX, WY - .08, UZ), 'leiter': tuple(KOPF), 'korb': tuple(FUSS)}, exposure=EX)
