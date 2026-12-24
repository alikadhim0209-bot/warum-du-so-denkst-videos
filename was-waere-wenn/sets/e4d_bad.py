"""Bad im Haus von DUs Familie, abends, warmes Licht (Folge 4, Kapitel 14 "schere"). Ansicht a = Totale.
Raum: x -2.1..1.5, y -2.9..0, z 0..2.5. Spiegelwand = y 0. Tuer in der rechten Wand (x 1.5, y -2.1..-1.05), dahinter der Flur (x 1.62..4.2).

SPIEGEL: Die Spiegelebene ist genau y = 0. Der Spiegel (x -.6..1.35, z .9..1.95) ist ein LOCH in der Wand; dahinter (y > 0) steht der
ganze Raum samt Lampen und Flur noch einmal, an y = 0 gespiegelt (spiegeln() ganz unten, geschieht von selbst mit allem, was im Raum steht).
Figuren spiegeln sich nicht von selbst. Zu jeder Figur, die man im Spiegel sehen kann, gehoert eine zweite:
    welt  [x, y]  ->  [x, -y]              (Hoehe z bleibt)
    blick b       ->  b + 2 * g            g = Winkel (Grad) vom SPIEGELBILD zur Kamera = atan2(Ky + y, Kx - x)
    flip: true                             dreht das fertige Bild um: Scheitel, Muster, Schere, L/R sind damit von selbst seitenverkehrt
    emo, arms, legs, hold, kopf, look, pitch, lean, tilt, crouch, phase  UNVERAENDERT uebernehmen (nicht L und R tauschen, sonst doppelt gespiegelt)
Warum nicht einfach blick: -b? Das waere die Richtung ohne flip. Mit flip dreht die Engine die Tafel erst und kippt sie dann,
deshalb muss der Winkel zur Kamera das Vorzeichen wechseln: -(-b - g) = b + g, und die Engine zieht g selbst noch einmal ab.
`zu` geht fuer das Spiegelbild nicht (kein flip-Ausgleich), dafuer blick aus atan2 rechnen. Fertiger Helfer fuer Shots:

    const kfl = v => Array.isArray(v) && Array.isArray(v[0]);
    const S2 = p => [p[0], -p[1], p[2] || 0];                                     // Ort spiegeln
    function paar(k, name, o, nur) {                                              // zeichnet Spiegelbild und Figur; nur: 'bild' | 'echt'
      const w = kfl(o.welt) ? o.welt.map(e => Array.isArray(e[1]) ? [e[0], S2(e[1]), ...e.slice(2)] : [e[0], e[1], -e[2], ...e.slice(3)]) : S2(o.welt);
      const wt = k.wt || 0, L = kfl(w) ? w : [[0, w]], ort = e => Array.isArray(e[1]) ? e[1] : [e[1], e[2]];
      let P = ort(L[0]); for (let i = 1; i < L.length; i++) if (wt >= L[i - 1][0]) { const a = ort(L[i - 1]), b = ort(L[i]), u = Math.min(1, (wt - L[i - 1][0]) / (L[i][0] - L[i - 1][0])); P = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      const K = k.q3.kam, g = Math.atan2(K[1] - P[1], K[0] - P[0]) * 180 / Math.PI, b = o.blick === undefined ? 90 : o.blick;
      if (nur !== 'echt') k.actor(name, { ...o, welt: w, blick: kfl(b) ? b.map(([t, v, ...r]) => [t, v + 2 * g, ...r]) : b + 2 * g, flip: true, schatten: 0 });
      if (nur !== 'bild') return k.actor(name, o);
    }
    paar(k, 'du14g', { welt: [-.2, -.62], blick: 90, ruhig: true, arms: 'down' });

blick wie sonst: 90 = zum Spiegel, 0 = nach rechts (zur Tuer), -90 = weg vom Spiegel. Requisiten einzeln: welt [x, -y], flip: true, sonst gleich.
Eine Figur, die nur im Spiegel zu sehen ist (die echte steht hinter der Kamera), mit nur = 'bild' setzen.
Kein Glas vor der Oeffnung (es wuerde Figuren verdecken); der Glanz sind schmale Streifen in den Ecken des Rahmens.
"""
from bl import *
from bl import _world

reset(14)


# ---------- kleine Helfer ----------
class cap:
    def __enter__(self):
        self.a = set(bpy.data.objects)
        self.o = []
        return self

    def __exit__(self, *e):
        self.o = [o for o in bpy.data.objects if o not in self.a]


def group(fn, x, y, z=0, rot=0, s=1.0):
    with cap() as c:
        fn()
    e = bpy.data.objects.new('e', None)
    e.location, e.rotation_euler, e.scale = (x, y, z), (0, 0, math.radians(rot)), (s, s, s)
    bpy.context.scene.collection.objects.link(e)
    for o in c.o:
        if o.parent is None:
            o.parent = e
    return c.o


