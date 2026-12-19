"""Szenenpruefung in Blender: findet Fehler, bevor gerendert wird. Braucht bpy.

Jede Pruefung liefert Befunde mit Status OK / INFO / WARNUNG / FEHLER. Geprueft wird die Szene selbst
(Daten, Posen, Kamera), nicht das Bild - das ist schneller und eindeutiger als Bildanalyse.
Die Bildpruefung des fertigen Videos macht pipeline/tools/qa_video.py.
"""
import json
import math
from datetime import datetime
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from . import character, face as facelib, naming
from .config import CFG, ROOT, path, rel

Q = CFG["qa"]
ORDER = {"FEHLER": 0, "WARNUNG": 1, "INFO": 2, "OK": 3}


class Report:
    def __init__(self, scene, stufe):
        self.scene, self.stufe, self.items = scene, stufe, []

    def add(self, pruefung, status, text, objekt="", bild=None):
        self.items.append({"pruefung": pruefung, "status": status, "text": text, "objekt": objekt, "bild": bild})

    def ok(self, pruefung, text):
        self.add(pruefung, "OK", text)

    def counts(self):
        return {s: sum(1 for i in self.items if i["status"] == s) for s in ORDER}

    def verdict(self):
        c = self.counts()
        return "NICHT BESTANDEN" if c["FEHLER"] else ("BESTANDEN MIT HINWEISEN" if c["WARNUNG"] else "BESTANDEN")


# --------------------------------------------------------------------------- Hilfen
def _rigs(scene):
    return [o for o in scene.objects if o.type == "ARMATURE" and "studio_figur" in o]


def _is_figure_part(ob):
    return ob is not None and ("studio_figur" in ob or (ob.parent is not None and "studio_figur" in ob.parent))


def _ground_below(scene, deps, point, max_iter=16, skip=None, start_offset=0.5):
    """Hoehe des Bodens senkrecht unter einem Punkt. Uebersprungen wird, was 'skip' als wahr meldet
    (Standard: Teile von Figuren), damit ein Objekt nicht sich selbst als Boden findet."""
    skip = skip or _is_figure_part
    origin = Vector((point.x, point.y, point.z + start_offset))
    for _ in range(max_iter):
        hit, loc, _n, _i, ob, _m = scene.ray_cast(deps, origin, Vector((0, 0, -1)))
        if not hit:
            return None, None
        if skip(ob):
            origin = loc - Vector((0, 0, 0.0005))
            continue
        return loc.z, ob
    return None, None


def _bone_world(rig_eval, name):
    return rig_eval.matrix_world @ rig_eval.pose.bones[name].head


def _frames(scene, step=1):
    return range(scene.frame_start, scene.frame_end + 1, step)


# --------------------------------------------------------------------------- Pruefungen
def check_technik(rep):
    sc, r, R = rep.scene, rep.scene.render, CFG["render"]
    soll = [("Breite", r.resolution_x, R["breite"]), ("Hoehe", r.resolution_y, R["hoehe"]),
            ("Bilder/s", r.fps / r.fps_base, R["fps"]), ("Render-Engine", r.engine, R["engine"]),
            ("Farbdarstellung", sc.view_settings.view_transform, R["view_transform"])]
    for name, ist, ziel in soll:
        if name == "Bilder/s" and ist in (R["fps"], R["fps_optional"]):
            rep.ok("Technik", f"{name}: {ist:g}")
        elif ist == ziel:
            rep.ok("Technik", f"{name}: {ist}")
        else:
            rep.add("Technik", "FEHLER", f"{name} ist {ist}, Ziel {ziel}")
    if r.resolution_percentage != 100:
        rep.add("Technik", "INFO", f"Vorschau-Aufloesung {r.resolution_percentage} % (fuer die Abgabe 100 % noetig)")
    if sc.camera is None:
        rep.add("Technik", "FEHLER", "Keine aktive Kamera in der Szene")
    if sc.frame_end <= sc.frame_start:
        rep.add("Technik", "INFO", f"Bildbereich {sc.frame_start}-{sc.frame_end}: nur ein Standbild")
    else:
        rep.ok("Technik", f"Bildbereich {sc.frame_start}-{sc.frame_end} "
                          f"({(sc.frame_end - sc.frame_start + 1) / (r.fps / r.fps_base):.1f} s)")


