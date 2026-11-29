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


# ------------------------------------------------------------------ organische Formen (Monster, Haare, Stoff)
def glatt(pts, teile=8, geschlossen=True):
    """Legt eine weiche Kurve durch Stuetzpunkte (Catmull-Rom). Aus wenigen Punkten wird ein runder Umriss."""
    n = len(pts)
    out = []
    bereich = range(n) if geschlossen else range(n - 1)
    for i in bereich:
        p0 = pts[(i - 1) % n] if (geschlossen or i > 0) else pts[0]
        p1, p2 = pts[i], pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (geschlossen or i + 2 < n) else pts[-1]
        for k in range(teile):
            t = k / teile
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3) for d in (0, 1)))
    if not geschlossen:
        out.append(tuple(pts[-1]))
    return out


def band(pts, w0, w1=None, teile=6):
    """Band entlang einer Linie mit Breite w0 am Anfang und w1 am Ende (0 = Spitze). Fuer Straehnen, Finger, Hoerner, Zweige."""
    w1 = w0 if w1 is None else w1
    linie = glatt(pts, teile, geschlossen=False) if len(pts) > 2 else list(pts)
    n = len(linie)
    links, rechts = [], []
    for i, (x, z) in enumerate(linie):
        xa, za = linie[max(0, i - 1)]
        xb, zb = linie[min(n - 1, i + 1)]
        dx, dz = xb - xa, zb - za
        l = math.hypot(dx, dz) or 1e-9
        w = (w0 + (w1 - w0) * i / (n - 1)) / 2
        links.append((x - dz / l * w, z + dx / l * w))
        rechts.append((x + dz / l * w, z - dx / l * w))
    if w1 == 0:
        links = links[:-1]
    return rechts + links[::-1]


def spiegeln(pts):
    return [(-x, z) for x, z in pts][::-1]


def verschoben(pts, dx=0.0, dz=0.0, faktor=1.0):
    return [(x * faktor + dx, z * faktor + dz) for x, z in pts]


def gedreht(pts, grad, cx=0.0, cz=0.0):
    c, s_ = math.cos(math.radians(grad)), math.sin(math.radians(grad))
    return [(cx + (x - cx) * c - (z - cz) * s_, cz + (x - cx) * s_ + (z - cz) * c) for x, z in pts]


def flaechen(name, umrisse, material=None, ort=(0.0, 0.0, 0.0), sammlung=None, uv_grenzen=None):
    """Viele Umrisse in EINEM Objekt (z. B. alle Haarstraehnen einer Farbe). UV = gemeinsamer Rahmen aller Umrisse."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    alle = [p for u in umrisse for p in u]
    x0, z0, x1, z1 = uv_grenzen or grenzen(alle)
    uv = bm.loops.layers.uv.new("UVMap")
    for u in umrisse:
        if len(u) < 3:
            continue
        try:
            face = bm.faces.new([bm.verts.new((x, 0.0, z)) for x, z in u])
        except ValueError:
            continue
        face.normal_update()
        if face.normal.y > 0:
            face.normal_flip()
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


def flaechen_je_uv(name, umrisse, material=None, ort=(0.0, 0.0, 0.0), sammlung=None):
    """Wie flaechen(), aber jede Teilform bekommt ihre EIGENEN UV 0..1 (Auftrag 10: Regenstriche, die an beiden Enden weich auslaufen)."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    for u in umrisse:
        if len(u) < 3:
            continue
        x0, z0, x1, z1 = grenzen(u)
        face = bm.faces.new([bm.verts.new((x, 0.0, z)) for x, z in u])
        face.normal_update()
        if face.normal.y > 0:
            face.normal_flip()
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


def blatt(laenge, breite, cx=0.0, cz=0.0, grad=0.0):
    """Spitzovale Form (Blatt, Feder, Aehrenkorn), Laengsachse entlang `grad`."""
    l, b = laenge / 2, breite / 2
    pts = glatt([(-l, 0.0), (-l * 0.45, b * 0.85), (l * 0.15, b), (l * 0.7, b * 0.55), (l, 0.0), (l * 0.7, -b * 0.55), (l * 0.15, -b), (-l * 0.45, -b * 0.85)], 3)
    return verschoben(gedreht(pts, grad), cx, cz)


def flaecheninhalt(pts):
    return 0.5 * sum(pts[i][0] * pts[(i + 1) % len(pts)][1] - pts[(i + 1) % len(pts)][0] * pts[i][1] for i in range(len(pts)))


def fell(pts, laenge=0.05, schritt=0.05, seed=1, haengen=0.5):
    """Macht aus einem glatten Umriss einen zotteligen: setzt entlang der Kante Zacken nach aussen, die leicht nach unten haengen."""
    import random as _r
    rnd = _r.Random(seed)
    if flaecheninhalt(pts) < 0:
        pts = pts[::-1]
    out = []
    n = len(pts)
    rest = 0.0
    for i in range(n):
        (x0, z0), (x1, z1) = pts[i], pts[(i + 1) % n]
        dx, dz = x1 - x0, z1 - z0
        l = math.hypot(dx, dz) or 1e-9
        nx, nz = dz / l, -dx / l                              # Normale nach aussen (Umriss gegen den Uhrzeigersinn)
        pos = rest
        while pos < l:
            t = pos / l
            bx, bz = x0 + dx * t, z0 + dz * t
            out.append((bx, bz))
            k = laenge * rnd.uniform(0.55, 1.25)
            t2 = min(1.0, (pos + schritt * 0.5) / l)
            out.append((x0 + dx * t2 + nx * k, z0 + dz * t2 + nz * k - k * haengen))
            pos += schritt * rnd.uniform(0.8, 1.2)
        rest = pos - l
    return out


def linse(pts, w, teile=6):
    """Strich, der an beiden Enden spitz auslaeuft (Falten, Risse, Narben)."""
    if len(pts) == 2:
        (x0, z0), (x1, z1) = pts
        linie = [(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * i / 8) for i in range(9)]
    else:
        linie = glatt(pts, teile, geschlossen=False)
    n = len(linie)
    links, rechts = [], []
    for i, (x, z) in enumerate(linie):
        xa, za = linie[max(0, i - 1)]
        xb, zb = linie[min(n - 1, i + 1)]
        dx, dz = xb - xa, zb - za
        l = math.hypot(dx, dz) or 1e-9
        ww = w * math.sin(math.pi * i / (n - 1)) / 2
        links.append((x - dz / l * ww, z + dx / l * ww))
        rechts.append((x + dz / l * ww, z - dx / l * ww))
    return rechts + links[-2:0:-1]


def bogenpunkte(cx, cz, rx, w0, w1, n=10, rz=None):
    """Punkte auf einem Kreis- oder Ellipsenbogen (Winkel in Grad) – als Fuehrungslinie fuer band() und linse()."""
    rz = rx if rz is None else rz
    return [(cx + rx * math.cos(math.radians(w0 + (w1 - w0) * i / n)), cz + rz * math.sin(math.radians(w0 + (w1 - w0) * i / n))) for i in range(n + 1)]
