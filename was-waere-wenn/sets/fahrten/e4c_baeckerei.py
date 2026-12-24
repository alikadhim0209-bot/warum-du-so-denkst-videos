import os
"""Folge 4, Teil C, Kapitel 13: Extrabrett mit vierzehn Kuchen (Umbau) und Kamerafahrten.
a: Raum x -3.7..3.7, y -2.5..2.5, Theke x .1..3.68, y .2..1.04 (Platte z 1.04); DU am linken Thekenende (-.35, .75), Frau Marquardt dahinter (.8, 1.28).
b: Gehweg y -1.4..2, Fassade/Schaufenster y 2.2."""
_FIN = '--final' in sys.argv


class cap:
    def __enter__(self):
        self.a, self.o = set(bpy.data.objects), []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def L(id, *P, **k):
    fahrt('e4c_baeckerei', id, [dict(pos=a[0], ziel=a[1], linse=a[2]) for a in P], **{'flicken': int(os.environ.get('FAHRT_FLICKEN', 2)) if _FIN else 0, 'samples': 4 if _FIN else None, **k})


# ---------- vierzehn Kuchen (Mitte unten im Ursprung, Durchmesser um .34) ----------
def _teller(r=.18, fuss=0):
    if fuss:
        cyl(0, 0, 0, .075, fuss, '#fff6e6', r2=.03, seg=24)
    cyl(0, 0, fuss, r, .013, '#fffaf0', bevel=.005)


def k_erdbeer():
    torte('#ff9fb8', '#fff3e0', '#e23f45', r=.15)


def k_schoko():
    torte('#6b3a1c', '#f6d8a0', '#ffd23e', r=.15)


def k_gugel():
    _teller()
    placed(gugel, 0, 0, 0, z=.012, s=1.22)


def k_zitrone():
    _teller(); cyl(0, 0, .012, .15, .1, mat('#ffe04a', .5), bevel=.02)
    for i in range(6):
        a = i * 1.047
        cyl(math.cos(a) * .095, math.sin(a) * .095, .112, .04, .01, '#fff7c2', seg=20); cyl(math.cos(a) * .095, math.sin(a) * .095, .113, .032, .012, '#ffc81e', seg=20)
    ball(0, 0, .14, .035, '#fffaf0', sub=3)


def k_kirschgitter():
    _teller(); cyl(0, 0, .012, .135, .07, krume('#dc9440', '#b8692b'), r2=.165, bevel=.01); cyl(0, 0, .07, .148, .02, mat('#c81e3a', .3))
    for i in range(30):
        q = math.sqrt((i + .5) / 30) * .13; ball(math.cos(i * 2.4) * q, math.sin(i * 2.4) * q, .088, .021, mat(['#d81e3a', '#b01530'][i % 2], .25), sub=2)
    for i in range(-1, 2):
        w = 2 * math.sqrt(max(.001, .148 ** 2 - (i * .085) ** 2))
        box(i * .085, 0, .1, .024, w, .012, krume('#eab060', '#c98238'), .004); box(0, i * .085, .106, w, .024, .012, krume('#eab060', '#c98238'), .004)
    tube([(math.cos(i / 28 * 6.283) * .158, math.sin(i / 28 * 6.283) * .158, .09) for i in range(28)], .018, krume('#dc9440', '#b8692b'), True)


def k_streusel():
    box(0, 0, 0, .36, .27, .013, '#fffaf0', .005); box(0, 0, .013, .31, .22, .055, krume('#efc06a', '#d99a45'), .015)
    for i in range(70):
        ball(random.uniform(-.145, .145), random.uniform(-.1, .1), .076, random.uniform(.012, .021), mat(random.choice(['#f6d28a', '#e9b45c', '#fbe2a8']), .9), sub=2)