def check_namen(rep):
    groups = [("Objekt", rep.scene.objects), ("Material", bpy.data.materials), ("Collection", bpy.data.collections),
              ("Bewegung", bpy.data.actions), ("Node-Gruppe", bpy.data.node_groups), ("Himmel", bpy.data.worlds)]
    bad, total = [], 0
    for kind, coll in groups:
        for idb in coll:
            if idb.library or idb.name in ("Dots Stroke",):
                continue
            total += 1
            err = naming.check(idb.name)
            if err:
                bad.append(f"{kind} {err}")
    for b in bad[:25]:
        rep.add("Namen", "WARNUNG", b)
    if len(bad) > 25:
        rep.add("Namen", "WARNUNG", f"... und {len(bad) - 25} weitere Namensfehler")
    if not bad:
        rep.ok("Namen", f"{total} Namen entsprechen der Namensregel")


def check_figuren(rep):
    rigs = _rigs(rep.scene)
    if not rigs:
        rep.add("Figuren", "INFO", "Keine Studio-Figur in der Szene")
        return
    tol = Q["proportion_toleranz"]
    for rig in rigs:
        cid = rig["studio_figur"]
        spec = json.loads(rig["studio_spec"])
        if character.fingerprint(spec) != rig["studio_pruefwert"]:
            rep.add("Figuren", "FEHLER", "Figurbeschreibung wurde nach dem Bau veraendert (Pruefwert passt nicht)", rig.name)
        lib = path("figuren") / "specs" / f"{cid}.json"
        if lib.is_file():
            lib_spec = {**character.DEFAULT_SPEC, **json.loads(lib.read_text(encoding="utf-8"))}
            if character.fingerprint(lib_spec) != rig["studio_pruefwert"]:
                rep.add("Figuren", "FEHLER", f"Figur weicht von der Bibliothek ab ({rel(lib)}): Aussehen nicht mehr konsistent", rig.name)
            else:
                rep.ok("Figuren", f"{cid}: stimmt mit der Bibliothek ueberein")
        else:
            rep.add("Figuren", "INFO", f"{cid}: keine Bibliotheksbeschreibung zum Vergleich ({rel(lib)})", rig.name)

        # Proportionen
        sx, sy, sz = rig.scale
        if max(abs(sx - sy), abs(sy - sz), abs(sx - sz)) > 1e-4:
            rep.add("Figuren", "FEHLER", f"Skelett ungleichmaessig skaliert {tuple(round(v, 3) for v in rig.scale)}: Proportionen verzerrt", rig.name)
        parts = {o.name: o for o in rig.children}
        soll = json.loads(rig["studio_soll"])
        kopf, rumpf = parts.get(f"GEO_{cid}_kopf"), parts.get(f"GEO_{cid}_rumpf")
        mess = {}
        if kopf:
            mess["kopf_durchmesser"] = max(v.co.x for v in kopf.data.vertices) - min(v.co.x for v in kopf.data.vertices)
        if rumpf:
            zs = [v.co.z for v in rumpf.data.vertices]
            xs = [v.co.x for v in rumpf.data.vertices]
            mess["rumpf_hoehe"], mess["rumpf_breite"] = max(zs) - min(zs), max(xs) - min(xs)
        if kopf:
            top = max(v.co.z for v in kopf.data.vertices)
            mess["hoehe"] = top
            mess["kopf_anteil"] = mess["kopf_durchmesser"] / top if top else 0
        fehler = [f"{k} {v:.3f} statt {soll[k]:.3f}" for k, v in mess.items() if abs(v - soll[k]) > tol * soll[k]]
        if fehler:
            rep.add("Figuren", "FEHLER", "Proportionen ausserhalb der Toleranz: " + "; ".join(fehler), rig.name)
        else:
            rep.ok("Figuren", f"{cid}: Proportionen im Soll (Kopf {mess.get('kopf_anteil', 0) * 100:.0f} % der Hoehe)")

        # Kleidung / Farben
        for ob, want, label in ((kopf, spec["haut"], "Hautfarbe"), (rumpf, spec["rumpf"]["farbe"], "Kleidungsfarbe")):
            if ob is None:
                rep.add("Figuren", "FEHLER", f"Teil fehlt ({label})", rig.name)
                continue
            ist = (ob.data.materials[0].get("studio_farbe") or "").upper() if ob.data.materials else ""
            if ist != want.upper():
                rep.add("Figuren", "FEHLER", f"{label} ist {ist or 'unbekannt'}, laut Figurbeschreibung {want.upper()}", ob.name)
        # Gesicht
        deps = bpy.context.evaluated_depsgraph_get()
        for merkmal, (varianten, _fn) in facelib.DRAW.items():
            objs = [o for o in rig.children if o.get("studio_merkmal") == merkmal]
            if len(objs) != len(varianten):
                rep.add("Figuren", "FEHLER", f"Gesicht: {len(objs)} statt {len(varianten)} Varianten fuer '{merkmal}'", rig.name)
                continue
            sichtbar = [o.name for o in objs if not o.evaluated_get(deps).hide_render]
            if len(sichtbar) != 1:
                rep.add("Figuren", "FEHLER", f"Gesicht: {len(sichtbar)} sichtbare Varianten fuer '{merkmal}' (genau 1 erwartet)", rig.name)
        rep.ok("Figuren", f"{cid}: Gesichtsteile vollstaendig")


