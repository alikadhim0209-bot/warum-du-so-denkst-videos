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
from studio import konfig, szene, kamera, kulisse, licht, figur, monster, render, material, pruefung

ziel = konfig.WURZEL / "docs" / "bilder"
wahl = [a for a in _pfad.argumente() if a in monster.MONSTER] or list(monster.MONSTER)
T = konfig.TIEFE


def szene_mittagsfrau():
    kulisse.himmel("#f1e2b4", "#86b0c8", "#bcd3d0", name="Mittag", verlauf_hoehe=48.0)
    kulisse.mond(-14.0, 52.0, 3.0, "#fffbe6", "#ffe9a8", 0.55, name="Sonne")
    kulisse.boden("#b08a3a", "Feld")
    kulisse.silhouette("Wald", "#718c58", T["fern"], 4.6, art="huegel", seed=3)
    kulisse.kornfeld("Fern", T["hintergrund"], 1.7, "#cfa845", "#b28c33", abstand=0.07, seed=4)
    kulisse.kornfeld("Mitte", 2.4, 1.15, "#dab44c", "#bb9436", seed=5)
    kulisse.kornfeld("Nah", 0.9, 0.78, "#e3bf58", "#c49c3a", seed=8)
    kulisse.kornfeld("Vorn", -2.2, 0.50, "#b9933a", "#8f6f26", seed=2)
    kulisse.flocken("Staub", 60, 0.75, 6.0, 3.6, 0.008, "#fff3c4", seed=5)          # hinter den Figuren, damit kein Staubkorn im Gesicht sitzt
    licht.stimmung("tag")
    material.setze_szenenlicht(umgebung=(1.0, 0.975, 0.90), dunstfarbe="#f1e2b4", dunst_staerke=0.5, dunst_start=13.0, dunst_ende=45.0)
    return {"ganz": (-0.10, 1.50, 3.40), "nah": (0.30, 2.285, 0.95), "monster_x": 0.30, "kind_x": -0.62, "ausdruck": "staunen"}


def szene_krampus():
    N = {"unten": "#16263a", "oben": "#060b18"}
    kulisse.himmel(N["unten"], N["oben"], name="Winternacht")
    kulisse.sterne(360, seed=3)
    kulisse.boden("#b9c4d8", "Schnee")
    kulisse.silhouette("Gipfel", "#2a3a58", T["fern"], 13.0, art="berge", seed=9)
    kulisse.silhouette("Tannen", "#0c1522", T["hintergrund"], 4.8, art="baumreihe", seed=6)
    h = kulisse.haus("Hof", -3.2, T["mittelgrund"], wand="#7d6a58", dach="#d8dfea", fenster_leuchten=1.0)
    kulisse.flocken("Schnee_Hinten", 150, 1.5, 9.0, 6.5, 0.02, "#dfe6f2", seed=1)
    kulisse.flocken("Schnee_Vorn", 60, -1.5, 6.0, 5.5, 0.020, "#eef2f9", seed=2)
    licht.nebelband("Schnee", "#8fa0c2", 1.2, 80.0, T["mittelgrund"] - 0.5, 0.30)
    licht.stimmung("nacht")
    licht.lampe("Feuerschein", -1.25, 1.55, tiefe=-1.3, hexfarbe="#ffa450", helligkeit=1.0, reichweite=1.9)
    licht.lampe("Mondkante", 1.9, 3.0, tiefe=-0.8, hexfarbe="#8fb0ff", helligkeit=0.7, reichweite=1.8)
    return {"ganz": (-0.12, 1.72, 4.0), "nah": (0.30, 2.33, 1.95), "monster_x": 0.30, "kind_x": -0.84, "ausdruck": "angst"}


def szene_nachtkrapp():
    kulisse.himmel("#141f33", "#05080f", name="Rabennacht")
    kulisse.sterne(300, seed=11)
    kulisse.mond(5.4, 12.6, 4.6, "#e8ecf2", "#8fa3c8", 0.45)
    kulisse.boden("#1c2430", "Gasse")
    kulisse.silhouette("Huegel", "#0a111c", T["fern"], 3.4, art="huegel", seed=2)
    kulisse.silhouette("Daecher", "#070c14", T["hintergrund"], 3.0, art="baumreihe", seed=12)
    kulisse.haus("Gasse", -3.3, T["mittelgrund"], wand="#6c665f", dach="#3a2a26", fenster_leuchten=1.0)
    licht.nebelband("Gasse", "#7f8fb0", 1.3, 80.0, T["mittelgrund"] - 0.5, 0.34)
    licht.stimmung("nacht")
    licht.lampe("Mondlicht", 1.6, 2.9, tiefe=-1.4, hexfarbe="#a9bcf0", helligkeit=1.0, reichweite=2.0)
    licht.lampe("Gegenlicht", -1.1, 1.3, tiefe=-1.0, hexfarbe="#6f86c8", helligkeit=0.5, reichweite=1.6)
    return {"ganz": (-0.10, 1.50, 3.50), "nah": (0.32, 2.13, 1.25), "monster_x": 0.32, "kind_x": -0.70, "ausdruck": "angst"}


SZENEN = {"Mittagsfrau": szene_mittagsfrau, "Krampus": szene_krampus, "Nachtkrapp": szene_nachtkrapp}
zeiten = {}
for name in wahl:
    sc = szene.neue_szene(f"monster_{name.lower()}")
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
