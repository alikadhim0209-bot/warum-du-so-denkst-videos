"""Kulissen-Baukasten (Blender/Cycles). 1 Einheit = 1 Meter, z = oben.
Aufruf eines Sets:  python3 sets/<name>.py [--view a] [--final]
Ohne --final: schnelle Vorschau (768x432). Ergebnis: build/plates/<set>_<view>.jpg + .json (Anker).
"""
import bpy, bmesh, math, random, sys, os, json, fcntl, time, re
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'build', 'plates')
os.makedirs(OUT, exist_ok=True)
PLATE_W, PLATE_H = 2112, 1188      # Bild = 1920x1080 plus 10 % Rand fuer Kamerafahrten


def reset(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    random.seed(seed)
    global _mats
    _mats = {}
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.view_settings.view_transform = 'Standard'
    s.view_settings.look = 'None'
    s.view_settings.gamma = 1.0
    return s


_mats = {}


def rgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (1,)


def mat(color, rough=0.75, metal=0.0, emit=0.0, noise=0.0, noise_scale=6.0, alpha=1.0, color2=None, bump=0.0, wood=False):
    """Material. noise: Farbvariation 0..1, color2: zweite Farbe, wood: Maserung, emit: Leuchtstaerke."""
    key = (color, rough, metal, emit, noise, noise_scale, alpha, color2, bump, wood)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new('m%d' % len(_mats))
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = rgb(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = rgb(color)
        b.inputs['Emission Strength'].default_value = emit
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
    if noise or color2 or bump or wood:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = noise_scale
        n.inputs['Detail'].default_value = 4
        vec = tc.outputs['Object']
        if wood:
            mp = nt.nodes.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = (1, 9, 9)
            nt.links.new(vec, mp.inputs['Vector'])
            vec = mp.outputs['Vector']
        nt.links.new(vec, n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeValToRGB')
        c1 = rgb(color)
        k = noise if noise else 0.18
        c2 = rgb(color2) if color2 else tuple(x * (1 - k) for x in c1[:3]) + (1,)
        r.color_ramp.elements[0].position = 0.36
        r.color_ramp.elements[1].position = 0.64
        r.color_ramp.elements[0].color = c2
        r.color_ramp.elements[1].color = c1
        nt.links.new(n.outputs[0], r.inputs['Fac'])
        nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            nt.links.new(n.outputs[0], bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _mats[key] = m
    return m


def M(x):
    return mat(x) if isinstance(x, str) else x


def _link(ob, m=None):
    bpy.context.scene.collection.objects.link(ob)
    if m is not None:
        ob.data.materials.append(M(m))
    return ob


def _smooth(me):
    for p in me.polygons:
        p.use_smooth = True


def box(x, y, z, sx, sy, sz, m, bevel=0.02, rot=0, seg=3):
    """Quader: (x,y) Mitte, z = UNTERKANTE, Groesse sx,sy,sz, rot in Grad um z."""
    me = bpy.data.meshes.new('b')
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    bv = min(bevel, sx * .45, sy * .45, sz * .45)
    if bv > 0:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bv, segments=seg, profile=.5, affect='EDGES')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('b', me)
    ob.location = (x, y, z + sz / 2)
    ob.rotation_euler = (0, 0, math.radians(rot))
    if bv > 0.012:
        _smooth(me)
    return _link(ob, m)


def cyl(x, y, z, r, h, m, r2=None, seg=40, rot=(0, 0, 0), bevel=0.0, smooth=True):
    """Zylinder/Kegelstumpf, z = Unterkante (vor Rotation), r2 = Radius oben, rot in Grad (x,y,z)."""
    me = bpy.data.meshes.new('c')
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if bevel:
        ed = [e for e in bm.edges if len(e.link_faces) == 2 and any(len(f.verts) > 4 for f in e.link_faces)]
        bmesh.ops.bevel(bm, geom=ed, offset=bevel, segments=3, profile=.5, affect='EDGES')
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = len(p.vertices) <= 4
    ob = bpy.data.objects.new('c', me)
    ob.location = (x, y, z + h / 2)
    ob.rotation_euler = [math.radians(a) for a in rot]
    return _link(ob, m)


def ball(x, y, z, r, m, scale=(1, 1, 1), lumpy=0.0, sub=4):
    """Kugel mit Mittelpunkt (x,y,z). lumpy>0: knubbelig (Laub, Wolken)."""
    me = bpy.data.meshes.new('s')
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if lumpy:
        off = Vector((random.random() * 50, random.random() * 50, random.random() * 50))
        from mathutils import noise as mn
        for v in bm.verts:
            v.co *= 1 + lumpy * mn.noise(v.co * (2.2 / r) + off)
    bm.to_mesh(me)
    bm.free()
    _smooth(me)
    ob = bpy.data.objects.new('s', me)
    ob.location = (x, y, z)
    ob.scale = scale
    return _link(ob, m)


def prism(pts, depth, m, loc=(0, 0, 0), rot=(0, 0, 0), bevel=0.0):
    """2D-Umriss (x,z)-Punkte, in y um depth extrudiert (zentriert). Fuer Giebel, Schilder, Formen."""
    me = bpy.data.meshes.new('p')
    bm = bmesh.new()
    a = [bm.verts.new((p[0], -depth / 2, p[1])) for p in pts]
    f = bm.faces.new(a)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, depth, 0), verts=[v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=2, profile=.5, affect='EDGES')
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('p', me)
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    return _link(ob, m)


def tube(points, r, m, cyclic=False):
    """Rohr/Kabel/Gelaender durch 3D-Punkte."""
    cu = bpy.data.curves.new('t', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 4
    sp = cu.splines.new('POLY')
    sp.points.add(len(points) - 1)
    for i, p in enumerate(points):
        sp.points[i].co = (*p, 1)
    sp.use_cyclic_u = cyclic
    ob = bpy.data.objects.new('t', cu)
    return _link(ob, m)


def text(s, x, y, z, size, m, rot=(90, 0, 0), extrude=0.01, font='LilitaOne.ttf', align='CENTER'):
    """3D-Schrift, Standard: aufrecht, lesbar von -y aus."""
    cu = bpy.data.curves.new('x', 'FONT')
    cu.body = s
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align
    cu.align_y = 'CENTER'
    cu.font = bpy.data.fonts.load(os.path.join(ROOT, 'fonts', font), check_existing=True)
    ob = bpy.data.objects.new('x', cu)
    ob.location = (x, y, z)
    ob.rotation_euler = [math.radians(a) for a in rot]
    return _link(ob, m)


def terrain(w, d, m, x=0, y=0, z=0, amp=0.0, scale=0.15, res=60):
    """Bodenflaeche, amp>0: Huegel."""
    from mathutils import noise as mn
    me = bpy.data.meshes.new('g')
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=res, size=.5)
    for v in bm.verts:
        v.co.x *= w
        v.co.y *= d
        if amp:
            v.co.z = amp * mn.noise(Vector((v.co.x * scale, v.co.y * scale, 3.1)))
    bm.to_mesh(me)
    bm.free()
    _smooth(me)
    ob = bpy.data.objects.new('g', me)
    ob.location = (x, y, z)
    return _link(ob, m)


# ---------- fertige Teile ----------
def tree(x, y, h=4.0, c='#4f9e35', trunk='#7a4f2e', s=1.0):
    cyl(x, y, 0, .14 * s, h * .55, mat(trunk, noise=.3), r2=.1 * s)
    lm = mat(c, rough=.9, noise=.35, noise_scale=3, bump=.6)
    for _ in range(6):
        a = random.random() * 6.28
        r = random.uniform(.2, .75) * s
        ball(x + math.cos(a) * r, y + math.sin(a) * r, h * random.uniform(.6, .92), random.uniform(.65, .95) * s, lm, lumpy=.28)
    ball(x, y, h * .78, 1.05 * s, lm, lumpy=.25)


def bush(x, y, r=.5, c='#5aa83c', n=4):
    lm = mat(c, rough=.9, noise=.35, noise_scale=4, bump=.6)
    for i in range(n):
        ball(x + random.uniform(-r, r) * .8, y + random.uniform(-r, r) * .4, r * .55, r * random.uniform(.6, .85), lm, lumpy=.3)


def hedge(x1, y1, x2, y2, h=1.0, t=.6, c='#4d9a3a'):
    d = math.hypot(x2 - x1, y2 - y1)
    n = max(2, int(d / .38))
    lm = mat(c, rough=.9, noise=.35, noise_scale=5, bump=.7)
    for i in range(n + 1):
        k = i / n
        for zz in (h * .3, h * .7):
            ball(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k, zz, max(t, h * .55) * random.uniform(.55, .66), lm, lumpy=.25, sub=3)


def grass(x0, y0, x1, y1, n=400, c='#6fbf45', h=.09):
    """Kleine Grasbueschel ueber eine Flaeche."""
    me = bpy.data.meshes.new('gr')
    bm = bmesh.new()
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        for _ in range(3):
            a = random.random() * 6.28
            q = random.uniform(.6, 1.3) * h
            dx, dy = math.cos(a) * .018, math.sin(a) * .018
            ox, oy = random.uniform(-.04, .04), random.uniform(-.04, .04)
            v = [bm.verts.new(p) for p in ((x + ox - dx, y + oy - dy, 0), (x + ox + dx, y + oy + dy, 0), (x + ox + random.uniform(-.04, .04), y + oy, q))]
            bm.faces.new(v)
    bm.to_mesh(me)
    bm.free()
    return _link(bpy.data.objects.new('gr', me), mat(c, rough=.9))


def flowers(x0, y0, x1, y1, n=40, cols=('#ffffff', '#ffd23e', '#ff6f91'), h=.16):
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1)
        q = h * random.uniform(.7, 1.2)
        cyl(x, y, 0, .008, q, '#4d9a3a', seg=6)
        ball(x, y, q, .035, mat(random.choice(cols)), scale=(1, 1, .5), sub=2)


def cloud(x, y, z, s=1.0):
    m = mat('#ffffff', rough=1, emit=.35)
    for i in range(6):
        ball(x + (i - 2.5) * .55 * s, y, z + random.uniform(-.1, .35) * s, random.uniform(.5, .85) * s, m, lumpy=.1, sub=3)


def window(x, y, z, w=1.1, h=1.3, frame='#ffffff', glass='#bfe6ff', rot=0, lit=False, cross=True, sill=True):
    """Fenster in einer Wand, Aussenseite zeigt nach -y (rot dreht um z)."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    g = mat('#ffd98a', emit=1.6) if lit else mat(glass, rough=.12, emit=.25)
    px, py = P(0, 0)
    box(px, py, z, w, .05, h, g, 0, rot)
    for dx in (-w / 2, w / 2):
        px, py = P(dx, -.03)
        box(px, py, z - .03, .09, .12, h + .06, frame, .015, rot)
    for zz in (z - .06, z + h - .03):
        px, py = P(0, -.03)
        box(px, py, zz, w + .09, .12, .09, frame, .015, rot)
    if cross:
        px, py = P(0, -.03)
        box(px, py, z, .05, .08, h, frame, .01, rot)
        box(px, py, z + h * .55, w, .08, .05, frame, .01, rot)
    if sill:
        px, py = P(0, -.1)
        box(px, py, z - .12, w + .24, .24, .07, frame, .015, rot)


def house(x, y, w=6, d=5, h=5.2, wall='#f6dfb2', roof='#c65a3a', rot=0, floors=2, cols=3, door=True, shutters=None, lit=0, timber=False):
    """Haus mit Satteldach, Vorderseite nach -y. (x,y) = Mitte der Grundflaeche. rot nur 0 oder +-90 nutzen."""
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    box(x, y, 0, w, d, h, mat(wall, noise=.07, noise_scale=2), .03, rot)
    rh = w * .34
    px, py = P(0, 0)
    prism([(-w / 2 - .0, 0), (w / 2, 0), (0, rh)], d, mat(wall, noise=.07, noise_scale=2), (px, py, h), (0, 0, rot))
    sl = math.hypot(w / 2 + .45, rh * (w / 2 + .45) / (w / 2))
    ang = math.degrees(math.atan2(rh, w / 2))
    rm = mat(roof, noise=.25, noise_scale=9, bump=.4)
    for s in (-1, 1):
        cx, cz = s * (w / 2 + .45) / 2, h + rh - rh * (w / 2 + .45) / 2 / (w / 2) + .08
        px, py = P(cx, 0)
        o = box(px, py, 0, sl, d + .7, .16, rm, .03)
        o.location = (px, py, cz)
        o.rotation_euler = (0, math.radians(s * ang), a)
    fh = h / floors
    for f in range(floors):
        for c in range(cols):
            if door and f == 0 and c == cols // 2:
                px, py = P((c - (cols - 1) / 2) * w / cols, -d / 2 - .03)
                box(px, py, 0, 1.0, .1, 2.1, mat('#8a4b2d', wood=True), .03, rot)
                box(px, py, 2.1, 1.25, .2, .14, '#ffffff', .02, rot)
                qx, qy = P((c - (cols - 1) / 2) * w / cols + .35, -d / 2 - .11)
                ball(qx, qy, 1.0, .05, mat('#ffd23e', .3, .6))
                continue
            wx = (c - (cols - 1) / 2) * w / cols
            px, py = P(wx, -d / 2 - .02)
            window(px, py, f * fh + fh * .32, 1.0, fh * .46, rot=rot, lit=random.random() < lit)
            if shutters:
                for s in (-1, 1):
                    px, py = P(wx + s * .74, -d / 2 - .04)
                    box(px, py, f * fh + fh * .30, .36, .07, fh * .5, mat(shutters), .02, rot)
    if timber:
        for i in range(cols + 1):
            px, py = P((i - cols / 2) * w / cols, -d / 2 - .02)
            box(px, py, fh * .98, .15, .09, h - fh, mat('#6b3f22', wood=True), .01, rot)
        for zz in (fh * .96, h - .16):
            px, py = P(0, -d / 2 - .02)
            box(px, py, zz, w, .1, .17, mat('#6b3f22', wood=True), .01, rot)


def bench(x, y, rot=0, c='#b5703a', leg='#3b3f55', w=1.7):
    a = math.radians(rot)

    def P(dx, dy):
        return x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)
    for i in range(3):
        px, py = P(0, -.16 + i * .16)
        box(px, py, .44, w, .13, .05, mat(c, wood=True), .012, rot)
    for i in range(3):
        px, py = P(0, .28)
        box(px, py, .56 + i * .15, w, .05, .12, mat(c, wood=True), .012, rot)
    for d in (-w * .4, w * .4):
        px, py = P(d, 0)
        box(px, py, 0, .06, .42, .44, leg, .01, rot)
        px, py = P(d, .31)
        box(px, py, .4, .06, .05, .6, leg, .01, rot)


def lamp_post(x, y, h=3.4, c='#2f3550', on=False):
    cyl(x, y, 0, .06, h, c)
    cyl(x, y, 0, .13, .3, c, r2=.07)
    ball(x, y, h + .15, .2, mat('#fff1b8', emit=5 if on else .6))
    cyl(x, y, h + .3, .22, .12, c, r2=.03)


def room(w=6, d=5, h=3, wall='#f3d9a4', floor='#c98d55', skirting='#ffffff', wall2=None, planks=True, side='both'):
    """Zimmer: Rueckwand bei y=+d/2, offen nach -y (Kameraseite). wall2 = Farbe der unteren Wandhaelfte."""
    wm = mat(wall, noise=.05, noise_scale=1.5)
    box(0, d / 2 + .1, 0, w + .4, .2, h, wm, 0)
    if side in ('both', 'l'):
        box(-w / 2 - .1, 0, 0, .2, d + .4, h, wm, 0)
    if side in ('both', 'r'):
        box(w / 2 + .1, 0, 0, .2, d + .4, h, wm, 0)
    if planks:
        n = int(w / .32)
        for i in range(n + 1):
            c = random.choice([0, .06, .12, .18])
            col = '#%02x%02x%02x' % tuple(int(int(floor[j:j + 2], 16) * (1 - c)) for j in (1, 3, 5))
            box(-w / 2 + (i + .5) * w / (n + 1), 0, -.1, w / (n + 1) - .008, d + .4, .1, mat(col, .55, wood=True), .004)
        box(0, 0, -.16, w, d + .4, .1, '#5a3a22', 0)
    else:
        box(0, 0, -.1, w + .4, d + .4, .1, mat(floor, .6, noise=.06), 0)
    if wall2:
        box(0, d / 2 - .012, 0, w, .025, h * .36, mat(wall2, noise=.05), 0)
        box(0, d / 2 - .03, h * .36, w, .06, .06, skirting, .01)
        for s in (-1, 1):
            if side == 'both' or (side == 'l') == (s < 0):
                box(s * (w / 2 - .012), 0, 0, .025, d, h * .36, mat(wall2, noise=.05), 0)
                box(s * (w / 2 - .03), 0, h * .36, .06, d, .06, skirting, .01)
    box(0, d / 2 - .03, 0, w, .06, .12, skirting, .01)
    for s in (-1, 1):
        if side == 'both' or (side == 'l') == (s < 0):
            box(s * (w / 2 - .03), 0, 0, .06, d, .12, skirting, .01)


def picture(x, y, z, w, h, c1, c2='#ffffff', frame='#8a5a33', rot=0):
    """Bild an der Rueckwand (y = Wandflaeche)."""
    box(x, y - .02, z, w, .05, h, mat(frame, wood=True), .012, rot)
    box(x, y - .045, z + .05, w - .1, .02, h - .1, c1, 0, rot)
    ball(x + w * .15, y - .05, z + h * .6, min(w, h) * .13, c2, scale=(1, .1, 1), sub=3)
    prism([(-w * .38, 0), (w * .38, 0), (w * .1, h * .3), (-w * .1, h * .15)], .01, mat(c2), (x, y - .06, z + .06), (0, 0, rot))


def rug(x, y, rx, ry, c='#e2557a', c2='#ffd9a0'):
    cyl(x, y, .001, 1, .02, mat(c, 1, noise=.12), seg=64).scale = (rx, ry, 1)
    cyl(x, y, .004, 1, .022, mat(c2, 1), seg=64).scale = (rx * .8, ry * .8, 1)
    cyl(x, y, .007, 1, .024, mat(c, 1, noise=.12), seg=64).scale = (rx * .66, ry * .66, 1)


def plant(x, y, h=.9, pot='#e07a3f', c='#4fa04a'):
    cyl(x, y, 0, .13, .26, pot, r2=.18, bevel=.01)
    for i in range(9):
        a = i / 9 * 6.28 + random.random()
        L = h * random.uniform(.6, 1)
        o = ball(x + math.cos(a) * .16, y + math.sin(a) * .16, .26 + L * .5, L * .5, mat(c, .6, noise=.25), scale=(.16, .05, 1), sub=3)
        o.rotation_euler = (math.sin(a) * -.5, math.cos(a) * .5, a)


# ---------- Licht / Kamera / Rendern ----------
def light_day(sun=(48, 0, 35), power=3.6, sky='#8ed0ff', sky2='#dff3ff', ambient=.75, warm='#fff0d2', soft=2.0):
    """Tageslicht aussen. sun = Euler-Winkel in Grad."""
    _sun(sun, power, warm, soft)
    _world(sky, sky2, ambient)


def light_golden(sun=(74, 0, 60), power=3.4):
    _sun(sun, power, '#ffb066', 2.5)
    _world('#ffb27a', '#ffe0a8', .62)


def light_night(sun=(50, 0, 30), power=.55):
    _sun(sun, power, '#8fa8ff', 3)
    _world('#141b4a', '#2c3a80', .55)


def kuchen3d(x, y, z, i=0):
    """Kuchen auf Teller, sechs Sorten (i)."""
    c1, c2, c3 = (('#f7c98a', '#ffffff', '#e2453a'), ('#8a4f2c', '#5a3018', '#ffd23e'), ('#f4a6bc', '#ffffff', '#e2557a'), ('#e8b86a', '#f3dcae', '#b9791a'), ('#ffe08a', '#fff6d0', '#8ecb4b'), ('#b98cd0', '#ffffff', '#5a3f8a'))[i % 6]
    cyl(x, y, z, .17, .012, mat('#ffffff', .4), bevel=.004)
    cyl(x, y, z + .012, .135, .075, mat(c1, .8, noise=.1), bevel=.012)
    cyl(x, y, z + .085, .138, .022, mat(c2, .6), bevel=.01)
    for k in range(6):
        a = k * 1.047
        ball(x + math.cos(a) * .095, y + math.sin(a) * .095, z + .118, .022, mat(c3, .5), sub=2)


def nacht(mond=1.5, himmel=('#1d2a72', '#4560c4'), amb=.8, rot=(48, 0, -34), licht=()):
    """Kulisse bei Nacht: alle Sonnen aus, blauer Mond, dunkelblauer Himmel. Laternen und Lampen (Punktlichter) bleiben."""
    for o in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN']:
        bpy.data.objects.remove(o)
    _sun(rot, mond, '#9fb6ff', 2.5)
    _world(himmel[0], himmel[1], amb)
    for k, m in _mats.items():                                                       # Fensterglas dunkel
        if len(k) == 10 and k[0] in ('#bfe6ff', '#7fbbe0', '#d6f0ff', '#8fc8ea', '#ffe2a0') and k[3]:
            b = m.node_tree.nodes.get('Principled BSDF')
            c, e = ('#ffd98a', 1.2) if licht == 'alle' else ('#4a62b8', .12) if k[0] == '#d6f0ff' else ('#22307a', .22)
            b.inputs['Base Color'].default_value = b.inputs['Emission Color'].default_value = rgb(c); b.inputs['Emission Strength'].default_value = e


def schaum(x, y, h=1.9, r=.17, c='#8fd0a8', c2='#6fb88c'):
    """Laternen-Pulli: dicker Schaumstoff mit Klebeband."""
    n = 5
    for i in range(n):
        cyl(x, y, .1 + i * h / n, r * (1.06 if i % 2 else 1), h / n - .015, mat(c if i % 2 else c2, 1, noise=.12, noise_scale=12), bevel=.05, seg=28)
    for z in (.45, 1.05, 1.62):
        cyl(x, y, z, r * 1.09, .06, mat('#d9dde6', .4), seg=28)


def light_room(sun=(52, 0, 35), power=2.3, ambient=.62, fill=42, h=2.7, warm='#ffe9c4', y=-.8):
    """Innenraum tagsueber: Sonne von vorn-seitlich, helle Umgebung, Flaechenlicht oben."""
    _sun(sun, power, warm, 4)
    _world('#fff4e2', '#fff4e2', ambient)
    area(0, y, h, 3, fill, '#fff1d8')


def _sun(rot, power, c, soft):
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy = power
    l.color = rgb(c)[:3]
    l.angle = math.radians(soft)
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o)


def area(x, y, z, size, power, c='#ffffff', rot=(0, 0, 0)):
    l = bpy.data.lights.new('a', 'AREA')
    l.energy = power
    l.size = size
    l.color = rgb(c)[:3]
    o = bpy.data.objects.new('a', l)
    o.location = (x, y, z)
    o.rotation_euler = [math.radians(a) for a in rot]
    bpy.context.scene.collection.objects.link(o)


def point(x, y, z, power, c='#ffd28a', r=.15):
    l = bpy.data.lights.new('p', 'POINT')
    l.energy = power
    l.shadow_soft_size = r
    l.color = rgb(c)[:3]
    o = bpy.data.objects.new('p', l)
    o.location = (x, y, z)
    bpy.context.scene.collection.objects.link(o)


def _world(c1, c2, k):
    """Himmel: Verlauf c2 (Horizont) -> c1 (oben)."""
    s = bpy.context.scene
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes.get('Background') or nt.nodes.new('ShaderNodeBackground')
    out = nt.nodes.get('World Output') or nt.nodes.new('ShaderNodeOutputWorld')
    nt.links.new(bg.outputs[0], out.inputs[0])
    tc = nt.nodes.new('ShaderNodeTexCoord')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.0
    r.color_ramp.elements[1].position = 0.45
    r.color_ramp.elements[0].color = rgb(c2)
    r.color_ramp.elements[1].color = rgb(c1)
    nt.links.new(tc.outputs['Generated'], sp.inputs[0])
    nt.links.new(sp.outputs['Z'], r.inputs['Fac'])
    # Kamera sieht den Himmel in voller Helligkeit, Beleuchtung mit Staerke k
    nt.links.new(r.outputs['Color'], bg.inputs['Color'])
    lp = nt.nodes.new('ShaderNodeLightPath')
    mx = nt.nodes.new('ShaderNodeMix')
    mx.data_type = 'FLOAT'
    mx.inputs[2].default_value = k
    mx.inputs[3].default_value = 1.0
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    nt.links.new(mx.outputs[0], bg.inputs['Strength'])


def camera(loc, target, lens=35):
    c = bpy.data.cameras.new('cam')
    c.lens = lens
    o = bpy.data.objects.new('cam', c)
    o.location = loc
    d = Vector(target) - Vector(loc)
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o


def render(name, view, anchors, final=None, fg=None, samples=None, exposure=0.0):
    """Rendert build/plates/<name>_<view>.jpg.
    anchors: {'sofa': (x,y,z)} Bodenpunkte -> Pixel x,y und 'ppm' (Pixel je Meter) in 1920x1080-Koordinaten.
    fg: Liste von Objekten, die VOR den Figuren liegen (Tisch, Theke) -> zusaetzlich <name>_<view>_fg.png (freigestellt).
    """
    final = ('--final' in sys.argv) if final is None else final
    if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != view:
        return
    s = bpy.context.scene
    s.view_settings.exposure = exposure
    s.render.resolution_x, s.render.resolution_y = (PLATE_W, PLATE_H) if final else (768, 432)
    s.cycles.samples = samples or (20 if final else 6)
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = .04
    s.render.image_settings.file_format = 'JPEG'
    s.render.image_settings.quality = 94
    base = os.path.join(OUT, '%s_%s' % (name, view))
    cam = s.camera
    A = {}
    bpy.context.view_layer.update()
    inv = cam.matrix_world.inverted()
    for k, p in anchors.items():
        q = world_to_camera_view(s, cam, Vector(p))
        depth = -(inv @ Vector(p)).z
        ppm = cam.data.lens / cam.data.sensor_width * PLATE_W / depth
        A[k] = {'x': round(q.x * PLATE_W - (PLATE_W - 1920) / 2, 1), 'y': round((1 - q.y) * PLATE_H - (PLATE_H - 1080) / 2, 1), 'ppm': round(ppm, 2)}
    with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        t = time.time()
        s.render.filepath = base + ('.jpg' if final else '_prev.jpg')
        s.render.film_transparent = False
        bpy.ops.render.render(write_still=True)
        if fg:
            keep = set(o.name for o in fg)
            hid = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'FONT') and o.name not in keep]
            for o in hid:
                o.visible_camera = False
            s.render.film_transparent = True
            s.render.image_settings.file_format = 'PNG'
            s.render.image_settings.color_mode = 'RGBA'
            s.render.filepath = base + ('_fg.png' if final else '_fg_prev.png')
            bpy.ops.render.render(write_still=True)
            for o in hid:
                o.visible_camera = True
            s.render.film_transparent = False
            s.render.image_settings.color_mode = 'RGB'
        print('RENDER %s_%s %.1fs' % (name, view, time.time() - t), flush=True)
    json.dump({'anchors': A, 'fg': bool(fg)}, open(base + '.json', 'w'), indent=1)


# ================================================================ Version 2: Kamerafahrten mit echter Tiefe
# Aufruf:  python3 sets/<set>.py --fahrt <id|alle> [--view a] [--final]      (Fahrten stehen in sets/fahrten/<set>.py)
FAHRTEN = os.path.join(ROOT, 'build', 'fahrten')


def _durchsichtig(m):
    if not m or not m.use_nodes:
        return False
    for n in m.node_tree.nodes:
        if n.type == 'BSDF_PRINCIPLED':
            a, t = n.inputs['Alpha'], n.inputs.get('Transmission Weight')
            if (not a.is_linked and a.default_value < .9) or (t and not t.is_linked and t.default_value > .4):
                return True
        if n.type in ('BSDF_TRANSPARENT', 'BSDF_GLASS', 'BSDF_REFRACTION'):
            return True
    return False


def _geometrie():
    """Alle sichtbaren Dreiecke in Weltkoordinaten (ohne Glas) + Maske, was Schatten wirft."""
    import numpy as np
    dg = bpy.context.evaluated_depsgraph_get()
    T, S, puffer = [], [], {}
    for i in dg.object_instances:
        o = i.object
        if o.type not in ('MESH', 'CURVE', 'FONT', 'SURFACE', 'META') or not i.show_self or o.hide_render or not o.visible_camera:
            continue
        key = o.data.as_pointer() if o.type == 'MESH' else (o.original.as_pointer(), 0)
        if key not in puffer:
            me = o.to_mesh()
            if me is None:
                puffer[key] = None
                continue
            me.calc_loop_triangles()
            n = len(me.loop_triangles)
            v = np.empty(len(me.vertices) * 3, 'f4')
            me.vertices.foreach_get('co', v)
            t = np.empty(n * 3, 'i4')
            me.loop_triangles.foreach_get('vertices', t)
            mi = np.empty(n, 'i4')
            me.loop_triangles.foreach_get('material_index', mi)
            puffer[key] = (v.reshape(-1, 3), t.reshape(-1, 3), mi)
            o.to_mesh_clear()
        if puffer[key] is None or not len(puffer[key][1]):
            continue
        v, t, mi = puffer[key]
        gl = [_durchsichtig(s.material) for s in o.material_slots] or [False]
        ok = ~np.array(gl)[np.clip(mi, 0, len(gl) - 1)]
        if not ok.any():
            continue
        M4 = np.array(i.matrix_world, 'f8')
        w = (v @ M4[:3, :3].T + M4[:3, 3]).astype('f4')
        t = w[t[ok]]
        T.append(t)
        S.append(np.full(len(t), bool(o.visible_shadow)))
    return np.concatenate(T), np.concatenate(S)


def gegenwand(y, b, h, farbe='#f3d9a4', sockel=None, sockelh=.9, leiste='#ffffff', tuer=None, bilder=()):
    """Vierte Wand (hinter der alten Kamera) fuer Blicke nach -y. Wirft keinen Schatten und veraendert das Licht nicht.
    tuer = (x, farbe), bilder = [(x, z, breite, hoehe, farbe), ...]"""
    L = [box(0, y - .1, 0, b + .4, .2, h, farbe, 0)]
    if sockel:
        L += [box(0, y + .012, 0, b, .024, sockelh, sockel, 0), box(0, y + .03, sockelh, b, .07, .05, leiste, .012)]
    L.append(box(0, y + .03, 0, b, .06, .13, leiste, .01))
    if tuer:
        x, c = tuer
        L += [box(x, y + .03, 0, 1.02, .08, 2.12, leiste, .01), box(x, y + .06, 0, .86, .05, 2.03, c, .01)]
        L += [box(x, y + .09, z, .6, .02, q, c, .02) for z, q in ((.2, .7), (1.05, .8))]
        L.append(ball(x + .35, y + .13, 1.0, .035, mat('#e2ab3c', .3, .7), sub=3))
    for x, z, w_, h_, c in bilder:
        L += [box(x, y + .03, z, w_, .045, h_, '#8a4b24', .014), box(x, y + .055, z + .04, w_ - .08, .012, h_ - .08, c, 0)]
    for o in L:
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    return L


def _stuetzbild(k, pfad, mass, bw, bh):
    """Ein Stuetzbild rendern (k['felder']: nur diese Rechtecke). Gibt Sekunden zurueck."""
    import numpy as np
    s = bpy.context.scene
    r = s.render
    o = camera(k['pos'], k['ziel'], k['linse'] * 1920 * mass / bw)
    if bh > bw:
        o.data.sensor_fit = 'HORIZONTAL'      # hochkant: Linse gilt wie im Querformat (gleiche Groesse der Figuren)
    with open(os.path.join(ROOT, 'build', 'render.lock'), 'w') as lk:
        fcntl.flock(lk, fcntl.LOCK_EX)
        t = time.time()
        if not k.get('felder'):
            r.filepath = pfad
            bpy.ops.render.render(write_still=True)
        else:
            from PIL import Image
            B = Image.new('RGB', (bw, bh))
            r.use_border, r.use_crop_to_border = True, True
            for x0, y0, x1, y1 in k['felder']:
                r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = (x0 + .01) / bw, (x1 + .01) / bw, (bh - y1 + .01) / bh, (bh - y0 + .01) / bh
                r.filepath = pfad + '.feld.png'
                bpy.ops.render.render(write_still=True)
                im = Image.open(r.filepath).convert('RGB')
                if im.size != (x1 - x0, y1 - y0):
                    print('  Feld', (x1 - x0, y1 - y0), 'gerendert', im.size)
                B.paste(im, (x0, y0))
                os.remove(r.filepath)
            r.use_border = r.use_crop_to_border = False
            B.save(pfad)
    t = round(time.time() - t, 1)
    bpy.data.objects.remove(o)
    return t


def fahrt(name, id, stuetzen, reserve=(), samples=None, exposure=None, sonne=None, rand=1.05, flicken=4):
    """Kamerafahrt vorbereiten: build/fahrten/<name>_<id>/ (Stuetzbilder, Kamera) + Geometrie der Kulisse.
    stuetzen: [{'pos': (x,y,z), 'ziel': (x,y,z), 'linse': 28, 'u': 0..1 (freiwillig)}, ...]  1 Bild = steht, 2 = gerade Fahrt, 3+ = weiche Kurve.
    reserve:  weitere Standpunkte, die nur Verdecktes zeigen (fuellen Luecken, liegen nicht auf dem Weg).
    flicken:  so oft wird geprueft, wo unterwegs etwas aufgedeckt wird, das kein Stuetzbild zeigt; nur diese Bildfelder werden nachgerendert.
    Zwischenbilder rechnet engine/fahrt.py; dazu ruft die Node-Engine es selbst auf."""
    import hashlib, numpy as np
    want = sys.argv[sys.argv.index('--fahrt') + 1]
    if want not in ('alle', id) and id not in want.split(','):
        return
    final = '--final' in sys.argv
    hoch = os.environ.get('FORMAT') == 'hoch' or bool(re.match(r'k\d', id))      # Fahrten von Kurzgeschichten heissen k2_..., k3_... und sind 1080x1920
    os.environ['FORMAT'] = 'hoch' if hoch else 'quer'                          # gilt auch fuer fahrt.py --luecken
    BB, BH = (1080, 1920) if hoch else (1920, 1080)
    s = bpy.context.scene
    d = os.path.join(FAHRTEN, '%s_%s' % (name, id))
    os.environ.get('NUR_KAMERA') or os.makedirs(d, exist_ok=True)
    mass = float(os.environ.get('FAHRT_MASS', 1.0 if final else .5))
    if exposure is not None:
        s.view_settings.exposure = exposure
    bw, bh = int(round(BB * mass * rand / 2)) * 2, int(round(BH * mass * rand / 2)) * 2
    K = [dict(k) for k in stuetzen]
    for i, k in enumerate(K):
        k.setdefault('u', i / max(1, len(K) - 1))
    K += [dict(k, u=-1, nur_bild=True) for k in reserve]
    for k in K:
        k.setdefault('linse', 28)
        k['pos'], k['ziel'] = [float(v) for v in k['pos']], [float(v) for v in k['ziel']]
    if os.environ.get('NUR_KAMERA'):                                          # nur Kamera und Anker sichern (Ordner in NUR_KAMERA), nichts rechnen: fuer engine/fokus.js
        z = os.path.join(os.environ['NUR_KAMERA'], '%s_%s' % (name, id)); os.makedirs(z, exist_ok=True)
        json.dump({'set': name, 'ansicht': ANSICHT, 'mass': mass, 'stuetzen': K, 'sonne': None, 'anker': {a: [round(float(v), 4) for v in p] for a, p in ANKER.items()}, 'sekunden': [], **({'hoch': True} if hoch else {}), 'stand': 'kamera'}, open(os.path.join(z, 'fahrt.json'), 'w'))
        return
    s.render.resolution_x, s.render.resolution_y = bw, bh
    s.render.film_transparent = False
    c = s.cycles
    alt = (c.samples, s.render.use_persistent_data)
    c.samples = samples or (8 if final else 3)
    c.use_adaptive_sampling, c.adaptive_threshold = True, .04
    c.denoising_prefilter, c.denoising_quality = 'ACCURATE', 'HIGH'
    s.render.use_persistent_data = True
    s.render.image_settings.file_format, s.render.image_settings.color_mode, s.render.image_settings.color_depth, s.render.image_settings.compression = 'PNG', 'RGB', '8', 30
    zeiten = []
    alt_kam = s.camera
    alt_f = os.path.join(d, 'fahrt.json')
    if os.environ.get('FAHRT_WEITER') and os.path.exists(alt_f):              # FAHRT_WEITER=1: fertige Stuetzbilder gleicher Groesse behalten, nur weiter flicken
        A = json.load(open(alt_f))
        if A['mass'] == mass and json.dumps(A['stuetzen'][:len(K)]) == json.dumps(K):
            K, zeiten = A['stuetzen'], list(A['sekunden'])
    fertig = len(zeiten)
    for i, k in enumerate(K[fertig:]):
        zeiten.append(_stuetzbild(k, os.path.join(d, 'neu%d.png' % (fertig + i)), mass, bw, bh))
    T, S = _geometrie()
    h = hashlib.md5(T.tobytes() + S.tobytes()).hexdigest()[:10]
    for n, A in (('geo_', T), ('sol_', S)):
        p = os.path.join(FAHRTEN, n + h + '.npy')
        if not os.path.exists(p):
            np.save(p + '.tmp.npy', A)
            os.replace(p + '.tmp.npy', p)
    if sonne is None:
        L = [o for o in s.objects if o.type == 'LIGHT' and o.data.type == 'SUN' and not o.hide_render]
        if L:
            o = max(L, key=lambda o: o.data.energy)
            sonne = [round(v, 5) for v in (o.matrix_world.to_3x3() @ Vector((0, 0, -1)))]
    for i in range(fertig, len(K)):
        os.replace(os.path.join(d, 'neu%d.png' % i), os.path.join(d, 'k%d.png' % i))
    F = {'set': name, 'ansicht': ANSICHT, 'geo': 'geo_%s.npy' % h, 'mass': mass, 'stuetzen': K, 'sonne': list(sonne) if sonne else None, 'dreiecke': len(T), 'anker': {a: [round(float(v), 4) for v in p] for a, p in ANKER.items()}, 'sekunden': zeiten, **({'hoch': True} if hoch else {}), 'stand': hashlib.md5((h + str(K) + str(time.time())).encode()).hexdigest()[:8]}

    def sichern():
        F['stand'] = hashlib.md5((h + str(K) + str(time.time())).encode()).hexdigest()[:8]
        json.dump(F, open(os.path.join(d, 'fahrt.json.tmp'), 'w'), indent=1)
        os.replace(os.path.join(d, 'fahrt.json.tmp'), os.path.join(d, 'fahrt.json'))
    sichern()
    for n in range(flicken if len(stuetzen) > 1 else 0):
        import subprocess
        L = json.loads(subprocess.run([sys.executable, os.path.join(ROOT, 'engine', 'fahrt.py'), '--luecken', '%s_%s' % (name, id)], stdout=subprocess.PIPE, check=True).stdout.splitlines()[-1])
        print('  Luecken %s %%' % L['prozent'], flush=True)
        F['luecken'] = L['prozent']
        if L['max'] < float(os.environ.get('FAHRT_GENUG', .02)) or not L['felder']:
            break
        k = {'pos': L['pos'], 'ziel': L['ziel'], 'linse': L['linse'], 'u': -1, 'nur_bild': True, 'felder': L['felder']}
        i = len(K)
        zeiten.append(_stuetzbild(k, os.path.join(d, 'k%d.png' % i), mass, bw, bh))
        K.append(k)
        sichern()
    s.camera = alt_kam
    c.samples, s.render.use_persistent_data = alt
    print('FAHRT %s_%s: %d Bilder, %s s je Bild, %d Dreiecke' % (name, id, len(K), zeiten, len(T)), flush=True)


ANSICHT, ANKER = None, {}
if '--fahrt' in sys.argv:
    def render(name, view, anchors, final=None, fg=None, samples=None, exposure=0.0):
        """Fahrt-Betrieb: statt der Standbilder laufen die Fahrten aus sets/fahrten/<name>.py, sobald die Kulisse dieser Ansicht steht.
        Dort gelten alle Namen aus bl.py und aus dem Set (Masse, Farben) sowie ANSICHT und ANKER."""
        global ANSICHT, ANKER
        if '--view' in sys.argv and sys.argv[sys.argv.index('--view') + 1] != view:
            return
        p = os.path.join(ROOT, 'sets', 'fahrten', name + '.py')
        ANSICHT, ANKER = view, anchors
        bpy.context.scene.view_settings.exposure = exposure
        g = dict(globals())
        g.update(sys._getframe(1).f_globals)
        g.update(ANSICHT=view, ANKER=anchors, fahrt=fahrt, gegenwand=gegenwand)
        exec(compile(open(p).read(), p, 'exec'), g)
        if '--view' in sys.argv:
            sys.stdout.flush()
            os._exit(0)