def check_boden(rep, step=1):
    sc, tol = rep.scene, Q["bodenabstand_toleranz_m"]
    rigs = _rigs(sc)
    schwebt, steckt, n = {}, {}, 0
    for f in _frames(sc, step):
        sc.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        for rig in rigs:
            if rig.get("studio_schwebt"):
                continue
            re = rig.evaluated_get(deps)
            gaps = []
            for side in ("L", "R"):
                ankle = _bone_world(re, f"foot.{side}")
                sole = ankle.z - character.ANKLE[2] * re.matrix_world.to_scale().z
                gz, _ob = _ground_below(sc, deps, ankle)
                if gz is not None:
                    gaps.append(sole - gz)
            if not gaps:
                continue
            n += 1
            if min(gaps) > tol:
                schwebt.setdefault(rig.name, []).append((f, min(gaps)))
            if min(gaps) < -tol:
                steckt.setdefault(rig.name, []).append((f, min(gaps)))
    for name, lst in schwebt.items():
        rep.add("Bodenkontakt", "FEHLER", f"schwebt in {len(lst)} Bild(ern), bis {max(g for _, g in lst) * 100:.1f} cm ueber dem Boden", name, lst[0][0])
    for name, lst in steckt.items():
        rep.add("Bodenkontakt", "FEHLER", f"steckt in {len(lst)} Bild(ern) im Boden, bis {-min(g for _, g in lst) * 100:.1f} cm tief", name, lst[0][0])
    # Objekte und Fahrzeuge (nur Standbild am Anfang)
    sc.frame_set(sc.frame_start)
    deps = bpy.context.evaluated_depsgraph_get()
    props = [o for o in sc.objects if o.type == "MESH" and o.parent is None and naming.prefix_of(o.name) in ("PR", "VH")]
    for ob in props:
        if ob.get("studio_schwebt"):
            continue
        oe = ob.evaluated_get(deps)
        corners = [oe.matrix_world @ Vector(c) for c in oe.bound_box]
        low, top = min(c.z for c in corners), max(c.z for c in corners)
        center = sum(corners, Vector()) / 8
        # Strahl von knapp ueber dem Objekt nach unten; das Objekt selbst und Figuren zaehlen nicht als Boden
        gz, gob = _ground_below(sc, deps, Vector((center.x, center.y, top)), start_offset=0.01,
                                skip=lambda o, me=ob: o is not None and (o.original == me or _is_figure_part(o)))
        if gz is None:
            continue
        gap = low - gz
        if gap > tol:
            rep.add("Bodenkontakt", "FEHLER", f"schwebt {gap * 100:.1f} cm ueber '{gob.name}'", ob.name)
        elif gap < -tol:
            rep.add("Bodenkontakt", "WARNUNG", f"ragt {-gap * 100:.1f} cm in '{gob.name}' hinein", ob.name)
    if not schwebt and not steckt:
        rep.ok("Bodenkontakt", f"{len(rigs)} Figur(en) ueber {n} Messungen mit Bodenkontakt, {len(props)} Objekt(e) geprueft")


