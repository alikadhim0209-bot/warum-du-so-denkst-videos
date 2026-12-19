"""Gesichtsschutz Version 4.5: Haende und Gegenstaende vor Gesichtern erkennen, bewerten, korrigieren. Braucht bpy.

Zwei Stufen:
1. Vorfilter (Geometrie, jedes 2. Bild): Liegt eine Hand (eigene oder fremde) oder ein Gegenstand (Stock, Strauss,
   Brezel ...) im Bild ueber einem Kopf und naeher an der Kamera? Nur diese Bilder werden weiter untersucht.
2. BILDWIRKUNG (gerendert): Der Kopf-Ausschnitt wird zweimal gerendert - so wie er ist, und mit ausgeblendeten Haenden
   und Gegenstaenden. Der Unterschied Pixel fuer Pixel zeigt, was wirklich verdeckt ist: Anteil der Augenflaeche, der
   Mundflaeche (Rechtecke der gerade sichtbaren Augen- und Mundzeichnung) und des ganzen Kopfes. Das beruecksichtigt
   Handform, Handgroesse, Umrisse, Schatten und die Lage des Gesichts auf dem Kopf - nicht nur Abstaende.
Erlaubt ist, was eine Geste ausdruecklich anmeldet (z.B. 'psst': Finger vor dem Mund; Hand an der Wange).
Korrektur: Die Hand, die verdeckt (oder die den Gegenstand haelt), wird im Bild vom Gesicht weggeschoben (weich ueber
die Dauer der Verdeckung). Danach wird NEU GERENDERT und gemessen; die Korrektur bleibt nur, wenn die verdeckte Flaeche
kleiner geworden ist, sonst wird sie zurueckgenommen.
"""
import math
import tempfile
from pathlib import Path

import bpy
import numpy as np
from mathutils import Vector

from ..bl_utils import fcurves_of
from ..v42 import kamera42
from . import motion45

GRENZE = {"augen": 0.12, "mund": 0.20, "kopf": 0.30}
ASP = 9.0 / 16.0


def _kam(scene, cam):
    mw = cam.matrix_world
    return mw.translation.copy(), mw.to_quaternion(), cam.data.lens


def _kopf_im_bild(d, loc, quat, lens):
    rig = d.rig
    pb = rig.pose.bones
    c = rig.matrix_world @ pb["kopf_form"].head
    pr = kamera42.projektion(c, loc, quat, lens)
    if pr is None:
        return None
    r = d.S["R"] / pr[2] * lens / 36.0            # Radius in Bildhoehen
    if not (-r < pr[0] * ASP < ASP + r and -r < pr[1] < 1 + r):
        return None
    anker = bpy.data.objects.get(f"FC_{d.cid}_anker")
    if anker is not None and anker.scale.x < 0.5:
        return None                                # Gesicht abgewandt (nicht gezeichnet)
    return {"c": c, "x": pr[0], "y": pr[1], "z": pr[2], "r": r}


def _hand_welt(o, side):
    pb = o.rig.pose.bones[f"hand.{side}"]
    m = o.rig.matrix_world @ pb.matrix
    return m.translation + (m.to_3x3() @ Vector((0.0, 1.0, 0.0))).normalized() * o.rig.get("v41_hand_groesse", 0.03) * 1.3


def vorfilter(scene, cam, darsteller, requisiten, f0, f1, schritt=2, sichtbar=None):
    """Gibt {(cid, bild): [(art, besitzer_cid, seite, name)]} - wer koennte in diesem Bild welches Gesicht verdecken."""
    treffer = {}
    for f in range(f0, f1 + 1, schritt):
        scene.frame_set(f)
        loc, quat, lens = _kam(scene, cam)
        koepfe = {}
        for d in darsteller:
            if sichtbar and not sichtbar(d, f):
                continue
            k = _kopf_im_bild(d, loc, quat, lens)
            if k:
                koepfe[d.cid] = k
        if not koepfe:
            continue
        dinge = []
        for o in darsteller:
            if sichtbar and not sichtbar(o, f):
                continue
            hg = o.rig.get("v41_hand_groesse", 0.03)
            for side in "LR":
                p = _hand_welt(o, side)
                pr = kamera42.projektion(p, loc, quat, lens)
                if pr is not None:
                    dinge.append(("hand", o.cid, side, f"Hand {side} von {o.cid}", pr, hg * 2.6 / pr[2] * lens / 36.0))
        for r in requisiten:
            ob = r.ob
            if ob.hide_render:
                continue
            ecken = [kamera42.projektion(ob.matrix_world @ Vector(c), loc, quat, lens) for c in ob.bound_box]
            if any(e is None for e in ecken):
                continue
            halter = r.halter_bei(f)
            wer = halter[1].cid if halter and halter[1] is not None else None      # Eintrag: (bild, darsteller, seite, uebergang)
            seite = halter[2] if wer else None
            x0, x1 = min(e[0] for e in ecken), max(e[0] for e in ecken)
            y0, y1 = min(e[1] for e in ecken), max(e[1] for e in ecken)
            z = min(e[2] for e in ecken)
            dinge.append(("ding", wer, seite, ob.name, ((x0 + x1) / 2, (y0 + y1) / 2, z), (x0, x1, y0, y1)))
        for cid, k in koepfe.items():
            for art, wer, seite, name, pr, gr in dinge:
                if pr[2] > k["z"] + 0.12:
                    continue                                    # hinter dem Kopf
                if art == "hand":
                    nah = math.hypot((pr[0] - k["x"]) * ASP, pr[1] - k["y"]) < k["r"] * 0.92 + gr
                else:
                    x0, x1, y0, y1 = gr
                    nah = (x0 - k["x"]) * ASP < k["r"] * 0.9 and (x1 - k["x"]) * ASP > -k["r"] * 0.9 and y0 - k["y"] < k["r"] * 0.9 and y1 - k["y"] > -k["r"] * 0.9
                if nah:
                    treffer.setdefault((cid, f), []).append((art, wer, seite, name))
    return treffer


