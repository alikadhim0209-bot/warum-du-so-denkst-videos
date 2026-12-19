"""Figuren-Generator Version 4. Braucht bpy.

Eine Figur = Hausstil (stil4.HAUSSTIL) + individuelle Werte aus der Beschreibung:
  spec = {"id", "name", "koerper": {Proportionen}, "gesicht": {Merkmale}, "rumpf": {Kleidung}, "haare"/"hut",
          "requisit", "start_gesicht", "haut"}
Neu gegenueber Version 3:
- Proportionen je Figur (Kopfgroesse und -form, Rumpfform, Bein- und Armlaenge) statt drei fester Varianten.
- Rumpfkontur als gezeichneter Strich, der sich zur Kamera dreht (wie die Kopfkontur), statt einer 3D-Huelle.
- Dezente Schattenseite auf Kleidung, Haaren und Hueten (mat4.flach_schattiert), Karo-Stoffmuster.
- Handformen rund, offen, faust, zeigen, flach (Zahl 'form' am Knochen hand.L / hand.R).
- Gesicht mit individuellen Merkmalen und beweglichen Brauen (gesicht4).
Skelett, Kleidung, Frisuren und Huete kommen aus Version 2 und 3 (unveraendert benutzt).
"""
import json
import math

import bpy
from mathutils import Vector

from ..bl_utils import ensure_collection, lathe_data, mesh_object, parent_to_bone, set_active, set_interpolation, sphere_data, tube_data
from ..v2 import character2 as c2
from ..v2.raum import Bau
from ..v3 import figur3, mat3
from ..v3.gesicht3 import Blatt
from . import gesicht4, mat4, stil4
from .stil4 import KOPF_VOR

GESICHT_VOR = 0.84
HANDFORMEN = ["rund", "offen", "faust", "zeigen", "flach"]
fingerprint = figur3.fingerprint


def _hx(farbe):
    return farbe.lstrip("#").lower()


def _treiber_knochen(ob, rig, knochen, prop, ausdruck):
    for p in ("hide_render", "hide_viewport"):
        drv = ob.driver_add(p).driver
        drv.type = "SCRIPTED"
        var = drv.variables.new()
        var.name, var.type = "v", "SINGLE_PROP"
        var.targets[0].id = rig
        var.targets[0].data_path = f'pose.bones["{knochen}"]["{prop}"]'
        drv.expression = ausdruck


def rumpf_karte(cid, coll, rig, S, prof, ink, seed):
    """Rumpfumriss als gezeichneter Strich. Liegt in der Mittelebene des Rumpfs und dreht sich um die Rumpfachse zur
    Kamera: die innere Haelfte des Strichs verschwindet hinter dem Rumpf, die aeussere bildet die Kontur."""
    d = Blatt(seed + 11.0, 0.0, 0.0)
    zref = S["hueft_z"] + 0.04
    rechts = [(r, z - zref) for r, z in prof]
    links = [(-r, z) for r, z in reversed(rechts)][1:-1]
    d.strich(rechts + links, S["kontur"] * 2.0, "tusche", 0, closed=True, druck=0.30, wellig=0.25)
    ob = d.build(f"GEO_{cid}_rumpf_kontur", coll, {"tusche": ink})
    c = ob.constraints.new("COPY_TRANSFORMS")
    c.target, c.subtarget = rig, "torso"
    c = ob.constraints.new("LOCKED_TRACK")
    c.name, c.track_axis, c.lock_axis = "K3_kamera_rumpf", "TRACK_Z", "LOCK_Y"
    ob["v4_rumpfkarte"] = True
    return ob