def check_schatten(rep):
    sc = rep.scene
    if not sc.eevee.use_shadows:
        rep.add("Schatten", "FEHLER", "Schatten sind in den Render-Einstellungen ausgeschaltet")
    lights = [o for o in sc.objects if o.type == "LIGHT"]
    if not any(l.data.use_shadow for l in lights):
        rep.add("Schatten", "FEHLER", "Kein Licht wirft Schatten")
    erlaubt = ("FC_",)
    for ob in sc.objects:
        if ob.type != "MESH" or ob.visible_shadow:
            continue
        if ob.name.startswith(erlaubt) or "knopf" in ob.name or "haarlinie" in ob.name or ob.get("studio_kein_schatten"):
            continue
        rep.add("Schatten", "WARNUNG", "wirft keinen Schatten (visible_shadow aus)", ob.name)
    if not any(i["pruefung"] == "Schatten" for i in rep.items):
        rep.ok("Schatten", f"Schatten aktiv, {sum(1 for l in lights if l.data.use_shadow)} schattenwerfende(s) Licht(er)")


def check_kamera(rep, step=1):
    sc = rep.scene
    cam = sc.camera
    if cam is None:
        return
    cuts = {m.frame for m in sc.timeline_markers if m.name.startswith("SCHNITT")}
    rigs = _rigs(sc)
    prev, jumps, out_of_frame, covered, low = None, [], {}, {}, []
    for f in _frames(sc, step):
        sc.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        ce = cam.evaluated_get(deps)
        loc, quat = ce.matrix_world.translation.copy(), ce.matrix_world.to_quaternion()
        if prev is not None and f not in cuts:
            d = (loc - prev[0]).length
            ang = math.degrees(prev[1].rotation_difference(quat).angle)
            if d > Q["kamerasprung_m_pro_bild"] * step or ang > Q["kamerasprung_grad_pro_bild"] * step:
                jumps.append((f, d, ang))
        prev = (loc, quat)
        if loc.z < 0.03:
            low.append(f)
        for rig in rigs:
            if rig.get("studio_rolle", "haupt") != "haupt" or f <= int(rig.get("studio_auftritt_bis", -10**9)):
                continue   # Nebenfiguren und der gewollte Auftritt von ausserhalb des Bildes zaehlen nicht
            re = rig.evaluated_get(deps)
            head = re.matrix_world @ (re.pose.bones["face"].head)
            v = world_to_camera_view(sc, cam, head)
            # Der ganze Kopf muss im Bild sein, nicht nur sein Mittelpunkt: Rand der Kopfkugel mitpruefen
            rad = character.R_HEAD * re.matrix_world.to_scale().z
            right, up = ce.matrix_world.to_quaternion() @ Vector((1, 0, 0)), ce.matrix_world.to_quaternion() @ Vector((0, 1, 0))
            rim = [world_to_camera_view(sc, cam, head + d * rad) for d in (right, -right, up, -up)]
            if v.z <= 0 or any(not (0.01 <= q.x <= 0.99 and 0.01 <= q.y <= 0.99) for q in rim):
                out_of_frame.setdefault(rig.name, []).append(f)
                continue
            direction = (head - loc).normalized()
            hit, hloc, _n, _i, ob, _m = sc.ray_cast(deps, loc + direction * 0.06, direction)
            if hit and not _is_figure_part(ob) and (hloc - loc).length < (head - loc).length - 0.3:
                covered.setdefault(rig.name, []).append((f, ob.name))
    for f, d, ang in jumps[:10]:
        rep.add("Kamera", "FEHLER", f"Sprung ohne Schnittmarke: {d:.2f} m / {ang:.0f} Grad in einem Bild", cam.name, f)
    for name, fr in out_of_frame.items():
        rep.add("Kamera", "WARNUNG", f"Kopf in {len(fr)} Bild(ern) angeschnitten oder ausserhalb des Bildes", name, fr[0])
    for name, lst in covered.items():
        rep.add("Kamera", "WARNUNG", f"in {len(lst)} Bild(ern) verdeckt von '{lst[0][1]}'", name, lst[0][0])
    if low:
        rep.add("Kamera", "WARNUNG", f"Kamera in {len(low)} Bild(ern) im oder direkt am Boden", cam.name, low[0])
    if not (jumps or out_of_frame or covered or low):
        rep.ok("Kamera", "Keine Spruenge, Hauptfiguren im Bild und frei sichtbar")


