"""Qualitätssicherung in Blender (Szenen-Ebene).

run(scene) prüft automatisch:
  technik      – Auflösung, fps, Farbmanagement, Engine, Bewegungsunschärfe
  figuren      – Steckbrief-Treue (Größe, Kopfradius, Farben, Skalierung), Gesichts-Atlas vorhanden
  boden        – schwebende Figuren (Fußsohle über Boden), rutschende Füße
  durchdringung– Kopf/Rumpf stecken in anderen Objekten
  objekte      – schwebende Requisiten (Tag studio_steht), fehlende Materialien/Bilder
  schatten     – Lichter ohne Schatten, Objekte ohne Schattenwurf
  kamera       – zu schnelle Drehung (außer Marker 'reissschwenk'), ungewolltes Rollen
  animation    – Sprünge/Pops in Knochenbahnen
  lipsync      – Mund offen, wenn Stimme zu hören ist / zu in Pausen (wenn Tonspur angegeben)
  namen        – Studio-Präfixe

Ergebnis: Liste von Befunden + Bericht als JSON und Markdown.
Status: OK | WARNUNG | FEHLER. Toleranzen in TOL.
"""
import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree

from . import character as character_mod
from . import config, face

TOL = {
    "boden_luft_m": 0.02,            # Fuß mehr als 2 cm über dem Boden = schwebt
    "boden_luft_frames": 4,          # ... länger als 4 Frames
    "fuss_rutschen_m": 0.004,        # Standfuß bewegt sich > 4 mm pro Frame = rutscht
    "kamera_grad_pro_frame": 6.0,    # schneller ist nur in 'reissschwenk'-Markern erlaubt
    "kamera_rollen_grad": 3.0,
    "pop_kopf_koerper": 27.0,        # max. Beschleunigung in Figurhöhen/s² (Kopf, Körper) – darüber "Pop"
    "pop_hand": 72.0,                # Hände dürfen schneller (Cartoon-Gesten), Teleport-Sprünge liegen weit darüber
    "farbe_toleranz": 0.02,
    "lipsync_offen_min": 0.55,
    "lipsync_zu_min": 0.75,
}
PREFIXES = tuple(config.PREFIX.values()) + ("NG_", "IMG_", "WLD_")


