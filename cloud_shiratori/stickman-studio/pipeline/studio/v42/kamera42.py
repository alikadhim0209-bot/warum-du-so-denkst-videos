"""Kamera Version 4.2. Braucht bpy.

Gemessen in 4.1: In der Totale mit allen vier Figuren nahmen die Figuren nur 26-27 % der Bildhoehe ein, darunter lagen
34-35 % leerer Gehweg (rahmen() aus kamera41 setzte die Bildmitte nach der Figurenhoehe, nicht nach den Fuessen).

In 4.2 rechnet rahmen_genau() die Einstellung aus den ECHTEN Posen der Figuren (nach dem Backen, Bild fuer Bild):
Kopf mit Haaren und beide Fuesse jeder Figur muessen hinein. Die Kamera wird so eng wie moeglich gesetzt, die Fuesse
der vordersten Figur liegen knapp ueber dem unteren Bildrand (Rand 'unten'), der Platz darueber zeigt Fassade und
Schilder statt leeren Gehwegs. Die Rechnung ist eine reine Projektion (wie die Blender-Kamera mit 36-mm-Sensor im
Hochformat), sie wiederholt sich, bis Rand und Groesse passen.
"""
import math

import bpy
from mathutils import Vector

from .. import camera

SENSOR = 36.0


def figurpunkte(d, deps, kopf_rand=1.35, haende=False):
    """Weltpunkte einer Figur fuer den Bildrahmen: Kopfmitte (mit Radius), die Fuesse am Boden, auf Wunsch die Haende
    (fuer Einstellungen, in denen Arme hochgerissen werden)."""
    re = d.rig.evaluated_get(deps)
    mw = re.matrix_world
    kopf = d.kopf_welt(deps)
    R = d.S["R"]
    pkt = [("kopf", kopf, R * d.S.get("kopf_sx", 1.0) * 1.12, R * kopf_rand)]
    gz = d.z0
    for s in "LR":
        for teil in ("head", "tail"):
            p = mw @ getattr(re.pose.bones[f"foot.{s}"], teil)
            pkt.append(("fuss", Vector((p.x, p.y, max(gz, p.z - 0.045))), 0.035, 0.0))
        if haende:
            pkt.append(("hand", mw @ re.pose.bones[f"hand.{s}"].tail, 0.06, 0.06))
    return pkt


def projektion(p, loc, quat, lens, aspekt=9 / 16):
    v = p - loc
    rechts, oben, hinten = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0)), quat @ Vector((0, 0, 1))
    z = -v.dot(hinten)
    if z <= 1e-4:
        return None
    k = lens / SENSOR
    return 0.5 + v.dot(rechts) / z * k / aspekt, 0.5 + v.dot(oben) / z * k, z


def _grenzen(punkte, loc, quat, lens):
    xs, ys = [], []
    for art, p, rx, rz in punkte:
        pr = projektion(p, loc, quat, lens)
        if pr is None:
            return None
        k = lens / SENSOR
        dx, dz = rx / pr[2] * k / (9 / 16), rz / pr[2] * k
        xs += [pr[0] - dx, pr[0] + dx]
        ys += [pr[1] - (0.0 if art == "fuss" else dz), pr[1] + dz]
    return min(xs), max(xs), min(ys), max(ys)


def rahmen_genau(punkte, az, elev, lens, unten=0.045, oben=0.05, seite=0.06, mitte_x=0.5):
    """Zielpunkt und sichtbare Hoehe, mit denen alle Punkte (Liste aus figurpunkte) ins Hochformat passen.
    Die tiefste Stelle (Fuesse) liegt genau auf dem Rand 'unten'; seitlich mindestens 'seite' Rand; oben mindestens
    'oben'. mitte_x verschiebt die Gruppe waagrecht (0,5 = mittig)."""
    alle = [p for _, p, _, _ in punkte]
    ziel = sum(alle, Vector((0, 0, 0))) / len(alle)
    zmin, zmax = min(p.z for p in alle), max(p.z for p in alle)
    H = max(1.0, (zmax - zmin) * 1.8)
    ziel.z = (zmin + zmax) / 2
    for _ in range(60):
        loc, quat = camera.solve(ziel, H, az, elev, 0.0, lens)
        g = _grenzen(punkte, loc, quat, lens)
        if g is None:
            H *= 1.5
            continue
        x0, x1, y0, y1 = g
        s = max((x1 - x0) / (1 - 2 * seite), (y1 - y0) / (1 - unten - oben))
        rechts, hoch = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0))
        W = H * 9 / 16
        ziel += rechts * (((x0 + x1) / 2 - mitte_x) * W) + hoch * ((y0 - unten) * H)
        H *= 0.35 + 0.65 * s
        if abs(s - 1) < 0.002 and abs((x0 + x1) / 2 - mitte_x) < 0.002 and abs(y0 - unten) < 0.002:
            break
    return ziel, H


