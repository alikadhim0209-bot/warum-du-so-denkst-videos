"""Flache Grundformen ("Papierschnitt") als Mesh.

Alle Formen liegen in der XZ-Ebene (X = rechts, Z = oben) und zeigen zur Kamera (-Y).
Umrisse sind Listen von (x, z)-Punkten gegen den Uhrzeigersinn.
"""
import math
import bpy
import bmesh


# ------------------------------------------------------------------ Umrisse
def kreis(r, n=64, cx=0.0, cz=0.0):
    return [(cx + r * math.cos(2 * math.pi * i / n), cz + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def ellipse(rx, rz, n=64, cx=0.0, cz=0.0):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cz + rz * math.sin(2 * math.pi * i / n)) for i in range(n)]


def rechteck(b, h, cx=0.0, cz=0.0):
    return [(cx - b / 2, cz - h / 2), (cx + b / 2, cz - h / 2), (cx + b / 2, cz + h / 2), (cx - b / 2, cz + h / 2)]


def rundrechteck(b, h, r, n=8, cx=0.0, cz=0.0):
    r = min(r, b / 2, h / 2)
    pts = []
    for (ex, ez, a0) in ((b / 2 - r, -h / 2 + r, -90), (b / 2 - r, h / 2 - r, 0), (-b / 2 + r, h / 2 - r, 90), (-b / 2 + r, -h / 2 + r, 180)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            pts.append((cx + ex + r * math.cos(a), cz + ez + r * math.sin(a)))
    return pts


def kuppel(b, h, n=32, cx=0.0, cz=0.0, bauch=1.0):
    """Halbe Ellipse mit flacher Unterkante bei cz (Muetze, Dach, Huegel). bauch > 1 = volle Seiten."""
    pts = []
    for i in range(n + 1):
        a = math.pi * i / n
        x = math.cos(a)
        x = math.copysign(abs(x) ** (1.0 / bauch), x)
        pts.append((cx + b / 2 * x, cz + h * math.sin(a)))
    return pts


def bogen(r, a0, a1, dicke, n=20, cx=0.0, cz=0.0):
    """Bogenstrich (Mund, Braue): Winkel in Grad, 0 = rechts, 90 = oben."""
    aus, inn = [], []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        aus.append((cx + (r + dicke / 2) * math.cos(a), cz + (r + dicke / 2) * math.sin(a)))
        inn.append((cx + (r - dicke / 2) * math.cos(a), cz + (r - dicke / 2) * math.sin(a)))
    pts = aus + inn[::-1]
    return pts if (a1 - a0) > 0 else pts[::-1]


def strich(p0, p1, dicke):
    (x0, z0), (x1, z1) = p0, p1
    l = math.hypot(x1 - x0, z1 - z0) or 1e-9
    nx, nz = -(z1 - z0) / l * dicke / 2, (x1 - x0) / l * dicke / 2
    return [(x0 - nx, z0 - nz), (x1 - nx, z1 - nz), (x1 + nx, z1 + nz), (x0 + nx, z0 + nz)]


def tropfen(b, h, n=24, cx=0.0, cz=0.0):
    """Tropfenform mit Spitze oben (Schweisstropfen)."""
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        s = math.sin(a)
        breite = (1 - s) / 2 if s > 0 else 1.0
        pts.append((cx + b / 2 * math.cos(a) * (0.35 + 0.65 * breite), cz + h / 2 * (s if s < 0 else s * 1.35)))
    return pts


def trapez(b_unten, b_oben, h, cx=0.0, cz=0.0):
    return [(cx - b_unten / 2, cz), (cx + b_unten / 2, cz), (cx + b_oben / 2, cz + h), (cx - b_oben / 2, cz + h)]


def versatz(pts, d):
    """Umriss um d nach aussen schieben (fuer Konturen). Gehrung, auf das Dreifache begrenzt."""
    n = len(pts)
    out = []
    for i in range(n):
        (x0, z0), (x1, z1), (x2, z2) = pts[i - 1], pts[i], pts[(i + 1) % n]
        ax, az = x1 - x0, z1 - z0
        bx, bz = x2 - x1, z2 - z1
        la, lb = math.hypot(ax, az) or 1e-9, math.hypot(bx, bz) or 1e-9
        n1 = (az / la, -ax / la)
        n2 = (bz / lb, -bx / lb)
        mx, mz = n1[0] + n2[0], n1[1] + n2[1]
        lm = math.hypot(mx, mz) or 1e-9
        k = d / max(0.34, (mx / lm) * n1[0] + (mz / lm) * n1[1])
        out.append((x1 + mx / lm * k, z1 + mz / lm * k))
    return out


def grenzen(pts):
    xs, zs = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs), min(zs), max(xs), max(zs)