def k_kaese():
    _teller(); P = [(0, 0)] + [(math.cos(math.radians(a)) * .16, math.sin(math.radians(a)) * .16) for a in range(-55, 246, 10)]   # ein Stueck fehlt vorn
    for z, h, c in ((.012, .02, '#c98238'), (.032, .085, '#fff0b8'), (.117, .012, '#e8b04a')):
        bm = bmesh.new(); u = [bm.verts.new((x, y, z)) for x, y in P]; o = [bm.verts.new((x, y, z + h)) for x, y in P]
        bm.faces.new(o); bm.faces.new(u[::-1])
        for i in range(len(P)):
            j = (i + 1) % len(P); bm.faces.new((u[i], u[j], o[j], o[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('kk'); bm.to_mesh(me); ob = bpy.data.objects.new('kk', me); bpy.context.scene.collection.objects.link(ob); me.materials.append(mat(c, .6))


def k_kasten():
    box(0, 0, 0, .38, .2, .013, '#fffaf0', .005); placed(lambda: kasten(.31), 0, 0, 0, z=.012); ball(0, 0, .15, .08, mat('#5a2e16', .25), scale=(2.05, .98, .6))
    for i in range(12):
        ball(-.12 + i * .022, random.uniform(-.045, .045), .192 - abs(i - 5.5) * .0035, .008, ['#ffffff', '#ff8fb0', '#ffd23e'][i % 3], sub=1)


def k_baum():
    _teller(.15)
    for i in range(6):
        cyl(0, 0, .012 + i * .045, .105 - (i % 2) * .018, .046, krume('#d08a40', '#a5601f'), bevel=.016)
    cyl(0, 0, .28, .09, .014, '#fff6e6', bevel=.006); cyl(0, 0, .29, .035, .006, '#5a2e16')


def k_kranz():
    _teller(); tube([(math.cos(i / 32 * 6.283) * .1, math.sin(i / 32 * 6.283) * .1, .07) for i in range(32)], .058, krume('#f3c878', '#d99a45'), True)
    for i in range(8):
        a = i * .785 + .39
        ball(math.cos(a) * .1, math.sin(a) * .1, .134, .026, '#fffaf0', sub=3); ball(math.cos(a) * .1, math.sin(a) * .1, .163, .018, mat('#d81e3a', .25), sub=3)


def k_muffins():
    _teller(.17)
    for i in range(6):
        a = i * 1.047
        placed(lambda: muffin(['#ff9fb8', '#fff0d6', '#a8dcc0'][i % 3], ['#5fb4ee', '#ffb03a', '#8f5ad8'][i % 3]), math.cos(a) * .105, math.sin(a) * .105, 0, z=.012)
    cyl(0, 0, .02, .03, .11, '#fff6e6'); cyl(0, 0, .125, .075, .01, '#fffaf0'); placed(lambda: muffin('#ff9fb8', '#5fb4ee'), 0, 0, 0, z=.134)


def k_blaubeer():
    _teller(); cyl(0, 0, .012, .15, .075, mat('#8d78e0', .5), bevel=.015); cyl(0, 0, .085, .15, .02, '#fff3e0', bevel=.008)
    for i in range(38):
        q = math.sqrt((i + .5) / 38) * .125; ball(math.cos(i * 2.4) * q, math.sin(i * 2.4) * q, .118, .02, mat(['#3b4fb0', '#4a5fc8', '#2f3f94'][i % 3], .35), sub=2)


def k_stock():
    _teller(.18)
    for z, r, h, c in ((.012, .15, .09, '#8fdcc0'), (.1, .105, .08, '#fff6e6'), (.178, .062, .07, '#ff9fb8')):
        cyl(0, 0, z, r, h, mat(c, .5), bevel=.012)
        for i in range(int(r * 100)):
            a = i / int(r * 100) * 6.283; ball(math.cos(a) * r, math.sin(a) * r, z + .008, .014, '#fffaf0', sub=2)
    ball(0, 0, .268, .025, mat('#e23f45', .3), sub=3)


def k_igel():                                 # Schaut zu den Kunden (-y)
    _teller(.18); ball(0, .02, .085, .135, mat('#6b3a1c', .7), scale=(1, 1.02, .78)); ball(0, -.115, .065, .07, mat('#f0c890', .7), scale=(.95, 1, .85)); ball(0, -.185, .072, .02, '#2a1a14', sub=3)
    for s in (-1, 1):
        ball(s * .035, -.163, .1, .0125, '#2a1a14', sub=2)
    for i in range(46):                       # Mandelstifte
        a, b = i * 2.4, .25 + (i / 46) * 1.15
        x, y, z = math.cos(a) * math.sin(b), math.sin(a) * math.sin(b), math.cos(b)
        if y < -.62:
            continue
        o = cyl(0, 0, 0, .008, .05, '#ffe2ac', r2=.003, seg=8); v = Vector((x, y + .15, z + .1)).normalized()
        o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(v); o.location = Vector((x * .125, .02 + y * .13, .085 + z * .1)) + v * .02


KUCHEN = [k_erdbeer, k_kaese, k_igel, k_kirschgitter, k_blaubeer, k_streusel, k_zitrone,                      # vorn, 1-7
          k_schoko, k_stock, k_gugel, k_kranz, k_baum, k_muffins, k_kasten]                                     # hinten erhoeht, 8-14
assert len(KUCHEN) == 14 and len(set(KUCHEN)) == 14
BRX, BRB, BRZ = .2, 3.02, 1.24                # Extrabrett: Mitte x, Breite, Oberkante


def extrabrett():
    tl, cr, wd3 = mat('#2f9f97', .55), mat('#fff3df', .6), mat('#d99c5a', .6, wood=True)
    box(BRX, 2.44, BRZ - .04, BRB + .1, .05, 1.06, mat('#fff0d0', .9), .02)                                     # helle Rueckwand
    box(BRX, 2.14, BRZ - .045, BRB, .6, .045, wd3, .012); box(BRX, 1.835, BRZ - .1, BRB + .04, .03, .11, tl, .01)
    for i in range(20):                       # Bogenkante
        cyl(BRX - BRB / 2 + (i + .5) * BRB / 20, 1.83, BRZ - .1, BRB / 40 - .003, .024, cr if i % 2 else tl, seg=20, rot=(90, 0, 0))
    box(BRX, 2.29, BRZ, BRB - .04, .29, .2, tl, .012); box(BRX, 2.29, BRZ + .2, BRB - .02, .31, .02, cr, .008)
    for s in (-1, 0, 1):
        prism([(0, 0), (.5, 0), (0, -.42)], .05, wd, (BRX + s * 1.3, 2.44, BRZ - .05), (0, 0, -90), bevel=.01)
    for i, f in enumerate(KUCHEN):
        x = BRX + ((i % 7) - 3) * .425
        if i < 7:
            placed(f, x, 1.99, 0, z=BRZ + .002, s=1.0)
        else:
            placed(f, x, 2.29, 0, z=BRZ + .222, s=1.06)
    # eigenes Schildchen
    box(BRX, 2.36, 1.95, 1.62, .05, .27, tl, .05); box(BRX, 2.335, 1.975, 1.55, .03, .22, cr, .04)
    text('NUR AUF NACHFRAGE', BRX, 2.314, 2.085, .148, '#c8453c', extrude=.006)
    for s in (-1, 1):
        cyl(BRX + s * .6, 2.37, 2.2, .006, .5, '#8a5a33', seg=8)
    area(BRX, 1.35, 2.75, 1.6, 17, '#fff0d0', rot=(math.radians(35), 0, 0))


if ANSICHT == 'a':
    extrabrett()
    _hz = mat('#c47d42', .7, wood=True)
    gegenwand(-2.52, W, H, mat('#9fcfe8', noise=.04, noise_scale=1.5), sockel=_hz, sockelh=.95, leiste='#fff3df', tuer=None, bilder=[(-2.5, 1.45, .7, .55, '#ffd98a'), (.4, 1.5, .8, .6, '#a9e0b0'), (2.2, 1.5, .6, .6, '#ffd98a')])
    L('tot', ((-2.3, -2.2, 1.72), (.15, 1.3, 1.12), 25), ((-1.0, -2.35, 1.6), (.15, 1.3, 1.15), 25))                              # Laden, Totale
    L('kuchen', ((-.55, .1, 1.82), (-.62, 2.1, 1.5), 33), ((.2, .05, 1.8), (.2, 2.1, 1.5), 33), ((.95, .1, 1.82), (1.02, 2.1, 1.5), 33))   # an den vierzehn Kuchen entlang
    L('du', ((.75, -1.25, 1.45), (-.27, .75, 1.38), 46), ((.55, -1.15, 1.45), (-.27, .75, 1.38), 46))                             # DU nah
    L('frau', ((.05, -1.2, 1.42), (.74, 1.28, 1.47), 41), ((.2, -1.05, 1.42), (.74, 1.28, 1.47), 41))                             # Frau Marquardt nah, Brett dahinter
    L('zwei', ((.75, -2.25, 1.42), (.18, 1.1, 1.24), 31), ((.3, -1.95, 1.42), (.2, 1.1, 1.26), 31))                               # beide, Brett dahinter
    L('boden', ((-.75, -.95, .3), (-.02, .8, .17), 36))                                                                           # Zange faellt (steht)
    L('zeuge', ((-.75, -1.55, 1.45), (-2.2, .75, 1.22), 36), ((-.95, -1.4, 1.45), (-2.2, .75, 1.22), 36))                         # Kundschaft
if ANSICHT == 'b':
    L('scheibe', ((-1.75, -1.75, 1.6), (-.25, 2.0, 1.32), 28), ((-1.2, -1.55, 1.55), (-.25, 2.0, 1.32), 28))                      # DU vor dem Schaufenster
    L('spiegel', ((.42, -.1, 1.52), (-.2, 2.6, 1.4), 42), ((.36, .05, 1.52), (-.2, 2.6, 1.4), 42))                                # Spiegelbild
    L('trauer', ((.95, -2.1, 1.48), (-.75, .15, 1.36), 40), ((.8, -1.95, 1.48), (-.75, .15, 1.36), 40))                           # Frau Marquardt
    L('nachbarn', ((-.7, -2.45, 1.46), (1.05, .8, 1.25), 32), ((-.5, -2.2, 1.46), (1.05, .8, 1.25), 32))                          # die anderen