def haende(cid, coll, rig, S, M, ink):
    """Fuenf Handformen je Hand, als kleine schwarze Formen (wie die Faeustlinge der Originale)."""
    teile = []
    for s, side in ((1, "L"), (-1, "R")):
        w = Vector((s * M["handgelenk"][0], M["handgelenk"][1], M["handgelenk"][2]))
        h = S["hand_r"]
        pb = rig.pose.bones[f"hand.{side}"]
        pb["form"] = 0
        pb.id_properties_ui("form").update(min=0, max=len(HANDFORMEN) - 1, description=" | ".join(HANDFORMEN))
        for idx, form in enumerate(HANDFORMEN):
            B = Bau()
            if form == "rund":
                B.kugel(h, tuple(w + Vector((0, 0, -0.55 * h))), ink)
            elif form == "offen":           # Handflaeche zeigt nach vorn, Daumen innen
                B.kugel(1.0, tuple(w + Vector((0, 0, -1.0 * h))), ink, scale=(0.95 * h, 0.45 * h, 1.15 * h))
                B.kugel(1.0, tuple(w + Vector((-s * 0.95 * h, -0.10 * h, -0.55 * h))), ink, scale=(0.55 * h, 0.32 * h, 0.32 * h))
            elif form == "faust":
                B.kugel(1.0, tuple(w + Vector((0, 0, -0.85 * h))), ink, scale=(0.95 * h, 0.85 * h, 0.90 * h))
                B.kugel(0.40 * h, tuple(w + Vector((-s * 0.55 * h, -0.70 * h, -0.45 * h))), ink)
                for kx in (-0.45, 0.0, 0.45):               # Knoechel
                    B.kugel(0.33 * h, tuple(w + Vector((kx * h, -0.30 * h, -1.55 * h))), ink)
            elif form == "zeigen":
                B.kugel(1.0, tuple(w + Vector((0, 0, -0.80 * h))), ink, scale=(0.85 * h, 0.80 * h, 0.85 * h))
                v, f, _ = tube_data([tuple(w + Vector((s * 0.15 * h, -0.35 * h, -1.15 * h))), tuple(w + Vector((s * 0.15 * h, -0.45 * h, -2.6 * h)))], 0.27 * h, sides=8)
                B._add(v, f, ink)
                B.kugel(0.27 * h, tuple(w + Vector((s * 0.15 * h, -0.45 * h, -2.6 * h))), ink)
                B.kugel(0.32 * h, tuple(w + Vector((-s * 0.75 * h, -0.30 * h, -0.55 * h))), ink)
            elif form == "flach":           # Stopp-Hand: breite flache Handflaeche, Daumen abstehend
                B.kugel(1.0, tuple(w + Vector((0, 0, -1.05 * h))), ink, scale=(1.15 * h, 0.30 * h, 1.30 * h))
                B.kugel(1.0, tuple(w + Vector((-s * 1.20 * h, 0, -0.50 * h))), ink, scale=(0.50 * h, 0.26 * h, 0.28 * h))
            ob = B.fertig(f"GEO_{cid}_hand_{form}.{side}", coll, glatt=True)
            parent_to_bone(ob, rig, f"hand.{side}")
            _treiber_knochen(ob, rig, f"hand.{side}", "form", f"v != {idx}")
            teile.append(ob)
    return teile