def check_bewegung(rep):
    sc = rep.scene
    rigs = _rigs(sc)
    if sc.frame_end <= sc.frame_start or not rigs:
        rep.add("Bewegung", "INFO", "Keine Animation zu pruefen")
        return
    arm = math.dist(character.SHOULDER, character.ELBOW) + math.dist(character.ELBOW, character.WRIST)
    leg = math.dist((character.HIP_X, 0, character.HIP_Z), character.KNEE) + math.dist(character.KNEE, character.ANKLE)
    prev = {}
    stats = {r.name: {"kontakt": 0, "rutsch": 0, "arm": 0, "bein": 0, "ruck": 0, "tempo": 0, "erstes": {}} for r in rigs}
    fps = sc.render.fps / sc.render.fps_base
    for f in _frames(sc):
        sc.frame_set(f)
        deps = bpy.context.evaluated_depsgraph_get()
        for rig in rigs:
            re = rig.evaluated_get(deps)
            st, scale = stats[rig.name], re.matrix_world.to_scale().z
            cur = {"root": re.matrix_world.translation.copy(),
                   "head": (re.matrix_world @ re.pose.bones["head"].matrix).to_quaternion()}
            for side in ("L", "R"):
                cur[f"foot{side}"] = _bone_world(re, f"foot.{side}")
                if (_bone_world(re, f"ik_hand.{side}") - _bone_world(re, f"arm_upper.{side}")).length > arm * scale * 1.03:
                    st["arm"] += 1
                    st["erstes"].setdefault("arm", f)
                if (_bone_world(re, f"ik_foot.{side}") - _bone_world(re, f"leg_upper.{side}")).length > leg * scale * 1.03:
                    st["bein"] += 1
                    st["erstes"].setdefault("bein", f)
            p = prev.get(rig.name)
            if p:
                for side in ("L", "R"):
                    a, b = p[f"foot{side}"], cur[f"foot{side}"]
                    if a.z < character.ANKLE[2] * scale + 0.015 and b.z < character.ANKLE[2] * scale + 0.015:
                        st["kontakt"] += 1
                        if math.hypot(b.x - a.x, b.y - a.y) > 0.012:
                            st["rutsch"] += 1
                            st["erstes"].setdefault("rutsch", f)
                if math.degrees(p["head"].rotation_difference(cur["head"]).angle) > 50:
                    st["ruck"] += 1
                    st["erstes"].setdefault("ruck", f)
                if (cur["root"] - p["root"]).length * fps > 6.0:
                    st["tempo"] += 1
                    st["erstes"].setdefault("tempo", f)
            prev[rig.name] = cur
    for name, st in stats.items():
        clean = True
        if st["kontakt"] and st["rutsch"] / st["kontakt"] > 0.05:
            rep.add("Bewegung", "WARNUNG", f"Fuesse rutschen in {st['rutsch']} von {st['kontakt']} Bodenkontakt-Bildern", name, st["erstes"]["rutsch"])
            clean = False
        for key, label in (("arm", "Arm ueberstreckt (Ziel weiter weg als die Armlaenge)"),
                           ("bein", "Bein ueberstreckt (Ziel weiter weg als die Beinlaenge)"),
                           ("ruck", "Kopf dreht sich ruckartig (> 50 Grad pro Bild)"),
                           ("tempo", "Figur bewegt sich schneller als 6 m/s")):
            if st[key]:
                rep.add("Bewegung", "WARNUNG", f"{label}: {st[key]} Bild(er)", name, st["erstes"][key])
                clean = False
        if clean:
            rep.ok("Bewegung", f"{name}: keine rutschenden Fuesse, keine Ueberstreckung, keine Rucke")


