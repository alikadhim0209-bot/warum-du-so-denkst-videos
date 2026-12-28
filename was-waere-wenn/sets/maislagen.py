"""Maisfeld bei Nacht in Lagen (Folge 12): je Ansicht mehrere freigestellte Tiefenlagen, jede in drei Lichtern. Die Engine (H.mais in ep12-gedanken/shots3d/_h.js) legt sie
mit eigener Geschwindigkeit uebereinander, laesst den Mais im Wind schwanken und regelt das Licht der Maschine und des Gedankenbildes stufenlos.
  python3 sets/maislagen.py --view hin|her|boden|himmel|oben|reihe [--final]   -> build/lagen/<view>_<lage>_<licht>.png + <view>.json
Lichter: kalt = Mond, warm = Scheinwerfer, hell = Licht des Baeren von oben. Kamera schaut immer nach +y. Bei 'hin' kommt die Maschine von hinten (Gegenlicht), bei 'her' steht sie hinter der Kamera."""
from mais import *
import mais, json, time
from bpy_extras.object_utils import world_to_camera_view

FIN = '--final' in sys.argv
V = sys.argv[sys.argv.index('--view') + 1]
W, H_ = (2496, 1404) if FIN else (832, 468)        # Bild 1920x1080 plus 30 % Rand
AUS = os.path.join(ROOT, 'build', 'lagen'); os.makedirs(AUS, exist_ok=True)
LAGEN, LICHT, ANKER = {}, {'kalt': [], 'warm': [], 'hell': []}, {}
reset(31); mais.neu(); rnd = random.Random(17); erde = mais._erde()


class lage:
    def __init__(s, n): s.n = n
    def __enter__(s): s.vor = set(bpy.data.objects)
    def __exit__(s, *a): LAGEN.setdefault(s.n, []).extend(o for o in bpy.data.objects if o not in s.vor)


class licht(lage):
    def __exit__(s, *a): LICHT[s.n].extend(o for o in bpy.data.objects if o not in s.vor)


NAH = [mais_mesh('h%d' % i, [(0, 0)], 60 + i, 12, True, 9) for i in range(14)]
FERN = [mais_mesh('g%d' % i, [(0, 0)], 160 + i, 9, True, 5) for i in range(8)]


def feld(x0, x1, y0, y1, ms=NAH, frei=None, abst=.17):
    for j in range(int(x0 / .75) - 1, int(x1 / .75) + 1):
        y = y0 + rnd.random() * .1
        while y < y1:
            y += abst * rnd.uniform(.8, 1.22); x = j * .75 + .375 + rnd.uniform(-.035, .035)
            if not x0 <= x <= x1 or rnd.random() < .04 or (frei and frei(x, y)): continue
            setz(rnd.choice(ms), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))


def platt(n, x0, x1, y0, y1, frei=None):            # Wildschweine: Pflanzen liegen kreuz und quer
    for _ in range(n):
        x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
        if frei and frei(x, y): continue
        setz(rnd.choice(NAH), x, y, bz(x, y) + .03, (math.radians(rnd.uniform(84, 91)), 0, rnd.gauss(0, 1.2)), (.95, .42, .9))


def lampen(x, y, z, k, rot, gr=2.6):
    area(x, y, z, gr, k, '#ffe2a6', rot)


EXP, KAM = .42, None
if V in ('hin', 'her', 'reihe'):
    kuhle = lambda x, y: (x / 2.15) ** 2 + ((y - .2) / 2.3) ** 2 < 1 + .12 * math.sin(x * 5 + y * 3)
    with lage(0):
        acker(-26, 13, 26, 40, .12, erde); feld(-22, 22, 13, 24, FERN)
        baeume(-46, 46, 42, 40, rnd); sterne()
    with lage(1): acker(-14, 5, 14, 13, .06, erde); feld(-12, 12, 5, 13, NAH)
    with lage(2):
        acker(-7, -4.6, 7, 5, .022, erde); schollen(-3.4, -3.4, 3.4, 4, 2400, rnd, .055, erde); reste(-3, -3.4, 3, 3.6, 620, rnd)
        feld(-6, 6, .5, 5, NAH, kuhle); platt(26, -1.8, 1.8, .6, 2.1, lambda x, y: abs(x + .5) < .6 and y < 1.0)
    if V == 'reihe':                                  # zwei Staengel, 15 cm Luft dazwischen, direkt vor dem Kopf
        with lage(4):
            ST = [mais_mesh('st%d' % i, [(0, 0)], 505 + i, 3, False, 9) for i in range(2)]
            for i, x in enumerate((-.505, -.155)): setz(ST[i], x, -.60, -.05, (0, (.014, -.012)[i], (.9, 3.6)[i]), 1.06)
    with lage(3):
        for x, y in ((-1.75, -2.2), (1.9, -2.1), (2.15, -1.7), (-2.05, -1.8)): setz(rnd.choice(NAH), x, y, -.25, (rnd.uniform(-.08, .08), rnd.uniform(-.1, .1), rnd.uniform(0, 6.28)), 1)
    with licht('warm'):
        if V == 'hin':
            lampen(.6, 26, 3.4, 60000, (-86, 0, 0), 5); lampen(.2, 9.5, 5.6, 2600, (-58, 0, 0), 6); lampen(1.2, 5.4, 3.6, 260, (-52, 0, 10), 3)
        else: lampen(2.6, -9, 3.6, 2300, (68, 0, 16), 3); lampen(-2, -8, 3, 500, (70, 0, -14), 3)
    with licht('hell'): area(-.4, .6, 5.2, 3.2, 420, '#dcecff'); area(-.4, 9, 9, 9, 1500, '#dcecff')
    KAM = ((.35, -4.3, 1.25), (.15, 3, 1.4), 27) if V != 'reihe' else ((-.33, -3.4, 1.0), (-.33, 0, .98), 40)
    ANKER = {'du': (-.5, .55, 0) if V != 'reihe' else (-.33, 0, 0), 'mitte': (0, 0, 0), 'rechts': (1.0, .1, 0), 'maschine': (.6, 30, 2.6)}
