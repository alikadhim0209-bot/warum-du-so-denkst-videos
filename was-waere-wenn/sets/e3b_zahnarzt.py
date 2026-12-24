"""Zahnarztpraxis Obernicken (Folge 3, Kapitel 06). Ansicht: a = Behandlungszimmer, Dienstag acht Uhr frueh.
Masse, Anker und die Loesung fuer Lampe und Bohrer stehen im Kopf von sets/fahrten/e3b_zahnarzt.py."""
from bl import *
import bl
from mathutils import Matrix


# ---------- Helfer (aus arzt.py uebernommen) ----------
_box0, _nb = bl.box, [0]


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Wie bl.box, aber jede Kiste minimal anders gross: deckungsgleiche Flaechen wuerden sonst schwarz flimmern."""
    _nb[0] += 1
    k = (_nb[0] * 5 % 11) * .00016
    return _box0(x, y, z, sx + (k if sx > .03 else 0), sy + (k if sy > .03 else 0), sz, m, bevel, rot, seg)


bl.box = box


def place(f, x=0, y=0, z=0, rot=0, s=1.0):
    """f() baut im Ursprung (Vorderseite -y); danach alles gemeinsam verschieben/drehen."""
    old = set(o.name for o in bpy.data.objects)
    f()
    new = [o for o in bpy.data.objects if o.name not in old]
    T = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rot), 4, 'Z') @ Matrix.Scale(s, 4)
    for o in new:
        o.matrix_basis = T @ o.matrix_basis
    return new


def _lk(ob, m):
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(M(m))
    return ob


def curtain(x0, x1, z0, z1, m, folds=6, amp=.04, y=0, gather=0.0):
    """Gewellter Vorhang in der Ebene y."""
    me = bpy.data.meshes.new('cu')
    bm = bmesh.new()
    nx, nz = folds * 10, 14
    g = []
    cx = (x0 + x1) / 2
    for j in range(nz + 1):
        k = j / nz
        w = 1 - gather * math.sin(k * math.pi) ** 2
        g.append([bm.verts.new((cx + (x0 + (x1 - x0) * i / nx - cx) * w, y + math.sin(i / nx * folds * 6.283) * amp * (1 - .35 * k), z0 + (z1 - z0) * k)) for i in range(nx + 1)])
    for j in range(nz):
        for i in range(nx):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    for f in bm.faces:
        f.smooth = True
    bm.to_mesh(me)
    bm.free()
    return _lk(bpy.data.objects.new('cu', me), m)


def sunpatch(rects, x, power, ang, c='#ffe2a6', slant=0, lim=99):
    """Sonnenflecken: Sonne scheint von links (x<0) oder rechts durch Fensterloecher (y0,z0,y1,z1) in Ebene x.
    lim: Dinge jenseits davon (Fensterwand) halten dieses Licht nicht auf."""
    s = 1 if x > 0 else -1
    o_all = []
    R = sorted(rects)
    m = mat('#000000')
    ys = [-30]
    for y0, z0, y1, z1 in R:
        o_all += [box(x, (ys[-1] + y0) / 2, -6, .02, y0 - ys[-1], 40, m, 0), box(x, (y0 + y1) / 2, -6, .02, y1 - y0, 6 + z0, m, 0), box(x, (y0 + y1) / 2, z1, .02, y1 - y0, 30, m, 0),
                  box(x, (y0 + y1) / 2, z0, .02, .06, z1 - z0, m, 0), box(x, (y0 + y1) / 2, z0 + (z1 - z0) * .6, .02, y1 - y0, .06, m, 0)]
        ys.append(y1)
    o_all.append(box(x, (ys[-1] + 30) / 2, -6, .02, 30 - ys[-1], 40, m, 0))
    l = bpy.data.lights.new('sp', 'SUN')
    l.energy, l.color, l.angle = power, rgb(c)[:3], math.radians(1.2)
    o = bpy.data.objects.new('sp', l)
    d = Vector((-s * math.cos(math.radians(ang)), slant, -math.sin(math.radians(ang))))
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    # Blende wirft nur fuer diese Sonne Schatten, Seitenwand nur fuer die anderen Lichter
    for q in o_all:
        for a in ('visible_camera', 'visible_diffuse', 'visible_glossy'):
            setattr(q, a, False)
    col = bpy.data.collections.new('blk')
    for q in bpy.context.scene.objects:
        if q.type != 'LIGHT' and (q in o_all or s * q.location.x < lim):
            col.objects.link(q)
    o.light_linking.blocker_collection = col
    col2 = bpy.data.collections.new('blk2')
    gone = set(q.name for q in o_all)
    for q in bpy.context.scene.objects:
        if q.type != 'LIGHT' and q.name not in gone:
            col2.objects.link(q)
    for q in bpy.context.scene.objects:
        if q.type == 'LIGHT' and q != o:
            q.light_linking.blocker_collection = col2


def disc(x, y, z, r, m, t=.008, sx=1, sz=1):
    o = cyl(x, y, z - t / 2, r, t, m, rot=(90, 0, 0), seg=36)
    o.scale = (sx, sz, 1)
    return o


def outlook(w, h, night=False, frame='#ffffff', cross=2, e=.75):
    """Fenster (Mitte x=0, Unterkante z=0) mit Aussicht: Himmel, Wolken, Huegel, Baeume."""
    for dx in (-w / 2, w / 2):
        box(dx, -.03, -.03, .09, .12, h + .06, frame, .015)
    for zz in (-.06, h - .03):
        box(0, -.034, zz, w + .1, .135, .09, frame, .015)
    box(0, -.11, -.12, w + .24, .26, .07, frame, .015)
    sky, hill, hill2, cl = ('#1d2b6b', '#142050', '#0f1a45', '#ffe9a8') if night else ('#8fd2ff', '#8fcf6a', '#62b04e', '#ffffff')
    box(0, -.03, 0, w, .01, h, mat(sky, emit=e, color2='#2a3d8c' if night else '#c4ebff', noise_scale=1.2), 0)

    def hl(a, b, f, p, m, yy):
        n = 16
        pts = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 - w * i / n, max(.02, h * (a + b * math.sin(i / n * f + p)))) for i in range(n + 1)]
        prism(pts, .004, mat(m, emit=e * .7), (0, yy, 0))
    hl(.3, .06, 5, w * 3, hill, -.038)
    if night:
        ball(w * .24, -.04, h * .74, min(w, h) * .11, mat('#fff3c4', emit=1.3), scale=(1, .04, 1), sub=3)
        for i in range(9):
            ball(random.uniform(-.44, .44) * w, -.037, random.uniform(.45, .95) * h, .009, mat('#ffffff', emit=1.5), scale=(1, .2, 1), sub=1)
    else:
        for i in range(4):
            ball(-w * .2 + i * w * .1, -.038, h * (.72 + .03 * (i % 2)), w * .08, mat(cl, emit=e), scale=(1, .03, 1), sub=3)
        for i in range(3):
            ball(-w * .34 + i * w * .33, -.044, h * (.3 - .03 * (i % 2)), w * .13, mat('#4f9e3e', emit=e * .55), scale=(1, .03, 1.1), lumpy=.15, sub=3)
    hl(.16, .04, 4, w * 5, hill2, -.05)
    if cross:
        box(0, -.055, 0, .05, .05, h, frame, .01)
        box(0, -.055, h * (.62 if cross == 2 else .5), w, .05, .05, frame, .01)


def smooth(pts, n=6):
    """Geschlossener weicher Umriss (Catmull-Rom)."""
    r, L = [], len(pts)
    for i in range(L):
        a, b, c, d = (pts[(i + k - 1) % L] for k in range(4))
        for j in range(n):
            t = j / n
            r.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return r


ZAHN = smooth([(-.5, .62), (-.44, .93), (-.2, 1.0), (0, .92), (.2, 1.0), (.44, .93), (.5, .62), (.4, .36), (.33, .06), (.2, 0), (.1, .3), (0, .4), (-.1, .3), (-.2, 0), (-.33, .06), (-.4, .36)])


def zahn(x, y, z, h, tief, m, bevel=0.0):
    return prism([(a * h, b * h) for a, b in ZAHN], tief, m, (x, y, z), bevel=bevel)


def polster(x0, z0, x1, z1, y, b, d, m, bevel=.05):
    """Polster, dessen OBERSEITE von (x0,z0) nach (x1,z1) laeuft; b = Breite in y, d = Dicke."""
    a, L = math.atan2(z1 - z0, x1 - x0), math.hypot(x1 - x0, z1 - z0)
    o = box(0, 0, 0, L, b, d, m, bevel, seg=5)
    o.location = ((x0 + x1) / 2 + math.sin(a) * d / 2, y, (z0 + z1) / 2 - math.cos(a) * d / 2)
    o.rotation_euler = (0, -a, 0)
    return o


def kringel(P, r, n, d, m):
    """Kringelkabel entlang des Linienzugs P."""
    S = [Vector(p) for p in P]
    L = [(S[i + 1] - S[i]).length for i in range(len(S) - 1)]
    G, pts = sum(L), []
    for k in range(n * 10 + 1):
        s = k / (n * 10) * G
        i = 0
        while i < len(L) - 1 and s > L[i]:
            s -= L[i]
            i += 1
        t = (S[i + 1] - S[i]).normalized()
        u = t.cross(Vector((0, 1, 0))).normalized()
        w = t.cross(u)
        a = k / 10 * 6.283
        pts.append(tuple(S[i] + t * s + u * math.cos(a) * r + w * math.sin(a) * r))
    return tube(pts, d, m)


def wand(x0, x1, y, h, m, loecher, t=.2):
    cx = x0
    for a, b, z0, z1 in sorted(loecher):
        box((cx + a) / 2, y + t / 2, 0, a - cx, t, h, m, 0)
        if z0 > 0:
            box((a + b) / 2, y + t / 2, 0, b - a, t, z0, m, 0)
        box((a + b) / 2, y + t / 2, z1, b - a, t, h - z1, m, 0)
        cx = b
    box((cx + x1) / 2, y + t / 2, 0, x1 - cx, t, h, m, 0)


CHROM = mat('#cfd6e0', .3, .6)
LACK = mat('#f3ead6', .45)
F = 'Baloo2-ExtraBold.ttf'

# ================= Raum: x -3.5..3.5, y -3.4..2.5, z 0..2.9 =================
reset(63)
CHROM, LACK = mat('#cfd6e0', .3, .6), mat('#f3ead6', .45)
RX, B, V, H = 3.5, 2.5, -3.4, 2.9
TX, FX, FW, FZ, FH = -2.72, -.2, 1.5, 1.0, 1.28           # Tuer, Fenster
WC, SC = '#f0b07e', '#5fae9f'                              # Wand oben, Sockel
WAND, SOCKEL, LEISTE = mat(WC, .9, noise=.05, noise_scale=1.5), mat(SC, .7, noise=.05), mat('#fbeed3', .5)
TM, YM, YL = (V + B) / 2, (V + B) / 2, B - V
wand(-RX - .2, RX + .2, B, H, WAND, [(TX - .47, TX + .47, 0, 2.08), (FX - FW / 2, FX + FW / 2, FZ, FZ + FH)])
for s in (-1, 1):
    box(s * (RX + .1), YM, 0, .2, YL + .4, H, WAND, 0)
    box(s * (RX - .012), YM, 0, .025, YL, .95, SOCKEL, 0)
    box(s * (RX - .03), YM, .95, .06, YL, .06, LEISTE, .012)
    box(s * (RX - .03), YM, 0, .06, YL, .12, LEISTE, .01)
for a, b in ((-RX, TX - .52), (TX + .52, RX)):
    box((a + b) / 2, B - .012, 0, b - a, .025, .95, SOCKEL, 0)
    box((a + b) / 2, B - .03, .95, b - a, .06, .06, LEISTE, .012)
    box((a + b) / 2, B - .03, 0, b - a, .06, .12, LEISTE, .01)
DECKE = [box(0, YM, H, 2 * RX + .4, YL + .4, .1, mat('#f8e6c8'), 0), box(0, B - .05, H - .1, 2 * RX, .1, .1, LEISTE, .03)]
for s in (-1, 1):
    DECKE.append(box(s * (RX - .05), YM, H - .1015, .1, YL, .1, LEISTE, .03))
for o in DECKE:
    o.visible_diffuse = o.visible_shadow = o.visible_glossy = o.visible_transmission = False
# Dielen
for i in range(26):
    box(-RX + (i + .5) * 2 * RX / 26, YM, -.1, 2 * RX / 26 - .007, YL + .4, .1, mat(random.choice(('#d9a56c', '#d29c62', '#dfad76', '#cf9a64')), .8, wood=True), .004)
box(0, YM, -.16, 2 * RX, YL + .4, .08, '#7a5230', 0)
# Tapetenpunkte
def punkte(f, a0, a1, frei=lambda a, z: False):
    for j in range(9):
        for i in range(int((a1 - a0) / .32) + 1):
            a, z = a0 + (i + (j % 2) / 2) * .32, 1.16 + j * .2
            if a < a1 and not frei(a, z):
                f(a, z)
PM = mat('#f7c79c', .95)
def pt(x, y, z, seite=0):
    o = cyl(x, y, z - .004, .022, .008, PM, rot=(90, 0, 0) if not seite else (0, 90, 0), seg=10)
    o.visible_shadow = False
    return o
punkte(lambda a, z: pt(a, B - .002, z), -RX + .1, RX - .05, lambda a, z: abs(a - TX) < .6 and z < 2.2 or abs(a - FX) < FW / 2 + .1 and FZ - .1 < z < FZ + FH + .1)
for s in (-1, 1):
    punkte(lambda a, z: pt(s * (RX - .002), a, z, 1), V + .1, B - .05)

# ---------- draussen: Kleinstadt ----------
def aussen(o):
    o.visible_shadow = False
    return o
aussen(box(0, 16, -3, 40, .1, 14, mat('#8fd2ff', emit=.7, color2='#c4ebff', noise_scale=.15), 0))
aussen(box(0, 9.6, -.12, 24, 13, .1, mat('#b9b0a6', .9), 0))
aussen(box(0, 7.6, -.04, 24, 1.6, .1, mat('#d9cdb8', .9), 0))
HAUS = (('#f3c94f', '#c65a3a'), ('#7fb8e0', '#8a4b3a'), ('#ef8f7a', '#a8483a'), ('#9fd08a', '#c65a3a'), ('#f6dfb2', '#7a5a8a'), ('#e08fb0', '#b5533a'))
for i, (w_, d_) in enumerate(HAUS):
    for o in place(lambda: house(0, 0, 4.3, 3, 4.0 + (i % 3) * .5, w_, d_, floors=2, cols=3, timber=i in (2, 4), shutters=(None, '#3f8f6a', None, '#d9573f', None, '#4f8fc0')[i]), -5.2 + i * 2.2, 9.6, 0, 0, .5):
        aussen(o)
for i, x in enumerate((-3.0, -.55, 1.6, 4.0)):
    aussen(ball(x, 8.1, .75, .34, mat('#5fae45', .9, noise=.3, noise_scale=3), lumpy=.25, sub=3)); aussen(cyl(x, 8.1, 0, .04, .5, '#7a4f2e'))
for i in range(5):
    aussen(ball(-2.4 + i * .45, 14.5, 4.2 + (i % 2) * .16, .45, mat('#ffffff', emit=.6), sub=3)); aussen(ball(2.6 + i * .4, 14.5, 3.6 + (i % 2) * .16, .4, mat('#ffffff', emit=.6), sub=3))

# ---------- Fenster ----------
for sx in (-1, 1):
    box(FX + sx * FW / 2, B + .02, FZ - .03, .09, .2, FH + .06, LACK, .015)
for z in (FZ - .06, FZ + FH - .03):
    box(FX, B + .021, z, FW + .09, .2, .09, LACK, .015)
box(FX, B + .06, FZ, .055, .07, FH, LACK, .01)
box(FX, B + .06, FZ + FH * .64, FW, .07, .05, LACK, .01)
box(FX, B - .1, FZ - .1, FW + .26, .28, .06, LACK, .02)
tube([(FX - 1.1, B - .16, FZ + FH + .15), (FX + 1.1, B - .16, FZ + FH + .15)], .018, mat('#b5743c', wood=True))
for s in (-1, 1):
    curtain(*sorted((FX + s * .72, FX + s * 1.06)), FZ - .24, FZ + FH + .15, mat('#ffcf56', .95), 4, .03, B - .16)
    ball(FX + s * 1.12, B - .16, FZ + FH + .15, .035, '#b5743c', sub=3)
place(lambda: plant(0, 0, .42, '#e2604a'), FX + .5, B - .1, FZ - .04, 0, .72)

# ---------- Tuer und Wartezimmer ----------
for s in (-1, 1):
    box(TX + s * .52, B - .01, 0, .1, .26, 2.13, LACK, .015)
box(TX, B - .01, 2.08, 1.14, .26, .1, LACK, .015)
def tuerblatt():                                           # offen, steht im Wartezimmer an der linken Wand
    box(.45, 0, .01, .9, .045, 2.04, mat('#4f9fc4', .5), .012)
    for z, q in ((.2, .72), (1.08, .8)):
        box(.45, -.026, z, .62, .012, q, mat('#6fb6d6', .5), .01)
    ball(.82, -.06, 1.02, .032, CHROM, sub=3)
place(tuerblatt, TX - .46, B + .22, 0, 97)
WG = mat('#a9c878', .9, noise=.04)
WY = 3.85                                                  # flach und schmal, sonst steht es dem Fenster im Blick (a4)
box(-3.0, WY + .05, 0, 2.2, .1, H, WG, 0); box(-4.05, (B + WY) / 2 + .1, 0, .1, WY - B, H, WG, 0); box(-1.95, (B + WY) / 2 + .1, 0, .1, WY - B, H, WG, 0)
box(-3.0, (B + WY) / 2 + .1, -.0905, 2.1, WY - B, .1, mat('#c9905a', .8, wood=True), 0)
box(-3.0, (B + WY) / 2 + .1, H, 2.1, WY - B, .1, mat('#f8e6c8'), 0).visible_shadow = False
def wartestuhl(c):
    for x in (-.2, .2):
        for y in (-.18, .18):
            tube([(x, y, 0), (x, y, .44)], .014, CHROM)
        tube([(x, .19, .42), (x, .24, .86)], .014, CHROM)
    box(0, 0, .43, .46, .44, .06, mat(c, .8), .025); box(0, .235, .56, .46, .04, .32, mat(c, .8), .018)
for i, c in enumerate(('#e8604a', '#ffc23e', '#e8604a')):
    place(lambda: wartestuhl(c), -3.25 + i * .5, WY - .32)
box(-2.72, WY - .02, 1.4, .8, .03, .55, mat('#8a4b24', wood=True), .012); box(-2.72, WY - .04, 1.45, .7, .012, .45, '#8fd2ff', 0)
ball(-2.6, WY - .05, 1.56, .16, mat('#6fae4e'), (1.8, .05, .6), sub=3); ball(-2.95, WY - .05, 1.75, .06, '#ffd23e', (1, .1, 1), sub=2)

# ---------- Wandtelefon mit Kringelkabel ueber schmalem Bord ----------
PX, PZ = -1.55, 1.42
ROT = mat('#e2473a', .35)
box(PX, B - .16, .98, .84, .32, .05, mat('#b5743c', .5, wood=True), .012)
for s in (-1, 1):
    prism([(0, 0), (.24, .24), (0, .24)], .03, mat('#9a5f30', wood=True), (PX + s * .32, B, .74), (0, 0, -90))
box(PX + .22, B - .17, 1.03, .22, .16, .02, mat('#fff6e0'), .003, -8); box(PX + .22, B - .1, 1.03, .22, .02, .15, mat('#4f8fc0'), .004)
cyl(PX - .3, B - .15, 1.03, .04, .1, mat('#ffc23e', .5), bevel=.005)
for i, c in enumerate(('#e2473a', '#3f7fd1', '#5db04a')):
    cyl(PX - .31 + i * .014, B - .15, 1.07, .006, .13, mat(c), rot=(0, i * 10 - 10, 0), seg=8)
_vor = set(bpy.data.objects)
box(PX, B - .04, PZ, .24, .08, .34, ROT, .03)
prism([(-.1, 0), (.1, 0), (.075, .17), (-.075, .17)], .05, ROT, (PX, B - .09, PZ + .03), bevel=.012)
cyl(PX, B - .125, PZ + .1, .062, .014, mat('#fff6e0', .4), rot=(90, 0, 0))
for i in range(10):
    a = .5 + i * .52
    ball(PX + math.sin(a) * .043, B - .133, PZ + .107 + math.cos(a) * .043, .009, '#2b2f55', (1, .3, 1), sub=1)
for s in (-1, 1):
    box(PX + s * .06, B - .1, PZ + .27, .03, .07, .05, ROT, .01)
def hoerer():
    tube([(-.12, 0, 0), (-.07, 0, .022), (0, 0, .028), (.07, 0, .022), (.12, 0, 0)], .019, ROT)
    for s in (-1, 1):
        cyl(s * .125, 0, -.045, .038, .05, ROT, bevel=.01)
place(hoerer, PX, B - .115, PZ + .33)
kringel([(PX - .125, B - .115, PZ + .28), (PX - .2, B - .12, PZ + .05), (PX - .19, B - .12, PZ - .17), (PX - .08, B - .1, PZ - .2), (PX - .04, B - .06, PZ)], .014, 34, .0045, ROT)
WANDTEL = [o for o in bpy.data.objects if o not in _vor]

# ---------- Wanduhr auf acht ----------
def uhr(x, y, z, r=.21):
    disc(x, y - .02, z + 0, r, mat('#4f9fc4', .5), .05); disc(x, y - .05, z, r * .85, mat('#fff3d9'), .02)
    for i in range(12):
        a = i / 12 * 6.283
        ball(x + math.sin(a) * r * .7, y - .062, z + math.cos(a) * r * .7, r * (.075 if i % 3 == 0 else .045), '#2b2f55', (1, .3, 1), sub=1)
    for a, L, t in ((8 / 12 * 6.2832, .44, .026), (0, .64, .017)):
        o = box(x + math.sin(a) * L * r / 2, y - .068, 0, t, .008, L * r, '#2b2f55', .002)
        o.location.z = z + math.cos(a) * L * r / 2
        o.rotation_euler = (0, a, 0)
    ball(x, y - .072, z, .014, '#e2473a', sub=2)
uhr(PX, B, 2.36)

# ---------- Poster mit grossem Zahn ----------
ZX = 1.28
box(ZX, B - .012, 1.2, .82, .02, 1.16, mat('#3f8fc0', .8), .004)
box(ZX, B - .024, 1.24, .74, .006, 1.08, mat('#58a9d6', .8), 0)
zahn(ZX, B - .034, 1.52, .62, .012, mat('#fff6e4', .6))
for s in (-1, 1):
    ball(ZX + s * .1, B - .043, 1.93, .024, '#2b2f55', (1, .2, 1.4), sub=2); ball(ZX + s * .19, B - .042, 1.86, .032, '#ff9f8f', (1.2, .1, .8), sub=2)
tube([(ZX + math.sin(t) * .075, B - .043, 1.885 - math.cos(t) * .05) for t in [(-1 + i / 5) * 1.2 for i in range(11)]], .009, '#2b2f55')
text('Sag mal Aah!', ZX, B - .03, 1.37, .125, '#fff3c4', extrude=.002, font=F)

# ---------- Schrank mit Glastueren ----------
SX_ = 2.55
def schrank():
    w = mat('#7ab8cc', .5)
    box(0, 0, 0, 1.15, .42, .86, w, .02)
    for s in (-1, 1):
        for z, h in ((.08, .34), (.46, .34)):
            box(s * .28, -.212, z, .52, .02, h, mat('#94cddd', .5), .012); box(s * .28, -.23, z + h - .08, .14, .02, .02, CHROM, .006)
    box(0, -.01, .86, 1.2, .46, .04, mat('#b5743c', .5, wood=True), .012)
    box(0, .19, .9, 1.1, .03, 1.02, mat('#3f7f95'), 0)
    for x in (-.55, 0, .55):
        box(x, .02, .9, .035, .36, 1.02, w, .008)
    for z in (1.22, 1.55, 1.9):
        box(0, .02, z, 1.12, .36, .03, w, .008)
    box(0, .02, 1.93, 1.2, .42, .05, w, .015)
    cs = ['#ff8a5a', '#ffd23e', '#7cc65c', '#f08aa8', '#59b8e6', '#fff3dc']
    for z in (.9, 1.25, 1.58):
        x = -.48
        while x < .48:
            if abs(x) > .06:
                r, h = random.uniform(.03, .042), random.uniform(.1, .18)
                cyl(x, .02, z, r, h, mat(random.choice(cs), .35), bevel=.006); cyl(x, .02, z + h, r * .6, .03, '#fff6e4'); box(x, .02 - r, z + h * .3, r * 1.2, .004, h * .35, '#fff6e4', 0)
            x += random.uniform(.1, .13)
    for s in (-1, 1):                                     # Glastueren: Rahmen und Lichtstreifen statt Scheibe (rechnet sauber)
        for dx in (-.235, .235):
            box(s * .275 + dx, -.175, .92, .045, .025, .98, LACK, .008)
        for z in (.92, 1.86):
            box(s * .275, -.1755, z, .5, .025, .045, LACK, .008)
        ball(s * .06, -.2, 1.36, .018, CHROM, sub=2)
        for q in (0, .05):
            o = box(s * .275 - .06 + q * 1.6, -.17, 1.5, .012 if q else .026, .003, .34, mat('#e6f6fb', emit=.25), 0); o.rotation_euler = (0, math.radians(28), 0)
place(schrank, SX_, B - .23)
zahn(SX_ + .28, B - .22, 1.98, .34, .2, mat('#fff3dc', .35), .05)       # Zahnmodell auf dem Schrank
box(SX_ + .28, B - .22, 1.975, .3, .24, .035, mat('#b5743c', wood=True), .008)
box(SX_ - .28, B - .22, 1.98, .36, .26, .18, mat('#e2604a', .8), .015)

# ---------- Waschbecken an der rechten Wand ----------
def wasch():
    box(0, 0, 0, 1.1, .5, .8, mat('#7ab8cc', .5), .02)
    for s in (-1, 1):
        box(s * .27, -.255, .08, .5, .02, .66, mat('#94cddd', .5), .012); ball(s * .06, -.28, .62, .018, CHROM, sub=2)
    box(0, 0, .8, 1.16, .56, .05, LACK, .02)
    o = cyl(-.12, -.02, .83, .2, .04, mat('#fbf6ea', .25), bevel=.015); o.scale = (1.15, .9, 1); o = cyl(-.12, -.02, .862, .165, .012, mat('#b9d3da', .25)); o.scale = (1.15, .88, 1)
    tube([(-.12, .2, .85), (-.12, .2, 1.05), (-.12, .15, 1.1), (-.12, .05, 1.1), (-.12, .02, 1.05)], .016, CHROM)
    cyl(.3, .08, .85, .04, .13, mat('#ffc23e', .4), bevel=.008); tube([(.3, .08, .97), (.3, .08, 1.03), (.3, .02, 1.03)], .008, CHROM)
    for i in range(3):
        cyl(.43, -.12, .85 + i * .035, .035, .06, mat('#8fd0e8', .4), r2=.042)
    box(0, .245, .88, 1.16, .02, .16, mat('#8fc9d8', .3), .004)
    box(-.08, .245, 1.25, .66, .03, .78, LACK, .02); box(-.08, .226, 1.29, .58, .006, .7, mat('#bfe0e6', .15, emit=.12), .0)
    for q in (0, .09):
        o = box(-.13 + q, .221, 1.45, .03 if not q else .014, .002, .36, mat('#e9f8fa', emit=.3), 0); o.rotation_euler = (0, math.radians(30), 0)
place(wasch, RX - .27, .95, 0, -90)
# Handtuch und Bild rechts vorn
box(RX - .05, .05, 1.02, .04, .34, .5, mat('#ffc23e', .95, noise=.1, noise_scale=20), .015); tube([(RX - .06, -.17, 1.5), (RX - .06, .27, 1.5)], .012, CHROM)

def wandbild(y, z, b, h, c, fn=None):                     # Bild an der rechten Wand
    box(RX - .02, y, z, .03, b, h, mat('#b5743c', wood=True), .01); box(RX - .038, y, z + .04, .012, b - .08, h - .08, mat(c, .8), 0)
    if fn:
        place(fn, RX - .045, y, z + h / 2, -90)
def apfel():
    ball(0, 0, -.03, .17, mat('#e2473a'), (1.08, .05, 1), sub=3); tube([(0, -.01, .1), (.03, -.01, .22)], .012, '#6b3f22'); ball(.09, -.012, .19, .06, mat('#5db04a'), (1.2, .1, .6), sub=3)
def urkunde():
    for i in range(4):
        box(0, 0, .1 - i * .06, .3 if i else .2, .004, .016 if i else .03, '#8a7f9a', 0)
    disc(.12, -.004, -.14, .04, mat('#e2473a'))
wandbild(-.75, 1.35, .62, .82, '#ffe08a', apfel); wandbild(-1.5, 1.5, .5, .42, '#fff3dc', urkunde); wandbild(-2.1, 1.3, .5, .66, '#8fd0c0', lambda: zahn(0, 0, -.18, .36, .01, mat('#fff6e4')))
def bank():
    box(0, 0, .4, 1.3, .42, .08, mat('#ffc23e', .8), .03); box(0, 0, .3, 1.24, .38, .1, mat('#b5743c', wood=True), .015)
    for x in (-.5, .5):
        box(x, 0, 0, .07, .34, .3, mat('#b5743c', wood=True), .012)
    box(-.35, .05, .48, .3, .22, .03, mat('#e2604a'), .004, 12); box(-.33, .04, .51, .28, .21, .02, mat('#59b8e6'), .004, -6)
place(bank, RX - .3, -1.45, 0, -90)

# ---------- linke Wand: Fenster, Garderobe ----------
place(lambda: (outlook(1.15, 1.25), curtain(-.9, -.56, -.2, 1.36, mat('#ffcf56', .95), 4, .032, -.14), curtain(.56, .9, -.2, 1.36, mat('#ffcf56', .95), 4, .032, -.14), tube([(-.95, -.14, 1.37), (.95, -.14, 1.37)], .018, mat('#b5743c'))), -RX + .01, .1, 1.05, 90)
box(-RX + .03, 1.65, 1.6, .04, .8, .12, mat('#b5743c', wood=True), .012)
for i in range(4):
    ball(-RX + .08, 1.35 + i * .2, 1.62, .024, CHROM, sub=2)
o = cyl(-RX + .12, 1.45, .85, .15, .74, mat('#5a7fc0', .95, noise=.1), r2=.07, seg=24); o.scale = (.5, 1, 1)

# ================= Behandlungsstuhl: Laenge in x, Kopf rechts, Mitte y = SY =================
# Auf die Sitzhaltung der Figuren gebaut (legs 'sit', rot 20, lean 28): Huefte (HX, HZ), Knie hoeher als die Huefte, Fuesse auf der Platte.
SY, HX, HZ = .35, -.28, .5
PO, PO2 = mat('#2f9fb0', .5, noise=.04), mat('#ffb84a', .6)
cyl(HX, SY, 0, 1, .05, mat('#dfe3e2', .4), bevel=.018, seg=56).scale = (.6, .36, 1)
cyl(HX, SY, .05, .16, .17, mat('#c9d2d8', .35, .3), r2=.13); box(HX + .02, SY, .2, .5, .34, .1, LACK, .035)
polster(HX - .24, HZ + .055, HX + .2, HZ - .09, SY, .62, .15, PO, .06)       # Sitz, vorn hoeher
polster(HX - .4, .2, HX - .2, HZ + .045, SY, .54, .12, PO, .05)              # Wadenteil
polster(HX - .72, .345, HX - .36, .215, SY, .5, .045, LACK, .018)            # Fussplatte
RA = math.radians(38)                                     # Lehne: 38 Grad ueber der Waagerechten
LX, LZ_ = HX + .1, HZ - .1
LE = lambda s: (LX + math.cos(RA) * s, LZ_ + math.sin(RA) * s)
polster(*LE(0), *LE(.8), SY, .6, .14, PO, .06)
polster(*LE(.82), *LE(1.15), SY, .4, .12, PO2, .05)       # Kopfstuetze
a_, b_ = LE(.76), LE(.92)
tube([(a_[0] + .06, SY, a_[1] - .1), (b_[0] + .05, SY, b_[1] - .08)], .02, CHROM)
polster(LE(.08)[0], LE(.08)[1] - .14, LE(.6)[0], LE(.6)[1] - .14, SY, .4, .06, LACK, .02)
for s in (-1, 1):                                         # Armlehnen
    tube([(HX + .08, SY + s * .34, .34), (HX + .06, SY + s * .37, .64)], .02, CHROM)
    box(HX - .02, SY + s * .37, .64, .46, .08, .055, mat('#26808f', .5), .025)

# ---------- Lampe: Deckensaeule, Schwenkarm, Lampenkopf, langer Griff schraeg herab zu DU ----------
LAMPE, GRIFF = (.62, .5, 1.92), (1.14, .42, 1.0)
AR = mat('#e9eef0', .35)
cyl(.3, 1.5, H - .06, .13, .06, AR, bevel=.015); cyl(.3, 1.5, 2.5, .035, H - 2.52, AR)
ball(.3, 1.5, 2.5, .06, PO2, sub=3)
tube([(.3, 1.5, 2.5), (.85, 1.0, 2.48)], .03, AR); ball(.85, 1.0, 2.48, .055, PO2, sub=3)
tube([(.85, 1.0, 2.48), (LAMPE[0], LAMPE[1] + .02, LAMPE[2] + .14)], .026, AR); ball(LAMPE[0], LAMPE[1] + .02, LAMPE[2] + .13, .045, PO2, sub=3)
def lampenkopf():
    cyl(0, 0, -.06, .12, .15, mat('#2f9fb0', .4), r2=.09, bevel=.02)
    cyl(0, 0, -.1, .21, .08, AR, r2=.17, bevel=.02)
    cyl(0, 0, -.112, .175, .02, mat('#fff0b8', emit=1.6), bevel=.004)
for o in place(lampenkopf, 0, 0):
    o.matrix_basis = Matrix.Translation(LAMPE) @ Matrix.Rotation(math.radians(8), 4, 'Y') @ o.matrix_basis
G0 = Vector((LAMPE[0] + .16, LAMPE[1], LAMPE[2] - .02))
G1 = Vector((LAMPE[0] + .26, LAMPE[1] - .01, LAMPE[2] - .08))
GD = (Vector(GRIFF) - G1).normalized()
tube([tuple(G0), tuple(G1), tuple(Vector(GRIFF))], .013, CHROM)
tube([tuple(Vector(GRIFF) - GD * .08), tuple(Vector(GRIFF) + GD * .09)], .026, PO2); ball(*(Vector(GRIFF) + GD * .09), .026, PO2, sub=3)

# ---------- Arbeitsarm: Saeule rechts hinter DU, Tablett und Koecher rechts neben DU ----------
TBX, TBY, TBZ = 2.42, .22, .9
cyl(2.62, .95, 0, .2, .05, mat('#dfe3e2', .4), bevel=.015); cyl(2.62, .95, .04, .045, .92, AR)
ball(2.62, .95, .95, .06, PO2, sub=3); tube([(2.62, .95, .95), (TBX + .05, TBY + .1, TBZ - .06)], .028, AR)
box(TBX, TBY, TBZ - .08, .6, .42, .07, LACK, .025)        # Geraetekopf
box(TBX + .04, TBY, TBZ - .01, .5, .36, .012, CHROM, .005)
for a in ((-.21, 0, .012, .36), (.29, 0, .012, .36)):
    box(TBX + a[0], TBY, TBZ, a[2], a[3], .022, CHROM, .004)
for q in (-.18, .18):
    box(TBX + .04, TBY + q, TBZ, .5, .012, .022, CHROM, .004)
def besteck():
    z = TBZ + .012
    tube([(TBX - .1, TBY - .12, z), (TBX - .06, TBY + .1, z)], .006, mat('#8a96a8', .3, .5)); cyl(TBX - .055, TBY + .125, z - .004, .026, .008, mat('#bfe0e6', .1, emit=.2))
    tube([(TBX, TBY - .12, z), (TBX + .02, TBY + .1, z), (TBX + .045, TBY + .12, z)], .006, mat('#8a96a8', .3, .5))
    box(TBX + .13, TBY - .06, z - .004, .13, .16, .012, mat('#ffc9d2'), .004, 8)
    cyl(TBX + .19, TBY + .1, z - .004, .034, .075, mat('#8fd0e8', .4), r2=.042)
    for i in range(3):
        cyl(TBX + .1 + i * .03, TBY + .1, z - .004, .012, .03, mat(('#e2604a', '#ffc23e', '#5db04a')[i]), seg=16)
besteck()
# Koecher an der linken Kante: drei Mulden, die vorderste gehoert dem Bohrer und ist leer
KX_ = TBX - .37
box(KX_, TBY, TBZ - .05, .1, .44, .05, mat('#2f9fb0', .4), .018)
for i, dy in enumerate((-.14, 0, .14)):
    cyl(KX_ - .01, TBY + dy, TBZ - .055, .034, .075, LACK, r2=.04, bevel=.006); cyl(KX_ - .01, TBY + dy, TBZ + .012, .028, .012, '#3b4668')
    if i:                                                # Absauger und Luftpuster stecken schon
        c = ('', '#7cc65c', '#8a5fd0')[i]
        cyl(KX_ - .01, TBY + dy, TBZ, .017, .13, mat('#e9eef0', .3), bevel=.004); cyl(KX_ - .01, TBY + dy, TBZ + .06, .019, .025, c); tube([(KX_ - .01, TBY + dy, TBZ + .12), (KX_ - .035, TBY + dy, TBZ + .2)], .008, CHROM)
        tube([(KX_ - .01, TBY + dy, TBZ - .05), (KX_ - .03, TBY + dy, .62), (KX_ + .05, TBY + dy, .48), (KX_ + .2, TBY + dy, .55), (KX_ + .3, TBY + dy, TBZ - .08)], .01, mat('#8fa3b5', .6))
BOHR = (KX_ - .01, TBY - .14, TBZ + .02)
SCHL = (KX_ + .05, TBY - .2, TBZ - .06)                   # hier tritt der Bohrerschlauch aus dem Geraet
cyl(SCHL[0], SCHL[1] - .005, SCHL[2] - .02, .02, .04, mat('#3b4668', .5), rot=(90, 0, 0))
# Hocker fuer den Zahnarzt und Muelleimer
def hocker():
    for a in range(5):
        t = a * 1.2566 + .3
        tube([(0, 0, .11), (math.cos(t) * .21, math.sin(t) * .21, .07)], .017, CHROM); ball(math.cos(t) * .21, math.sin(t) * .21, .036, .035, '#2b2f55', sub=2)
    cyl(0, 0, .1, .026, .36, CHROM); cyl(0, 0, .45, .2, .09, PO2, bevel=.035)
place(hocker, -.95, 1.72)
cyl(1.78, B - .2, 0, .13, .34, mat('#e2604a', .4), bevel=.01); cyl(1.78, B - .2, .34, .135, .04, CHROM, bevel=.01)
place(lambda: plant(0, 0, 1.0, '#4f8fc0'), -3.1, -1.1)

# ---------- Licht ----------
light_room(sun=(48, 0, -36), power=2.0, ambient=.55, fill=44, h=2.8, y=-.4, warm='#fff0d2')
area(FX, B - .05, 1.65, 1.1, 12, '#e6f3ff', rot=(90, 0, 180))
sunpatch([(-.45, 1.05, .68, 2.3)], -RX, 4.5, 30, slant=.1, lim=RX - .3)
point(-2.8, 3.1, 2.3, 22, '#ffe9c4', .3)
for q in bpy.context.scene.objects:
    if q.type == 'LIGHT':
        q.visible_camera = False

A = {'patient': (HX, SY, HZ), 'patient_welt': (HX - .11, SY, .2), 'patient_fuss': (HX - .55, SY, .3), 'patient_kopf': (.46, SY, 1.2), 'du': (1.7, .6, 0), 'arzt': (-.25, 1.25, 0),
     'telefon': (PX, B - .14, PZ + .15), 'vortelefon': (PX, 1.9, 0), 'lampe': LAMPE, 'lampe_griff': GRIFF, 'bohrerhalter': BOHR, 'schlauch': SCHL,
     'tablett': (TBX, TBY, TBZ + .02), 'tuer': (TX, 2.2, 0), 'wartezimmer': (TX + .1, 3.6, 0), 'fenster': (FX, 1.9, 0), 'uhr': (PX, B - .06, 2.36),
     'mitte': (.2, -.75, 0), 'links': (-1.7, .3, 0), 'rechts': (2.7, -.6, 0)}
camera((0, -3.3, 1.45), (.1, 1, 1.1), 26)
render('e3b_zahnarzt', 'a', A, exposure=.05)