def check_material(rep):
    missing, untyped = [], []
    for mat in bpy.data.materials:
        if mat.library or not mat.node_tree or mat.users == 0:
            continue
        if "studio_typ" not in mat:
            untyped.append(mat.name)
        for node in mat.node_tree.nodes:
            if node.bl_idname == "ShaderNodeTexImage":
                img = node.image
                if img is None or (img.source == "FILE" and not Path(bpy.path.abspath(img.filepath)).is_file()):
                    missing.append(mat.name)
    for m in missing:
        rep.add("Material", "FEHLER", "Bildtextur fehlt (rosa Flaechen / Flackern im Render)", m)
    if untyped:
        rep.add("Material", "INFO", f"{len(untyped)} Material(ien) nicht aus der Studio-Bibliothek: {', '.join(untyped[:6])}")
    # Flacker-Risiko: zwei Flaechen fast deckungsgleich (nur fuer flache Objekte auf dem Boden grob geprueft)
    deps = bpy.context.evaluated_depsgraph_get()
    flat = [o for o in rep.scene.objects if o.type == "MESH" and o.dimensions.z < 0.002 and not o.get("studio_boden")
            and naming.prefix_of(o.name) in ("PR", "ENV", "FX", "VH")]
    for ob in flat:
        if abs(ob.evaluated_get(deps).matrix_world.translation.z) < 0.002:
            rep.add("Material", "WARNUNG", "flache Flaeche liegt genau auf Bodenhoehe: Flacker-Gefahr, 2-5 mm anheben", ob.name)
    if not missing and not any(i["pruefung"] == "Material" and i["status"] == "WARNUNG" for i in rep.items):
        rep.ok("Material", "Keine fehlenden Texturen, keine deckungsgleichen Flaechen gefunden")


def check_lippen(rep):
    sc = rep.scene
    datei = sc.get("studio_viseme_datei")
    if not datei:
        rep.add("Lippen", "INFO", "Keine Lautliste hinterlegt (scene['studio_viseme_datei']): Lippenpruefung uebersprungen")
        return
    p = Path(datei) if Path(datei).is_absolute() else ROOT / datei
    if not p.is_file():
        rep.add("Lippen", "FEHLER", f"Lautliste nicht gefunden: {datei}")
        return
    data = json.loads(p.read_text(encoding="utf-8"))
    fps, tol = sc.render.fps / sc.render.fps_base, Q["lippen_toleranz_bilder"]
    from .bl_utils import fcurves_of
    for sprecher, visemes in data.get("sprecher", {}).items():
        rig = sc.objects.get(f"RIG_{sprecher}")
        if rig is None:
            rep.add("Lippen", "FEHLER", f"Sprecher '{sprecher}' hat keine Figur in der Szene")
            continue
        keys = sorted(kp.co[0] for fc in fcurves_of(rig) if fc.data_path.endswith('["mund"]') for kp in fc.keyframe_points)
        if not keys:
            rep.add("Lippen", "FEHLER", "spricht laut Lautliste, hat aber keine Mundbewegung", rig.name)
            continue
        soll = [round(v["t"] * fps) + int(data.get("versatz_bilder", 0)) for v in visemes]
        miss = [f for f in soll if min(abs(f - k) for k in keys) > tol]
        if len(miss) > 0.05 * len(soll):
            rep.add("Lippen", "FEHLER", f"{len(miss)} von {len(soll)} Lauten ohne passende Mundform (Toleranz {tol} Bilder)", rig.name, miss[0])
        stumm = [k for k in keys if min(abs(k - f) for f in soll) > 8]
        if len(stumm) > 2:
            rep.add("Lippen", "WARNUNG", f"Mund bewegt sich in {len(stumm)} Bild(ern), obwohl niemand spricht", rig.name, int(stumm[0]))
        if len(miss) <= 0.05 * len(soll) and len(stumm) <= 2:
            rep.ok("Lippen", f"{sprecher}: {len(soll)} Laute lippensynchron (Toleranz {tol} Bilder)")


