"""kamera.py - freie Kamerafahrten durch die Welt. Braucht bpy.

Eine Fahrt ist eine Liste von Stationen: (bild, ort, ziel[, lens[, rollen]]).
    ort = Standort der Kamera (Welt), ziel = Punkt, auf den sie schaut.
Zwischen den Stationen laeuft die Kamera auf einer weichen Kurve (Hermite/Catmull-Rom mit echten Zeitabstaenden),
beschleunigt am Anfang und bremst am Ende (ruhe=True). Jedes Bild bekommt einen eigenen Schluessel -> kein
Ueberschwingen durch Blender-Kurven, gleiches Ergebnis bei jedem Lauf.

    from studio.cine import kamera as k
    k.fahrt(ctx, [(1, (-1.4, -3.6, 1.8), (0, 1.5, 1.1), 33), (110, (0, 1.3, 1.5), (0, 2.5, 1.3), 40)])

Mehrere Teile mit hartem Schnitt: k.film_kamera(ctx, [teil_a, teil_b])  (jeder Teil ist eine Stationsliste;
der Schnitt liegt beim ersten Bild des Teils).

Bausteine (geben Stationen zurueck, frei kombinierbar): dolly, seitfahrt, kreis, ueber_schulter, blick_von,
mitfliegen (folgt einem beliebigen bewegten Punkt je Bild).
"""
import math
import random

import bpy
from mathutils import Matrix, Vector

from ..bl_utils import ensure_action, fcurves_of

SENSOR = 36.0


def _n(st):
    """Station auf (bild, ort, ziel, lens, rollen) bringen."""
    b, o, z = st[0], Vector(st[1]), Vector(st[2])
    lens = float(st[3]) if len(st) > 3 else 35.0
    roll = float(st[4]) if len(st) > 4 else 0.0
    return (float(b), o, z, lens, roll)


def _werte(s):
    return [*s[1], *s[2], s[3], s[4]]


def _tangenten(ST, ruhe):
    V = [_werte(s) for s in ST]
    m = []
    for i in range(len(ST)):
        if len(ST) == 1:
            m.append([0.0] * len(V[0]))
            continue
        a, b = max(0, i - 1), min(len(ST) - 1, i + 1)
        dt = ST[b][0] - ST[a][0]
        t = [(V[b][k] - V[a][k]) / dt for k in range(len(V[0]))]
        if (i == 0 and ruhe[0]) or (i == len(ST) - 1 and ruhe[1]):
            t = [0.0] * len(t)
        elif 0 < i < len(ST) - 1:          # kein Ueberschiessen: an Umkehr-/Haltepunkten Steigung 0
            for k in range(len(t)):
                d0, d1 = V[i][k] - V[i - 1][k], V[i + 1][k] - V[i][k]
                if d0 * d1 <= 0:
                    t[k] = 0.0
        m.append(t)
    return V, m


def probe(stationen, ruhe=(True, True)):
    """Funktion f(bild) -> (ort, ziel, lens, rollen) fuer eine Stationsliste."""
    ST = sorted((_n(s) for s in stationen), key=lambda s: s[0])
    V, m = _tangenten(ST, ruhe)

    def f(b):
        if b <= ST[0][0]:
            w = V[0]
        elif b >= ST[-1][0]:
            w = V[-1]
        else:
            i = next(j for j in range(len(ST) - 1) if ST[j][0] <= b <= ST[j + 1][0])
            h = ST[i + 1][0] - ST[i][0]
            t = (b - ST[i][0]) / h
            t2, t3 = t * t, t * t * t
            c = (2 * t3 - 3 * t2 + 1, (t3 - 2 * t2 + t) * h, -2 * t3 + 3 * t2, (t3 - t2) * h)
            w = [c[0] * V[i][k] + c[1] * m[i][k] + c[2] * V[i + 1][k] + c[3] * m[i + 1][k] for k in range(len(V[0]))]
        return Vector(w[0:3]), Vector(w[3:6]), w[6], w[7]

    return f