class Blende:
    """Blendet alle Haende und Gegenstaende fuer ein Vergleichsbild aus und stellt sie wieder her."""

    def __init__(self, darsteller, requisiten):
        self.ds, self.rs = darsteller, requisiten
        self.fcs, self.dinge, self.formen = [], [], []

    def aus(self):
        for d in self.ds:
            for fc in fcurves_of(d.rig):
                if fc.data_path.endswith('["form"]') and "hand." in fc.data_path:
                    self.fcs.append((fc, fc.mute))
                    fc.mute = True
            for side in "LR":
                pb = d.rig.pose.bones[f"hand.{side}"]
                self.formen.append((pb, pb.get("form", 0)))        # auch Haende OHNE Formkurve bekommen ihren Wert zurueck
                pb["form"] = 99
            d.rig.update_tag()
        for r in self.rs:
            ob = r.ob
            drv = ob.animation_data.drivers.find("hide_render") if ob.animation_data else None
            self.dinge.append((ob, ob.hide_render, drv, drv.mute if drv else None))
            if drv:
                drv.mute = True
            ob.hide_render = True
        bpy.context.view_layer.update()

    def an(self):
        for fc, alt in self.fcs:
            fc.mute = alt
        for ob, alt, drv, mute in self.dinge:
            if drv:
                drv.mute = mute
            ob.hide_render = alt
        for pb, alt in self.formen:
            pb["form"] = alt
        self.fcs, self.dinge, self.formen = [], [], []
        for d in self.ds:
            d.rig.update_tag()
        bpy.context.view_layer.update()


def _rendern(scene, pfad):
    scene.render.filepath = str(pfad)
    bpy.ops.render.render(write_still=True)
    img = bpy.data.images.load(str(pfad), check_existing=False)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    bpy.data.images.remove(img)
    return px.reshape(h, w, 4)[:, :, :3]


def _teile_boxen(cid, loc, quat, lens):
    """Rechtecke (Bildanteile) der gerade sichtbaren Augen- und Mundzeichnung."""
    deps = bpy.context.evaluated_depsgraph_get()
    out = {}
    for ob in bpy.data.objects:
        n = ob.name
        if not n.startswith(f"FC_{cid}_"):
            continue
        art = "augen" if "_augen_" in n or "_pupillen_" in n else "mund" if "_mund_" in n else None
        if art is None:
            continue
        oe = ob.evaluated_get(deps)
        if oe.hide_render:
            continue
        ecken = [kamera42.projektion(oe.matrix_world @ Vector(c), loc, quat, lens) for c in ob.bound_box]
        if any(e is None for e in ecken):
            continue
        b = (min(e[0] for e in ecken), max(e[0] for e in ecken), min(e[1] for e in ecken), max(e[1] for e in ecken))
        a = out.get(art)
        out[art] = b if a is None else (min(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), max(a[3], b[3]))
    return out


