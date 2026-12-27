"""Bewegungsprobe Folge 12 (Hook): Der Maehdrescher kommt mit 6 km/h durch den Mais auf DU zu. Echte Einzelbilder, 60 je Sekunde.
  python3 sets/maisfahrt.py --bilder 0 480 [--schritt 1] [--mass 1.0] [--spp 12]   -> build/maisfahrt/f0000.jpg ... + bahn.json
DU sitzt bei DUX, DUY, Kamera davor, die Maschine faehrt nach -y. y(t) = ENDE + TEMPO * (DAUER - t)."""
from mais import *
from mathutils import Matrix
import mais

DAUER, FPS, TEMPO, ENDE = 8.0, 60, 6 / 3.6, 3.6
DUX, DUY = -.80, .10
KANTE = 7.5                                    # bis hier haben Wildschweine den Mais platt gemacht; dahinter steht er
AUS = os.path.join(ROOT, 'build', 'maisfahrt')
os.makedirs(AUS, exist_ok=True)


def arg(n, d, f=float):
    return f(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d


def yM(t):
    return ENDE + TEMPO * (DAUER - t)


reset(21)
rnd = random.Random(11)
erde = mais._erde()
acker(-6, -6, 6, 12, .025, erde); acker(-34, 12, 34, 60, .12, erde); acker(-34, -6, -6, 12, .08, erde); acker(6, -6, 34, 12, .08, erde)
schollen(-4.2, -3.6, 4.2, 8, 2600, rnd, .06, erde)
schollen(-2.4, -3.4, 2.4, 1.2, 1300, rnd, .035, erde)
NAH = [mais_mesh('h%d' % i, [(0, 0)], 60 + i, 12, True, 9) for i in range(14)]
FERN = [mais_mesh('g%d' % i, [(0, 0)], 160 + i, 9, True, 5) for i in range(8)]
halme, wind = [], []                           # halme: werden gemaeht


def rand_links(y):
    return -2.55 + .35 * math.sin(y * 1.3) + .2 * math.sin(y * 3.1 + 1)


def rand_rechts(y):
    return 2.7 + .35 * math.sin(y * 1.1 + 2) + .2 * math.sin(y * 2.7)


for j in range(-30, 30):
    x0 = j * .75 + .375
    y = -3.4 + rnd.random() * .1
    while y < 34:
        y += .17 * rnd.uniform(.8, 1.22)
        if rnd.random() < .04:
            continue
        x = x0 + rnd.uniform(-.035, .035)
        platt = rand_links(y) < x < rand_rechts(y) and y < KANTE + .3 * math.sin(x * 3)
        if platt or (abs(x) > 12 and y < 2) or (abs(x) > 5 and (y - 4) < abs(x) * .2 - 3):
            continue
        nah = y < 14 and abs(x) < 5.5
        if y > yM(0) - .4 and abs(x) < 3.05:
            continue                            # schon abgeerntet
        o = setz(rnd.choice(NAH if nah else FERN), x, y, bz(x, y) - .02, (rnd.uniform(-.05, .05), rnd.uniform(-.05, .05), rnd.uniform(0, 6.28)), rnd.uniform(.9, 1.08))
        if abs(x) < 3.05 and y > 0:
            halme.append((o, x, y, tuple(o.rotation_euler), o.location.z, rnd.random(), rnd.uniform(-1, 1)))
        elif y < 14 and abs(x) < 7:
            wind.append((o, tuple(o.rotation_euler), rnd.uniform(0, 6.28), rnd.uniform(.8, 1.25), x, y))
# platter Mais in der Wildschwein-Stelle: umgedrueckte Pflanzen liegen kreuz und quer, etwas in den Boden gedrueckt
for i in range(46):
    x, y = rnd.uniform(-2.5, 2.6), rnd.uniform(.9, KANTE - .3)
    if abs(x - DUX) < .8 and y < 1.7: continue
    a = rnd.gauss(0, .8)
    o = setz(rnd.choice(NAH), x, y, bz(x, y) + .03, (math.radians(rnd.uniform(84, 91)), 0, a), (.95, .42, .9))
reste(-3.6, -3.3, 3.6, 8.2, 900, rnd, lambda x, y: False)
stoppeln(range(-4, 4), -3.2, -.9, rnd, .3)
baeume(-60, 60, 62, 46, rnd)
sterne()
# DU: nur fuer Licht und Schatten, im Bild zeichnet die Engine die Figur darueber
du = []
for x, y, z, r, s in ((0, .05, .30, .22, (1, .8, 1.35)), (.02, .02, .92, .27, (1, .85, 1)), (-.22, -.25, .16, .09, (1, 3, 1)), (.2, -.25, .16, .09, (1, 3, 1))):
    o = ball(DUX + x, DUY + y, z, r, '#888888', scale=s, sub=3); o.visible_camera = False; du.append(o)
M_ = Maschine(licht=1.0)
# Papa als Tafel in der Kabine (Bilder kommen aus der Engine: ep12-gedanken/probe/papa.js)
PAPA = os.path.join(ROOT, 'build', 'maisfahrt', 'papa', 'p0000.png')
tafel = None
if os.path.exists(PAPA):
    B, H = 1.30, 1.30
    me = bpy.data.meshes.new('papa'); me.from_pydata([(-B / 2, 0, 0), (B / 2, 0, 0), (B / 2, 0, H), (-B / 2, 0, H)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', p) for i, p in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]
    m = bpy.data.materials.new('papa'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear()
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(PAPA); im.interpolation = 'Cubic'
    em, tr, mx, ou = N.new('ShaderNodeEmission'), N.new('ShaderNodeBsdfTransparent'), N.new('ShaderNodeMixShader'), N.new('ShaderNodeOutputMaterial')
    em.inputs['Strength'].default_value = .62
    L.new(im.outputs['Color'], em.inputs['Color']); L.new(im.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], ou.inputs[0])
    me.materials.append(m); tafel = bpy.data.objects.new('papa', me); tafel.parent = M_.wurzel; tafel.location = (0, M_.yk + .12, 2.08); bpy.context.scene.collection.objects.link(tafel)
    tafel.visible_diffuse = tafel.visible_glossy = tafel.visible_shadow = False
# Haecksel: Blattstuecke fliegen am Schneidwerk hoch, Luft bremst, sinken taumelnd
hm = []
for k in range(5):
    r2 = random.Random(k); w, L_ = r2.uniform(.008, .02), r2.uniform(.02, .07)
    me = bpy.data.meshes.new('hk%d' % k); me.from_pydata([(-w, -L_, 0), (w, -L_ * .8, .004), (w * .8, L_, .01), (-w * .7, L_ * .9, -.004)], [], [(0, 1, 2, 3)]); me.materials.append(maismats()[1]); hm.append(me)
haeck = []
for i in range(420):
    t0 = rnd.uniform(-1.2, DAUER); haeck.append((setz(rnd.choice(hm), 0, 0, -9), t0, rnd.uniform(-3, 3), rnd.uniform(-.5, .4), rnd.uniform(.4, 1.0), rnd.uniform(-.7, .7), rnd.uniform(-1.9, .2), rnd.uniform(1.0, 3.2), rnd.uniform(-7, 7), rnd.uniform(-7, 7), rnd.uniform(.45, .9)))
# Licht: Mond, dazu das Leuchten des Eisbaeren ueber DU (kuehl, von oben, ausserhalb des Bildes)
nacht(.42, .32)
area(.0, -1.2, 7.5, 4.5, 520, '#cfe2ff', (8, 0, 0))
s = bpy.context.scene
s.view_settings.exposure = .42


def szene(f, nur_bahn=False):
    t = f / FPS; y = yM(t); weg = TEMPO * t
    M_.stell(0, y, weg, nick=.0035 * math.sin(weg * 2.6) + .002 * math.sin(weg * 5.3 + 1), hub=.012 * math.sin(weg * 2.1 + .5) + .006 * math.sin(weg * 4.7))
    if tafel and not nur_bahn:
        _papa(f)
    for o, x, ys, r0, z0, q, sd in (() if nur_bahn else halme):
        # Abstand Spitze der Abteiler -> Pflanze; die Pflanze wird erst gerueckt, dann von den Walzen nach unten durchgezogen
        d = (y - .95) - ys
        w = .012 * math.sin(t * 1.9 + x * 1.3 + ys * .9) + .007 * math.sin(t * 3.7 + ys * 2 + q * 6)
        if d > .55:
            o.rotation_euler = (r0[0] + w, r0[1] + w * .6, r0[2])
            if o.location.z != z0: o.location = (x, ys, z0)
            continue
        u = (.55 - d) / TEMPO                   # Sekunden seit der ersten Beruehrung
        anst = min(1, u / .28); anst = anst * anst * (3 - 2 * anst)
        ruck = .05 * anst * math.sin(t * 41 + q * 6.28) * math.exp(-max(0, u - .2) * 1.2)
        kipp = (.20 + .28 * q) * anst + ruck + .55 * max(0, u - .3)
        zug = max(0, u - (.34 + .16 * q))
        tief = min(3.4, .5 * 7.5 * zug * zug if zug < .4 else .6 + 3.0 * (zug - .4))
        mitte = (round((x - .375) / .75) * .75 + .375 - x) * min(1, anst)
        # Neigung nach vorn (-y) = Drehung um x mit negativem Vorzeichen ist nach +y, positiv nach -y
        e = Euler((kipp, sd * .20 * anst + ruck * .4, 0)).to_matrix() @ Euler(r0).to_matrix()
        o.rotation_euler = e.to_euler(); o.location = (x + mitte * .6, ys - .10 * anst, z0 - tief)
    for o, r0, ph, g, x, ys in (() if nur_bahn else wind):
        nah = max(0, 1 - abs(y + 1.0 - ys) / 2.5) * max(0, 1 - (abs(x) - 3) / 1.6)            # Randpflanzen zittern, wenn die Maschine vorbeikommt
        w = .013 * math.sin(t * 1.7 * g + ph) + .006 * math.sin(t * 4.1 * g + ph * 2) + .02 * nah * math.sin(t * 27 + ph)
        o.rotation_euler = (r0[0] + w, r0[1] + w * .7, r0[2])
    for o, t0, x, dy, z, vx, vy, vz, a, b, k in (() if nur_bahn else haeck):
        u = t - t0; lb = 1.9
        if u < 0 or u > lb or (yM(t0) - .2 < KANTE and rnd_fest(x, t0) > .22):
            if o.location.z != -9: o.location = (0, 0, -9)
            continue
        K = 3.2; f1 = (1 - math.exp(-K * u)) / K; vf = 9.81 / K / 2.4                               # Luftwiderstand, Sinkgeschwindigkeit rund 1,3 m/s
        zz = z + (vz + vf) * f1 - vf * u
        gx, gy = x + vx * f1, yM(t0) + dy + vy * f1
        g0 = bz(gx, gy) + .01
        liegt = zz < g0
        o.location = (gx, gy, max(g0, zz))
        if not liegt: o.rotation_euler = (a * u, b * u, a)
    # Kamera: ruhige Hand, ganz langsam naeher
    c = bpy.data.objects['kam']
    u = t / DAUER
    c.location = (.55 - .22 * u + .006 * math.sin(t * 1.3), -4.25 + .14 * u, 1.30 + .005 * math.sin(t * 1.7 + 1))
    ziel = Vector((.26 - .10 * u, 3.0, 1.44 + .05 * u + .006 * math.sin(t * 1.1)))
    c.rotation_euler = (ziel - Vector(c.location)).to_track_quat('-Z', 'Y').to_euler()


def rnd_fest(x, t0):
    return (math.sin(x * 127.1 + t0 * 311.7) * 43758.5453) % 1


def _papa(f):
    p = os.path.join(AUS, 'papa', 'p%04d.png' % f)
    im = tafel.data.materials[0].node_tree.nodes['Image Texture'].image
    im.filepath = p if os.path.exists(p) else PAPA; im.reload()


kam = camera((.6, -4.2, 1.3), (.4, 3, 1.55), 26); kam.name = 'kam'
r = s.render
MASS = arg('--mass', 1.0)
r.resolution_x, r.resolution_y = int(1920 * MASS), int(1080 * MASS)
s.cycles.samples = arg('--spp', 12, int); s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .05
s.cycles.max_bounces, s.cycles.diffuse_bounces, s.cycles.glossy_bounces, s.cycles.transparent_max_bounces = 4, 2, 2, 6
s.cycles.sample_clamp_indirect = 3; s.cycles.seed = 3
s.cycles.denoising_prefilter = 'ACCURATE'
r.use_motion_blur, r.motion_blur_shutter = False, .4
r.use_persistent_data = True
r.image_settings.file_format, r.image_settings.quality = 'JPEG', 96


def proj(p):
    q = world_to_camera_view(s, s.camera, Vector(p)); inv = s.camera.matrix_world.inverted(); dd = -(inv @ Vector(p)).z
    return [round(q.x * 1920, 2), round((1 - q.y) * 1080, 2), round(s.camera.data.lens / s.camera.data.sensor_width * 1920 / dd, 3)]


if '--bahn' in sys.argv:
    B = []
    for f in range(int(DAUER * FPS)):
        szene(f, True); kam.matrix_world = Matrix.Translation(kam.location) @ kam.rotation_euler.to_matrix().to_4x4(); y = yM(f / FPS)
        B.append({'du': proj((DUX, DUY, bz(DUX, DUY))), 'du2': proj((DUX, DUY, 1)), 'fahrer': proj((M_.sitz[0], y + M_.sitz[1], M_.sitz[2])), 'y': round(y, 4), 'lampen': [proj((a, y + b, c)) for a, b, c in M_.lampen]})
    json.dump({'fps': FPS, 'bilder': B}, open(os.path.join(AUS, 'bahn.json'), 'w')); print('BAHN', len(B)); sys.exit()
i = sys.argv.index('--bilder'); f0, f1 = int(sys.argv[i + 1]), int(sys.argv[i + 2])
for f in range(f0, f1, arg('--schritt', 1, int)):
    p = os.path.join(AUS, '%sf%04d.jpg' % ('t_' if '--test' in sys.argv else '', f))
    if os.path.exists(p) and '--test' not in sys.argv: continue
    t = time.time(); szene(f); r.filepath = p + '.neu.jpg'; bpy.ops.render.render(write_still=True); os.replace(p + '.neu.jpg', p)
    print('BILD', f, round(time.time() - t, 1), 's', flush=True)