def still(o):
    """wirft keinen Schatten: das Umgebungslicht kommt durch die Aussenwaende"""
    o.visible_shadow = False
    o.visible_diffuse = False
    return o


def copy(o, x, y, z, rot=(0, 0, 0), m=None):
    c = o.copy()
    c.location = (x, y, z)
    c.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(c)
    if m is not None:
        c.material_slots[0].link = 'OBJECT'
        c.material_slots[0].material = M(m)
    return c


LX, RW, YV, H = -2.1, 1.5, -2.9, 2.5             # linke und rechte Wand, Vorderwand, Hoehe
MXR = (LX + RW) / 2
SX0, SX1, SZ0, SZ1 = -.6, 1.35, .9, 1.95      # Spiegel
TY0, TY1, TZ = -2.1, -1.05, 2.06               # Tuer
FX1 = 4.2                                       # Flur bis hier
WX, WW, WZ, WH = .38, .66, 1.42, .72            # Fenster (Vorderwand)
WAND = mat('#e8c693', .9, noise=.06, noise_scale=1.6)
CR = mat('#f8ead0', .5)
BRASS = mat('#e2ab3c', .28, .75)
HOLZ, HOLZ2 = mat('#b06a35', .5, wood=True), mat('#8f4f26', .5, wood=True)
KERAM = mat('#f6f0e2', .16)

# ---------- Waende ----------
# Spiegelwand (3 cm, zusammen mit ihrem Spiegelbild 6 cm)
box((LX + SX0) / 2, -.015, 0, SX0 - LX, .03, H, WAND, 0)
box((RW + SX1) / 2, -.015, 0, RW - SX1, .03, H, WAND, 0)
box((SX0 + SX1) / 2, -.015, 0, SX1 - SX0, .03, SZ0, WAND, 0)
box((SX0 + SX1) / 2, -.015, SZ1, SX1 - SX0, .03, H - SZ1, WAND, 0)
still(box(LX - .06, YV / 2, 0, .12, -YV + .24, H, WAND, 0))                                    # links
# Vorderwand mit Fenster
for a, b, z0, z1 in ((LX, WX - WW / 2, 0, H), (WX + WW / 2, RW, 0, H), (WX - WW / 2, WX + WW / 2, 0, WZ), (WX - WW / 2, WX + WW / 2, WZ + WH, H)):
    still(box((a + b) / 2, YV - .06, z0, b - a, .12, z1 - z0, WAND, 0))
# Tuerwand (innen Bad, aussen Flur)
FW = mat('#dba468', .9, noise=.06, noise_scale=1.6)
for x, d, m in ((RW + .03, .06, WAND), (RW + .09, .06, FW)):
    box(x, (YV + TY0) / 2, 0, d, TY0 - YV, H, m, 0)
    box(x, TY1 / 2, 0, d, -TY1, H, m, 0)
    box(x, (TY0 + TY1) / 2, TZ, d, TY1 - TY0, H - TZ, m, 0)
box(RW + .09, (YV - 4.6) / 2, 0, .06, 4.6 + YV, H, FW, 0)
DECKE = mat('#f3dcb4', .95)
still(box(MXR, YV / 2, H, (RW - LX) + .2, -YV, .08, DECKE, 0))
for x, y, sx, sy in ((MXR, -.05, (RW - LX), .05), (MXR, YV + .025, (RW - LX), .05), (LX + .025, YV / 2, .05, -YV), (RW - .025, YV / 2, .05, -YV)):
    box(x, y, H - .07, sx, sy, .07, CR, .012)

# ---------- Fliesen ----------
T = .15
TS = [mat(c, .22) for c in ('#1f8f94', '#24989b', '#1b8389', '#2aa3a2', '#1f8f94')]
TA = [mat('#f2b134', .25), mat('#ef7a4d', .25)]
FUGE = mat('#d9e4d2', .9)
kachel = box(0, 60, 0, T - .008, .014, T - .008, TS[0], .005, seg=2)
REIHEN = 8
TH = REIHEN * T                                                                              # Fliesen bis 1,20


def fliese(side, u, z, akz):
    m = random.choice(TA) if akz else random.choice(TS)
    if side == 'h':
        return copy(kachel, u, -.03 - .007, z, m=m)
    if side == 'v':
        return copy(kachel, u, YV + .007, z, m=m)
    return copy(kachel, (LX + .007) if side == 'l' else RW - .007, u, z, (0, 0, 90), m=m)