class Report:
    def __init__(self, stage):
        self.stage = stage; self.items = []

    def add(self, check, status, detail, frame=None, obj=None):
        self.items.append({"pruefung": check, "status": status, "detail": detail, "frame": frame, "objekt": obj})

    def summary(self):
        s = {"OK": 0, "WARNUNG": 0, "FEHLER": 0}
        for i in self.items:
            s[i["status"]] += 1
        return s

    def write(self, folder, name="qa_szene"):
        os.makedirs(folder, exist_ok=True)
        data = {"stufe": self.stage, "zusammenfassung": self.summary(), "befunde": self.items,
                "datei": bpy.data.filepath, "studio_version": config.STUDIO_VERSION}
        Path(folder, f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        lines = [f"# QA-Bericht – {self.stage}", "", f"Datei: `{bpy.data.filepath or '(ungespeichert)'}`", "",
                 "| Status | Anzahl |", "|---|---|"] + [f"| {k} | {v} |" for k, v in self.summary().items()] + ["",
                 "| Prüfung | Status | Detail | Frame | Objekt |", "|---|---|---|---|---|"]
        for i in self.items:
            lines.append(f"| {i['pruefung']} | {i['status']} | {i['detail']} | {i['frame'] or ''} | {i['objekt'] or ''} |")
        Path(folder, f"{name}.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
        return data


def _characters(scene):
    return [o for o in scene.objects if o.type == "ARMATURE" and o.get("studio_typ") == "figur"]


def _markers(scene, name):
    ms = sorted([m.frame for m in scene.timeline_markers if m.name.lower().startswith(name)])
    return ms


def _near_marker(frame, markers, window=12):
    return any(abs(frame - m) <= window for m in markers)


# ---------------------------------------------------------------------------------
def check_technik(scene, rep, preview=False):
    r = scene.render
    ok = (r.resolution_x, r.resolution_y) == config.RESOLUTION and r.resolution_percentage == 100
    if not ok and preview and (r.resolution_x, r.resolution_y) == config.RESOLUTION:
        rep.add("technik.aufloesung", "WARNUNG", f"Vorschau mit {r.resolution_percentage} % – Endrender mit 100 %")
    else:
        rep.add("technik.aufloesung", "OK" if ok else "FEHLER", f"{r.resolution_x}x{r.resolution_y} @ {r.resolution_percentage}%")
    rep.add("technik.fps", "OK" if r.fps in config.FPS_OPTIONS and r.fps_base == 1.0 else "FEHLER", f"{r.fps} fps")
    vt = scene.view_settings.view_transform
    rep.add("technik.farbmanagement", "OK" if vt in (config.VIEW_TRANSFORM, config.VIEW_TRANSFORM_FALLBACK) else "WARNUNG", vt)
    rep.add("technik.bewegungsunschaerfe", "OK" if (r.use_motion_blur or preview) else "WARNUNG",
            "an" if r.use_motion_blur else ("aus (Vorschau)" if preview else "aus (Reißschwenks wirken dann ruckelig)"))
    rep.add("technik.kamera", "OK" if scene.camera else "FEHLER", scene.camera.name if scene.camera else "keine Kamera")


def check_figuren(scene, rep):
    for rig in _characters(scene):
        cid = rig.get("studio_char_id")
        try:
            spec = character_mod.load_spec(cid)
        except FileNotFoundError:
            rep.add("figuren.steckbrief", "FEHLER", f"Steckbrief {cid}.json fehlt", obj=rig.name); continue
        if spec["_hash"] != rig.get("studio_spec_hash"):
            rep.add("figuren.steckbrief", "WARNUNG", "Steckbrief wurde nach dem Bau geändert – Figur neu bauen", obj=rig.name)
        m = character_mod.measures(spec)
        sc = rig.matrix_world.to_scale()
        if max(abs(s - 1.0) for s in sc) > 1e-3:
            rep.add("figuren.skalierung", "FEHLER", f"Rig skaliert {tuple(round(s, 3) for s in sc)} – Proportionen weichen ab", obj=rig.name)
        head = next((o for o in rig.children_recursive if o.name.endswith("_Kopf")), None)
        if head is None:
            rep.add("figuren.kopf", "FEHLER", "Kopf fehlt", obj=rig.name); continue
        r_real = max(abs(v.co.x) for v in head.data.vertices) * head.matrix_world.to_scale().x   # ohne Kontur-Modifier
        if abs(r_real - m["R"]) > 0.01 * m["R"] + 1e-4:
            rep.add("figuren.kopfgroesse", "FEHLER", f"Kopfradius {r_real:.3f} m statt {m['R']:.3f} m", obj=head.name)
        else:
            rep.add("figuren.kopfgroesse", "OK", f"{r_real:.3f} m", obj=head.name)
        # Farben: Material-Farbe gegen Steckbrief
        want = {"Oberteil": spec["oberteil"]["farbe"]}
        if spec.get("haare"):
            want["Haare"] = spec["haare"].get("farbe")
        for o in rig.children_recursive:
            for slot in getattr(o, "material_slots", []):
                mat = slot.material
                if not mat or "studio_farbe" not in mat:
                    continue
                for part, hexv in want.items():
                    if mat.name.endswith(f"_{part}") and hexv and mat["studio_farbe"].lower() != hexv.lower():
                        rep.add("figuren.farbe", "FEHLER", f"{mat.name}: {mat['studio_farbe']} statt {hexv}", obj=o.name)
        for layer in face.LAYER_ORDER:
            if not os.path.exists(face.atlas_path(layer)):
                rep.add("figuren.gesicht", "FEHLER", f"Gesichts-Atlas {layer} fehlt")
        rep.add("figuren.steckbrief", "OK", f"{cid} geprüft", obj=rig.name)


def _ground_trees(scene, dg):
    """BVH-Bäume aller möglichen Untergründe (alles außer Figuren, Dunst und Lichtern)."""
    trees = []
    for o in scene.objects:
        if o.type != "MESH" or o.get("studio_char_id") or o.name.startswith("SET_Dunst") or not o.visible_get():
            continue
        try:
            trees.append((o, BVHTree.FromObject(o, dg), o.matrix_world.copy()))
        except Exception:  # noqa: BLE001
            pass
    return trees


def _ground_z(scene, dg, origin, exclude, trees=None):
    """Höhe des Untergrunds unter einem Punkt (höchster Treffer unterhalb von origin + 0,25 m)."""
    trees = trees if trees is not None else _ground_trees(scene, dg)
    start = Vector(origin) + Vector((0, 0, 0.25))
    best = None
    for o, tree, mw in trees:
        if o.name in exclude:
            continue
        inv = mw.inverted()
        lo = inv @ start
        ld = (inv.to_3x3() @ Vector((0, 0, -1))).normalized()
        loc, nrm, idx, dist = tree.ray_cast(lo, ld, 10.0)
        if loc is not None:
            z = (mw @ loc).z
            if best is None or z > best:
                best = z
    return best


def check_boden_und_bewegung(scene, rep, step=1):
    dg = bpy.context.evaluated_depsgraph_get()
    rigs = _characters(scene)
    if not rigs:
        return
    jumps = _markers(scene, "sprung")
    tracks = {r.name: {"L": [], "R": [], "pop": {b: [] for b in ("head", "hand_ik.L", "hand_ik.R", "body")}} for r in rigs}
    frames = list(range(scene.frame_start, scene.frame_end + 1, step))
    trees = _ground_trees(scene, dg)          # Untergründe gelten als statisch
    for f in frames:
        scene.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        for rig in rigs:
            excl = {o.name for o in rig.children_recursive} | {rig.name}
            for s in ("L", "R"):
                pb = rig.pose.bones[f"foot_ik.{s}"]
                sole = rig.matrix_world @ (pb.head - Vector((0, 0, rig.data.bones[f"foot_ik.{s}"].head_local.z)))
                gz = _ground_z(scene, dg, sole, excl, trees)
                tracks[rig.name][s].append((f, sole.copy(), None if gz is None else sole.z - gz))
            for b in tracks[rig.name]["pop"]:
                tracks[rig.name]["pop"][b].append(rig.matrix_world @ rig.pose.bones[b].head)
    for rig in rigs:
        t = tracks[rig.name]
        float_run, worst_float = 0, (0.0, None)
        slide_cnt, worst_slide = 0, (0.0, None)
        for i, f in enumerate(frames):
            gaps = [t[s][i][2] for s in ("L", "R") if t[s][i][2] is not None]
            if gaps and min(gaps) > TOL["boden_luft_m"] and not _near_marker(f, jumps, 20):
                float_run += 1
                if min(gaps) > worst_float[0]:
                    worst_float = (min(gaps), f)
            else:
                float_run = 0
            if float_run == TOL["boden_luft_frames"] + 1:
                rep.add("boden.schweben", "FEHLER", f"Figur schwebt ({worst_float[0] * 100:.1f} cm)", frame=f, obj=rig.name)
            if gaps and min(gaps) < -0.03:
                rep.add("boden.einsinken", "WARNUNG", f"Fuß {abs(min(gaps)) * 100:.1f} cm im Boden", frame=f, obj=rig.name)
            if i > 0:
                for s in ("L", "R"):
                    (_, p0, g0), (_, p1, g1) = t[s][i - 1], t[s][i]
                    if g0 is not None and g1 is not None and g0 < 0.006 and g1 < 0.006:
                        mv = (Vector((p1.x, p1.y)) - Vector((p0.x, p0.y))).length / step
                        if mv > TOL["fuss_rutschen_m"]:
                            slide_cnt += 1
                            if mv > worst_slide[0]:
                                worst_slide = (mv, f)
        rep.add("boden.schweben", "OK" if worst_float[0] <= TOL["boden_luft_m"] or float_run < TOL["boden_luft_frames"] else "WARNUNG",
                f"größte Luft unter den Füßen {worst_float[0] * 100:.1f} cm", frame=worst_float[1], obj=rig.name)
        rep.add("boden.fuesse_rutschen", "OK" if slide_cnt == 0 else ("WARNUNG" if slide_cnt < 5 else "FEHLER"),
                f"{slide_cnt} Frames mit rutschendem Standfuß (max {worst_slide[0] * 1000:.1f} mm/Frame)", frame=worst_slide[1], obj=rig.name)
        pops = 0
        fps = scene.render.fps
        H = rig.get("studio_hoehe_m", 1.8)
        for b, pts in t["pop"].items():
            lim = (TOL["pop_hand"] if b.startswith("hand") else TOL["pop_kopf_koerper"]) * H / (fps * fps)   # m/Frame²
            for i in range(1, len(pts) - 1):
                acc = (pts[i + 1] - 2 * pts[i] + pts[i - 1]).length / (step * step)
                if acc > lim:
                    pops += 1
                    if pops <= 3:
                        rep.add("animation.pop", "WARNUNG", f"Sprung in Bahn von {b} ({acc:.3f} m/Frame², Grenze {lim:.3f})", frame=frames[i], obj=rig.name)
        if pops == 0:
            rep.add("animation.pop", "OK", "keine Sprünge in Kopf/Hand/Körper-Bahnen", obj=rig.name)


def check_durchdringung(scene, rep, frames=None):
    dg = bpy.context.evaluated_depsgraph_get()
    rigs = _characters(scene)
    others = [o for o in scene.objects if o.type == "MESH" and not o.get("studio_char_id") and o.visible_get()
              and not o.name.startswith(("SET_Boden", "GEO_Boden"))]
    frames = frames or [scene.frame_start, (scene.frame_start + scene.frame_end) // 2, scene.frame_end]
    found = 0
    for f in frames:
        scene.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        trees = []
        for o in others:
            try:
                trees.append((o, BVHTree.FromObject(o, dg)))
            except Exception:
                continue
        for rig in rigs:
            head = next((c for c in rig.children_recursive if c.name.endswith("_Kopf")), None)
            if not head:
                continue
            ev = head.evaluated_get(dg)
            c = ev.matrix_world.translation
            r = head.dimensions.x / 2
            for o, tree in trees:
                loc_local = o.matrix_world.inverted() @ c
                hit = tree.find_nearest(loc_local, r)
                if hit and hit[0] is not None:
                    d = ((o.matrix_world @ hit[0]) - c).length
                    if d < r * 0.85:
                        found += 1
                        rep.add("durchdringung.kopf", "FEHLER", f"Kopf steckt in {o.name} ({(r - d) * 100:.1f} cm)", frame=f, obj=rig.name)
    if found == 0:
        rep.add("durchdringung", "OK", f"keine Kopf-Durchdringung in Frames {frames}")


def check_objekte(scene, rep):
    dg = bpy.context.evaluated_depsgraph_get()
    for o in scene.objects:
        if o.type == "MESH":
            if not o.material_slots or not any(s.material for s in o.material_slots):
                rep.add("objekte.material", "WARNUNG", "kein Material", obj=o.name)
            if o.get("studio_steht"):
                bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
                low = min(p.z for p in bb); cx = sum(p.x for p in bb) / 8; cy = sum(p.y for p in bb) / 8
                gz = _ground_z(scene, dg, (cx, cy, low + 0.001), {o.name})
                if gz is not None and low - gz > TOL["boden_luft_m"]:
                    rep.add("objekte.schwebt", "FEHLER", f"{(low - gz) * 100:.1f} cm über dem Untergrund", obj=o.name)
    for img in bpy.data.images:
        if img.source == "FILE" and img.filepath and not img.packed_file:
            if not os.path.exists(bpy.path.abspath(img.filepath)):
                rep.add("objekte.bilddatei", "FEHLER", f"fehlt: {img.filepath}", obj=img.name)


def check_schatten(scene, rep):
    for o in scene.objects:
        if o.type == "LIGHT" and hasattr(o.data, "use_shadow") and not o.data.use_shadow:
            rep.add("schatten.licht", "WARNUNG", "Licht wirft keine Schatten", obj=o.name)
        if o.type == "MESH" and not o.visible_shadow and not o.get("studio_ohne_schatten"):
            rep.add("schatten.objekt", "WARNUNG", "Objekt wirft keinen Schatten", obj=o.name)
    if not any(o.type == "LIGHT" for o in scene.objects):
        rep.add("schatten.licht", "WARNUNG", "keine Lichtquelle – nur Weltlicht, kaum Schatten")
    else:
        rep.add("schatten", "OK", "Lichter mit Schatten vorhanden")


def check_kamera(scene, rep):
    cam = scene.camera
    if not cam:
        return
    whips = _markers(scene, "reissschwenk"); dutch = _markers(scene, "dutch")
    prev, worst, rolled = None, (0.0, None), 0
    for f in range(scene.frame_start, scene.frame_end + 1):
        scene.frame_set(f)
        mw = cam.matrix_world
        fwd = (mw.to_3x3() @ Vector((0, 0, -1))).normalized()
        up = (mw.to_3x3() @ Vector((0, 1, 0))).normalized()
        if prev is not None:
            ang = math.degrees(prev.angle(fwd, 0.0))
            if ang > TOL["kamera_grad_pro_frame"] and not _near_marker(f, whips):
                if ang > worst[0]:
                    worst = (ang, f)
        prev = fwd
        right = fwd.cross(Vector((0, 0, 1)))
        if right.length > 1e-3:
            ideal_up = right.normalized().cross(fwd)
            roll = math.degrees(ideal_up.angle(up, 0.0))
            if roll > TOL["kamera_rollen_grad"] and not _near_marker(f, dutch, 60):
                rolled += 1
    rep.add("kamera.tempo", "OK" if worst[1] is None else "WARNUNG",
            "keine zu schnelle Drehung" if worst[1] is None else f"{worst[0]:.1f}°/Frame ohne Marker 'reissschwenk'", frame=worst[1], obj=cam.name)
    rep.add("kamera.rollen", "OK" if rolled == 0 else "WARNUNG",
            "Horizont gerade" if rolled == 0 else f"{rolled} Frames mit Rollen > {TOL['kamera_rollen_grad']}° ohne Marker 'dutch'", obj=cam.name)


def check_lipsync(scene, rep, audio_path, rig_name):
    import wave
    import numpy as np
    rig = scene.objects.get(rig_name)
    if not rig or not os.path.exists(audio_path):
        rep.add("lipsync", "WARNUNG", "Tonspur oder Rig nicht gefunden"); return
    with wave.open(audio_path) as w:
        sr = w.getframerate(); n = w.getnframes(); ch = w.getnchannels(); sw = w.getsampwidth()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype={2: np.int16, 4: np.int32}[sw]).astype(np.float32)
    a = a.reshape(-1, ch).mean(axis=1); a /= (np.abs(a).max() + 1e-9)
    fps = scene.render.fps; spf = sr / fps
    env = np.array([np.sqrt(np.mean(a[int(i * spf):int((i + 1) * spf)] ** 2) + 1e-12) for i in range(int(len(a) / spf))])
    voiced = env > max(0.02, np.percentile(env, 30) * 1.5)
    closed = {face.index("mund", s) for s in ("ruhe", "mbp", "laecheln", "traurig", "schief", "wellig")}
    open_ok = zu_ok = n_v = n_s = 0
    start = scene.frame_start
    for i, v in enumerate(voiced):
        scene.frame_set(start + i)
        is_open = int(round(rig["mund"])) not in closed
        silent_run = not voiced[max(0, i - 4):i + 5].any()
        if v:
            n_v += 1; open_ok += is_open
        elif silent_run:
            n_s += 1; zu_ok += (not is_open)
    r_open = open_ok / max(1, n_v); r_zu = zu_ok / max(1, n_s)
    rep.add("lipsync.offen_bei_stimme", "OK" if r_open >= TOL["lipsync_offen_min"] else "FEHLER", f"{r_open * 100:.0f} % der Sprech-Frames mit offenem Mund", obj=rig_name)
    rep.add("lipsync.zu_in_pausen", "OK" if r_zu >= TOL["lipsync_zu_min"] else "FEHLER", f"{r_zu * 100:.0f} % der Pausen-Frames mit geschlossenem Mund", obj=rig_name)


def check_namen(scene, rep):
    bad = [o.name for o in scene.objects if not o.name.startswith(PREFIXES)]
    rep.add("namen", "OK" if not bad else "WARNUNG", "alle Objekte mit Studio-Präfix" if not bad else f"ohne Präfix: {', '.join(bad[:8])}")


def run(scene=None, stage="Animation", out_dir=None, audio=None, lipsync_rig=None, frame_step=1, preview=False):
    """preview=True: Vorschau-Renders (reduzierte Auflösung, ohne Bewegungsunschärfe) gelten nicht als Fehler."""
    sc = scene or bpy.context.scene
    keep = sc.frame_current
    rep = Report(stage + (" (Vorschau)" if preview else ""))
    check_technik(sc, rep, preview)
    check_figuren(sc, rep)
    check_boden_und_bewegung(sc, rep, frame_step)
    check_durchdringung(sc, rep)
    check_objekte(sc, rep)
    check_schatten(sc, rep)
    check_kamera(sc, rep)
    if audio and lipsync_rig:
        check_lipsync(sc, rep, audio, lipsync_rig)
    check_namen(sc, rep)
    sc.frame_set(keep)
    if out_dir:
        rep.write(out_dir)
    return rep