# ------------------------------------------------------------------ Mesh-Objekte
def flaeche(name, pts, material=None, ort=(0.0, 0.0, 0.0), sammlung=None, uv_grenzen=None):
    """Erzeugt aus einem Umriss ein flaches Mesh-Objekt. UV = Umriss auf 0..1 (fuer Verlaeufe)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = [bm.verts.new((x, 0.0, z)) for x, z in pts]
    face = bm.faces.new(verts)
    bm.normal_update()
    if face.normal.y > 0:
        face.normal_flip()
    x0, z0, x1, z1 = uv_grenzen or grenzen(pts)
    uv = bm.loops.layers.uv.new("UVMap")
    for loop in face.loops:
        co = loop.vert.co
        loop[uv].uv = ((co.x - x0) / ((x1 - x0) or 1.0), (co.z - z0) / ((z1 - z0) or 1.0))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = ort
    if material is not None:
        mesh.materials.append(material)
    (sammlung or bpy.context.scene.collection).objects.link(obj)
    return obj


def bodenflaeche(name, pts_xy, material=None, z=0.0, sammlung=None):
    """Flaeche, die auf dem Boden liegt (XY-Ebene, Normale nach oben) – Buehnenboden, Bodenschatten."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    face = bm.faces.new([bm.verts.new((x, y, 0.0)) for x, y in pts_xy])
    bm.normal_update()
    if face.normal.z < 0:
        face.normal_flip()
    xs, ys = [p[0] for p in pts_xy], [p[1] for p in pts_xy]
    uv = bm.loops.layers.uv.new("UVMap")
    for loop in face.loops:
        co = loop.vert.co
        loop[uv].uv = ((co.x - min(xs)) / ((max(xs) - min(xs)) or 1.0), (co.y - min(ys)) / ((max(ys) - min(ys)) or 1.0))
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = (0.0, 0.0, z)
    if material is not None:
        mesh.materials.append(material)
    (sammlung or bpy.context.scene.collection).objects.link(obj)
    return obj


def gitter(name, punkt, nu=8, nv=16, material=None, ort=(0.0, 0.0, 0.0), sammlung=None):
    """Gitterflaeche aus einer Funktion punkt(u, v) -> (x, z) mit sauberen UVs (fuer Lichtkegel und biegsame Formen)."""
    mesh = bpy.data.meshes.new(name)
    verts, faces, uvs = [], [], []
    for j in range(nv + 1):
        for i in range(nu + 1):
            x, z = punkt(i / nu, j / nv)
            verts.append((x, 0.0, z)); uvs.append((i / nu, j / nv))
    for j in range(nv):
        for i in range(nu):
            a = j * (nu + 1) + i
            faces.append((a, a + 1, a + nu + 2, a + nu + 1))
    mesh.from_pydata(verts, [], faces)
    layer = mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            layer.data[li].uv = uvs[mesh.loops[li].vertex_index]
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = ort
    if material is not None:
        mesh.materials.append(material)
    (sammlung or bpy.context.scene.collection).objects.link(obj)
    return obj


def text(name, inhalt, groesse=0.2, material=None, ort=(0.0, 0.0, 0.0), schrift=None, sammlung=None):
    """Aufrecht stehender Text (zur Kamera gedreht), mittig ausgerichtet."""
    import math as _m
    kurve = bpy.data.curves.new(name, "FONT")
    kurve.body = inhalt
    kurve.size = groesse
    kurve.align_x = "CENTER"
    if schrift:
        kurve.font = bpy.data.fonts.load(str(schrift), check_existing=True)
    obj = bpy.data.objects.new(name, kurve)
    obj.location = ort
    obj.rotation_euler = (_m.radians(90), 0.0, 0.0)
    if material is not None:
        kurve.materials.append(material)
    (sammlung or bpy.context.scene.collection).objects.link(obj)
    return obj