def punkte_ueber(darsteller, scene, frames, haende=False, mit_figur=False):
    """figurpunkte aller Darsteller ueber mehrere Bilder (fuer Einstellungen, in denen sich Figuren bewegen)."""
    pk = []
    alt = scene.frame_current
    for f in frames:
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        for d in darsteller:
            for e in figurpunkte(d, deps, haende=haende):
                pk.append(e + ((d.cid, f),) if mit_figur else e)
    scene.frame_set(alt)
    return pk


def ueberdeckte_bilder(punkte, ziel, H, az, elev, lens, anteil=0.55):
    """Zahl der Bilder, in denen der Kopf einer naeheren Figur das Gesicht (innerer Kreis 'anteil' des Kopfes) einer
    ferneren Figur ueberdeckt (0 = alle Gesichter frei). punkte: aus punkte_ueber(..., mit_figur=True)."""
    loc, quat = camera.solve(ziel, H, az, elev, 0.0, lens)
    k = lens / SENSOR
    koepfe = {}
    for art, p, rx, rz, (cid, f) in punkte:
        if art != "kopf":
            continue
        pr = projektion(p, loc, quat, lens)
        if pr is None:
            return 10 ** 6
        koepfe.setdefault(f, []).append((pr[2], pr[0] * 9 / 16, pr[1], rx / pr[2] * k, cid))
    n = 0
    for f, ks in koepfe.items():
        ks.sort()
        n += any(math.hypot(xa - xb, ya - yb) < ra + rb * anteil
                 for i, (za, xa, ya, ra, _) in enumerate(ks) for zb, xb, yb, rb, _ in ks[i + 1:])
    return n


def gesichter_frei(punkte, ziel, H, az, elev, lens, anteil=0.55):
    return ueberdeckte_bilder(punkte, ziel, H, az, elev, lens, anteil) == 0


def beste_totale(darsteller, scene, frames, azimute, hoehen, lens, schriften=None, zusatz=(), **kw):
    """Probiert Kamerarichtungen und -hoehen aus und nimmt die, in der die Figuren am groessten sind, ohne dass ein
    Kopf ein Gesicht verdeckt und (wenn 'schriften' angegeben) ohne dass eine Schrift am Bildrand angeschnitten ist.
    Gibt (az, elev, ziel, H, anteil, schrift_ok, ueberdeckte_bilder) zurueck. Rangfolge: erst Gesichter frei, dann
    Schrift frei, dann moeglichst grosse Figuren."""
    haende = kw.pop("haende", False)
    pk = punkte_ueber(darsteller, scene, frames, haende=haende, mit_figur=True)
    for ds, fr in zusatz:                                # Figuren, die erst spaeter ganz im Bild sein muessen
        pk += punkte_ueber(ds, scene, fr, haende=haende, mit_figur=True)
    roh = [e[:4] for e in pk]
    kandidaten = []
    for az in azimute:
        for el in hoehen:
            ziel, H = rahmen_genau(roh, az, el, lens, **kw)
            ueber = ueberdeckte_bilder(pk, ziel, H, az, el, lens)
            a = anteil(roh, ziel, H, az, el, lens)["figuren"]
            ok = schriften is None or (schrift_ok(schriften, ziel, H, az, el, lens) and schrift_ok(schriften, ziel, H * 0.98, az, el, lens))
            # Rangfolge: Gesichter frei vor Schrift frei vor Groesse
            kandidaten.append(((ueber > 0, ueber, not ok, -a), (az, el, ziel, H, a, ok, ueber)))
    kandidaten.sort(key=lambda k_: k_[0])
    return kandidaten[0][1]


