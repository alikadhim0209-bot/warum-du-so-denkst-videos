"""Folge 20: Zettel und Seil fuer alle Kulissen.   from e20_zettel import papier, knaeuel, blatt, seil
knaeuel(x, y, z, r)      zerknuellter Zettel, Mitte in z       blatt(x, y, z, b, h, rot)   aufgezogen, Schrift lesbar, oben vom Seil gerafft
seil(a, b, r)            straffes Seil aus drei Straengen      Test: python3 sets/e20_zettel.py <bild.png>"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, math, random
import bl
from bl import *
from mathutils import noise as mn


def papier(blass=0):
    """Papier mit DUs Schrift als Textur (zettel.png, entsteht aus zettel.js, liegt nicht im Repository)."""
    na = 'schrift%d' % round(blass * 100)
    if na in bpy.data.materials: return bpy.data.materials[na]
    b = os.path.join(ROOT, 'ep20-geschenke', 'zettel.png')
    if not os.path.exists(b):
        import subprocess; subprocess.run(['node', os.path.join(ROOT, 'ep20-geschenke', 'zettel.js')], check=True)
    g = bpy.data.materials.new(na); g.use_nodes = True; nt = g.node_tree; p = nt.nodes['Principled BSDF']; p.inputs['Roughness'].default_value = .9
    q = nt.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(b); aus = q.outputs['Color']
    if blass:                                    # Schrift steht innen und scheint nur durch
        m = nt.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.inputs[0].default_value = blass; m.inputs[7].default_value = rgb('#fbf8ee'); nt.links.new(aus, m.inputs[6]); aus = m.outputs[2]
    nt.links.new(aus, p.inputs['Base Color']); nt.links.new(aus, p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value = .1
    return g


def knaeuel(x, y, z, r, seed=4):
    """Zerknuellter Zettel: Lagen aus gebogenem Papier mit scharfen Knicken und freien Kanten. Blaue Schriftreste, nie lesbar (jede Lage zeigt ein anderes, verdrehtes Stueck)."""
    R, V, F, U = random.Random(seed), [], [], []

    def lage(n, gr, rad, auf, saat):
        """Eine Lage: Flicken auf der Kugel um Richtung n, Groesse gr (Bogen), Halbmesser rad, eine Kante steht um auf ab."""
        n = n.normalized(); a = n.orthogonal().normalized(); b = n.cross(a); w = R.uniform(0, 6.283); a, b = a * math.cos(w) + b * math.sin(w), b * math.cos(w) - a * math.sin(w)
        m, k0, uw = 22, len(V), R.uniform(0, 6.283); u0, v0 = R.uniform(.25, .75), R.uniform(.35, .75); kn = [(R.uniform(0, 3.1416), R.uniform(-.5, .5), R.uniform(.05, .11)) for _ in range(4)]
        for j in range(m + 1):
            for i in range(m + 1):
                p, q = i / m * 2 - 1, j / m * 2 - 1; e = 1 + .16 * mn.noise(Vector((p * 1.7, q * 1.7, saat)))                            # unregelmaessiger Rand
                d = (n + a * math.tan(p * gr * e) + b * math.tan(q * gr * e * .85)).normalized(); h = rad
                for w_, o_, t_ in kn: h -= t_ * max(0, 1 - abs(p * math.cos(w_) + q * math.sin(w_) - o_) / .42)                           # Knicke: scharfe Rinnen
                h += .07 * mn.noise(d * 2.3 + Vector((saat, 0, 0))) + auf * max(0, p - .25) ** 1.4
                V.append(tuple(d * h * r)); U.append((u0 - (p * math.cos(uw) - q * math.sin(uw)) * .1, v0 + (p * math.sin(uw) + q * math.cos(uw)) * .1))
        for j in range(m):
            for i in range(m):
                c = k0 + j * (m + 1) + i; F.append((c, c + 1, c + m + 2, c + m + 1))
    for i in range(20):                          # innen dicht, aussen lose Kanten
        q = (i + .5) / 20; th = math.acos(1 - 2 * q); ph = i * 2.39996; lage(Vector((math.sin(th) * math.cos(ph), math.sin(th) * math.sin(ph), math.cos(th))), .74, .9 + .04 * R.random(), .0, i * 3.1)
    grenze = len(F)
    for n, gr, auf in (((.2, 1, .35), .62, .3), ((-.75, .7, -.1), .6, .42), ((.9, .45, .1), .58, .5), ((.1, .5, .95), .5, .2), ((-.3, .9, -.5), .55, .25), ((.6, -.7, .4), .6, .4), ((-.7, -.6, .3), .6, .35)):
        lage(Vector(n), gr, .99, auf, 50 + grenze * .01 + gr * 31)
    me = bpy.data.meshes.new('knaeuel'); me.from_pydata(V, [], F); uv = me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv = U[l.vertex_index]
    me.materials.append(mat('#fbf8ee', .9, emit=.08)); me.materials.append(papier(.62))
    n1 = 22 * 22
    for f in me.polygons: f.material_index = 1 if f.index >= grenze and ((f.index - grenze) // n1) in (0, 1, 3) else 0
    o = bpy.data.objects.new('knaeuel', me); o.location = (x, y, z); o.scale = (1.04, 1, .92); bpy.context.scene.collection.objects.link(o); return o


def seil(a, b, r=.02, windung=.3, m=None):
    """Straffes Seil aus drei gedrehten Straengen."""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; d.normalize(); u = d.orthogonal().normalized(); w = d.cross(u); n = int(L / windung * 10)
    for s in range(3):
        P = [a + d * (L * i / n) + (u * math.cos(i / 10 * 6.283 + s * 2.094) + w * math.sin(i / 10 * 6.283 + s * 2.094)) * r for i in range(n + 1)]
        tube([tuple(p) for p in P], r * 1.12, m or mat(('#d9b071', '#cfa361', '#e0bb80')[s], .95, noise=.25, noise_scale=30, bump=.6))


def blatt(x, y, z, b, h, rot):
    """Aufgezogenes Blatt: Knicke als Flaechen zwischen zufaelligen Punkten, oben (v 1) vom Seil zusammengerafft."""
    import numpy as np
    from scipy.interpolate import LinearNDInterpolator
    q = np.random.RandomState(6); P = q.rand(150, 2) * 1.2 - .1; f = LinearNDInterpolator(P, q.rand(150) * .021); P2 = q.rand(520, 2) * 1.2 - .1; f2 = LinearNDInterpolator(P2, q.rand(520) * .0055)
    n, m = 260, 220; u, v = np.meshgrid(np.linspace(0, 1, n + 1), np.linspace(0, 1, m + 1)); Z = np.nan_to_num(f(u, v)) + np.nan_to_num(f2(u, v))
    k = np.clip((v - .84) / .16, 0, 1); k = k * k * (3 - 2 * k); rand_ = np.minimum(np.minimum(u, 1 - u), v)
    X = (u - .5) * b * (1 - .86 * k); Y = (v - .5) * h * (1 - .0 * k) - .02 * k
    Z = Z * (1 - .4 * k) + .02 * np.exp(-rand_ / .05) + k ** 2 * .085 + k * .02 * np.sin(u * 46)
    me = bpy.data.meshes.new('blatt'); V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    me.from_pydata(V.tolist(), [], [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(m) for i in range(n)])
    uv = me.uv_layers.new(); lu = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lu); W_ = np.stack([u, v], -1).reshape(-1, 2)[lu]; uv.data.foreach_set('uv', W_.ravel())
    o = bpy.data.objects.new('blatt', me); o.location = (x, y, z); o.rotation_euler = (0, 0, math.radians(rot)); bl._link(o, papier()); return o


if __name__ == '__main__':
    reset(1); box(0, 0, -.1, 3, 3, .1, mat('#b57a48', .5, wood=True), 0); knaeuel(-.16, 0, .1, .115); blatt(.3, .02, .02, .42, .457, 184)
    light_day(sun=(44, 0, 152), power=3.5, sky='#4fa8f2', sky2='#d6edff', ambient=.74, soft=1.4); area(.3, 1.4, .7, .5, 5, '#fff6e2', rot=(66, 0, 168))
    s = bpy.context.scene; c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); s.collection.objects.link(c); s.camera = c; c.location = (0, .95, .62); c.rotation_euler = (Vector((0, 0, .06)) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 34
    s.render.resolution_x, s.render.resolution_y, s.cycles.samples, s.render.filepath = 1100, 620, 12, os.path.abspath(sys.argv[1]); bpy.ops.render.render(write_still=True); os._exit(0)