def build(spec, parent_collection=None):
    S = stil4.stil(spec)
    M = stil4.masse(S)
    cid, R = spec["id"], S["R"]
    seed = (int(fingerprint({"id": cid}), 16) % 1000) / 37.0
    coll = ensure_collection(f"CH_{cid}", parent_collection)

    def mats(farbe):
        name = f"MAT_f4_{_hx(farbe)}"
        return bpy.data.materials.get(name) or mat4.flach_schattiert(name, farbe)

    tname = _hx(S["tusche"])
    ink = bpy.data.materials.get(f"MAT_tusche4_{tname}") or mat3.flach(f"MAT_tusche4_{tname}", S["tusche"])
    hull = bpy.data.materials.get(f"MAT_huelle4_{tname}") or mat3.huelle(f"MAT_huelle4_{tname}", S["tusche"])
    r = spec["rumpf"]
    typ = r.get("typ") or S.get("typ", "bohne")
    S["typ"] = typ

    # ---- Skelett (aus v2) mit Ankerknochen fuer das Gesicht
    rig = c2._rig(cid, coll, S, M)
    set_active(rig)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = rig.data.edit_bones
    b = eb.new("gesicht")
    C = M["C"]
    b.head, b.tail, b.use_deform = (C[0], C[1] - GESICHT_VOR * R, C[2]), (C[0], C[1] - GESICHT_VOR * R, C[2] + 0.06), False
    b.parent = eb["face"]
    bpy.ops.object.mode_set(mode="OBJECT")
    rig.pose.bones["gesicht"].rotation_mode = "XYZ"
    teile = []

    # ---- Rumpf: glatter Drehkoerper, Farbe mit Schattenseite, gezeichnete Kontur
    prof = c2.rumpf_profil(S, typ)
    v, f = lathe_data(prof, 48, scale_y=1.0)
    hemd = mat4.karo(f"MAT_karo4_{_hx(r['farbe'])}_{_hx(r['karo'])}", r["farbe"], r["farbe"], r["karo"]) if r.get("karo") else mats(r["farbe"])
    tm = [hemd]
    z0, z1 = prof[0][1], prof[-1][1]
    zg = z0 + 0.34 * (z1 - z0)
    zg = max([bb[1] for aa, bb in zip(prof[:-1], prof[1:]) if (aa[1] + bb[1]) / 2 < zg] or [zg])
    if r.get("hose"):
        tm.append(mats(r["hose"]))
    if r.get("streifen"):
        tm.append(mats(r["streifen"]))
    torso = mesh_object(f"GEO_{cid}_rumpf", v, f, coll, mats=tm)
    for p in torso.data.polygons:
        z = p.center.z
        if r.get("hose") and z < zg - 0.001:
            p.material_index = 1
        elif r.get("streifen") and int((z1 - z) / 0.058) % 2 == 1:
            p.material_index = len(tm) - 1
    parent_to_bone(torso, rig, "torso")
    teile.append(torso)
    teile.append(rumpf_karte(cid, coll, rig, S, prof, ink, seed))
    if r.get("hose") and not r.get("guertel"):
        rr = c2.radius_bei(prof, zg) + 0.0035
        v, f = lathe_data([(0.0, zg - 0.007), (rr, zg - 0.007), (rr, zg + 0.007), (0.0, zg + 0.007)], 36, scale_y=1.0)
        bund = mesh_object(f"GEO_{cid}_bund", v, f, coll, mats=[ink])
        parent_to_bone(bund, rig, "torso")
        teile.append(bund)
    teile += figur3.kleidung(cid, coll, rig, S, prof, r, mats, ink, hull, seed, 0.0)
    if r.get("rucksack"):
        rr = c2.radius_bei(prof, (z0 + z1) / 2)
        Bk = Bau()
        Bk.kugel(1.0, (0.0, rr * 0.95 + 0.06, z0 + 0.58 * (z1 - z0)), mats(r["rucksack"]), scale=(0.15, 0.085, 0.19))
        ruck = Bk.fertig(f"ACC_{cid}_rucksack", coll, glatt=True)
        c2.kontur(ruck, hull, S["kontur"] * 0.8, S["wackel"], seed=4.0)
        parent_to_bone(ruck, rig, "torso")
        teile.append(ruck)

    # ---- Kopf: gezeichnete Scheibe zur Kamera, unsichtbare Kugel fuer den Schatten
    haut = S["haut"]
    kname = f"MAT_kopf4_{_hx(haut)}_{round(R * 1000)}"
    kmat = bpy.data.materials.get(kname) or mat4.kopf4(kname, haut, S["schattenfarbe"], R)
    karte = gesicht4.kopf_blatt4(R, S, seed, KOPF_VOR).build(f"GEO_{cid}_kopf", coll, {"haut": kmat, "tusche": ink})
    karte["v3_karte"] = True
    c = karte.constraints.new("COPY_TRANSFORMS")
    c.target, c.subtarget = rig, "kopf_form"
    c = karte.constraints.new("LOCKED_TRACK")
    c.name, c.track_axis, c.lock_axis = "K3_kamera_dreh", "TRACK_Z", "LOCK_Y"
    c = karte.constraints.new("DAMPED_TRACK")
    c.name, c.track_axis = "K3_kamera_neig", "TRACK_Z"
    teile.append(karte)
    v, f = sphere_data(R, C, 24, 14)
    sch = mesh_object(f"GEO_{cid}_kopf_schatten", v, f, coll, mats=[ink])
    sch.visible_camera = False
    sch["v3_nur_schatten"] = True
    parent_to_bone(sch, rig, "kopf_form")
    teile.append(sch)

    # ---- Arme, Beine, Haende, Fuesse
    schuh = r.get("schuhe") or spec.get("schuhe")
    for s, side in ((1, "L"), (-1, "R")):
        sh, el, wr, hp, kn, an = [(s * M[k][0], M[k][1], M[k][2]) for k in
                                  ("schulter", "ellbogen", "handgelenk", "huefte", "knie", "knoechel")]
        teile.append(c2._limb(f"GEO_{cid}_arm.{side}", (sh, el, wr), S["arm_r"], rig, f"arm_upper.{side}", f"arm_lower.{side}", coll, ink))
        if typ != "gewand":
            teile.append(c2._limb(f"GEO_{cid}_bein.{side}", (hp, kn, an), S["bein_r"], rig, f"leg_upper.{side}", f"leg_lower.{side}", coll, ink))
        fy = -0.032 if typ != "gewand" else -(S["rb"] * 1.18 - 0.02)
        fr = S["bein_r"] * 2.5
        v, f = sphere_data(1.0, (an[0], an[1] + fy, 0.026), 16, 10, scale=(fr, fr * 1.9, 0.026))
        foot = mesh_object(f"GEO_{cid}_fuss.{side}", v, f, coll, mats=[mats(schuh) if schuh else ink])
        if schuh:
            c2.kontur(foot, hull, S["kontur"] * 0.55, 0.2, seed=2.0)
        parent_to_bone(foot, rig, f"foot.{side}")
        teile.append(foot)
    teile += haende(cid, coll, rig, S, M, ink)

    if spec.get("haare"):
        hteile = figur3.haare(cid, coll, rig, S, M, spec["haare"], hull, mats)
        if spec["haare"]["typ"] == "kranz":          # Schlaefen: schmale, hoch sitzende Bueschel statt runder Kugeln
            for ob in hteile:
                if "schlaefe" in ob.name:
                    for vv in ob.data.vertices:
                        mid = sum((q.co for q in ob.data.vertices), Vector()) / len(ob.data.vertices)
                        break
                    for vv in ob.data.vertices:
                        d = vv.co - mid
                        vv.co = mid + Vector((d.x * 0.55, d.y * 0.85, d.z * 0.80)) + Vector((0, 0, 0.03 * R))
        teile += hteile
    if spec.get("hut"):
        hutteile = c2.hut(cid, coll, rig, S, M, spec["hut"], hull, lambda art, farbe: mats(farbe))
        for ob in hutteile:
            mod = ob.modifiers.get("MOD_kontur")
            if mod:
                mod.thickness *= figur3.HUT_LINIE.get(spec["hut"]["typ"], 0.8)
        teile += hutteile

    # ---- Gesicht
    G = spec.get("gesicht") or {}
    haarfarbe = G.get("bartfarbe") or (spec.get("haare") or {}).get("farbe", "#3A2A22")
    gm = {key: mat4.maske4(f"MAT_{cid}_g_{key}", farbe, karte, R, S.get("kopf_eckig", 2.0), S.get("kopf_unten_flach", 0.0), KOPF_VOR)
          for key, farbe in (("tusche", S["tusche"]), ("weiss", "#FFFFFF"), ("mund_innen", "#5A1420"), ("zunge", "#C0505F"),
                             ("tropfen", "#9AD4F5"), ("wange", "#F6B8C2"), ("haar", haarfarbe), ("glas", "#26262E"))}
    objs, zeichner = gesicht4.build_face4(cid, rig, coll, S, gm, karte, G, seed, KOPF_VOR, tiefe=1.07 * (R + 0.017) + 0.012)
    teile += objs
    rig["v4_ruhe_augen"] = G.get("ruhe_augen", "lid")
    rig["v4_ruhe_mund"] = G.get("ruhe_mund", "linie")
    rig["v4_ruhe_brauen"] = G.get("ruhe_brauen", "keine")
    setze_gesicht(rig, stimmung=spec.get("start_gesicht", "neutral"))

    # ---- Requisiten
    wr = M["handgelenk"]
    req = spec.get("requisit")
    if req == "stock":
        v, f, _ = tube_data([(-wr[0] - 0.01, wr[1] - 0.03, wr[2] + 0.06), (-wr[0] - 0.03, wr[1] - 0.10, 0.01)], 0.011, sides=10)
        st = mesh_object(f"ACC_{cid}_stock", v, f, coll, mats=[mats("#8A5A2B")])
        c2.kontur(st, hull, S["kontur"] * 0.40, 0.2)
        parent_to_bone(st, rig, "hand.R")
        teile.append(st)
    elif req == "becher":
        z = wr[2] - 0.01
        v, f = lathe_data([(0, z - 0.05), (0.030, z - 0.05), (0.038, z + 0.05), (0, z + 0.05)], 20, center=(wr[0] + 0.01, wr[1] - 0.045))
        be = mesh_object(f"ACC_{cid}_becher", v, f, coll, mats=[mats("#FFFFFF")])
        c2.kontur(be, hull, S["kontur"] * 0.40, 0.2)
        parent_to_bone(be, rig, "hand.L")
        teile.append(be)
    elif req == "koffer":
        x, y, z = -wr[0] - 0.005, wr[1] - 0.01, wr[2] - 0.115
        w, h, t = 0.105, 0.075, 0.030
        v = [(x + a * t, y + bb * w, z + cc * h) for a in (-1, 1) for bb in (-1, 1) for cc in (-1, 1)]
        f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        ko = mesh_object(f"ACC_{cid}_koffer", v, f, coll, smooth=False, mats=[mats("#7A4A26")])
        c2.kontur(ko, hull, S["kontur"] * 0.45, 0.0)
        parent_to_bone(ko, rig, "hand.R")
        teile.append(ko)
    elif req == "handtasche":
        x, y, z = wr[0] + 0.01, wr[1] - 0.02, wr[2] - 0.12
        Bt = Bau()
        Bt.quader((0.05, 0.16, 0.11), (x, y, z), mats("#8C3B5A"))
        v, f, _ = tube_data([(x, y - 0.06, z + 0.05)] + [(x, y + 0.06 * math.cos(math.pi * i / 8), z + 0.05 + 0.07 * math.sin(math.pi * i / 8))
                                                        for i in range(1, 8)] + [(x, y + 0.06, z + 0.05)], 0.006, sides=6)
        Bt._add(v, f, mats("#5A2236"))
        ta = Bt.fertig(f"ACC_{cid}_handtasche", coll)
        c2.kontur(ta, hull, S["kontur"] * 0.4, 0.2)
        parent_to_bone(ta, rig, "hand.L")
        teile.append(ta)

    xs = [p[0] for p in prof]
    soll = {"hoehe": M["hoehe"], "kopf_durchmesser": 2 * R, "rumpf_hoehe": prof[-1][1] - prof[0][1],
            "rumpf_breite": 2 * max(xs), "kopf_anteil": 2 * R * S["kopf_sz"] / M["hoehe"]}
    rig["studio_figur"], rig["studio_spec"] = cid, json.dumps(spec, sort_keys=True, ensure_ascii=False)
    rig["studio_pruefwert"], rig["studio_soll"] = fingerprint(spec), json.dumps(soll)
    rig["v4_anteile"] = json.dumps(stil4.anteile(S))
    rig["v2_masse"] = json.dumps({**M, "arm": S["arm"], "rb": S["rb"], "hueft_z": S["hueft_z"], "tiefe": 1.0})
    coll["studio_figur"] = cid
    for ob in teile:
        ob["studio_figur"] = cid
    return {"collection": coll, "rig": rig, "teile": teile, "spec": spec, "stil": S, "masse": M, "karte": karte, "zeichner": zeichner}


def setze_gesicht(rig, frame=None, stimmung=None, **kw):
    """Gesicht setzen; Ruheauge, Ruhemund und Ruhebrauen der Figur ersetzen die Standardformen der Stimmung."""
    if stimmung:
        a, b, m = gesicht4.STIMMUNG[stimmung][:3]
        if "augen" not in kw and a == "lid":
            kw["augen"] = rig.get("v4_ruhe_augen", "lid")
        if "mund" not in kw and m == "linie":
            kw["mund"] = rig.get("v4_ruhe_mund", "linie")
        if "brauen" not in kw and b == "keine":
            kw["brauen"] = rig.get("v4_ruhe_brauen", "keine")
    gesicht4.set_face4(rig, frame=frame, stimmung=stimmung, **kw)


def handform(rig, side, form, frame=None):
    pb = rig.pose.bones[f"hand.{side}"]
    pb["form"] = HANDFORMEN.index(form)
    if frame is not None:
        pb.keyframe_insert('["form"]', frame=frame)
        set_interpolation(rig, "CONSTANT", path_contains='["form"]')


zur_kamera = figur3.zur_kamera