def bildwirkung(scene, cam, d, f, blende, ordner, prozent=50):
    """Rendert den Kopf-Ausschnitt mit und ohne Haende/Gegenstaende. Gibt {'augen', 'mund', 'kopf'} als Anteil 0..1
    (verdeckte Flaeche) oder None, wenn der Kopf nicht im Bild ist."""
    scene.frame_set(f)
    loc, quat, lens = _kam(scene, cam)
    k = _kopf_im_bild(d, loc, quat, lens)
    if k is None:
        return None
    r = scene.render
    alt = (r.use_border, r.use_crop_to_border, r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y, r.resolution_percentage, r.filepath)
    rx, ry = k["r"] * 1.25 / ASP, k["r"] * 1.25
    bx0, bx1 = max(0.0, k["x"] - rx), min(1.0, k["x"] + rx)
    by0, by1 = max(0.0, k["y"] - ry), min(1.0, k["y"] + ry)
    if bx1 - bx0 < 0.02 or by1 - by0 < 0.02:
        return None
    boxen = _teile_boxen(d.cid, loc, quat, lens)
    r.use_border, r.use_crop_to_border = True, True
    r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = bx0, bx1, by0, by1
    r.resolution_percentage = prozent
    try:
        a = _rendern(scene, Path(ordner) / "schutz_a.png")
        blende.aus()
        b = _rendern(scene, Path(ordner) / "schutz_b.png")
    finally:
        blende.an()
        (r.use_border, r.use_crop_to_border, r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y, r.resolution_percentage, r.filepath) = alt
    if a.shape != b.shape:
        return None
    anders = np.abs(a - b).sum(axis=2) > 0.10
    h, w = anders.shape
    yy, xx = np.mgrid[0:h, 0:w]
    X = bx0 + (xx + 0.5) / w * (bx1 - bx0)
    Y = by0 + (yy + 0.5) / h * (by1 - by0)
    kreis = ((X - k["x"]) * ASP) ** 2 + (Y - k["y"]) ** 2 <= (k["r"] * 0.97) ** 2
    erg = {"kopf": float(anders[kreis].mean()) if kreis.any() else 0.0}
    for art in ("augen", "mund"):
        bx = boxen.get(art)
        if bx is None:
            erg[art] = 0.0
            continue
        m = (X >= bx[0]) & (X <= bx[1]) & (Y >= bx[2]) & (Y <= bx[3]) & kreis
        erg[art] = float(anders[m].mean()) if m.any() else 0.0
    return {k_: round(v, 3) for k_, v in erg.items()}


def _erlaubt(d, f):
    out = set()
    for a, b, was in getattr(d, "gesicht_erlaubt", []):
        if a - 2 <= f <= b + 2:
            out |= set(was)
    return out


def pruefen(scene, cam, darsteller, requisiten, f0, f1, sichtbar=None, ordner=None, je=3, treffer=None):
    """Vorfilter + Bildwirkung. Gibt Liste von Befunden {figur, bild, augen, mund, kopf, durch, erlaubt, verstoss}."""
    ordner = ordner or tempfile.gettempdir()
    treffer = treffer if treffer is not None else vorfilter(scene, cam, darsteller, requisiten, f0, f1, sichtbar=sichtbar)
    D = {d.cid: d for d in darsteller}
    blende = Blende(darsteller, requisiten)
    befunde, letzter = [], {}
    for (cid, f) in sorted(treffer, key=lambda t: (t[0], t[1])):
        if cid in letzter and f - letzter[cid] < je * 2 and (cid, f + 2) in treffer:
            continue
        letzter[cid] = f
        w = bildwirkung(scene, cam, D[cid], f, blende, ordner)
        if w is None:
            continue
        erl = _erlaubt(D[cid], f)
        verstoss = [t for t in ("augen", "mund", "kopf") if w[t] > GRENZE[t] and t not in erl and not (t == "kopf" and "kopf" in erl)]
        befunde.append({"figur": cid, "bild": f, **w, "durch": treffer[(cid, f)], "erlaubt": sorted(erl), "verstoss": verstoss})
    return befunde


def _gruppen(befunde):
    """Aufeinanderfolgende Verstoesse derselben Figur zu Abschnitten zusammenfassen."""
    out = []
    for b in sorted([b for b in befunde if b["verstoss"]], key=lambda b: (b["figur"], b["bild"])):
        if out and out[-1]["figur"] == b["figur"] and b["bild"] - out[-1]["bis"] <= 14:
            out[-1]["bis"] = b["bild"]
            out[-1]["befunde"].append(b)
        else:
            out.append({"figur": b["figur"], "von": b["bild"], "bis": b["bild"], "befunde": [b]})
    return out