for side in 'hvlr':
    n = 24 if side in 'hv' else 19
    for j in range(REIHEN):
        z = (j + .5) * T
        for i in range(n):
            u = (LX if side in 'hv' else YV + .025) + (i + .5) * T
            if side == 'h' and SX0 < u < SX1 and z > SZ0 or side == 'r' and TY0 - .08 < u < TY1 + .08:
                continue
            fliese(side, u, z, (i * 3 + j * 7) % 23 == 0)
# Fugenflaeche und Abschlussleiste
LEI = mat('#f2b134', .3)
box((LX + SX0) / 2, -.032, 0, SX0 - LX, .005, TH, FUGE, 0); box((RW + SX1) / 2, -.032, 0, RW - SX1, .005, TH, FUGE, 0); box((SX0 + SX1) / 2, -.032, 0, SX1 - SX0, .005, SZ0, FUGE, 0)
still(box(MXR, YV + .002, 0, (RW - LX), .005, TH, FUGE, 0)); still(box(LX + .002, YV / 2, 0, .005, -YV, TH, FUGE, 0))
box((LX + SX0) / 2 - .02, -.045, TH, SX0 - LX - .04, .03, .045, LEI, .01); box((RW + SX1) / 2 + .02, -.045, TH, RW - SX1 - .04, .03, .045, LEI, .01)
box(MXR, YV + .015, TH, (RW - LX), .03, .045, LEI, .01); box(LX + .015, YV / 2, TH, .03, -YV, .045, LEI, .01)
for a, b in ((YV, TY0 - .04), (TY1 + .04, 0)):
    box(RW - .002, (a + b) / 2, 0, .005, b - a, TH, FUGE, 0)
    box(RW - .015, (a + b) / 2, TH, .03, b - a, .045, LEI, .01)

# ---------- Boden: Schachbrett ----------
F = .25
BA = [mat(c, .35) for c in ('#f3e3c3', '#eedab6')]
BB = [mat(c, .35) for c in ('#c65b3c', '#bd5237')]
bk = box(0, 60, 0, F - .008, F - .008, .02, BA[0], .004, seg=2)
nx, ny = 14, 12
fx = (RW - LX) / nx
fy = -YV / ny
for i in range(nx):
    for j in range(ny):
        c = copy(bk, LX + (i + .5) * fx, YV + (j + .5) * fy, -.01, m=random.choice(BA if (i + j) % 2 else BB))
        c.scale = (fx / F, fy / F, 1)
box(MXR, YV / 2, -.05, (RW - LX), -YV, .04, '#a88f78', 0)
box(RW + .06, (TY0 + TY1) / 2, -.03, .14, TY1 - TY0, .035, HOLZ2, .004)

# ---------- Fenster mit Abendhimmel ----------
for i, c in enumerate(('#f7a35c', '#ee8565', '#cf6d80', '#9a5f98', '#6a57a2', '#4a4c9c', '#384390')):
    still(box(WX, YV - 2.6, .95 + i * .27, 4.5, .02, .275, mat(c, 1, emit=.85), 0))
NAH1, NAH2 = mat('#3a3a6e', 1, emit=.22), mat('#2f3164', 1, emit=.2)
for x, w, h in ((-.7, 1.1, 1.62), (.35, .9, 1.45), (1.6, 1.3, 1.7)):
    still(box(x, YV - 2.3, 0, w, .1, h, NAH1, 0))
    still(prism([(-w / 2 - .06, 0), (w / 2 + .06, 0), (0, w * .38)], .1, NAH2, (x, YV - 2.32, h)))
for x, z in ((.18, 1.2), (.52, 1.2), (1.3, 1.42), (1.3, 1.1), (-.5, 1.4)):
    still(box(x, YV - 2.22, z, .13, .02, .17, mat('#ffd27a', 1, emit=2), 0))
still(ball(1.02, YV - 1.6, 2.02, .012, mat('#fff3cf', 1, emit=4), sub=2)); still(ball(.42, YV - 1.6, 2.2, .009, mat('#fff3cf', 1, emit=4), sub=2))
for sx in (-1, 1):
    box(WX + sx * (WW / 2 - .02), YV + .005, WZ - .03, .07, .11, WH + .06, CR, .014)
for z in (WZ - .04, WZ + WH - .03):
    box(WX, YV + .005, z, WW + .044, .118, .07, CR, .014)
box(WX, YV - .02, WZ, .035, .04, WH, CR, .008)
box(WX, YV + .07, WZ - .075, WW + .16, .2, .04, CR, .012)
# halbe Scheibengardine und kleiner Farn auf der Bank
tube([(WX - WW / 2, YV + .075, WZ + WH + .1), (WX + WW / 2, YV + .075, WZ + WH + .1)], .012, BRASS)
for sx in (-1, 1):
    for i in range(4):
        cyl(WX + sx * (WW / 2 + .02 - i * .038), YV + .08 + .014 * (i % 2), WZ + .02, .026, WH + .08, mat('#f2b134' if i % 2 else '#f6c25a', .95), r2=.02)
