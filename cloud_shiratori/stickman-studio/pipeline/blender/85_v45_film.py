"""85_v45_film.py - baut einen Film aus einer DREHBUCH-DATEI (Version 4.5).

Ablauf (alles aus der Datei charakterdesign_v4_5/drehbuch/<name>.json):
  1. python pipeline/tools/v45_dialog_ton.py [drehbuch.json]                 (Stimmen)
  2. blender -b --factory-startup -P pipeline/blender/85_v45_film.py -- [drehbuch.json] --zeitplan
        -> die Regie rechnet Plaetze, Wege und Dauern und schreibt die Pausen nach ton/zeitplan.json
  3. python pipeline/tools/v45_dialog_ton.py [drehbuch.json] --ohne-stimme   (Ton mit diesen Pausen neu zusammensetzen)
  4. blender -b --factory-startup -P pipeline/blender/85_v45_film.py -- [drehbuch.json] --nur-szene [--bilder 40,120]
        -> Szene bauen, Kamera planen, Hintergrund, Schutz und Pruefungen; speichert die .blend
  5. blender -b <szene.blend> -P pipeline/blender/86_v45_bilder.py -- 1-ENDE  (Bilder)
  6. python pipeline/tools/v45_mischung.py ...                                (Ton und Video)

Was im Drehbuch steht: Ausstattung, Orte, Figuren, Szenen mit Aufstellung und Ablauf (Saetze und Handlungen).
Was die Pipeline rechnet: Plaetze, Wege, Zeiten, Gesten-Zeitpunkte, Reaktionen, Kamera, Hintergrund, Ton-Pausen.
"""
import argparse
import hashlib
import importlib.util
import json
import math
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

from studio import lighting, qa_scene, render, stage  # noqa: E402
from studio.bl_utils import fcurves_of, new_action, save_blend, set_interpolation  # noqa: E402
from studio.config import ROOT  # noqa: E402
from studio.v3 import mat3  # noqa: E402
from studio.v41 import gesicht41, pruefung41, requisit41  # noqa: E402
from studio.v42 import kamera42, pruefung42, strasse42  # noqa: E402
from studio.v43 import leben43, motion43, pruefung43  # noqa: E402
from studio.v44 import aufstellung44, hand44, kamera44, leben44, pruefung44  # noqa: E402
from studio.v45 import figur45, kamera45, leben45, motion45, pruefung45, regie45, requisit45, schutz45  # noqa: E402

_spec = importlib.util.spec_from_file_location("t41", Path(__file__).with_name("73_v41_test.py"))
t41 = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t41)
F, keys_weg, pruefe_bild = t41.F, t41.keys_weg, t41.pruefe_bild

V44, V45 = ROOT / "charakterdesign_v4_4", ROOT / "charakterdesign_v4_5"
SPECS = V45 / "03_figuren" / "specs"
GZ = strasse42.GEHWEG_Z
SITZ_Z = GZ + leben43.SITZ_HOEHE
PASSANTEN_NEU = {
    "passant_c": ("passant_b", {"name": "Passantin (Gespraech)", "rolle": "Hintergrund: unterhaelt sich",
                                "rumpf": {"farbe": "#C8573C", "hose": "#3B4252", "schuhe": "#2E2E36"}, "haare": {"farbe": "#2E2A28"}}),
    "passant_d": ("passant_a", {"name": "Passant (Gespraech)", "rolle": "Hintergrund: unterhaelt sich",
                                "rumpf": {"farbe": "#3E6C9A", "hemd": "#F2EEE2", "schuhe": "#3A2E28"}, "haare": {"farbe": "#8A8A8A"},
                                "gesicht": {"fest": [], "bartfarbe": "#8A8A8A"}}),
}


def zeit_log(t0, was):
    print(f"[{time.time() - t0:6.1f} s] {was}", flush=True)


def sichtbar_ab(fig, an, aus=None, extra=()):
    """Figur erst ab Bild 'an' sichtbar (und ab 'aus' wieder weg): Rig-Eigenschaft 'studio_versteckt', die jedes Teil
    ueber einen Treiber liest (Verfahren aus 4.4)."""
    rig = fig["rig"]
    for fc in [c for c in fcurves_of(rig) if "studio_versteckt" in c.data_path]:
        while len(fc.keyframe_points):
            fc.keyframe_points.remove(fc.keyframe_points[0], fast=True)
    for f, wert in ((1, 1.0 if an > 1 else 0.0), (an, 0.0)) + (((aus, 1.0),) if aus else ()):
        rig["studio_versteckt"] = wert
        rig.keyframe_insert('["studio_versteckt"]', frame=f)
    set_interpolation(rig, "CONSTANT", path_contains="studio_versteckt")
    teile = [o for o in fig["collection"].all_objects if o is not None and o is not rig] + list(extra)
    for ob in teile:
        for pfad in ("hide_render", "hide_viewport"):
            fc = ob.animation_data.drivers.find(pfad) if ob.animation_data else None
            if fc is None:
                if pfad == "hide_viewport":
                    continue
                fc = ob.driver_add(pfad)
                fc.driver.type = "SCRIPTED"
                fc.driver.expression = "0"
            drv = fc.driver
            if not any(v.name == "versteckt" for v in drv.variables):
                var = drv.variables.new()
                var.name, var.type = "versteckt", "SINGLE_PROP"
                var.targets[0].id = rig
                var.targets[0].data_path = '["studio_versteckt"]'
                drv.expression = f"(({drv.expression}) + (versteckt > 0.5)) > 0"
    return teile


def versteckt(d, f):
    fc = next((c for c in fcurves_of(d.rig) if "studio_versteckt" in c.data_path), None)
    return fc is not None and fc.evaluate(f) > 0.5


def tief(a, b):
    out = json.loads(json.dumps(a))
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = tief(out[k], v)
        else:
            out[k] = v
    return out