elif V == 'boden':
    lo = (.12, .02)                                   # das Wildschweinloch
    with lage(0): acker(-9, 2.2, 9, 9, .05, erde); feld(-6, 6, 2.6, 7, NAH)
    with lage(2):
        n0 = mais.hoehe
        mais.hoehe = lambda x, y: n0(x, y) - .34 * np.exp(-(((np.asarray(x) - lo[0]) / .17) ** 2 + ((np.asarray(y) - lo[1]) / .14) ** 2) ** 2) + .05 * np.exp(-((np.hypot((np.asarray(x) - lo[0]) / 1.15, np.asarray(y) - lo[1]) - .24) / .07) ** 2)
        acker(-3, -2, 3, 2.2, .010, erde); schollen(-1.6, -1.4, 1.6, 1.8, 2600, rnd, .035, erde); reste(-1.6, -1.2, 1.6, 1.8, 260, rnd, lambda x, y: math.hypot(x - lo[0], y - lo[1]) < .26); platt(9, -1.8, 1.8, .7, 1.9)
    with licht('warm'): lampen(2.6, 1.9, 1.25, 330, (0, 64, 34), 1.1); lampen(1.6, -1.6, 1.8, 60, (40, 30, 0), 1)
    with licht('hell'): area(-.3, .4, 3.2, 2, 130, '#dcecff')
    KAM = ((.0, -1.75, .78), (.05, .1, .12), 32); ANKER = {'loch': (*lo, 0), 'mitte': (0, 0, 0)}
elif V == 'himmel':                                   # Blick schraeg nach oben, Maisspitzen rahmen den Himmel
    with lage(0): baeume(-46, 46, 42, 40, rnd); sterne(420, zmin=.1)
    with lage(1): feld(-9, 9, 4.2, 8, NAH)
    with lage(2): feld(-7, 7, 2.0, 4.2, NAH, lambda x, y: abs(x) < 1.7)
    with lage(3): feld(-4, 4, -.9, 1.0, NAH, lambda x, y: abs(x) < 1.6)
    with licht('warm'): lampen(6, 16, 3, 5200, (-86, 0, 24), 4); lampen(3.5, -4, 1.2, 160, (74, 0, 30), 2)
    with licht('hell'): area(0, 5, 14, 9, 4200, '#dcecff'); area(0, -3, 7, 4, 260, '#dcecff', (30, 0, 0))
    KAM = ((0, -3.6, .75), (0, 3, 2.9), 21); ANKER = {'du': (0, -.6, 0), 'baer': (0, 14, 0)}