def _wackeln(f, staerke, seed):
    if staerke <= 0:
        return Vector((0, 0, 0)), 0.0
    r = random.Random(seed)
    ph = [r.uniform(0, 6.28) for _ in range(4)]
    v = Vector((math.sin(f * 0.71 + ph[0]) * 0.6 + math.sin(f * 1.13 + ph[1]) * 0.4,
                math.sin(f * 0.83 + ph[2]) * 0.6 + math.sin(f * 1.31 + ph[0]) * 0.4,
                math.sin(f * 0.97 + ph[3]) * 0.6 + math.sin(f * 0.53 + ph[1]) * 0.4))
    return v * staerke, math.sin(f * 0.9 + ph[2]) * staerke * 8.0


def setze(cam, f, ort, ziel, lens=35.0, rollen=0.0, blende=None, schaerfe=True):
    """Ein Kamerabild setzen (Schluessel)."""
    ort, ziel = Vector(ort), Vector(ziel)
    q = (ziel - ort).to_track_quat("-Z", "Y")
    if rollen:
        q = q @ Matrix.Rotation(math.radians(rollen), 4, "Z").to_quaternion()
    if cam.rotation_quaternion.dot(q) < 0:
        q.negate()
    cam.location, cam.rotation_quaternion, cam.data.lens = ort, q, lens
    d = (ziel - ort).length
    cam.data.dof.use_dof = schaerfe
    cam.data.dof.focus_distance = max(0.2, d - 0.18)
    vh = d * SENSOR / lens
    cam.data.dof.aperture_fstop = blende or (22.0 if vh < 0.8 else 14.0 if vh < 1.3 else 9.0 if vh < 2.0 else 8.0)
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_quaternion", frame=f)
    cam.data.keyframe_insert("lens", frame=f)
    cam.data.dof.keyframe_insert("focus_distance", frame=f)
    cam.data.dof.keyframe_insert("aperture_fstop", frame=f)


def _azimut(ort, ziel):
    v = Vector(ort) - Vector(ziel)
    return math.degrees(math.atan2(v.x, -v.y))


def film_kamera(ctx, teile, ruhe=(True, True), wackel=None, blende=None, schaerfe=True):
    """teile: Liste von Stationslisten (oder von dicts {stationen, ruhe}). Zwischen den Teilen harter Schnitt.
    wackel: Liste (bild_von, bild_bis, staerke_in_m) - weich ein- und ausklingend.
    ctx braucht: cam, n, schnitte, kamera_richtung (film.Ctx)."""
    cam, n = ctx.cam, ctx.n
    ensure_action(cam, "ACT_kamera")
    ensure_action(cam.data, "ACT_kamera_optik")
    T = []
    for t in teile:
        d = t if isinstance(t, dict) else {"stationen": t}
        T.append((min(s[0] for s in d["stationen"]), d))
    T.sort(key=lambda x: x[0])
    for i, (ab, d) in enumerate(T):
        start = 1 if i == 0 else int(ab)
        bis = int(T[i + 1][0]) - 1 if i + 1 < len(T) else n
        fn = probe(d["stationen"], d.get("ruhe", ruhe))
        for f in range(start, bis + 1):
            o, z, lens, roll = fn(f)
            for (a, b, s) in (wackel or []):
                if a <= f <= b:
                    huelle = min(1.0, (f - a + 1) / 4.0, (b - f + 1) / 6.0)
                    dv, dr = _wackeln(f, s * huelle, a)
                    z, o, roll = z + dv, o + dv * 0.35, roll + dr
            setze(cam, f, o, z, lens, roll, blende, schaerfe)
    for idb in (cam, cam.data):
        for fc in fcurves_of(idb):
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.update()
    for ab, _ in T[1:]:
        ctx.schnitte.append(int(ab))
    erste = probe(T[0][1]["stationen"])(1)
    ctx.kamera_richtung = _azimut(erste[0], erste[1])
    return ctx


