"""Figuren-Generator Version 4.1. Braucht bpy.

Wie figur4 (Koerper, Rumpf, Kleidung, Haare, Huete, Kopfscheibe, Hausstil unveraendert), aber:
- Gesicht aus gesicht41 (ausdrucksstaerker, mehr Formen, eigene Mimik je Figur aus spec['mimik']).
- Haende aus hand41 (gezeichnete Faeustlinge mit Daumen statt schwarzer Kugeln, 6 Formen).
- Gegenstaende werden NICHT mehr starr an die Hand gehaengt, sondern als eigene Objekte von requisit41 gefuehrt
  (siehe requisit_fuer()).
"""
import json

import bpy
from mathutils import Vector

from ..bl_utils import ensure_collection, lathe_data, mesh_object, parent_to_bone, set_active, sphere_data
from ..v2 import character2 as c2
from ..v2.raum import Bau
from ..v3 import figur3, mat3
from ..v4 import gesicht4, mat4, stil4
from ..v4.figur4 import GESICHT_VOR, rumpf_karte, _hx
from ..v4.stil4 import KOPF_VOR
from . import gesicht41, hand41, requisit41

fingerprint = figur3.fingerprint
HAND_FAKTOR = 0.13          # Handgroesse in Kopfradien (V4: Kugel 0,10)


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

    # ---- Rumpf (wie V4)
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

    # ---- Kopf (wie V4)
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

    # ---- Arme, Beine, Fuesse (wie V4), Haende neu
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
    h = HAND_FAKTOR * R * spec.get("koerper", {}).get("hand_faktor", 1.0)
    teile += hand41.haende41(cid, coll, rig, M, ink, h, seed)

    if spec.get("haare"):
        hteile = figur3.haare(cid, coll, rig, S, M, spec["haare"], hull, mats)
        if spec["haare"]["typ"] == "kranz":
            for ob in hteile:
                if "schlaefe" in ob.name:
                    mid = sum((q.co for q in ob.data.vertices), Vector()) / len(ob.data.vertices)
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

    # ---- Gesicht (4.1)
    G = spec.get("gesicht") or {}
    haarfarbe = G.get("bartfarbe") or (spec.get("haare") or {}).get("farbe", "#3A2A22")
    gm = {key: mat4.maske4(f"MAT_{cid}_g_{key}", farbe, karte, R, S.get("kopf_eckig", 2.0), S.get("kopf_unten_flach", 0.0), KOPF_VOR)
          for key, farbe in (("tusche", S["tusche"]), ("weiss", "#FFFFFF"), ("mund_innen", "#5A1420"), ("zunge", "#C0505F"),
                             ("tropfen", "#9AD4F5"), ("wange", "#F6B8C2"), ("haar", haarfarbe), ("glas", "#26262E"))}
    objs, zeichner = gesicht41.build_face41(cid, rig, coll, S, gm, karte, G, seed, KOPF_VOR, tiefe=1.07 * (R + 0.017) + 0.012)
    teile += objs
    rig["v4_ruhe_augen"] = G.get("ruhe_augen", "lid")
    rig["v4_ruhe_mund"] = G.get("ruhe_mund", "linie")
    rig["v4_ruhe_brauen"] = G.get("ruhe_brauen", "keine")
    rig["v41_mimik"] = json.dumps(spec.get("mimik") or {}, ensure_ascii=False)
    gesicht41.setze_gesicht41(rig, stimmung=spec.get("start_gesicht", "neutral"))

    xs = [p[0] for p in prof]
    soll = {"hoehe": M["hoehe"], "kopf_durchmesser": 2 * R, "rumpf_hoehe": prof[-1][1] - prof[0][1],
            "rumpf_breite": 2 * max(xs), "kopf_anteil": 2 * R * S["kopf_sz"] / M["hoehe"]}
    rig["studio_figur"], rig["studio_spec"] = cid, json.dumps(spec, sort_keys=True, ensure_ascii=False)
    rig["studio_pruefwert"], rig["studio_soll"] = fingerprint(spec), json.dumps(soll)
    rig["v4_anteile"] = json.dumps(stil4.anteile(S))
    rig["v2_masse"] = json.dumps({**M, "arm": S["arm"], "rb": S["rb"], "hueft_z": S["hueft_z"], "tiefe": 1.0})
    rig["v41"] = True
    coll["studio_figur"] = cid
    for ob in teile:
        ob["studio_figur"] = cid
    return {"collection": coll, "rig": rig, "teile": teile, "spec": spec, "stil": S, "masse": M, "karte": karte,
            "zeichner": zeichner, "mats": mats, "hull": hull, "hand": h}


def requisit_fuer(fig, art=None, coll=None, name=None):
    """Baut den Gegenstand einer Figur (spec['requisit'] oder art) als eigenes Objekt (Ursprung = Griffpunkt)."""
    spec, S = fig["spec"], fig["stil"]
    art = art or spec.get("requisit")
    if not art:
        return None
    coll = coll or fig["collection"]
    name = name or f"ACC_{spec['id']}_{art}"
    mats, hull, k = fig["mats"], fig["hull"], S["kontur"]
    if art == "becher":
        ob = requisit41.becher(name, coll, mats, hull, k, band=(spec.get("rumpf") or {}).get("kragen", {}).get("farbe", "#8E63D6"))
    elif art == "koffer":
        ob = requisit41.koffer(name, coll, mats, hull, k)
    elif art == "stock":
        wr = fig["masse"]["handgelenk"]
        laenge = max(0.25, wr[2] - hand41.GRIFF["halten"] * fig["hand"] - 0.005)
        ob = requisit41.stock(name, coll, mats, hull, k, laenge)
    elif art == "brezel":
        ob = requisit41.brezel(name, coll, mats, hull, k)
    else:
        return None
    ob["studio_figur"] = spec["id"]
    ob["v41_requisit"] = art
    return ob


def setze_gesicht(rig, frame=None, stimmung=None, **kw):
    gesicht41.setze_gesicht41(rig, frame=frame, stimmung=stimmung, **kw)


handform = hand41.handform
zur_kamera = figur3.zur_kamera
