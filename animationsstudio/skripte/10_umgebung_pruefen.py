"""Stufe 10 – Auftrag 10: lebendige Umgebungen pruefen (laeuft in Blender; rendert kurze Probeclips OHNE Figuren).

    blender -b --factory-startup -P skripte/10_umgebung_pruefen.py -- --ziel ORDNER [--orte dorfstrasse,gasse] [--stufen aus,alt,voll]
            [--bilder 72] [--prozent 25] [--wetter gasse:gewitter] [--ohne-render] [--gruppen Nebel,Scheinwerfer]

Je Schauplatz und Stufe (aus = lebendig=False · alt = lebendig=True, Stand bis Auftrag 09 · voll = lebendig="voll"):
  1. Szene bauen, Kamera in einer festen Totale (Tabelle EINSTELLUNG), Szenenpruefung (Namen, Materialien, Schweben, Flimmergefahr).
  2. Liste der Eigenbewegungen (leben.liste) und je Gruppe der Bildbereich ihrer Objekte (projiziert, 0..1, ueber 20 s vereinigt).
  3. Probeclip rendern: dichte Folge (Bild 1..N, fuer das Helligkeitsleben) und lockere Folge alle 5 s bis 15 s (langsame Bewegungen).
  4. Einzeltest je Bewegungsgruppe: nur ihre Animation laeuft (alle anderen Kurven stumm, Kamera steht), 6 Bilder bei 0 / 0,5 / 5 / 15 /
     30 / 45 s. Aendert sich dabei das Bild, ist genau diese Bewegung sichtbar – unabhaengig davon, was sich sonst im Bild bewegt.
Ergebnis: ORDNER/<ort>_<stufe>[_<wetter>]/ mit PNG-Bildern und info.json. Auswertung: qa/umgebung_messen.py ORDNER

Auftrag 11: Stufe "deutlich" (schauplatz.DEUTLICH) und --fenster: je Bewegungsgruppe zusaetzlich vier Zeitfenster von 2 Sekunden
(Beginn bei 0 / 5 / 15 / 30 s, Bilder w<gruppe>_<bild>.png) – fuer den strengeren Massstab "deutlich sichtbar" in qa/umgebung_messen.py:
eine Bewegung muss INNERHALB VON 2 SEKUNDEN mindestens 0,5 % des Bildes um mehr als 10 Graustufen veraendern (eine Einstellung dauert
in den Referenzen 2 bis 4 s; was nur ueber 45 s sichtbar wird, sieht der Zuschauer nicht). Vorhandene Stufen bauen wie bisher.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa: F401
import bpy
from bpy_extras.object_utils import world_to_camera_view
from studio import konfig, szene, schauplatz, leben, kamera, pruefung, render

ORTE = {"dorfstrasse": schauplatz.dorfstrasse_nacht, "kornfeld": schauplatz.kornfeld_mittag, "winterhof": schauplatz.winterhof_nacht,
        "gasse": schauplatz.gasse_nacht, "kinderzimmer": schauplatz.kinderzimmer_nacht}
# Totale je Schauplatz (x, z, Bildhoehe in m): Kornfeld, Gasse und Kinderzimmer wie in projekte/drei_wesen; Dorfstrasse und
# Winterhof etwas weiter, damit Laterne bzw. Schornstein im Bild sind.
EINSTELLUNG = {"dorfstrasse": (0.4, 1.8, 6.0), "kornfeld": (-0.14, 0.94, 3.75), "winterhof": (-0.5, 2.2, 6.0),
               "gasse": (-0.12, 0.99, 3.95), "kinderzimmer": (0.0, 1.80, 4.25)}
STUFEN = {"aus": False, "alt": True, "voll": "voll", "deutlich": "deutlich", "probe12": "probe12"}       # probe12: Auftrag 12, nur zur Probe
FENSTER_S = (0.0, 5.0, 15.0, 30.0)               # Auftrag 11: Beginn der 2-Sekunden-Fenster


def argumente():
    a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = {"ziel": None, "orte": list(ORTE), "stufen": ["alt", "voll"], "bilder": 72, "prozent": 25, "wetter": {}, "render": True, "fenster": False,
           "clip": 0.0, "clip_prozent": 50, "gruppen": None}
    i = 0
    while i < len(a):
        k = a[i]
        if k == "--ohne-render":
            out["render"] = False; i += 1; continue
        if k == "--fenster":
            out["fenster"] = True; i += 1; continue
        v = a[i + 1]
        if k == "--ziel": out["ziel"] = v
        elif k == "--orte": out["orte"] = v.split(",")
        elif k == "--stufen": out["stufen"] = v.split(",")
        elif k == "--bilder": out["bilder"] = int(v)
        elif k == "--prozent": out["prozent"] = int(v)
        elif k == "--clip": out["clip"] = float(v)                      # Auftrag 11: zusaetzlich ein Clip dieser Laenge (Sekunden) zum Ansehen
        elif k == "--clip-prozent": out["clip_prozent"] = int(v)
        elif k == "--gruppen": out["gruppen"] = v.split(",")           # Auftrag 12: Einzeltest und 2-Sekunden-Fenster nur fuer Gruppen, deren Name eines der Woerter enthaelt
        elif k == "--wetter":
            for paar in v.split(","):
                ort, w = paar.split(":")
                out["wetter"][ort] = w
        i += 2
    if not out["ziel"]:
        raise SystemExit("--ziel ORDNER fehlt")
    return out


def bildbereich(sc, cam, objekte, bilder):
    """Vereinigter Bildbereich (x0, y0, x1, y1 in 0..1, y von unten) der Objekte ueber die angegebenen Bilder; None = nie im Bild."""
    x0 = y0 = 9.0
    x1 = y1 = -9.0
    for f in bilder:
        sc.frame_set(f)
        for o in objekte:
            if o.type == "LIGHT":
                c = o.matrix_world.translation
                ecken = [c + o.matrix_world.to_3x3() @ __import__("mathutils").Vector((dx, 0, dz)) for dx in (-1.0, 1.0) for dz in (-1.0, 1.0)]
            elif o.type == "MESH":
                ecken = [o.matrix_world @ __import__("mathutils").Vector(v) for v in o.bound_box]
            else:
                continue
            for e in ecken:
                p = world_to_camera_view(sc, cam, e)
                if p.z <= 0:
                    continue
                x0, y0, x1, y1 = min(x0, p.x), min(y0, p.y), max(x1, p.x), max(y1, p.y)
    if x1 < 0 or y1 < 0 or x0 > 1 or y0 > 1 or x1 <= x0:
        return None
    return [round(max(0.0, x0), 4), round(max(0.0, y0), 4), round(min(1.0, x1), 4), round(min(1.0, y1), 4)]


def alle_kurven():
    """Alle animierten Kurven der Szene mit der Kennung ihres Datenblocks (wie leben.schluessel)."""
    out = []
    for sammlung, pre in ((bpy.data.objects, "OB:"), (bpy.data.shape_keys, "KE:"), (bpy.data.lights, "LA:"), (bpy.data.node_groups, "NG:")):
        for b in sammlung:
            out += [(pre + b.name, fc) for fc in leben._kurven(b)]
    for m in bpy.data.materials:
        if m.node_tree is not None:
            out += [("MA:" + m.name, fc) for fc in leben._kurven(m.node_tree)]
    return out


def einzeln_rendern(sc, gruppen, ordner, bilder, praefix="i", feld="einzeltest"):
    kurven = alle_kurven()
    for k, (name, g) in enumerate(gruppen.items()):
        for _, fc in kurven:
            fc.mute = False
        sc.frame_set(1)                                         # alle stummen Werte stehen danach auf ihrem Wert von Bild 1
        eigene = set(g["bloecke"])
        stumm = 0
        for key, fc in kurven:
            fc.mute = key not in eigene and not key.startswith("OB:CA_")
            stumm += fc.mute
        g[feld] = {"index": k, "bilder": bilder, "eigene_kurven": len(kurven) - stumm}
        for f in bilder:
            render.bild(os.path.join(ordner, f"{praefix}{k:02d}_{f:05d}.png"), sc, f)
    for _, fc in kurven:
        fc.mute = False


def pruefe_ort(ort, stufe, arg):
    wetter = arg["wetter"].get(ort)
    tag = f"{ort}_{stufe}" + (f"_{wetter}" if wetter else "")
    ordner = os.path.join(arg["ziel"], tag)
    os.makedirs(ordner, exist_ok=True)
    sc = szene.neue_szene(f"probe_{tag}")
    fps = sc.render.fps
    sparse = [1 + int(t * fps) for t in (0, 5, 10, 15)]
    sc.frame_start, sc.frame_end = 1, max(arg["bilder"], sparse[-1])
    kw = {"wetter": wetter} if wetter else {}
    info_ort = ORTE[ort](lebendig=STUFEN[stufe], **kw)
    cam = kamera.anlegen()
    x, z, bh = EINSTELLUNG[ort]
    kamera.halten(cam, 1, sc.frame_end, x, z, bh)
    bpy.context.view_layer.update()
    e = pruefung.pruefe(sc, "Layout")
    fehler = [f"{p['titel']}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"] if m["stufe"] == "fehler"]
    warnungen = [f"{p['titel']}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"] if m["stufe"] == "warnung"]
    gruppen = {}
    for eintrag in leben.liste(sc):
        g = gruppen.setdefault(eintrag["gruppe"], {"arten": [], "objekte": [], "info": [], "bloecke": []})
        g["arten"].append(eintrag["art"])
        g["objekte"] += [n for n in eintrag["objekte"] if n not in g["objekte"]]
        g["bloecke"] += [b for b in eintrag.get("bloecke", []) if b not in g["bloecke"]]
        if eintrag.get("info"):
            g["info"].append(eintrag["info"])
    proben = list(range(1, 1 + int(20 * fps), 15))
    for name, g in gruppen.items():
        objekte = [bpy.data.objects[n] for n in g["objekte"] if n in bpy.data.objects]
        g["arten"] = sorted(set(g["arten"]))
        g["bildbereich"] = bildbereich(sc, cam, objekte, proben) if objekte else "ganzes Bild"
    info = {"ort": ort, "stufe": stufe, "wetter": wetter, "einstellung": EINSTELLUNG[ort], "fps": fps, "dicht": [1, arg["bilder"]], "locker": sparse,
            "pruefung": e["ergebnis"], "fehler": fehler, "warnungen": warnungen, "gruppen": gruppen,
            "objekte": len(sc.objects), "aufloesung_prozent": arg["prozent"]}
    if arg["render"]:
        render.einstellen(sc, None, "entwurf")
        sc.render.resolution_percentage = arg["prozent"]
        zeiten = []
        for f in range(1, arg["bilder"] + 1):
            zeiten.append(render.bild(os.path.join(ordner, f"d_{f:04d}.png"), sc, f))
        for f in sparse:
            zeiten.append(render.bild(os.path.join(ordner, f"s_{f:04d}.png"), sc, f))
        info["sekunden_pro_bild"] = round(sum(zeiten) / len(zeiten), 2)
        einzeln = gruppen if not arg["gruppen"] else {n: g for n, g in gruppen.items() if any(w.lower() in n.lower() for w in arg["gruppen"])}
        info["gruppen_einzeln_geprueft"] = sorted(einzeln)
        einzeln_rendern(sc, einzeln, ordner, [1 + int(t * fps) for t in (0, 0.5, 5, 15, 30, 45)])
        if arg["fenster"]:                                       # Auftrag 11: 2-Sekunden-Fenster je Gruppe (Anfang und Ende)
            einzeln_rendern(sc, einzeln, ordner, [1 + int(t * fps) + d for t in FENSTER_S for d in (0, 2 * fps)], praefix="w", feld="fenster")
        if arg["clip"]:                                          # Auftrag 11: Clip zum Ansehen (alle Bewegungen laufen)
            sc.frame_end = max(sc.frame_end, int(arg["clip"] * fps))
            sc.render.resolution_percentage = arg["clip_prozent"]
            co = os.path.join(ordner, "clip")
            os.makedirs(co, exist_ok=True)
            for f in range(1, int(arg["clip"] * fps) + 1):
                render.bild(os.path.join(co, f"c{f:05d}.png"), sc, f)
            import subprocess
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-i", os.path.join(co, "c%05d.png"), "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",
                            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", os.path.join(ordner, "clip.mp4")], check=True)
            info["clip"] = {"sekunden": arg["clip"], "prozent": arg["clip_prozent"], "datei": "clip.mp4"}
    json.dump(info, open(os.path.join(ordner, "info.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"UMGEBUNG {tag}: Pruefung {e['ergebnis']}, {len(fehler)} Fehler, {len(warnungen)} Warnungen, {len(gruppen)} Bewegungsgruppen", flush=True)
    for f_ in fehler[:8]:
        print("   FEHLER", f_)
    return info


if __name__ == "__main__":
    arg = argumente()
    for ort in arg["orte"]:
        for stufe in arg["stufen"]:
            pruefe_ort(ort, stufe, arg)
