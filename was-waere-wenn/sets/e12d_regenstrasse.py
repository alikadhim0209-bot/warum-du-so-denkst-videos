"""Folge 12, Kapitel 29: Wohnstrasse nachts im Regen. Baut auf e15_stadt auf (Haeuser, Pflaster, Pfuetzen), eigenes Licht, eigene Laternenreihe.
Meter, x rechts, y hinten, z hoch. Gehweg z 0 (y .2 bis 3), Fahrbahn y -5.2 bis 0. Papa geht nach +x auf y 1.2.
LATERNEN: elf mit Delle und abgeplatztem Lack auf NASE_Z (Papas Nase), dazu eine zwoelfte ohne Delle bei x 55: gegen die laeuft er.
  python3 sets/e12d_regenstrasse.py --view n --fahrt alle [--final]
  python3 sets/e12d_regenstrasse.py --view n --laterne          -> ep12-gedanken/plates/laterne_d_{heil,delle}.png (freigestellt, 1 m = LAT_PX, Fuss siehe laterne_d.json)"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
if '--view' not in sys.argv:
    sys.argv += ['--view', 'n']
_iv = sys.argv.index('--view') + 1
sys.argv[_iv] = 'mi'                                                       # e15_stadt baut sich wie an einem nassen Mittwoch
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'e15_stadt.py')).read()


def _tausch(a, b):
    global _s
    assert _s.count(a) == 1, (_s.count(a), a)
    _s = _s.replace(a, b)


NASE_Z = 1.40
LX12 = [17.6 + 3.4 * i for i in range(12)]; LY12 = .55; HL = 3.5
_tausch("for x in (-34.6, -20.2, -10.35, 14.4, 25.55, 47.0, 54.0):\n    laterne(x, 2.6 if x < 17 else .55, 0, 3.5)", "for x in (-34.6, -20.2, -10.35, 14.4):\n    laterne(x, 2.6, 0, 3.5)")
_tausch("LATERNEN = [(-34.6, 2.6), (-20.2, 2.6), (-10.35, 2.6), (14.4, 2.6), (25.55, .55), (47.0, .55), (54.0, .55)]", "LATERNEN = [(-34.6, 2.6), (-20.2, 2.6), (-10.35, 2.6), (14.4, 2.6)] + [(x, LY12) for x in LX12]")
_tausch("f = K.r('MULTIPLY', K.r('MULTIPLY', an, K.r('MULTIPLY', ab1, ab2)), K.r('MULTIPLY', senk, .95))", "f = K.r('MULTIPLY', an, 0.)")      # kein blauer Strich
_tausch("if not NACHT else '#1c2440'", "if False else '#18203c'")
_tausch("flut=1.5).get(VIEW, 1.25)", "flut=1.5).get(VIEW, 1.9)")
_tausch("mat('#ffcf86', .25, emit=dict(gut=.1, flut=.3).get(VIEW, .9))", "mat('#ffcf86', .25, emit=(.05, .8)[nr % 4 == 3])")
_tausch(", emit=dict(gut=.12, flut=.25).get(VIEW, .55))", ", emit=(.03, .5)[nr % 4 == 3])")
_tausch("gut=.12, so=.7", "gut=.12, so=.7")
_tausch("LE.random() < .42", "LE.random() < .25")
_tausch("('warm', 'kalt', 'warm', 'gold', 'kalt', 'warm')", "('warm', 'gold', 'warm', 'gold', 'kalt', 'warm')")
_tausch("2.2 if art == 'kegel' else 3.", "2.8 if art == 'kegel' else 3.")
_tausch(", 1.5)); f = K.r(", ", 3.2)); f = K.r(")
_tausch("(.62 + .27 * hz, 0.)", "(.36 + .2 * hz, 0.)")
_tausch("st = dict(so=.05, mo=.10, di=.12, mi=.13, flut=.10).get(VIEW, .14)", "st = .05")
_tausch("dict(so=10).get(VIEW, 34)", "46")
_a, _b = _s.index("# ---------- Himmel und Licht"), _s.index("def dunstkegel(")
_licht = """
EX = .8
A.himmel([(0, '#3b4468'), (.12, '#262d50'), (.5, '#141935')], 1.35); A.sonne(-120, 55, .42, '#a9bcff', 20)
A.nebel('#363e62', .011, h0=3, h1=40, start=9, oben=.55)
"""
_s = _s[:_a] + _licht + _s[_b:_s.index("DUR = (10.9, .9, 0)")]
_puf = "\n# ---------- Kleinkram auf der Strasse ----------"
_i = _s.index(_puf)
_s = _s[:_i] + "\nlaternen12()\n" + _s[_i:]


def mast(x, y, delle):
    """Mastmantel z 1.0 bis 1.8 um den Mast. delle: Beule an der Seite, von der Papa kommt (-x), Lack ab bis aufs Blech, Rostrand."""
    n, m, R = 72, 90, .061; V, F = [], []
    for j in range(m + 1):
        z = 1.0 + .8 * j / m
        for i in range(n):
            a = i / n * 2 * math.pi; r = R
            if delle:
                w = math.atan2(math.sin(a - math.pi), math.cos(a - math.pi)) * R; q = (w / .045) ** 2 + ((z - NASE_Z) / .06) ** 2
                r -= .026 * math.exp(-q * 1.2) - .005 * math.exp(-(math.sqrt(q) - 1.55) ** 2 * 6)
            V.append((math.cos(a) * r, math.sin(a) * r, z))
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(m) for i in range(n)]
    if not delle:
        o = A.netz(V, F, mat('#26425a', .5), True); o.location = (x, y, 0); return o
    K = A.Knoten('delle'); tc = K.n('TexCoord'); sp = K.n('SeparateXYZ'); K.l(tc.outputs['Object'], sp.inputs[0]); oi = K.n('ObjectInfo')
    rau = K.r('ADD', K.r('MULTIPLY', K.r('SUBTRACT', K.rauschen(26, 5), .5), 1.7), K.r('MULTIPLY', K.r('SUBTRACT', K.rauschen(90, 3), .5), .7))
    vorn = K.r('ADD', sp.outputs[0], R)                                    # 0 an der Schlagseite, .122 dahinter
    d = K.r('ADD', K.r('POWER', K.r('DIVIDE', K.r('ABSOLUTE', sp.outputs[1]), .075), 2.), K.r('POWER', K.r('DIVIDE', K.r('ABSOLUTE', K.r('SUBTRACT', sp.outputs[2], NASE_Z)), .15), 2.))
    d = K.r('ADD', K.r('ADD', d, K.r('MULTIPLY', K.r('GREATER_THAN', vorn, R * 1.25), 9.)), rau)
    c = K.mix(K.r('LESS_THAN', d, 1.0), rgb('#26425a'), rgb('#9a5a34')); c = K.mix(K.r('LESS_THAN', d, .78), c, rgb('#f1f3f5')); c = K.mix(K.r('MULTIPLY', K.r('LESS_THAN', d, .62), K.rampe(K.rauschen(60, 3), (.45, 0.), (.6, .55))), c, rgb('#c9ced6'))
    K.l(c, K.b.inputs['Base Color']); K.b.inputs['Roughness'].default_value = .42; K.b.inputs['Metallic'].default_value = .15
    b = K.n('Bump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .004; K.l(K.r('GREATER_THAN', d, .9), b.inputs['Height']); K.l(b.outputs[0], K.b.inputs['Normal'])
    o = A.netz(V, F, K.m, True); o.location = (x, y, 0); return o


LTEILE = {}                                                                # Teile je Laterne
L12 = []                                                                   # Teile der zwoelften Laterne


def laternen12():
    for i, x in enumerate(LX12):
        alt = set(bpy.data.objects); laterne(x, LY12, 0, HL)
        for o in set(bpy.data.objects) - alt:                              # der glatte Mast weicht drei Stuecken, das mittlere traegt die Delle
            if o.type == 'MESH' and o.dimensions.z > 3.3:
                bpy.data.objects.remove(o)
        cyl(x, LY12, 0, .061, 1.0, mat('#26425a', .5)); cyl(x, LY12, 1.8, .061, HL - 1.8, mat('#26425a', .5)); mast(x, LY12, i < 11)
        A.lampe(x - 1.0, -.1, 1.9, 7, '#ffd9a8', .25)                     # weicher Schein von vorn, damit die Dellen zu sehen sind
        if i < 11:
            for o in set(bpy.data.objects) - alt:                          # der Ring auf 1,2 m sass zu nah an der Delle
                if o.type == 'MESH' and abs(o.location.z - 1.2) < .08 and o.dimensions.z < .1:
                    bpy.data.objects.remove(o)
        LTEILE[i] = [o for o in set(bpy.data.objects) - alt if o.type == 'MESH']
        if i == 11:
            L12.extend(LTEILE[i])


exec(compile(_s, 'e12d_regenstrasse<e15_stadt', 'exec'), globals())
sys.argv[_iv] = 'n'
bpy.context.scene.view_settings.exposure = EX
bpy.context.scene.cycles.transparent_max_bounces = 96                      # laengs der Reihe liegen elf Lichtkegel hintereinander, sonst wird es dort schwarz
if '--laterne' in sys.argv:                                                # freigestellte zwoelfte Laterne: waagrechte Kamera, darum ueberall gleicher Massstab
    s = bpy.context.scene; ziel = os.path.join(bl.ROOT, 'ep12-gedanken', 'plates'); W_, H_, ab = 560, 3000, 5.2
    for o in list(bpy.data.objects):
        if o.type != 'LIGHT' and o not in L12:
            o.visible_camera = False
    s.render.film_transparent = True; s.render.resolution_x, s.render.resolution_y = W_, H_; s.cycles.samples = 48
    s.render.image_settings.file_format, s.render.image_settings.color_mode = 'PNG', 'RGBA'
    k = bpy.data.cameras.new('k'); ko = bpy.data.objects.new('k', k); s.collection.objects.link(ko); p = Vector((LX12[11] - 1.9, LY12 - ab, 2.0)); ko.location = p
    v = Vector((LX12[11], LY12, 2.0)) - p; ko.rotation_euler = v.to_track_quat('-Z', 'Y').to_euler(); ppm = 660.; k.sensor_fit = 'VERTICAL'; k.sensor_height = 36.; k.lens = ppm * v.length / H_ * 36.; s.camera = ko
    for n in ('heil', 'delle'):
        if n == 'delle':
            for o in L12:
                if o.type == 'MESH' and abs(o.dimensions.z - .8) < .02:
                    o.hide_render = True
            mast(LX12[11], LY12, True)
        s.render.filepath = os.path.join(ziel, 'laterne_d_%s.png' % n); bpy.ops.render.render(write_still=True)
    json.dump({'ppm': ppm, 'x': W_ / 2, 'y': H_ / 2 + 2.0 * ppm}, open(os.path.join(ziel, 'laterne_d.json'), 'w')); os._exit(0)
ANK = {'l%d' % (i + 1): (x, LY12, 0) for i, x in enumerate(LX12)}
camera((62, -3.6, 3.9), (42, .9, 1.6), 28)
render('e12d_regenstrasse', 'n', ANK, exposure=EX)