elif V == 'oben':                                     # hohe Totale: Feld, Dorf mit Fest, Maschine als Bild der Engine
    flick = [mais_mesh('f%d' % q, [(i * .75 + .375 - 3 + rnd.uniform(-.04, .04), k * .2 - 3 + rnd.uniform(-.04, .04)) for i in range(8) for k in range(30)], 90 + q, 8, True, 4) for q in range(6)]
    with lage(0):
        acker(-200, 122, 200, 260, 2.0, erde); mais.neu()
        for i in range(22):
            x = -110 + i * 10.5 + rnd.uniform(-2, 2)
            if abs(x - 46) < 9: continue
            house(x, 146 + rnd.uniform(-4, 9), rnd.uniform(6, 8), 6, rnd.uniform(4.5, 6), rnd.choice(('#e8c890', '#d9a98a', '#cbb6d9', '#e6d3a8')), rnd.choice(('#8a3f3a', '#6b3a4a', '#a04a3a')), lit=.7, door=False)
        box(46, 152, 0, 7, 9, 9, mat('#d9cfb8', noise=.1), .05); box(46, 146, 0, 5, 5, 18, mat('#d9cfb8', noise=.1), .05); cyl(46, 146, 18, 3.9, 11, '#4a3a5a', r2=.05, seg=4, rot=(0, 0, 45), smooth=False); cyl(46, 143.4, 14.2, 1.2, .2, mat('#fff3c0', emit=1.5), rot=(90, 0, 0))
        box(12, 134, 0, 16, 6, 1.2, '#7a4a2e', .05); box(12, 137.4, 1, 16, .4, 6.5, mat('#a8323a', emit=.25), .05)
        lm = [mat(c, emit=5) for c in ('#ffe0a0', '#ffd27a', '#fff0c8')]
        for r, (y, x0, x1) in enumerate(((130, -16, 40), (127, -20, 44), (132, -10, 34))):
            for i in range(46): u = i / 45; ball(x0 + (x1 - x0) * u, y, 7.4 - 1.5 * abs(math.sin(u * math.pi * 4)), .16, lm[i % 3], sub=2)
        for i in range(7): box(-18 + i * 4.2 + (30 if i > 3 else 0), 131, 0, 3, 2.6, 2.6, mat(rnd.choice(('#ffb85a', '#e8553c', '#4db4a5')), emit=.4), .05)
        baeume(-190, 190, 184, 100, rnd, 6); sterne(340, r=420, zmin=.02)
    def stueck(y0, y1):
        for a in range(-17, 18):
            for b in range(int((y1 - y0) / 6)):
                x, y = a * 6, y0 + 3 + b * 6
                if x < -56 - .0 * y: continue
                setz(rnd.choice(flick), x, y, 0, (0, 0, rnd.choice((0, math.pi))), (1, 1, rnd.uniform(.95, 1.06)))
    with lage(1): acker(-200, 44, 200, 122, 1.0, erde); stueck(44, 116)
    with lage(2): acker(-90, -40, 90, 44, .3, erde); stueck(-34, 44)
    LICHT['kalt'] += [None]
    with licht('kalt'):
        for x in (-14, 0, 14, 28, 40): point(x, 126, 6, 2600, '#ffc070', 1)
    with licht('warm'): point(-6, 8, 2.2, 1500, '#fff0c0', .6)          # Schein ueber DU: das Gedankenbild leuchtet im Mais
    with licht('hell'): area(-6, 10, 30, 14, 62000, '#cfe6ff'); area(-6, -12, 16, 12, 9000, '#cfe6ff', (62, 0, 0))
    EXP = .3; KAM = ((14, -46, 17), (2, 30, 8.5), 26); ANKER = {'du': (-6, 8, 0), 'fest': (12, 128, 0), 'm200': (30, 118, 2.6), 'm110': (18, 78, 2.6), 'm50': (6, 46, 2.6)}
LICHT['kalt'] = [o for o in LICHT['kalt'] if o]
vor = set(bpy.data.objects); nacht(.42 if V != 'oben' else .5, .40)
LICHT['kalt'] += [o for o in bpy.data.objects if o not in vor]
camera(*KAM); s = bpy.context.scene; cam = s.camera; bpy.context.view_layer.update()
inv = cam.matrix_world.inverted(); A = {}
for n, p in ANKER.items():
    q = world_to_camera_view(s, cam, Vector(p)); d = -(inv @ Vector(p)).z
    A[n] = {'x': round(q.x * 2496 - 288, 1), 'y': round((1 - q.y) * 1404 - 162, 1), 'ppm': round(cam.data.lens / cam.data.sensor_width * 2496 / d, 2)}
json.dump({'anchors': A, 'lagen': sorted(LAGEN)}, open(os.path.join(AUS, V + '.json'), 'w'), indent=1)
s.view_settings.exposure = EXP; s.render.resolution_x, s.render.resolution_y = W, H_
s.cycles.samples = 18 if FIN else 8; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05; s.render.use_persistent_data = True
s.cycles.denoising_prefilter = 'ACCURATE'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
welt = [n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND']; wk = [n.inputs['Strength'].default_value for n in welt]
geo = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'FONT')]
for li, L in LICHT.items():
    for l2, Q in LICHT.items():
        for o in Q: o.hide_render = l2 != li
    for n, w in zip(welt, wk): n.inputs['Strength'].default_value = w if li == 'kalt' else 0
    for nr in sorted(LAGEN):
        ziel = os.path.join(AUS, '%s_%d_%s%s.png' % (V, nr, li, '' if FIN else '_prev'))
        if FIN and os.path.exists(ziel): continue
        q = (.5 if nr in (0, 3) else .8333) if FIN and V != 'oben' else 1; s.render.resolution_x, s.render.resolution_y = round(W * q), round(H_ * q)      # Himmel und Vordergrund sind ohnehin weich
        ds = {o.name for o in LAGEN[nr]}
        for o in geo: o.visible_camera = o.name in ds
        s.render.film_transparent = not (nr == 0 and li == 'kalt'); t = time.time()
        s.render.filepath = ziel; bpy.ops.render.render(write_still=True)
        print('LAGE', V, nr, li, '%.0fs' % (time.time() - t), flush=True)