def main():
    t0 = time.time()
    ap = argparse.ArgumentParser()
    ap.add_argument("drehbuch", nargs="?", default=str(V45 / "drehbuch" / "der_blumenstrauss.json"))
    ap.add_argument("--zeitplan", action="store_true")
    ap.add_argument("--nur-szene", action="store_true")
    ap.add_argument("--ohne-pruefung", action="store_true")
    ap.add_argument("--ohne-schutz", action="store_true")
    ap.add_argument("--bilder", default=None)
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    buch = json.loads(Path(a.drehbuch).read_text(encoding="utf-8"))
    KENN = buch["kennung"]
    BASE = V45 / "05_animationstest" if KENN == "produktionstest_v45" else V45 / "weitere" / KENN
    PRUEF = V45 / "06_pruefung" if KENN == "produktionstest_v45" else BASE / "pruefung"
    vorschau = not (BASE / "ton" / "dialog.json").is_file()
    if vorschau and not a.zeitplan:
        raise SystemExit("Noch keine Stimmen: erst v45_dialog_ton.py - oder --zeitplan fuer eine Plan-Vorschau ohne Ton.")
    dialog = regie45.schaetze_dialog(buch) if vorschau else json.loads((BASE / "ton" / "dialog.json").read_text(encoding="utf-8"))
    mundton = None if vorschau else json.loads((BASE / "ton" / "mund.json").read_text(encoding="utf-8"))
    hat_plan = (BASE / "ton" / "zeitplan.json").is_file()
    fest = hat_plan and not a.zeitplan
    LICHT = buch.get("licht", "tag_mittag")
    plan_log, korrektur_log, hintergrund_log, schutz_log = [], [], [], []

    # ------------------------------------------------------------------ Figuren: unveraendert aus 4.4 (Kopie + Pruefsumme)
    SPECS.mkdir(parents=True, exist_ok=True)
    gleich = {}
    for p in sorted((V44 / "03_figuren" / "specs").glob("*.json")):
        ziel = SPECS / p.name
        if not ziel.exists():
            shutil.copyfile(p, ziel)
        gleich[p.name] = hashlib.sha256(p.read_bytes()).hexdigest() == hashlib.sha256(ziel.read_bytes()).hexdigest()
    for cid, (vorlage, aenderung) in PASSANTEN_NEU.items():
        ziel = SPECS / f"{cid}.json"
        if not ziel.exists():
            sp = tief(json.loads((SPECS / f"{vorlage}.json").read_text(encoding="utf-8")), aenderung)
            sp["id"] = cid
            ziel.write_text(json.dumps(sp, indent=1, ensure_ascii=False), encoding="utf-8")
    print("SPECS_GLEICH_4_4", gleich)

    # ------------------------------------------------------------------ Szene und Ausstattung aus dem Drehbuch
    scene, cam = stage.new_stage(f"SC_{KENN}", LICHT, "final", boden_material="MAT_welt_sand")
    scene.eevee.use_raytracing = False
    scene.eevee.shadow_ray_count, scene.eevee.shadow_step_count = 4, 16
    strasse42.strasse42(scene)
    mat3.toenen(LICHT)
    M = leben43.materialien()
    obj = bpy.data.collections["COL_objekte"]
    for alt in ("PR_cafe_tisch", "PR_baum", "PR_baum_links", "PR_kuebel_cafe", "PR_bank"):
        ob = bpy.data.objects.get(alt)
        if ob:
            for k in list(ob.children):
                bpy.data.objects.remove(k, do_unlink=True)
            bpy.data.objects.remove(ob, do_unlink=True)
    for name in ("PR_baum_krone", "PR_baum_links_krone"):
        ob = bpy.data.objects.get(name)
        if ob:
            bpy.data.objects.remove(ob, do_unlink=True)
    baenke, tische, feste_baeume = {}, {}, []
    for i, au in enumerate(buch.get("ausstattung", [])):
        x, y = au["ort"]
        if au["art"] == "bank":
            baenke[au["name"]] = leben43.bank(obj, M, x, y, au["name"])
        elif au["art"] == "tisch":
            tische[au["name"]] = (leben43.tisch(obj, M, x, y, au["name"]), (x, y))
        elif au["art"] == "kuebel":
            leben43.topfpflanze(obj, M, x, y, au["name"], 1.15, seed=4 + i)
        elif au["art"] == "baum":
            st_, kr_ = leben43.baum(obj, M, x, y, au["name"], au.get("form", 0), seed=70 + i)
            feste_baeume.append({"x": x, "y": y, "stamm": st_, "krone": kr_, "name": au["name"]})
    fassaden_baeume = []
    for i, (bx_, by_) in enumerate(((-8.70, 1.92),)):   # 4.45 entfernt (verdeckte ein Drittel des Blumen-Schilds); 0.78 entfernt (versperrte
        # den Weg an der Hauswand: Lea musste VOR dem Gespraech am Cafe vorbei und lief Max in den Weg - gemessen)
        st_, kr_ = leben43.baum(obj, M, bx_, by_, f"PR_baum45_{i}", 1, seed=40 + i)
        fassaden_baeume.append({"x": bx_, "y": by_, "stamm": st_, "krone": kr_})
    bpy.context.view_layer.update()
    welt = aufstellung44.Welt(scene)
    zeit_log(t0, f"Hindernisse gelesen: {len(welt.hindernisse)}")

    # ------------------------------------------------------------------ Figuren bauen
    figs = {}
    haupt_ids = list(buch["figuren"])
    pass_ids = ["passant_a", "passant_b", "passant_c", "passant_d"]
    for cid in haupt_ids + pass_ids:
        fig = figur45.build(json.loads((SPECS / f"{cid}.json").read_text(encoding="utf-8")), bpy.data.collections["COL_figuren"], cam)
        new_action(fig["rig"], f"ACT_film45_{cid}")
        fig["rig"]["studio_rolle"] = "hintergrund" if cid.startswith("passant") else "neben"
        figs[cid] = fig
    for i, cid in enumerate(pass_ids):
        figs[cid]["rig"].location = (-14.5 - i, 1.2, GZ)
        figs[cid]["rig"].rotation_euler = (0.0, 0.0, math.radians(90.0))

    # ================================================================ REGIE: Drehbuch -> Bewegung
    R = regie45.Regie(buch, dialog["zeilen"], scene, cam, welt, figs, obj, fest=fest, log=plan_log)
    DH = R.besetzen()
    ENDE = R.planen()
    for h_ in R.hinweise:
        print("  REGIE-HINWEIS", h_)
    if a.zeitplan:
        zp = R.zeitplan()
        if vorschau:                                          # Plan-Vorschau ohne Ton: Plaetze, Wege, Zeiten, Einstellungen
            takte_v = [t for t in R.takte if not (t["art"] == "dialog" and any(b["art"] == "bewegung" and b["von"] <= t["von"] <= b["bis"] for b in R.takte))]
            einst_v = kamera45.regeln(takte_v, R.kamera_szenen, ENDE)
            BASE.mkdir(parents=True, exist_ok=True)
            (BASE / "plan_vorschau.json").write_text(json.dumps({
                "titel": buch["titel"], "hinweis": "Plan-Vorschau ohne Stimmen: Satzlaengen aus der Wortzahl geschaetzt.",
                "laenge_s": round(ENDE / 30.0, 1), "zeitplan": zp, "planung": plan_log, "hinweise_der_regie": R.hinweise,
                "einstellungen": [{"nr": x.nr, "art": x.art, "von": x.von, "bis": x.bis, "figuren": x.subjekte, "grund": x.quelle} for x in einst_v]},
                indent=1, ensure_ascii=False, default=str), encoding="utf-8")
            print("PLAN-VORSCHAU", BASE / "plan_vorschau.json", f"{ENDE / 30.0:.1f} s,", len(einst_v), "Einstellungen")
            for x in einst_v:
                print(f"  EINST {x.nr:2} {x.art:9} {x.von:5}-{x.bis:5} {'/'.join(x.subjekte):28} {x.quelle[:70]}")
            return
        (BASE / "ton" / "zeitplan.json").write_text(json.dumps(zp, indent=1), encoding="utf-8")
        print("ZEITPLAN", json.dumps(zp["pause_vor"]), "nachlauf", zp["nachlauf"], "Ende Bild", ENDE, f"= {ENDE / 30.0:.1f} s")
        for e_ in plan_log:
            if "ankunft" in e_ or "kontakt" in e_ or "sitzt_ab" in e_:
                print("  PLAN", {k: v for k, v in e_.items() if k != "weg"})
        return
    if fest:
        ENDE = F(dialog["dauer_s"]) - 1
        R.ENDE = ENDE
        R.takte[-1]["bis"] = ENDE
    s, e = R.s, R.e
    alle = [DH[c] for c in haupt_ids]
    HAUPT = set(haupt_ids)
    scene.frame_start, scene.frame_end = 1, ENDE
    leben43.wolken_ziehen(1, ENDE, 1.4)
    Z = {z["nr"]: z for z in dialog["zeilen"]}

    # ---- Mund aus der Tonspur, Nachbilder
    for d in alle:
        fenster = [(s[n] - 2, e[n] + 2) for n, z in Z.items() if z["sprecher"] == d.cid]
        if fenster:
            keys_weg(d.rig, "mund", fenster)
            d.mund_spur([m for m in mundton["mund"][d.cid] if any(a0 <= m["bild"] <= b0 for a0, b0 in fenster)])
    for cid, f, gef in R.nachbilder:
        mund = gesicht41.stimmung_der_figur(DH[cid].rig, gef)[2]
        gesicht41.set_face41(DH[cid].rig, frame=f, mund=mund if mund not in ("offen", "lachen", "oval", "rund") else "laecheln")
    zeit_log(t0, f"Regie fertig: {len(Z)} Saetze, Ende Bild {ENDE} ({ENDE / 30.0:.1f} s) - backen")
    for d in alle:
        d.backen(1, ENDE)
    bpy.context.view_layer.update()
    zeit_log(t0, "Hauptfiguren gebacken")

    # ================================================================ KAMERA (automatisch)
    S = kamera42.schrift_ecken(scene)
    takte = [t for t in R.takte if not (t["art"] == "dialog" and any(b["art"] == "bewegung" and b["von"] <= t["von"] <= b["bis"] for b in R.takte))]
    einst = kamera45.regeln(takte, R.kamera_szenen, ENDE)
    for x in einst:                                           # Nahaufnahme mit Geste: Haende gehoeren ins Bild
        if x.art == "nah" and any(t.get("gesten") and t.get("sprecher") in x.subjekte and x.von <= t["von"] + 6 <= x.bis for t in takte):
            x.haende = True
    for x in einst:                                           # Gruppe, in der gesprochen wird: wer zuerst spricht, soll sein Gesicht zeigen
        if x.art == "gruppe" and not getattr(x, "sprecher", None):
            erste = sorted((t for t in takte if t.get("nr") and t.get("sprecher") in x.subjekte and x.von <= t["von"] + 6 <= x.bis), key=lambda t: t["von"])
            if erste:
                x.sprecher = erste[0]["sprecher"]
    for x in einst:                                           # alle, die in der Einstellung sprechen (fuer die Wahl der Kamerarichtung)
        x.sprecher_alle = list(dict.fromkeys(t["sprecher"] for t in sorted(takte, key=lambda t: t["von"])
                                             if t.get("nr") and t.get("sprecher") in x.subjekte and x.von <= t["von"] + 6 <= x.bis))
    hintergrund = []
    belegt, feste = {}, []                                    # wo zu welcher Zeit jemand ist (fuer alle Passanten-Suchen)
    for d in alle:
        for f in range(1, ENDE + 1, 6):
            belegt.setdefault(f, []).append(tuple(d.pos_bei(f)))
    besetzung = {}                                            # Bild -> Hauptfiguren der Szene (andere gehen nur vorbei)
    for x in einst:
        for f in range(x.von, x.bis + 1):
            besetzung[f] = set(R.kamera_szenen[x.szene])
    # Gespraechspaar: steht neben dem ersten Schauplatz an der Hauswand und gehoert in die ORTSAUFNAHME (Totale) - dort
    # ist Platz fuer die Strasse und ihre Leute; in den engen Gespraechs-Einstellungen danach sind die beiden ausserhalb
    # des Bildes und stoeren nicht.
    paar_ids, paar_ort = [], None
    sz1 = buch["szenen"][0]
    m1 = sz1["aufstellung"].get("mitte") or R.baenke.get(sz1["aufstellung"].get("bank"))
    r_p = figs["passant_c"]["stil"]["R"]
    for dx in (1.95, 2.25, 2.55, -2.25, -2.55, 2.9, -2.9):
        paar_ = welt.paar((m1[0] + dx, 2.12), 0.0, 0.92, r_p + 0.04, r_p + 0.04, 0.0, cheat=28.0)
        if paar_ is None:
            continue
        if any(math.hypot(q[0] - x_, q[1] - y_) < 0.66 for q, h_ in paar_ for ps in belegt.values() for x_, y_ in ps):
            continue
        paar_ort = paar_
        break
    if paar_ort is not None:
        PC, PD = leben45.gespraech_setzen(figs["passant_c"], figs["passant_d"], (53, 54), {"paar": paar_ort}, ENDE)
        paar_rea = {}
        for P_ in (PC, PD):
            paar_rea[P_.cid] = leben45.reagieren(P_, R.laeufe, hoehepunkte=[])
            P_.backen(1, ENDE)
            hintergrund.append(P_)
            paar_ids.append(P_.cid)
            feste.append((*P_.pos_bei(1), P_.S["R"] + 0.10))
        bpy.context.view_layer.update()
        for x in einst:
            if x.art != "totale":
                continue
            fm = (x.von + x.bis) // 2
            mx_ = sum(DH[c].pos_bei(fm)[0] for c in x.subjekte) / len(x.subjekte)
            if all(abs(P_.pos_bei(fm)[0] - mx_) < 3.4 for P_ in (PC, PD)):
                x.subjekte = list(x.subjekte) + paar_ids
                x.quelle += " + die beiden im Gespraech gehoeren zum Ort"
                for f in range(x.von, x.bis + 1):
                    besetzung[f] = besetzung[f] | set(paar_ids)
        plan_log.append({"schritt": "Gespraechspaar neben dem ersten Schauplatz", "orte": [[round(v, 2) for v in q] for q, h_ in paar_ort]})
    else:
        for c in ("passant_c", "passant_d"):
            sichtbar_ab(figs[c], ENDE + 5)
        hintergrund_log.append({"passant": "passant_c/d", "ergebnis": "kein Auftritt (kein freier Platz neben dem ersten Schauplatz)"})
    planer = kamera45.Planer45(scene, cam, alle + hintergrund, welt, S, HAUPT, log=plan_log)
    planer._im_spiel = lambda d, f: d.cid in besetzung.get(f, HAUPT)
    zeit_log(t0, f"Regeln: {len(einst)} Einstellungen - Suche")
    planer.plane(einst, R.kamera_szenen)
    planer.anwenden()
    for x in einst:
        w = x.wahl
        print(f"  EINST {x.name:36} {x.von:5}-{x.bis:5} az {w['az']:6.1f} el {w['el']:4.1f} H {w['H']:5.2f} P {w['punkte']:8.1f}  {x.quelle[:66]}")
    pruefung44.korrigiere(planer, runden=3, log=korrektur_log)
    zeit_log(t0, f"Kamera geplant und geprueft ({len(korrektur_log)} Eintraege)")

    # ================================================================ HINTERGRUND (nach den Einstellungen)
    elemente, passanten_info = [], []
    spur = leben44.kamera_spur(planer, 1, ENDE, schritt=6)
    alle_wege = [(x_, y_) for d in alle for w in d.wege for x_, y_ in w["punkte"]]
    alle_wege += [d.pos_bei(f) for d in alle for f in range(1, ENDE, 10)]
    plaetze = leben44.baum_suche(spur, welt, alle_wege, n_max=3, log=hintergrund_log)
    baeume = leben44.baeume_planen(planer, obj, M, einst, hoechstens=3, log=hintergrund_log, kandidaten=[(x_, y_) for x_, y_, n_ in plaetze])
    for b_ in baeume:
        welt.kreis(b_["name"], b_["x"], b_["y"], 0.52)
        elemente.append({"name": f"Baum x={b_['x']}", "art": "Baum", "sichtbar": b_["sichtbar_in"]})
    for b_ in fassaden_baeume + feste_baeume:
        ok_, wo_, grund_ = leben44.baum_pruefen(planer, b_["stamm"], b_["krone"], einst, (b_["x"], b_["y"]))
        fest_ = "name" in b_
        hintergrund_log.append({"element": f"Baum {'(Drehbuch) ' if fest_ else 'an der Fassade '}x={b_['x']}",
                                "ergebnis": "bleibt" if ok_ or fest_ else f"entfernt ({grund_})", "sichtbar_in": wo_, "hinweis": grund_})
        if ok_ or fest_:
            baeume.append({"x": b_["x"], "y": b_["y"], "sichtbar_in": wo_})
            if wo_:
                elemente.append({"name": f"Baum x={b_['x']}", "art": "Baum", "sichtbar": wo_})
        else:
            weg_name = b_["stamm"].name
            for zelle_, n_ in list(welt.namen.items()):
                if n_ == weg_name:
                    welt.block[zelle_[0]][zelle_[1]] = False
                    del welt.namen[zelle_]
                    welt.zmin.pop(zelle_, None)
                    welt.zmax.pop(zelle_, None)
            for o in (b_["krone"], b_["stamm"]):
                bpy.data.objects.remove(o, do_unlink=True)
    welt._abstand()
    if baeume:
        leben43.blaetter(obj, M, [(b_["x"], b_["y"], 3.0, 0.6) for b_ in baeume], 1, ENDE)
    for x in [x for x in einst if x.art in ("totale", "gruppe") and x.dauer() >= 60][:3]:
        obs, anteil, info = leben44.schar_durchs_bild(scene, cam, obj, M, x, f"PR_vogel45_{x.nr}", seed=x.nr)
        hintergrund_log.append({"element": f"Voegel in Einstellung {x.nr}", "ergebnis": "gesetzt" if obs else "nicht moeglich",
                                "sichtbar": round(anteil, 2), **info})
        if obs:
            elemente.append({"name": f"Voegel ({x.name})", "art": "Voegel", "sichtbar": [(x.nr, round(anteil, 2))]})
    # Tauben vor der Bank der letzten Szene; fliegen auf, wenn der Laeufer ankommt
    letzte = buch["szenen"][-1]
    if letzte["aufstellung"]["art"] == "bank" and R.laeufe:
        lf = R.laeufe[-1]
        _, el_t = leben45.tauben(scene, cam, obj, M, welt, spur, R.baenke[letzte["aufstellung"]["bank"]], lf[0], (lf[1], lf[2]),
                                 einst, ENDE, f_von=lf[1], log=hintergrund_log)
        elemente += el_t

    # ---- Passanten mit Taetigkeiten
    hoehepunkte = [(e[n] - 20, DH[z["sprecher"]], "freundlich") for n, z in Z.items()
                   if any(t.get("nr") == n and t.get("ausdruck", 0) >= 0.75 for t in R.takte)]
    hoehepunkte.append((R.schluss_ab + 14, alle[0], "gluecklich"))

    def eintragen(d, taetigkeit, von, bis, extra=None, fest_=False, schon_da=False):
        if not schon_da:
            d.backen(1, ENDE)
        bpy.context.view_layer.update()
        namen_p = {o.name for o in figs[d.cid]["collection"].all_objects if o is not None}
        sicht, bilder = leben45.nachmessen(scene, cam, einst, d, namen_p, von, bis)
        stoert = sum(1 for f, S_ in spur.items() if von <= f <= bis and leben45._sicht(S_, *d.pos_bei(f))[2] in ("Vordergrund", "Hauptfigur im Weg"))
        info = {"name": d.cid, "taetigkeit": taetigkeit, "von": von, "bis": bis, "sichtbar": sicht, "bilder_sichtbar": bilder, "stoert": stoert,
                **(extra or {})}
        passanten_info.append(info)
        hintergrund_log.append({"passant": d.cid, "ergebnis": "gesetzt" if bilder else "nicht zu sehen", **{k: v for k, v in info.items() if k != "name"}})
        if sicht:
            elemente.append({"name": f"{d.cid} ({taetigkeit})", "art": "Passant", "sichtbar": sicht})
        if not schon_da:
            if fest_:                                         # sitzt/steht fest: Hindernis fuer die Wegsuche (kein Zeit-Abstand noetig)
                feste.append((*d.pos_bei(von), d.S["R"] + 0.10))
            else:
                for f in range(1, ENDE + 1, 6):
                    if von <= f <= bis:
                        belegt.setdefault(f, []).append(tuple(d.pos_bei(f)))
            hintergrund.append(d)
        return info

    # (0) die beiden im Gespraech (stehen schon seit dem ersten Kameraplan)
    if paar_ort is not None:
        for P_ in (PC, PD):
            eintragen(P_, "unterhaelt sich", 1, ENDE, {"reaktionen": paar_rea[P_.cid], "ort": [round(v, 2) for v in P_.pos_bei(1)]}, schon_da=True)

    # (1) sitzt auf der Bank an der Strasse
    freie_baenke = [n for n in baenke if n not in {sz["aufstellung"].get("bank") for sz in buch["szenen"]}]
    if freie_baenke:
        bn = freie_baenke[0]
        PA = leben45.bank_sitzen(figs["passant_a"], R.baenke[bn], -1, 51, ENDE)
        rea = leben45.reagieren(PA, R.laeufe, hoehepunkte=[])
        eintragen(PA, "sitzt auf der Bank", 1, ENDE, {"reaktionen": rea, "bank": bn}, fest_=True)
    else:
        sichtbar_ab(figs["passant_a"], ENDE + 5)
    # (2) Schaufenster ansehen, dann weitergehen
    best = leben45.schaufenster_suche(spur, welt, figs["passant_b"], 52, ENDE, belegt=belegt, feste=feste, log=hintergrund_log)
    if best is not None:
        PB, zeiten_b = leben45.schaufenster_setzen(figs["passant_b"], 52, best, ENDE)
        rea = leben45.reagieren(PB, R.laeufe, hoehepunkte=[], von=zeiten_b["am_fenster"][0], bis=zeiten_b["am_fenster"][1])
        sichtbar_ab(figs["passant_b"], max(1, zeiten_b["von"] - 1), zeiten_b["bis"] + 2 if zeiten_b["bis"] < ENDE else None)
        eintragen(PB, "betrachtet ein Schaufenster und geht weiter", zeiten_b["von"], min(ENDE, zeiten_b["bis"]),
                  {"reaktionen": rea, "fenster": best["fenster"], "am_fenster": list(zeiten_b["am_fenster"]), "richtung": best["richtung"]})
    else:
        sichtbar_ab(figs["passant_b"], ENDE + 5)
        hintergrund_log.append({"passant": "passant_b", "ergebnis": "kein Auftritt (kein Fenster, an dem er zu sehen waere, ohne zu stoeren)"})
    zeit_log(t0, f"Hintergrund geplant ({len(elemente)} Elemente, {len(passanten_info)} Passanten)")
    for p_ in passanten_info:
        print("  PASSANT", p_["name"], p_["taetigkeit"], "sichtbar", p_["sichtbar"], "Bilder", p_["bilder_sichtbar"], "stoert", p_["stoert"])

    # Kamera mit Passanten erneut pruefen (duerfen kein Gesicht verdecken; ganz im Bild = Pluspunkt, halb = Minuspunkt)
    aktiv = {p_["name"]: (p_["von"], p_["bis"]) for p_ in passanten_info}
    planer._im_spiel = lambda d, f: d.cid in HAUPT or (d.cid in aktiv and aktiv[d.cid][0] <= f <= aktiv[d.cid][1])
    planer._im_spiel = lambda d, f: d.cid in besetzung.get(f, HAUPT) or (d.cid in aktiv and aktiv[d.cid][0] <= f <= aktiv[d.cid][1])
    planer.D = {d.cid: d for d in alle + hintergrund}
    planer._cache = {}
    alt_wahl = {x.nr: (x.wahl["az"], x.wahl["el"], round(x.wahl["H"], 2)) for x in einst}
    planer.plane(einst, R.kamera_szenen)                      # zweiter Plan: jetzt zaehlen sichtbare Passanten mit
    planer.anwenden()
    pruefung44.korrigiere(planer, runden=3, log=korrektur_log)
    geaendert = [x.name for x in einst if (x.wahl["az"], x.wahl["el"], round(x.wahl["H"], 2)) != alt_wahl[x.nr]]
    plan_log.append({"schritt": "zweiter Kameraplan mit Passanten", "geaenderte_einstellungen": geaendert})
    zeit_log(t0, f"zweiter Kameraplan: {len(geaendert)} Einstellungen geaendert")
    for x in einst:
        w = x.wahl
        print(f"  EINST2 {x.name:36} {x.von:5}-{x.bis:5} az {w['az']:6.1f} el {w['el']:4.1f} H {w['H']:5.2f} P {w['punkte']:8.1f}")
    spur = leben44.kamera_spur(planer, 1, ENDE, schritt=6)
    for p_ in passanten_info:                                 # Sichtbarkeit mit der endgueltigen Kamera neu messen
        d_ = next(h_ for h_ in hintergrund if h_.cid == p_["name"])
        namen_p = {o.name for o in figs[d_.cid]["collection"].all_objects if o is not None}
        p_["sichtbar"], p_["bilder_sichtbar"] = leben45.nachmessen(scene, cam, einst, d_, namen_p, p_["von"], p_["bis"])
        p_["stoert"] = sum(1 for f, S_ in spur.items() if p_["von"] <= f <= p_["bis"]
                           and leben45._sicht(S_, *d_.pos_bei(f))[2] in ("Vordergrund", "Hauptfigur im Weg"))
        print("  PASSANT2", p_["name"], "sichtbar", p_["sichtbar"], "Bilder", p_["bilder_sichtbar"], "stoert", p_["stoert"])
    elemente = [el for el in elemente if el["art"] != "Passant"] + [
        {"name": f"{p_['name']} ({p_['taetigkeit']})", "art": "Passant", "sichtbar": p_["sichtbar"]} for p_ in passanten_info if p_["sichtbar"]]
    for k_ in korrektur_log:
        print("  KORREKTUR", k_)
    schnitte = [x.von for x in einst[1:]]
    lighting.apply(scene, LICHT, -5)
    mat3.toenen(LICHT)
    for ob in scene.objects:
        if ob.type == "LIGHT" and hasattr(ob.data, "use_shadow_jitter"):
            ob.data.use_shadow_jitter = False

    # ================================================================ Blick, Lidschlag, Gesichter, Gegenstaende
    DS = {d.cid: d for d in alle + hintergrund}
    sichtbare = alle + hintergrund
    for d in sichtbare:
        keys_weg(d.rig, "blick_x")
        keys_weg(d.rig, "blick_y")
    motion43.blicke_backen(sichtbare, scene, cam, 1, ENDE, schnitte=schnitte)
    for d in sichtbare:
        motion43.blinzeln43(d, 1, ENDE)
    motion43.gesicht_backen(sichtbare, scene, cam, 1, ENDE)
    for d in sichtbare:
        motion43.brauen_weich(d.rig)
    requisiten = list(R.req.values())

    def req_backen():
        requisit41.backen(requisiten, scene, 1, ENDE)
        requisit45.neigen(requisiten, scene, 1, ENDE)
    req_backen()
    for d in sichtbare:
        d.rig["studio_schwebt"] = 0
        d.rig.keyframe_insert('["studio_schwebt"]', frame=1)
        vorher = 0
        for f in range(1, ENDE + 1):
            jetzt = int(any(d._zug_bei("L", g) and d._zug_bei("R", g) for g in (f, f - 1)))
            if jetzt != vorher:
                d.rig["studio_schwebt"] = jetzt
                d.rig.keyframe_insert('["studio_schwebt"]', frame=f)
                vorher = jetzt
        set_interpolation(d.rig, "CONSTANT", path_contains="studio_schwebt")
    zeit_log(t0, "Gesichter und Gegenstaende gebacken")

    # ================================================================ SCHUTZ: Glieder und Gesichter
    glieder_vorher = motion45.glieder_messen(sichtbare, scene, 1, ENDE, schritt=2)
    glieder_log = motion45.glieder_schuetzen(sichtbare, scene, 1, ENDE)
    zeit_log(t0, f"Glieder-Schutz: {glieder_log}")
    req_backen()
    sicht_fn = lambda d, f: not versteckt(d, f)
    befunde = []
    (BASE / "szene").mkdir(exist_ok=True)
    save_blend(BASE / "szene" / f"SC_{KENN}.blend")           # Zwischenstand (falls der Schutz abbricht)
    if not a.ohne_schutz:
        tmp = Path(tempfile.mkdtemp(prefix="schutz45_"))
        try:
            befunde, _ = schutz45.schuetzen(scene, cam, sichtbare, requisiten, 1, ENDE, sichtbar=sicht_fn, ordner=tmp, runden=2,
                                            nach_korrektur=req_backen, log=schutz_log)
        except Exception:                                     # Schutz darf den Bau nicht abbrechen - Fehler wird gemeldet
            import traceback
            traceback.print_exc()
            schutz_log.append({"fehler": traceback.format_exc()[-600:]})
        for k_ in schutz_log:
            print("  SCHUTZ", k_)
        if any(k_.get("entscheidung", "").startswith("ueber") for k_ in schutz_log):
            nach = motion45.glieder_schuetzen(sichtbare, scene, 1, ENDE, runden=2)
            req_backen()
            glieder_log = {c: {k: glieder_log[c][k] + nach[c][k] for k in ("bein", "arm")} | {"runden": glieder_log[c]["runden"] + nach[c]["runden"]}
                           for c in glieder_log}
            befunde = schutz45.pruefen(scene, cam, sichtbare, requisiten, 1, ENDE, sicht_fn, tmp)
        shutil.rmtree(tmp, ignore_errors=True)
        zeit_log(t0, f"Gesichtsschutz: {len(befunde)} Bilder gemessen, {sum(1 for b in befunde if b['verstoss'])} Verstoesse am Ende")
    glieder_nachher = motion45.glieder_messen(sichtbare, scene, 1, ENDE, schritt=1)

    # ---- Daten fuer Ton, Lippenpruefung, Vergleich
    laeufe = [(ph["fs"], ph["fe"]) for d in alle for ph in d.lauf_phasen]

    def im_bild(d, f):
        scene.frame_set(f)
        mw = cam.matrix_world
        x_, y_ = d.pos_bei(f)
        pr = kamera42.projektion(Vector((x_, y_, GZ + 0.3)), mw.translation, mw.to_quaternion(), cam.data.lens)
        return pr is not None and -0.05 <= pr[0] <= 1.05 and pr[2] < 12.0 and not versteckt(d, f)
    schritte = [{"figur": d.cid, "t": round((z_["f1"] - 1) / 30.0, 3), "laufen": any(a0 <= z_["f1"] <= b0 for a0, b0 in laeufe)}
                for d in sichtbare for sd in "LR" for z_ in d.zuege[sd] if 1 <= z_["f1"] <= ENDE and im_bild(d, z_["f1"])]
    (BASE / "ton" / "schritte.json").write_text(json.dumps(sorted(schritte, key=lambda s_: s_["t"]), indent=1), encoding="utf-8")
    ist = {}
    for d in alle:
        fc = next(c for c in fcurves_of(d.rig) if c.data_path.endswith('["face"]["mund"]'))
        ist[d.cid] = ["linie"] + [gesicht41.MUND[int(round(fc.evaluate(f)))] for f in range(1, ENDE + 1)]
    (BASE / "mund_ist.json").write_text(json.dumps(ist, ensure_ascii=False), encoding="utf-8")
    namen = [x.name for x in einst]
    komposition = kamera45.messe_komposition(planer)
    zeiten = {"titel": buch["titel"], "ende": ENDE, "schnitte_bild": schnitte, "schnitte_s": [round((c - 1) / 30.0, 3) for c in schnitte],
              "einstellungen": [[x.name, x.von, x.bis, x.art, x.subjekte, x.quelle] for x in einst],
              "kamera": [{"nr": x.nr, "art": x.art, "az": x.wahl["az"], "el": x.wahl["el"], "H": round(x.wahl["H"], 3), "lens": x.wahl["lens"],
                          "punkte": x.wahl["punkte"]} for x in einst],
              "komposition": komposition,
              "laeufe": {d.cid: [w for w in d.wege if w["art"] == "rennen"] for d in alle},
              "wege": {d.cid: d.wege for d in sichtbare}, "momente": [{"name": m["name"], "bild": m["bild"]} for m in R.momente],
              "zeilen": [(s[n], e[n]) for n in sorted(Z)], "saetze": {n: {"sprecher": Z[n]["sprecher"], "von": s[n], "bis": e[n]} for n in sorted(Z)},
              "gesten": {d.cid: d.gesten for d in sichtbare}, "gegenschnitte": R.gegenschnitte, "passanten": passanten_info,
              "szenen": {k: v for k, v in R.kamera_szenen.items()},
              "ereignisse": {d.cid: sorted(d.ereignisse) for d in sichtbare}}
    (BASE / "zeiten.json").write_text(json.dumps(zeiten, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    PRUEF.mkdir(parents=True, exist_ok=True)
    for name, daten in (("planung_log", plan_log), ("korrektur_log", korrektur_log), ("hintergrund_log", hintergrund_log),
                        ("gesichtsschutz_log", {"korrekturen": schutz_log, "befunde": befunde}),
                        ("glieder_log", {"vorher": glieder_vorher, "korrigiert": glieder_log, "nachher": glieder_nachher})):
        (PRUEF / f"{name}.json").write_text(json.dumps(daten, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
    # Ein- und Ausblenden muss HART schalten. Nach dem Backen waren die Schluessel wieder weich verbunden: ein Passant wurde
    # mitten im Auftritt unsichtbar (Wert kroch von 0 auf 1 und kreuzte 0,5) - gefunden beim Nachmessen in 4.5.
    weich = 0
    for d in sichtbare:
        for fc in fcurves_of(d.rig):
            if "studio_versteckt" in fc.data_path or "studio_schwebt" in fc.data_path:
                for kp in fc.keyframe_points:
                    weich += kp.interpolation != "CONSTANT"
                    kp.interpolation = "CONSTANT"
                fc.update()
    print("SCHALTER", weich, "Schluessel waren nicht hart geschaltet (korrigiert)")
    for act in [a_ for a_ in bpy.data.actions if a_.users == 0]:       # liegen gebliebene Bewegungen aus frueheren Plan-Durchgaengen
        bpy.data.actions.remove(act)
    for act in bpy.data.actions:
        if len(act.name) > 4 and act.name[-4] == "." and act.name[-3:].isdigit() and act.name[:-4] not in bpy.data.actions:
            act.name = act.name[:-4]
    (BASE / "szene").mkdir(exist_ok=True)
    blend = save_blend(BASE / "szene" / f"SC_{KENN}.blend")
    zeit_log(t0, f"gespeichert {blend.name}")

    if not a.ohne_pruefung:
        rep = qa_scene.Report(scene, "S3_animation")

        def sicher(name, fn, *args, **kw):
            try:
                return fn(*args, **kw)
            except Exception:
                import traceback
                traceback.print_exc()
                rep.add(name, "WARNUNG", "Pruefung abgebrochen (Programmfehler, siehe Protokoll) - nicht geprueft")
                return {"abgebrochen": traceback.format_exc()[-400:]}

        for key in ("technik", "namen", "schatten", "kamera", "material"):
            qa_scene.CHECKS[key](rep)
        aus = subprocess.run([bpy.app.binary_path, "-b", str(blend), "-P", str(Path(__file__).with_name("74_v41_bodenpruefung.py"))],
                             capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
        for zeile in aus.splitlines():
            if zeile.startswith("BODEN|"):
                _, status, objekt, text, bildnr = zeile.split("|", 4)
                if status == "OK":
                    rep.ok("Bodenkontakt", text + " (gespeicherte Szene, frisch geladen)")
                else:
                    rep.add("Bodenkontakt", status, text, objekt, int(bildnr) if bildnr.strip().isdigit() else None)
        from studio.v41 import hand41
        formen41 = hand41.HANDFORMEN
        hand41.HANDFORMEN = hand44.HANDFORMEN44
        try:
            pruefung41.pruefe_figuren41(rep, [d.rig for d in alle], SPECS)
        finally:
            hand41.HANDFORMEN = formen41
        zeilen_neu = [dict(z, start=(s[n] - 1) / 30.0, ende=(e[n] - 1) / 30.0) for n, z in Z.items()]
        sicher("pruefe_bewegung41", pruefung41.pruefe_bewegung41, rep, scene, alle)
        sicher("pruefe_haende41", pruefung41.pruefe_haende41, rep, scene, cam, alle, requisiten)
        sicher("pruefe_ueberdeckung41", pruefung41.pruefe_ueberdeckung41, rep, scene, cam, alle, zeilen_neu, F, schnitte)
        pruefe_bild(rep, scene, cam, alle)
        # 4.5: Bei einem GEGENSCHNITT zeigt die Kamera absichtlich die Zuhoererin, waehrend weitergesprochen wird. Die
        # 4.1-Pruefung 'Sprecher sichtbar' meldet das als Warnung - hier als Hinweis gefuehrt.
        for it in rep.items:
            for a_, b_, n_ in R.gegenschnitte:
                if it["status"] == "WARNUNG" and it["pruefung"].startswith("Sprecher") and f"Satz {n_} " in it["text"]:
                    it["status"] = "INFO"
                    it["text"] += f" - gewollt: Gegenschnitt auf die Zuhoererin ab Bild {a_}"
        extra = {}
        extra["laeufe"] = {d.cid: [sicher("pruefe_lauf", pruefung42.pruefe_lauf, rep, scene, d, ph["fs"] - 4, ph["fe"] + 4) for ph in d.lauf_phasen] for d in alle if d.lauf_phasen}
        extra["beschriftung"] = sicher("pruefe_schrift", pruefung42.pruefe_schrift, rep, scene)
        extra["schrift_im_bild"] = sicher("pruefe_schrift_im_bild", pruefung42.pruefe_schrift_im_bild, rep, scene, cam, 1, ENDE, schnitte, namen)

        def nach_ankunft(x):
            v = x.von
            if x.art == "mitfahrt":
                return v
            for c in x.subjekte:
                for ph in DS[c].gehen_phasen + DS[c].lauf_phasen:
                    if ph["fs"] <= x.von + 2 and x.von <= ph["fe"] <= x.bis:
                        v = max(v, ph["fe"] + 6)
            return v
        ganz = [(x.name, nach_ankunft(x), x.bis, [DS[c] for c in x.subjekte]) for x in einst
                if x.art in ("totale", "gruppe", "halbtotale", "mitfahrt") and nach_ankunft(x) < x.bis - 10]
        extra["auftritte"] = [{"einstellung": x.name, "von": x.von, "auftritt_bis": nach_ankunft(x)} for x in einst if nach_ankunft(x) > x.von]
        extra["rahmen"] = sicher("pruefe_rahmen", pruefung42.pruefe_rahmen, rep, scene, cam, ganz)
        extra["schnitte"] = sicher("pruefe_schnitte", pruefung42.pruefe_schnitte, rep, scene, cam, alle, schnitte)
        # 4.5: Die 4.2-Pruefung vergleicht nur die Kamera. Zwei Nahaufnahmen VERSCHIEDENER Figuren hintereinander sind
        # Schuss-Gegenschuss, kein Sprungschnitt - als Hinweis gefuehrt.
        for it in rep.items:
            if it["pruefung"] == "Schnitte" and it["status"] == "WARNUNG" and "Sprungschnitt" in it["text"] and it.get("bild"):
                vor_ = next((x for x in einst if x.bis == it["bild"] - 1), None)
                nach_ = next((x for x in einst if x.von == it["bild"]), None)
                if vor_ and nach_ and set(vor_.subjekte) != set(nach_.subjekte):
                    it["status"] = "INFO"
                    it["text"] += f" - verschiedene Figuren ({'/'.join(vor_.subjekte)} -> {'/'.join(nach_.subjekte)}): Schuss-Gegenschuss"
        sicher("pruefe_kopfdrehung", pruefung42.pruefe_kopfdrehung, rep, scene, alle)
        D = pruefung44.sammeln44(scene, cam, sichtbare, 1, ENDE)
        extra["stile"] = sicher("pruefe_stile", pruefung43.pruefe_stile, rep, D, alle)
        extra["zyklen"] = sicher("pruefe_zyklen", pruefung43.pruefe_zyklen, rep, D, sichtbare)
        extra["rucke"] = sicher("pruefe_rucke", pruefung43.pruefe_rucke, rep, D, alle, schnitte)
        extra["kamerafahrt"] = sicher("pruefe_kamerafahrt", pruefung43.pruefe_kamerafahrt, rep, D, schnitte, namen)
        extra["handgroesse"] = sicher("pruefe_handgroesse", pruefung43.pruefe_handgroesse, rep, D, alle, schnitte)
        extra["proportion"] = sicher("pruefe_proportion43", pruefung43.pruefe_proportion43, rep, D, alle)
        extra["sitzen"] = sicher("pruefe_sitzen", pruefung43.pruefe_sitzen, rep, D, sichtbare, list(baenke.values()))
        extra["greifen"] = sicher("pruefe_greifen", pruefung43.pruefe_greifen, rep, scene, R.momente)
        for tn, (tob, txy) in tische.items():
            extra[f"abstand_{tn}"] = sicher("pruefe_abstand", pruefung43.pruefe_abstand, rep, D, sichtbare, txy, leben43.TISCH_RADIUS, GZ + leben43.TISCH_HOEHE)
        extra["verdeckung43"] = sicher("pruefe_verdeckung", pruefung43.pruefe_verdeckung, rep, scene, cam, [set(x.subjekte) for x in einst], sichtbare, schnitte, 1, ENDE, namen)
        planer._cache = {}
        extra["einstellungen44"] = sicher("pruefe_einstellungen", pruefung44.pruefe_einstellungen, rep, planer)
        # 4.5: In einer NAHAUFNAHME ist eine Nachbarfigur am Bildrand kein Fehler, sondern der gewollte Ausschnitt. Die
        # 4.4-Pruefung meldet das als Warnung - hier wird es als Hinweis gefuehrt (die Meldung bleibt im Bericht sichtbar).
        nah_hinweise = 0
        for it in rep.items:
            if it["pruefung"] == "Einstellung 4.4" and it["status"] == "WARNUNG" and " nah (" in it["text"] and "am Bildrand angeschnitten" in it["text"]:
                subjekt = it["text"].split(" nah (")[1].split(")")[0]
                wer = it["text"].split("): ")[1].split(" am Bildrand")[0]
                if wer != subjekt:
                    it["status"] = "INFO"
                    it["text"] += " - Nahaufnahme: Nachbarfigur am Rand gehoert zum Ausschnitt"
                    nah_hinweise += 1
        extra["nah_hinweise"] = nah_hinweise
        extra["kollision44"] = sicher("pruefe_kollision", pruefung44.pruefe_kollision, rep, welt, sichtbare, 1, ENDE, versteckt)
        extra["blick44"] = sicher("pruefe_blick", pruefung44.pruefe_blick, rep, planer)
        extra["rennen44"] = sicher("pruefe_rennen", pruefung44.pruefe_rennen, rep, alle)
        extra["hintergrund44"] = sicher("pruefe_hintergrund", pruefung44.pruefe_hintergrund, rep, elemente)
        # ---- neu in 4.5
        extra["gesicht45"] = sicher("Gesicht 4.5", pruefung45.pruefe_gesicht, rep, befunde, schutz_log)
        extra["gesten45"] = sicher("Gesten 4.5", pruefung45.pruefe_gesten, rep, scene, cam, alle, einst, figs)
        extra["glieder45"] = sicher("Glieder 4.5", pruefung45.pruefe_glieder, rep, glieder_nachher)
        extra["glieder45_vorher"] = glieder_vorher
        extra["glieder45_korrigiert"] = glieder_log
        extra["drehung45"] = sicher("Drehung 4.5", pruefung45.pruefe_drehungen, rep, sichtbare, 1, ENDE, versteckt)
        extra["komposition45"] = sicher("Komposition 4.5", pruefung45.pruefe_komposition, rep, komposition)
        extra["passanten45"] = sicher("Passanten 4.5", pruefung45.pruefe_passanten, rep, passanten_info)
        extra["dialog45"] = sicher("Dialog 4.5", pruefung45.pruefe_dialog, rep, scene, cam, DS, einst,
                                                     [{"nr": n, "sprecher": Z[n]["sprecher"], "an": next((t.get("an") for t in R.takte if t.get("nr") == n), None),
                                                       "von": s[n], "bis": e[n]} for n in sorted(Z)], figs, R.gegenschnitte)
        extra["gleichzeitig45"] = sicher("Gleichzeitig 4.5", pruefung45.pruefe_gleichzeitig, rep, alle)
        extra["korrekturen"] = korrektur_log
        (PRUEF / "messungen_v45.json").write_text(json.dumps(extra, indent=1, ensure_ascii=False, default=str), encoding="utf-8")
        bericht = qa_scene.write(rep, KENN)
        shutil.copyfile(bericht, PRUEF / "szenenpruefung_v45.md")
        c = rep.counts()
        print(f"QA: {rep.verdict()} - {c['FEHLER']} Fehler, {c['WARNUNG']} Warnungen, {c['INFO']} Hinweise")
        for it in rep.items:
            if it["status"] != "OK":
                print(f"  {it['status']:8} {it['pruefung']:18} {str(it['objekt']):14} {it['text']} (Bild {it.get('bild')})")
        blend = save_blend(BASE / "szene" / f"SC_{KENN}.blend")
    zeit_log(t0, "fertig")
    if a.bilder:
        for fr in [int(x) for x in a.bilder.split(",")]:
            render.render_still(scene, BASE / "probe" / f"probe_{fr:04d}.png", frame=fr)
        return
    if a.nur_szene:
        return
    render.render_frames(scene, BASE / "bilder", 1, ENDE)


if __name__ == "__main__":
    main()