cyl(WX + .14, YV + .1, WZ - .036, .05, .09, mat('#ef7a4d', .5), r2=.064, bevel=.006)
for i in range(11):
    a = i * 2.4
    o = ball(WX + .14 + .045 * math.cos(a), YV + .1 + .035 * math.sin(a), WZ + .11 + .02 * (i % 3), .075, mat('#4f9e4a', .8, noise=.2), (.2, .1, 1), sub=2)
    o.rotation_euler = (math.sin(a) * -.7, math.cos(a) * .7, a)

# ---------- Waschtisch ----------
VX, VW, VD, VH = (SX0 + SX1) / 2, SX1 - SX0 + .02, .46, .655
KOR, KOR2 = mat('#d9553f', .5), mat('#e4664c', .5)
box(VX, -.03 - VD / 2, .12, VW - .06, VD - .04, VH - .12, KOR, .015)
for i in range(4):
    w = (VW - .12) / 4
    for z, h in ((.15, .26), (.43, .19)):
        box(VX + (i - 1.5) * w, -.03 - VD + .012, z, w - .025, .03, h, KOR2, .012)
        ball(VX + (i - 1.5) * w, -.03 - VD - .02, z + h * (.8 if h > .2 else .5), .02, BRASS, sub=3)
for sx in (-1, 1):
    for y in (-.08, -.42):
        cyl(VX + sx * (VW / 2 - .1), y, 0, .02, .13, HOLZ2, r2=.03)
box(VX, -.03 - VD / 2 - .01, VH, VW + .04, VD + .04, .045, HOLZ, .014)
ZT = VH + .045
BX, BY = -.2, -.28                               # Becken
bm = bmesh.new()                                 # Schale als Drehkoerper
prof = [(.0, .004), (.13, .004), (.19, .05), (.215, .115), (.21, .125), (.2, .12), (.175, .06), (.12, .02), (0, .014)]
ringe = []
for r, z in prof:
    ringe.append([bm.verts.new((r * math.cos(a / 40 * 6.28318), r * .8 * math.sin(a / 40 * 6.28318), z)) for a in range(40)] if r else None)
for p, q in zip(ringe, ringe[1:]):
    if p and q:
        for a in range(40):
            bm.faces.new((p[a], p[(a + 1) % 40], q[(a + 1) % 40], q[a]))
bm.faces.new(ringe[-2])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
me = bpy.data.meshes.new('schale'); bm.to_mesh(me); bm.free()
for p in me.polygons:
    p.use_smooth = True
o = bpy.data.objects.new('schale', me); o.location = (BX, BY, ZT)
bpy.context.scene.collection.objects.link(o); me.materials.append(KERAM)
cyl(BX, BY, ZT + .016, .018, .006, BRASS)
cyl(BX, -.075, ZT, .024, .19, BRASS, bevel=.004)
tube([(BX, -.075, ZT + .17), (BX, -.1, ZT + .2), (BX, -.17, ZT + .2), (BX, -.2, ZT + .185), (BX, -.205, ZT + .165)], .013, BRASS)
for sx in (-1, 1):
    cyl(BX + sx * .1, -.075, ZT, .014, .05, BRASS); ball(BX + sx * .1, -.075, ZT + .06, .026, BRASS, (1, 1, .7), sub=3)


def becher(c, bs):
    cyl(0, 0, 0, .036, .095, mat(c, .3), r2=.042, bevel=.006)
    cyl(0, 0, .02, .0365, .012, CR, r2=.0375)
    for i, (f, a, b) in enumerate(bs):
        q = [(0, 0, .01), (math.sin(a) * .1, b * .1, .12), (math.sin(a) * .16, b * .16, .2)]
        tube(q, .005, mat(f, .4))
        ball(q[2][0], q[2][1] - .004, q[2][2] + .004, .013, '#ffffff', (.7, .8, 1.5), sub=2)