def check_ton(rep):
    sc = rep.scene
    raw = sc.get("studio_ton_cues")
    aktionen = [m for m in sc.timeline_markers if m.name.startswith("AKTION")]
    if not raw:
        status = "WARNUNG" if aktionen else "INFO"
        rep.add("Ton", status, f"Keine Tonliste hinterlegt (scene['studio_ton_cues']), {len(aktionen)} Aktionsmarke(n) ohne Geraeusch")
        return
    cues = json.loads(raw)
    fps, tol = sc.render.fps / sc.render.fps_base, Q["ton_cue_toleranz_bilder"]
    for c in cues:
        p = Path(c["datei"]) if Path(c["datei"]).is_absolute() else ROOT / c["datei"]
        if not p.is_file():
            rep.add("Ton", "FEHLER", f"Tondatei fehlt: {c['datei']}", bild=round(c["t"] * fps))
        if not sc.frame_start <= round(c["t"] * fps) <= sc.frame_end:
            rep.add("Ton", "WARNUNG", f"Geraeusch '{c['datei']}' liegt ausserhalb des Bildbereichs", bild=round(c["t"] * fps))
    frames = [round(c["t"] * fps) for c in cues]
    ohne = [m for m in aktionen if not frames or min(abs(m.frame - f) for f in frames) > tol]
    for m in ohne:
        rep.add("Ton", "FEHLER", f"Aktion '{m.name}' ohne Geraeusch innerhalb von {tol} Bildern", bild=m.frame)
    if not ohne and not any(i["pruefung"] == "Ton" for i in rep.items):
        rep.ok("Ton", f"{len(cues)} Geraeusche vorhanden, alle {len(aktionen)} Aktionsmarken belegt")


CHECKS = {"technik": check_technik, "namen": check_namen, "figuren": check_figuren, "boden": check_boden,
          "schatten": check_schatten, "kamera": check_kamera, "bewegung": check_bewegung, "material": check_material,
          "lippen": check_lippen, "ton": check_ton}

# Welche Pruefungen zu welcher Produktionsstufe gehoeren (siehe docs/07_qualitaetssicherung.md)
STUFEN = {
    "S2_layout": ["technik", "namen", "figuren", "boden", "schatten", "kamera", "material"],
    "S3_animation": ["technik", "namen", "figuren", "boden", "kamera", "bewegung", "lippen"],
    "S4_licht_render": ["technik", "figuren", "boden", "schatten", "kamera", "material"],
    "S5_ton": ["ton", "lippen"],
    "alles": list(CHECKS),
}


def run(scene, stufe="alles"):
    rep = Report(scene, stufe)
    current = scene.frame_current
    for key in STUFEN[stufe]:
        try:
            CHECKS[key](rep)
        except Exception as exc:  # eine defekte Pruefung darf den Bericht nicht verhindern
            rep.add(key.capitalize(), "FEHLER", f"Pruefung abgebrochen: {type(exc).__name__}: {exc}")
    scene.frame_set(current)
    return rep


def write(rep, name, out_dir=None):
    out_dir = Path(out_dir) if out_dir else path("qa") / "berichte"
    out_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now().strftime("%Y-%m-%d_%H%M")
    base = out_dir / f"{rep.stufe}_{name}_{stamp}"
    c = rep.counts()
    lines = [f"# Qualitaetsbericht {rep.stufe}: {name}", "",
             f"- Datum: {datetime.now().strftime('%d.%m.%Y %H:%M')}",
             f"- Szene: {rep.scene.name}, Bilder {rep.scene.frame_start}-{rep.scene.frame_end}",
             f"- Datei: {rel(bpy.data.filepath) if bpy.data.filepath else '(nicht gespeichert)'}",
             f"- **Ergebnis: {rep.verdict()}** ({c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise, {c['OK']} bestanden)",
             "", "| Status | Pruefung | Objekt | Bild | Befund |", "|---|---|---|---|---|"]
    for it in sorted(rep.items, key=lambda i: (ORDER[i["status"]], i["pruefung"])):
        lines.append(f"| {it['status']} | {it['pruefung']} | {it['objekt'] or ''} | {it['bild'] if it['bild'] is not None else ''} | {it['text']} |")
    base.with_suffix(".md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    base.with_suffix(".json").write_text(json.dumps(
        {"stufe": rep.stufe, "name": name, "ergebnis": rep.verdict(), "zaehler": c, "befunde": rep.items},
        indent=2, ensure_ascii=False), encoding="utf-8")
    return base.with_suffix(".md")
