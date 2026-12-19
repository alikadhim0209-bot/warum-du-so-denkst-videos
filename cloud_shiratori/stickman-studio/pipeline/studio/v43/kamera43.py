"""Kamera Version 4.3. Braucht bpy.

Baut auf kamera42 auf (Bildrahmen nach echten Posen, Schrift-Regel). Neu: Beim Suchen einer Einstellung zaehlen ALLE
Figuren als moegliche Verdecker - auch die, die gar nicht im Mittelpunkt der Einstellung stehen, und nicht nur ihre
Koepfe, sondern auch ihre Koerper. (In 4.2 prueften die Einstellungen nur die Figuren der Einstellung untereinander;
im ersten 4.3-Probelauf verdeckte so Max, der vor dem Tisch stand, Lea in ihrer Nahaufnahme - gesehen.)
"""
import math

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from .. import camera
from ..v42 import kamera42

SENSOR = 36.0


def kreise(d, deps):
    """Kopf (Gesicht) und Koerper einer Figur als Kugeln: [(art, mitte, radius)]."""
    re = d.rig.evaluated_get(deps)
    mw = re.matrix_world
    tb = re.pose.bones["torso"]
    koerper = mw @ ((tb.head + tb.tail) * 0.5)
    R = d.S["R"]
    return [("kopf", d.kopf_welt(deps), R), ("koerper", koerper, R * 0.95)]


def _sammeln(darsteller, scene, frames):
    alt = scene.frame_current
    out = {}
    for f in frames:
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        out[f] = [(d.cid, art, p.copy(), r) for d in darsteller for art, p, r in kreise(d, deps)]
    scene.frame_set(alt)
    return out


def _verdeckt(kugeln, subjekte, loc, quat, lens, anteil=0.55, vordergrund=0.16, schuetzen=None):
    """Ist ein Gesicht (innerer Kreis 'anteil') einer Subjekt-Figur von einer naeheren Kugel (Kopf oder Koerper einer
    anderen Figur) verdeckt?"""
    k = lens / SENSOR
    pr = []
    for cid, art, p, r in kugeln:
        q = kamera42.projektion(p, loc, quat, lens)
        if q is None:
            if cid in subjekte and art == "kopf":
                return True                    # Subjekt hinter der Kamera
            continue
        pr.append((q[2], q[0] * 9 / 16, q[1], r / q[2] * k, cid, art))
    geschuetzt = set(subjekte) | set(schuetzen or ())
    for z, x, y, r, cid, art in pr:
        if art != "kopf" or cid not in geschuetzt:
            continue
        if cid not in subjekte and not (0.0 <= x <= 9 / 16 and 0.0 <= y <= 1.0):
            continue                                           # Gesicht ausserhalb des Bildes: egal
        for z2, x2, y2, r2, cid2, art2 in pr:
            if cid2 == cid or z2 >= z - 0.05:
                continue
            if math.hypot(x - x2, y - y2) < r2 + r * anteil:
                return True
    # Vordergrund: eine andere Figur steht so nah vor der Kamera, dass sie gross ins Bild ragt (gesehen im 4.3-Probelauf)
    z_subj = min((z for z, x, y, r, cid, art in pr if cid in subjekte and art == "kopf"), default=None)
    if z_subj is not None:
        for z2, x2, y2, r2, cid2, art2 in pr:
            if cid2 in subjekte or z2 >= z_subj - 0.10 or r2 < vordergrund:
                continue
            if -r2 < x2 < 9 / 16 + r2 and -r2 < y2 < 1 + r2:
                return True
    return False


def beste43(darsteller, alle, scene, frames, azimute, hoehen, lens, schriften=None, haende=False, schuetzen=None, **kw):
    """Wie kamera42.beste_totale, aber Verdeckung durch alle Figuren (Koepfe und Koerper).
    Gibt (az, elev, ziel, H, anteil, schrift_ok, verdeckte_bilder) zurueck."""
    frames = list(frames)
    pk = kamera42.punkte_ueber(darsteller, scene, frames, haende=haende, mit_figur=False)
    kug = _sammeln(alle, scene, frames)
    subj = {d.cid for d in darsteller}
    kandidaten = []
    for az in azimute:
        for el in hoehen:
            ziel, H = kamera42.rahmen_genau(pk, az, el, lens, **kw)
            loc, quat = camera.solve(ziel, H, az, el, 0.0, lens)
            ueber = sum(_verdeckt(kug[f], subj, loc, quat, lens, schuetzen=schuetzen) for f in frames)
            a = kamera42.anteil(pk, ziel, H, az, el, lens)["figuren"]
            ok = schriften is None or (kamera42.schrift_ok(schriften, ziel, H, az, el, lens)
                                       and kamera42.schrift_ok(schriften, ziel, H * 0.94, az, el, lens))
            kandidaten.append(((ueber > 0, ueber, not ok, -a), (az, el, ziel, H, a, ok, ueber)))
    kandidaten.sort(key=lambda k_: k_[0])
    return kandidaten[0][1]


def _kamera_verdeckt(scene, cam, subjekte, alle, frames, schuetzen=None):
    n = 0
    alt = scene.frame_current
    for f in frames:
        scene.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        mw = cam.evaluated_get(deps).matrix_world
        loc, quat = mw.translation.copy(), mw.to_quaternion()
        kug = [(d.cid, art, p, r) for d in alle for art, p, r in kreise(d, deps)]
        n += _verdeckt(kug, subjekte, loc, quat, cam.data.lens, schuetzen=schuetzen)
    scene.frame_set(alt)
    return n


def nah43(scene, cam, d, alle, schriften, keys, azimute, art="nah", elev=4.0, lens=55, rand=0.18, schuetzen=None):
    """Nah-/Halbnah-Einstellung einer Figur (kamera42.einstellung_frei) - probiert die Richtungen der Reihe nach und nimmt
    die erste, in der weder eine Schrift angeschnitten noch das Gesicht von einer anderen Figur verdeckt ist.
    Gibt (az, (daz, delev, schrift_ok), verdeckte_bilder) zurueck."""
    f0 = min(k[1] for k in keys)
    f1 = max(k[1] for k in keys)
    proben = list(range(f0, f1 + 1, 4)) + [f1]
    bestes = None
    for az in azimute:
        frei = kamera42.einstellung_frei(cam, [d], schriften, keys, az, art, elev=elev, lens=lens, rand=rand)
        ueber = _kamera_verdeckt(scene, cam, {d.cid}, alle, proben, schuetzen)
        wert = (ueber > 0, not frei[2], ueber)
        if bestes is None or wert < bestes[0]:
            bestes = (wert, az, frei, ueber)
        if ueber == 0 and frei[2]:
            break
    _, az, frei, ueber = bestes
    kamera42.einstellung_frei(cam, [d], schriften, keys, az, art, elev=elev, lens=lens, rand=rand)
    return az, frei, ueber


def verdeckt_im_film(scene, cam, subjekte_je_einstellung, alle, schnitte, f0, f1, schritt=2):
    """Fuer den Bericht: je Einstellung die Bilder, in denen ein Gesicht der Hauptfiguren der Einstellung verdeckt ist."""
    grenzen = [f0] + sorted(schnitte) + [f1 + 1]
    erg = []
    for i in range(len(grenzen) - 1):
        a, b = grenzen[i], grenzen[i + 1] - 1
        subj = subjekte_je_einstellung[i]
        bilder = [f for f in range(a, b + 1, schritt) if _kamera_verdeckt(scene, cam, subj, alle, [f])]
        erg.append({"von": a, "bis": b, "subjekte": sorted(subj), "verdeckt": bilder})
    return erg