def fahrt(ctx, stationen, **kw):
    return film_kamera(ctx, [stationen], **kw)


# ------------------------------------------------------------------ Bausteine
def dolly(f0, f1, ziel, abstand0, abstand1, richtung=0.0, neigung=5.0, lens=35.0):
    """Heran (abstand1 < abstand0) oder weg. richtung 0 = von vorn (-Y), 90 = von +X."""
    return [(f0, blick_von(ziel, abstand0, richtung, neigung), ziel, lens),
            (f1, blick_von(ziel, abstand1, richtung, neigung), ziel, lens)]


def blick_von(ziel, abstand, richtung=0.0, neigung=5.0):
    """Standort in 'abstand' vom Ziel."""
    a, e = math.radians(richtung), math.radians(neigung)
    return Vector(ziel) + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * abstand


def seitfahrt(f0, f1, ort, ziel, weg, lens=35.0, ziel_weg=None):
    """Parallel verschieben: Standort um 'weg', Blickziel um 'ziel_weg' (Standard: gleich)."""
    w = Vector(weg)
    zw = w if ziel_weg is None else Vector(ziel_weg)
    return [(f0, Vector(ort), Vector(ziel), lens), (f1, Vector(ort) + w, Vector(ziel) + zw, lens)]


def kreis(f0, f1, ziel, abstand, richtung0, richtung1, neigung0=6.0, neigung1=None, lens=35.0, schritte=6):
    """Umkreisen (Orbit). Flache 2D-Koepfe: nicht weiter als etwa 60 Grad von der Blickrichtung der Figur weg."""
    n1 = neigung0 if neigung1 is None else neigung1
    out = []
    for i in range(schritte + 1):
        t = i / schritte
        out.append((round(f0 + (f1 - f0) * t),
                    blick_von(ziel, abstand, richtung0 + (richtung1 - richtung0) * t, neigung0 + (n1 - neigung0) * t),
                    Vector(ziel), lens))
    return out


def ueber_schulter(vorn_kopf, hinten_kopf, abstand=0.9, seite=0.38, hoehe=0.12):
    """(ort, ziel) fuer eine Over-the-Shoulder-Einstellung: Kamera hinter 'vorn_kopf', Blick auf 'hinten_kopf'.
    seite > 0: rechts vorbei (aus Kamerasicht), < 0: links."""
    v, h = Vector(vorn_kopf), Vector(hinten_kopf)
    d = (v - h)
    d.z = 0
    d.normalize()
    quer = Vector((-d.y, d.x, 0.0))
    ort = v + d * abstand + quer * seite + Vector((0, 0, hoehe))
    return ort, h.copy()


def mitfliegen(f0, f1, punkt_fn, versatz_fn, ziel_fn=None, lens=35.0, schritt=1):
    """Stationen, die einem bewegten Punkt folgen: punkt_fn(bild) -> Welt, versatz_fn(bild) -> Kameraversatz,
    ziel_fn(bild) -> Zielversatz. lens darf eine Funktion sein."""
    out = []
    for f in range(f0, f1 + 1, schritt):
        p = Vector(punkt_fn(f))
        z = p + (Vector(ziel_fn(f)) if ziel_fn else Vector((0, 0, 0)))
        out.append((f, p + Vector(versatz_fn(f)), z, lens(f) if callable(lens) else lens))
    if out[-1][0] != f1:
        p = Vector(punkt_fn(f1))
        out.append((f1, p + Vector(versatz_fn(f1)), p + (Vector(ziel_fn(f1)) if ziel_fn else Vector((0, 0, 0))),
                    lens(f1) if callable(lens) else lens))
    return out


def stand(cam, scene, f):
    """Kameralage in Bild f als (ort, ziel_in_3m, lens) - zum Fortsetzen einer Fahrt in der naechsten Einstellung."""
    scene.frame_set(int(f))
    o = cam.matrix_world.translation.copy()
    v = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
    return tuple(o), tuple(o + v * 3.0), cam.data.lens