# Papa, Mama, DU ... und eine ganz kleine von frueher
group(lambda: becher('#f2b134', [('#3f6fd1', -.32, .1), ('#e2557a', .1, -.12), ('#2fae7a', .34, .1)]), .26, -.16, ZT)
# Seifenspender, Zahnpasta, Seife
cyl(-.48, -.15, ZT, .036, .12, mat('#ef7a4d', .3), bevel=.012); cyl(-.48, -.15, ZT + .12, .01, .035, BRASS); box(-.48, -.172, ZT + .15, .02, .06, .012, BRASS, .004)
o = prism([(-.075, -.018), (.06, -.022), (.06, .022), (-.075, .018)], .022, mat('#f8f4ea', .35), (.68, -.3, ZT + .013), (90, 0, 24), .006); cyl(.738, -.274, ZT + .002, .013, .024, mat('#3f6fd1', .4))
box(.67, -.302, ZT + .0235, .05, .034, .002, '#e8453c', 0, 24)
o = cyl(-.49, -.36, ZT, 1, .014, mat('#24989b', .3)); o.scale = (.075, .05, 1); box(-.49, -.36, ZT + .014, .08, .05, .026, mat('#f7b6a0', .5), .012, 12)
# Naehkaestchen mit Naehgarn: hier lag die Nagelschere
box(.86, -.2, ZT, .17, .12, .055, HOLZ2, .008); box(.86, -.2, ZT + .05, .145, .095, .008, '#5a2f18', 0)
for i, c in enumerate(('#e8453c', '#f8ead0', '#3f6fd1')):
    cyl(.815 + i * .045, -.2, ZT + .035, .015, .04, mat(c, .8)); cyl(.815 + i * .045, -.2, ZT + .072, .018, .006, HOLZ)

# ---------- Spiegelrahmen (die hintere Haelfte ist sein Spiegelbild) + Glanz am Rand ----------
RA = .055
for x in (SX0 - RA / 2 + .012, SX1 + RA / 2 - .012):
    box(x, -.042, SZ0 - RA + .012, RA, .03, SZ1 - SZ0 + 2 * RA - .024, HOLZ, .01)
for z in (SZ0 - RA + .012, SZ1 - .012):
    box((SX0 + SX1) / 2, -.043, z, SX1 - SX0 + 2 * RA - .024, .032, RA, HOLZ, .01)
FAS = mat('#c3ddd0', .4, emit=.08)
for x in (SX0 + .008, SX1 - .008):
    box(x, -.004, SZ0, .008, .008, SZ1 - SZ0, FAS, 0)
for z in (SZ0 + .004, SZ1 - .012):
    box((SX0 + SX1) / 2, -.004, z, SX1 - SX0, .008, .008, FAS, 0)
for d, b in ((.075, .014), (.108, .006)):           # zwei kurze Glanzstriche links oben, rechts unten
    prism([(0, -d), (0, -d - b), (d + b, 0), (d, 0)], .004, FAS, (SX0 + .012, -.004, SZ1 - .012))
    prism([(0, d), (0, d + b), (-d - b, 0), (-d, 0)], .004, FAS, (SX1 - .012, -.004, SZ0 + .012))
# Kugellampen ueber dem Spiegel
box(VX, -.045, 2.1, 1.36, .03, .06, BRASS, .012)
for i in range(4):
    x = VX + (i - 1.5) * .38
    tube([(x, -.05, 2.13), (x, -.12, 2.13)], .012, BRASS)
    ball(x, -.14, 2.13, .062, mat('#ffe3a6', 1, emit=2.2), sub=3)

# ---------- Wanne links vorn ----------
WL, WB, WHO = 1.55, .72, .56
wx, wy = LX + .02 + WB / 2, YV + .02 + WL / 2


def rundeck(a, b, r, n=8):
    return [(sx * (a - r) + r * math.cos(t), sy * (b - r) + r * math.sin(t)) for sx, sy, s in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)) for t in [(s + i / n) * math.pi / 2 for i in range(n + 1)]]


bm = bmesh.new()
lag = [(WB / 2 - .02, WL / 2 - .02, .1, .02), (WB / 2 - .005, WL / 2 - .005, .1, WHO - .06), (WB / 2, WL / 2, .1, WHO - .015), (WB / 2 - .015, WL / 2 - .015, .1, WHO), (WB / 2 - .06, WL / 2 - .06, .1, WHO), (WB / 2 - .075, WL / 2 - .08, .1, WHO - .02), (WB / 2 - .13, WL / 2 - .18, .12, .16), (WB / 2 - .2, WL / 2 - .28, .1, .13)]
R_ = [[bm.verts.new((*p, z)) for p in rundeck(a, b, r)] for a, b, r, z in lag]
for p, q in zip(R_, R_[1:]):
    for i in range(len(p)):
        bm.faces.new((p[i], p[(i + 1) % len(p)], q[(i + 1) % len(p)], q[i]))