# --------------------------------------------------------------------------- Schriften im Bild
def schrift_ecken(scene):
    """Vorderseite jeder geprueften Schrift (strasse42) als vier Weltpunkte."""
    out = []
    for ob in scene.objects:
        if ob.get("v42_schild") is None:
            continue
        bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
        x0, x1 = min(p.x for p in bb), max(p.x for p in bb)
        z0, z1 = min(p.z for p in bb), max(p.z for p in bb)
        y0 = min(p.y for p in bb)
        out.append((ob.name, [Vector((x, y0, z)) for x in (x0, x1) for z in (z0, z1)]))
    return out


def schrift_ok(ecken, ziel, H, az, elev, lens, rand=0.004):
    """True, wenn jede Schrift ganz im Bild oder ganz ausserhalb liegt (keine am Bildrand angeschnitten)."""
    loc, quat = camera.solve(ziel, H, az, elev, 0.0, lens)
    for _, pts in ecken:
        pr = [projektion(p, loc, quat, lens) for p in pts]
        if all(p is None for p in pr):
            continue
        if any(p is None for p in pr):
            return False
        xs, ys = [p[0] for p in pr], [p[1] for p in pr]
        if all(rand <= x <= 1 - rand and rand <= y <= 1 - rand for x, y in zip(xs, ys)):
            continue
        if max(xs) < 0 or min(xs) > 1 or max(ys) < 0 or min(ys) > 1:
            continue
        return False
    return True


VARIANTEN = [(0, 0), (5, 0), (-5, 0), (0, 4), (10, 0), (-10, 0), (0, 8), (5, 4), (-5, 4), (15, 0), (-15, 0), (10, 6),
             (-10, 6), (0, 12), (15, 8), (-15, 8), (0, -3), (20, 4), (-20, 4)]


def einstellung_frei(cam, darsteller, schriften, keys, az, art="halbnah", elev=4.0, lens=40, rand=0.10, varianten=VARIANTEN):
    """Wie kamera41.einstellung, aber so leicht gedreht/geneigt wie noetig, dass keine Schrift angeschnitten ist.
    keys: Liste (bild_fuer_positionen, bild_fuer_schluessel, zoom). Gibt (daz, delev, ok) zurueck."""
    from ..v41 import kamera41
    for daz, dev in varianten:
        rahmen = []
        for f_pos, f_key, zoom in keys:
            ziel, h = kamera41.rahmen(darsteller, f_pos, az + daz, art, rand, elev + dev)
            rahmen.append((ziel, h * zoom))
        if all(schrift_ok(schriften, Vector(z), h, az + daz, elev + dev, lens) for z, h in rahmen):
            for (f_pos, f_key, zoom), (z, h) in zip(keys, rahmen):
                camera.set_shot(cam, z, h, az + daz, elev + dev, 0.0, lens, frame=f_key)
            return daz, dev, True
    for f_pos, f_key, zoom in keys:
        kamera41.einstellung(cam, darsteller, f_pos, az, art, elev=elev, lens=lens, rand=rand, zoom=zoom, frame=f_key)
    return 0, 0, False


def total(cam, darsteller, scene, frames, az, elev, lens, frame, **kw):
    """Totale/Halbtotale nach den echten Posen: setzt die Kamera auf Bild 'frame'. Gibt (ziel, H) zurueck."""
    pk = punkte_ueber(darsteller, scene, frames)
    ziel, H = rahmen_genau(pk, az, elev, lens, **kw)
    camera.set_shot(cam, ziel, H, az, elev, 0.0, lens, frame=frame)
    return ziel, H


def anteil(punkte, ziel, H, az, elev, lens):
    """Gemessene Bildanteile einer Einstellung: Figurenhoehe, Boden unten, Luft oben (je 0..1)."""
    loc, quat = camera.solve(ziel, H, az, elev, 0.0, lens)
    x0, x1, y0, y1 = _grenzen(punkte, loc, quat, lens)
    return {"figuren": round(y1 - y0, 3), "boden_unten": round(y0, 3), "luft_oben": round(1 - y1, 3), "breite": round(x1 - x0, 3)}
