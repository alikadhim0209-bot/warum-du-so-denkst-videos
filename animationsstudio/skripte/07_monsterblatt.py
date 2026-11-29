"""Monsterblatt: baut jedes Monster in einer passenden Szene und rendert Ganzkoerper (mit der Hauptfigur als Massstab) und Grossaufnahme.

    blender -b --factory-startup -P skripte/07_monsterblatt.py [-- Krampus]

Ergebnis: docs/bilder/M_<monster>_ganz.png, M_<monster>_nah.png, die Uebersicht B05_monster_uebersicht.jpg
und je Monster ein Pruefbericht qa/berichte/monster_<monster>.md (Augenregel, Gesichtszuege, Aussehen gegen die Bibliothek).
Vorher skripte/01_bibliothek_bauen.py ausfuehren – sonst meldet die Pruefung, dass das Monster von der Bibliothek abweicht.
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad
import bpy
from studio import konfig, szene, kamera, figur, monster, render, pruefung, schauplatz

ziel = konfig.WURZEL / "docs" / "bilder"
wahl = [a for a in _pfad.argumente() if a in monster.MONSTER] or list(monster.MONSTER)


def szene_mittagsfrau():
    schauplatz.kornfeld_mittag(lebendig=False)
    return {"ganz": (-0.10, 1.50, 3.40), "nah": (0.30, 2.285, 0.95), "monster_x": 0.30, "kind_x": -0.62, "ausdruck": "staunen"}


def szene_krampus():
    schauplatz.winterhof_nacht(lebendig=False)
    return {"ganz": (-0.12, 1.72, 4.0), "nah": (0.30, 2.33, 1.95), "monster_x": 0.30, "kind_x": -0.84, "ausdruck": "angst"}


def szene_nachtkrapp():
    schauplatz.gasse_nacht(lebendig=False)
    return {"ganz": (-0.10, 1.50, 3.50), "nah": (0.32, 2.13, 1.25), "monster_x": 0.32, "kind_x": -0.70, "ausdruck": "angst"}


SZENEN = {"Mittagsfrau": szene_mittagsfrau, "Krampus": szene_krampus, "Nachtkrapp": szene_nachtkrapp}
zeiten = {}
for name in wahl:
    sc = szene.neue_szene(f"monster_{name.lower()}")
    sc["ohne_untertitel"] = True                                      # ein Figurenblatt, keine Filmeinstellung: der Bildaufbau fuer Untertitel gilt hier nicht
    e = SZENEN[name]()
    m = monster.MONSTER[name](name, e["monster_x"], 0.30)          # etwas hinter dem Kind, damit sich keine Lagen kreuzen
    kind = figur.baue_hauptfigur("Kind")
    kind["studio_vorlage"] = "Erzaehler"
    kind.location = (e["kind_x"], 0.0, 0.0)
    figur.ausdruck(kind, e["ausdruck"]); figur.blick(kind, 0.75)
    cam = kamera.anlegen()
    render.einstellen(sc, None, "final")
    kamera.einstellung(cam, *e["ganz"])
    t1 = render.bild(ziel / f"M_{name.lower()}_ganz.png", sc)
    kamera.einstellung(cam, *e["nah"])
    t2 = render.bild(ziel / f"M_{name.lower()}_nah.png", sc)
    bpy.ops.wm.save_as_mainfile(filepath=str(konfig.PROJEKTE / "_stilprobe" / f"monster_{name.lower()}.blend"))
    bericht = pruefung.pruefe(sc, "Bibliothek")
    pruefung.schreibe(bericht, konfig.WURZEL / "qa" / "berichte" / f"monster_{name.lower()}")
    masse = pruefung.monster_masse(m)
    zeiten[name] = {"ganz_s": t1, "nah_s": t2, "teile": m["teile"], "pruefung": bericht["ergebnis"], "meldungen": [x["text"] for p in bericht["pruefungen"] for x in p["meldungen"]][:6],
                    "augen": {k: {a: round(v[a], 2) for a in ("zu_gesicht", "pupille", "offen", "verdeckt")} for k, v in masse["augen"].items()}, "faltenlinien": masse["faltenlinien"]}
print("MONSTER " + json.dumps(zeiten, ensure_ascii=False))

try:
    import subprocess
    teile = []
    for n in wahl:
        teile += ["-i", str(ziel / f"M_{n.lower()}_ganz.png"), "-i", str(ziel / f"M_{n.lower()}_nah.png")]
    k = len(wahl) * 2
    filt = "".join(f"[{i}:v]scale=540:960[v{i}];" for i in range(k)) + "".join(f"[v{i}]" for i in range(k)) + f"xstack=inputs={k}:layout=" + "|".join(f"{(i % 2) * 540}_{(i // 2) * 960}" for i in range(k))
    subprocess.run(["ffmpeg", "-v", "error", "-y", *teile, "-filter_complex", filt, "-q:v", "3", str(ziel / "B05_monster_uebersicht.jpg")], check=True)
except Exception as fehler:
    print("Uebersicht nicht erstellt:", fehler)