bm.faces.new(R_[-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
me = bpy.data.meshes.new('wanne'); bm.to_mesh(me); bm.free()
for p in me.polygons:
    p.use_smooth = True
o = bpy.data.objects.new('wanne', me); o.location = (wx, wy, 0)
bpy.context.scene.collection.objects.link(o); me.materials.append(KERAM)
# Vorhang, an die Vorderwand geschoben
VY = YV + .3
tube([(LX + WB, YV, 2.12), (LX + WB, wy + WL / 2 + .08, 2.12), (LX, wy + WL / 2 + .08, 2.12)], .012, BRASS)
for i in range(9):
    c = mat('#e2557a' if i % 2 else '#ec6f8f', .9)
    cyl(LX + WB + .018 * (1 if i % 2 else -1), YV + .05 + i * .042, .42, .03, 1.68, c, r2=.022)
    ball(LX + WB, YV + .05 + i * .042, 2.12, .02, BRASS, sub=2)
box(LX + WB, YV + .22, 1.0, .1, .4, .05, LEI, .018)
# auf dem Rand: grosse Fussbuerste, grauer Bimsstein, Shampoo; das Wasser hat Fuesse gesehen
yr = wy + WL / 2 - .035
box(LX + .4, yr, WHO, .2, .07, .03, HOLZ, .012, 5)
for i in range(6):
    for j in range(3):
        cyl(LX + .325 + i * .03, yr - .02 + j * .02, WHO + .028, .009, .035, mat('#5b5666', .95), seg=8)
for x, c, h in ((LX + .14, '#2fae7a', .17), (LX + .22, '#f2b134', .14)):
    cyl(x, yr, WHO, .032, h, mat(c, .3), bevel=.01); cyl(x, yr, WHO + h, .016, .03, CR)
tube([(LX + .02, wy, 1.0), (LX + .1, wy, 1.0), (LX + .14, wy, .95)], .016, BRASS); box(LX + .03, wy, .93, .03, .22, .1, BRASS, .012)

# ---------- Waeschekorb links hinten, Sockenzipfel ----------
KB = mat('#dca75c', .9, noise=.3, noise_scale=26)
cyl(-1.6, -.36, 0, .19, .5, KB, r2=.23, bevel=.012)
for z in (.1, .22, .34):
    cyl(-1.6, -.36, z, .197 + z * .08, .018, mat('#b9803a', .9), r2=.199 + z * .08)
ball(-1.6, -.36, .5, .2, mat('#8fb7e8', .95), (1, 1, .45), lumpy=.35, sub=3); ball(-1.52, -.45, .53, .1, mat('#f3efe2', .95), (1, 1, .5), lumpy=.3, sub=3)
o = box(-1.47, -.55, .34, .07, .025, .2, mat('#ef7a4d', .95), .011); o = ball(-1.465, -.575, .35, .045, mat('#3c3a44', .95), (.8, 1.1, .8), sub=3)
# Bild ueber dem Korb (ein Leuchtturm, weit weg)
box(-1.3, -.05, 1.42, .4, .035, .48, HOLZ2, .012); box(-1.3, -.07, 1.455, .33, .006, .41, '#7fb9cf', 0)
box(-1.3, -.074, 1.455, .33, .006, .12, '#2f6f9f', 0); box(-1.24, -.078, 1.55, .035, .006, .15, '#f8f0e0', 0); box(-1.24, -.082, 1.6, .035, .004, .035, '#e8453c', 0); ball(-1.24, -.08, 1.72, .02, mat('#ffd23e', 1, emit=1), (1, .2, 1), sub=2)

# ---------- Handtuecher an der rechten Wand (zwischen Tuer und Spiegelwand) ----------
box(RW - .015, -.55, 1.5, .03, .8, .07, HOLZ, .01)


def handtuch(y, c, c2, L, dick=.05):
    cyl(RW - .05, y, 1.51, .012, .05, BRASS, rot=(0, 90, 0)); ball(RW - .08, y, 1.535, .02, BRASS, sub=3)
    for i in range(5):                            # Falten: oben zusammen, unten breit
        d = (i - 2) / 2
        q = prism([(-.028, 0), (.028, 0), (.014, L), (-.014, L)], dick, mat(c, .98, noise=.06, noise_scale=30), (RW - .045 - .012 * (i % 2), y + d * .05, 1.53 - L), (0, 0, 90), .008)
        q.rotation_euler = (math.radians(d * 3.5), 0, math.radians(90))
        b = prism([(-.03, 0), (.03, 0), (.028, .05), (-.028, .05)], dick + .006, mat(c2, .98), (RW - .045 - .012 * (i % 2), y + d * .062, 1.53 - L + .06), (0, 0, 90), .004)


handtuch(-.84, '#f2b134', '#f8ead0', .74)
handtuch(-.64, '#e2557a', '#f8ead0', .7)
handtuch(-.44, '#3f6fd1', '#f2b134', .6)
handtuch(-.25, '#77738a', '#5d5a6e', .36)          # das vierte ist klein und grau: fuer die Fuesse

# ---------- Vorderwand: Hocker, Stapel, Bild ----------
def hocker():
    cyl(0, 0, .4, .17, .035, HOLZ, bevel=.01)
    for i in range(3):
        a = i * 2.094 + .5
        o = cyl(.11 * math.cos(a), .11 * math.sin(a), 0, .016, .41, HOLZ2)
        o.rotation_euler = (math.sin(a) * .13, -math.cos(a) * .13, 0)
    for i, c in enumerate(('#24989b', '#f8ead0', '#ef7a4d')):
        box(0, 0, .437 + i * .062, .25 - i * .012, .2, .06, mat(c, .98, noise=.06, noise_scale=30), .024, i * 5 - 4, seg=4)


group(hocker, .3, -2.62)
# Waage
box(.88, -2.55, 0, .3, .28, .045, mat('#ef7a4d', .4), .018, -8); cyl(.88, -2.48, .043, .045, .006, CR)

# ---------- Badematte mit ganz leisen grauen Abdruecken ----------
MX, MY = -.2, -.86
box(MX, MY, 0, 1.0, .56, .022, mat('#f6e6c6', 1, noise=.08, noise_scale=40), .011)
for sy in (-1, 1):
    box(MX, MY + sy * .2, .003, .98, .05, .023, mat('#ef7a4d', 1), .008)
for i in range(26):
    for sx in (-1, 1):
        tube([(MX + sx * .5, MY - .26 + i * .0208, .01), (MX + sx * .545, MY - .26 + i * .0208 + random.uniform(-.006, .006), .005)], .004, CR)
SP = mat('#8f8794', 1)
for x, y, a, s in ((-.5, -.92, -62, 1), (-.32, -.8, -70, -1), (-.1, -.95, -66, 1)):
    def fuss():
        o = cyl(0, 0, .0222, 1, .0012, SP, seg=20); o.scale = (.028, .05, 1)
        o = cyl(s * .004, .062, .0222, 1, .0012, SP, seg=20); o.scale = (.034, .03, 1)
        for k in range(5):
            cyl(s * (-.03 + k * .015), .1 - abs(k - 1.2) * .006, .0222, .0075, .0012, SP, seg=10)
    group(fuss, x, y, 0, a)

# ---------- Tuerrahmen, Tuerblatt (in den Flur geoeffnet) ----------
for x in (RW - .012, RW + .132):
    for y in (TY0 - .035, TY1 + .035):
        box(x, y, 0, .03, .09, TZ + .08, CR, .01)
    box(x, (TY0 + TY1) / 2, TZ - .005, .038, TY1 - TY0 + .172, .092, CR, .01)
for y in (TY0 - .004, TY1 + .004):
    box(RW + .06, y, 0, .13, .025, TZ, CR, .004)
box(RW + .06, (TY0 + TY1) / 2, TZ - .02, .13, TY1 - TY0, .025, CR, .004)


def blatt():
    box(.44, 0, .01, .86, .04, TZ - .03, mat('#3fa8a2', .5), .008)
    for z, h in ((.16, .72), (1.02, .86)):
        for s in (-1, 1):
            box(.44, s * .021, z, .6, .008, h, mat('#55b8ae', .5), .01)
    for s in (-1, 1):
        cyl(.79, s * .02, .98, .012, .05, BRASS, rot=(90, 0, 0)); box(.75, s * .055, .985, .11, .016, .018, BRASS, .007)
    box(.44, .03, 1.56, .2, .012, .11, CR, .01)


group(blatt, RW + .16, TY1 + .03, 0, 82)
text('BAD', RW + .235, TY1 + .47, 1.615, .09, '#d9553f', rot=(90, 0, 82))

# ---------- Flur ----------
for i in range(13):
    box(RW + .12 + .1 + i * .2, -2.32, -.1, .195, 4.6, .1, mat(random.choice(('#a9653a', '#9c5c34', '#b06d40')), .6, wood=True), .003)
box(RW + 1.4, -2.32, -.16, 2.7, 4.6, .06, '#4a2c1a', 0)
FT = mat('#e9b65a', .92, noise=.05, noise_scale=1.5)
still(box(FX1 + .06, -2.32, 0, .12, 4.64, H, FT, 0))
still(box((RW + .12 + FX1) / 2, -4.66, 0, FX1 - RW, .1, H, FT, 0))
box((RW + .12 + FX1) / 2, -.03, 0, FX1 - RW - .12, .06, H, FT, 0)
still(box((RW + .12 + FX1) / 2, -2.32, H, FX1 - RW, 4.64, .08, DECKE, 0))
for z, h, d in ((0, .13, .05), (.86, .05, .06)):
    box(FX1 - d / 2, -2.32, z, d, 4.6, h, CR, .01)
box(FX1 - .01, -2.32, .1, .02, 4.6, .78, mat('#c9713f', .7), 0)
for i in range(16):
    box(FX1 - .022, -4.5 + i * .28, .12, .012, .02, .74, '#b5602f', .004)


def rahmen(y, z, w, h, bg, inhalt):
    box(FX1 - .02, y, z, .04, w, h, HOLZ2, .012); box(FX1 - .043, y, z + .035, .008, w - .07, h - .07, bg, 0)
    n = len(inhalt)
    for i, c in enumerate(inhalt):
        dy = (i - (n - 1) / 2) * (w - .12) / max(n, 1.6)
        o = ball(FX1 - .05, y + dy, z + .06, .055, c, (.1, .8, 1.2), sub=2); ball(FX1 - .052, y + dy, z + .06 + .1, .034, '#fbeedc', (.12, 1, 1), sub=2)


rahmen(-1.95, 1.4, .46, .36, '#bfe0d8', ('#3f6fd1', '#e2557a', '#1f9d8f'))
rahmen(-1.45, 1.52, .28, .34, '#f6d9a0', ('#1f9d8f',))
rahmen(-2.45, 1.5, .3, .38, '#c9d8ef', ('#e2557a', '#ef7a4d'))
rahmen(-2.86, 1.36, .28, .28, '#f3c6b0', ('#f2b134',))
rahmen(-1.02, 1.38, .3, .3, '#d9e6c2', ('#a8442f', '#3f6fd1'))
# Garderobe weiter hinten: gelbe Regenjacke, an der Tuerwand Schuhregal
box(FX1 - .03, -3.75, 1.62, .06, .9, .09, HOLZ, .012)
for y, c, L in ((-3.45, '#f2b134', .75), (-3.75, '#3f6fd1', .85), (-4.05, '#a8442f', .7)):
    o = ball(FX1 - .13, y, 1.62 - L / 2, L / 2, mat(c, .9), (.22, .34, 1), lumpy=.08, sub=3)
box(FX1 - .16, -3.75, 0, .3, .9, .3, HOLZ, .012)
for y, c in ((-3.98, '#7a2f5a'), (-3.75, '#4a2f22'), (-3.5, '#ff7a3d')):
    for d in (-.05, .05):
        ball(FX1 - .17, y + d, .335, .045, mat(c, .6), (2.0, .8, .8), sub=3)
rug(RW + 1.4, -2.0, .62, 1.25, c='#b5402f', c2='#f0c878')

# ---------- Licht ----------
_world('#ffe2bd', '#ffe6c8', .34)
for i in (-1, 1):
    point(VX + i * .45, -.3, 2.05, 9, '#ffd39a', .1)
area(-.05, -1.5, 2.44, 1.3, 26, '#ffe0b0')
cyl(-.05, -1.5, 2.42, .19, .07, mat('#ffe9bd', 1, emit=1.3), r2=.22, bevel=.02)
area(RW + 1.4, -2.0, 2.44, 1.1, 34, '#ffcf8c')
cyl(RW + 1.4, -3.2, 2.3, .16, .2, mat('#ffd890', 1, emit=1.4), r2=.1)


# ---------- Spiegelwelt ----------
KOPIEN = []                 # die Dinge der Spiegelwelt (ohne Lampen); fuer Kameras HINTER der Spiegelebene ausblenden


def spiegeln():
    """Alles, was im Raum steht, an y = 0 gespiegelt noch einmal (Meshes geteilt, kostet kaum Speicher)."""
    from mathutils import Matrix
    bpy.context.view_layer.update()
    S = Matrix.Diagonal((1, -1, 1, 1))
    for o in list(bpy.context.scene.objects):
        if o.type in ('EMPTY', 'CAMERA') or o.location.y > 30:
            continue
        c = o.copy()
        c.parent = None
        bpy.context.scene.collection.objects.link(c)
        c.matrix_world = S @ o.matrix_world
        if o.type != 'LIGHT' and not o.hide_render:
            KOPIEN.append(c)
    bpy.context.view_layer.update()


for o in (kachel, bk):
    o.hide_render = True
spiegeln()

A = {'becken': (-.2, -.62, 0), 'becken_s': (-.2, .62, 0), 'spiegel': (VX, 0, 1.42), 'schale': (BX, BY, ZT + .12), 'ablage': (.6, -.35, ZT), 'mitte': (-.1, -1.5, 0),
     'tuer': (1.45, -1.6, 0), 'tuer_s': (1.45, 1.6, 0), 'tuerinnen': (1.05, -1.55, 0), 'flur': (2.5, -1.9, 0), 'flur_s': (2.5, 1.9, 0), 'schwelle': (1.75, -2.12, 0),
     'wanne': (-1.0, -2.0, 0), 'fenster': (WX, -2.2, 0), 'handtuch': (1.0, -.8, 0), 'korb': (-1.15, -.6, 0)}
camera((.1, -2.85, 1.5), (-.05, 0, 1.12), 22)
render('e4d_bad', 'a', A)