def _schieben(scene, cam, D, g, vorzeichen=1.0):
    """Schiebt die verdeckende(n) Hand/Haende im Bild vom Gesicht weg (weich ueber den Abschnitt)."""
    d = D[g["figur"]]
    schuldige = {}
    for b in g["befunde"]:
        for art, wer, seite, name in b["durch"]:
            if wer is not None and seite is not None:
                schuldige[(wer, seite)] = name
    getan = []
    mitte = (g["von"] + g["bis"]) // 2
    for (wer, seite), name in schuldige.items():
        o = D[wer]
        scene.frame_set(mitte)
        loc, quat, lens = _kam(scene, cam)
        k = _kopf_im_bild(d, loc, quat, lens)
        if k is None:
            continue
        pr = kamera42.projektion(_hand_welt(o, seite), loc, quat, lens)
        if pr is None:
            continue
        dx, dy = (pr[0] - k["x"]) * ASP, pr[1] - k["y"]
        if math.hypot(dx, dy) < 0.15 * k["r"]:            # genau davor: nach unten und zur eigenen Seite
            dx, dy = (0.5 if seite == "L" else -0.5) * k["r"], -k["r"]
        n = math.hypot(dx, dy)
        fehlt = max(0.25 * k["r"], k["r"] * 1.12 - n + 0.3 * k["r"])
        rechts, hoch = quat @ Vector((1, 0, 0)), quat @ Vector((0, 1, 0))
        welt_je_bildhoehe = pr[2] * 36.0 / lens
        delta = (rechts * (dx / n) + hoch * (dy / n)) * fehlt * welt_je_bildhoehe * vorzeichen
        a, b_ = g["von"] - 8, g["bis"] + 8
        pfad = f'pose.bones["ik_hand.{seite}"].location'
        sicherung = {(fc.array_index, int(round(kp.co[0]))): kp.co[1] for fc in fcurves_of(o.rig) if fc.data_path == pfad
                     for kp in fc.keyframe_points if a - 1 <= kp.co[0] <= b_ + 1}
        for f in range(a, b_ + 1):
            w = min(1.0, (f - a) / 8.0, (b_ - f) / 8.0)
            w = 0.5 - 0.5 * math.cos(math.pi * max(0.0, w))
            scene.frame_set(f)
            pb = o.rig.pose.bones[f"ik_hand.{seite}"]
            motion45._addiere(o.rig, pb.name, f, motion45._achsen(o.rig, pb).inverted() @ (delta * w))
        for fc in fcurves_of(o.rig):
            fc.update()
        getan.append({"hand": f"{seite} von {wer}", "wegen": name, "bilder": [a, b_], "verschoben_cm": round(delta.length * 100, 1),
                      "_zurueck": (o.rig, pfad, sicherung)})
    return getan


def schuetzen(scene, cam, darsteller, requisiten, f0, f1, sichtbar=None, ordner=None, runden=2, nach_korrektur=None, log=None):
    """Pruefen - korrigieren - NEU RENDERN und pruefen - nur behalten, wenn besser. Gibt (befunde_am_ende, protokoll)."""
    log = log if log is not None else []
    D = {d.cid: d for d in darsteller}
    befunde = pruefen(scene, cam, darsteller, requisiten, f0, f1, sichtbar, ordner)
    for runde in range(1, runden + 1):
        gruppen = _gruppen(befunde)
        if not gruppen:
            break
        for g in gruppen:
            vorher = sum(sum(b[t] for t in b["verstoss"]) for b in g["befunde"])
            getan = _schieben(scene, cam, D, g)
            if not getan:
                log.append({"runde": runde, "figur": g["figur"], "bilder": [g["von"], g["bis"]], "ergebnis": "keine verschiebbare Hand gefunden"})
                continue
            if nach_korrektur:
                nach_korrektur()
            treffer = vorfilter(scene, cam, darsteller, requisiten, g["von"] - 2, g["bis"] + 2, schritt=2, sichtbar=sichtbar)
            neu = pruefen(scene, cam, darsteller, requisiten, g["von"], g["bis"], sichtbar, ordner, treffer={k: v for k, v in treffer.items() if k[0] == g["figur"]})
            nachher = sum(sum(b[t] for t in b["verstoss"]) for b in neu)
            besser = nachher < vorher - 0.02
            if not besser:
                for x in getan:                                  # genau den alten Stand wiederherstellen
                    rig_, pfad_, alt_ = x["_zurueck"]
                    for fc in fcurves_of(rig_):
                        if fc.data_path == pfad_:
                            for kp in fc.keyframe_points:
                                key = (fc.array_index, int(round(kp.co[0])))
                                if key in alt_:
                                    kp.co[1] = kp.handle_left[1] = kp.handle_right[1] = alt_[key]
                            fc.update()
                if nach_korrektur:
                    nach_korrektur()
            getan = [{k_: v_ for k_, v_ in x.items() if k_ != "_zurueck"} for x in getan]
            log.append({"runde": runde, "figur": g["figur"], "bilder": [g["von"], g["bis"]], "korrektur": getan,
                        "verdeckt_vorher": round(vorher, 2), "verdeckt_nachher": round(nachher, 2),
                        "entscheidung": "uebernommen (neu gerendert: besser)" if besser else "zurueckgenommen (nicht besser)"})
        befunde = pruefen(scene, cam, darsteller, requisiten, f0, f1, sichtbar, ordner)
    return befunde, log
