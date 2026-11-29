"""Stufe 9 – Pruefung der Neuerungen aus Auftrag 10 an Figur und Monstern (laeuft in Blender, rendert nur eine Bildtafel).

    blender -b --factory-startup -P skripte/09_figuren_und_mimik_pruefen.py [-- --ohne-bilder]

Prueft:
  1. Fingerabdruecke: Hauptfigur (5 Outfits) und die drei Monster muessen exakt den Werten im Manifest entsprechen –
     neue Ausdruecke, Mimik-Formschluessel und Bewegungen duerfen das Aussehen nicht veraendern.
  2. Krampus mit deutlichen Augenringen: eigener Fingerabdruck, ungleich dem bisherigen, gleich dem Manifest-Eintrag.
  3. Alle 14 Ausdruecke der Figur lassen sich setzen; alle Mimik-Ausdruecke der Monster; kein Auge bekommt Formschluessel.
  4. Alle neuen Aktionen sind gebaut; eine Testszene mit Gang, Gesten, Kopfbewegungen und Mimik besteht die Szenenpruefung
     (Gelenkgrenzen, Augenregel, Fingerabdruecke, Schatten).
  5. Bildtafel docs/bilder/10_ausdruecke_und_mimik.png (Figur: 14 Ausdruecke; Monster: neutral und jeder Ausdruck).
Ergebnis: qa/berichte/figuren_mimik_auftrag10.json; Rueckgabewert 1 bei einem Fehler.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa: F401
import bpy
from studio import konfig, szene, figur, bewegung, monster, monsterbewegung as mb, mimik, bibliothek as bib, pruefung, kamera, licht, render

ERG = {"tests": []}


def test(name, ok, info=""):
    ERG["tests"].append({"test": name, "ok": bool(ok), "info": info})
    print(("  ok      " if ok else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


manifest = bib.lies_manifest()

# 1 + 2 ---------------------------------------------------------------- Fingerabdruecke
szene.neue_szene("fp")
for o_name in figur.KLEIDUNG:
    probe = figur.baue_hauptfigur("Erzaehler", outfit=o_name, mit_schatten=False)
    fp = bib.fingerabdruck(figur.teile(probe))
    test(f"Fingerabdruck Hauptfigur, Outfit {o_name}", fp == manifest["figuren"]["Erzaehler"]["outfits"][o_name], fp)
    szene.neue_szene("fp")
for m_name, bauen in monster.MONSTER.items():
    w = bauen(m_name)
    mb.baue_alle(w)
    mimik.einrichten(w)                                           # Formschluessel duerfen den Fingerabdruck nicht aendern
    fp = bib.fingerabdruck([o for o in bpy.data.objects if o.parent == w])
    test(f"Fingerabdruck {m_name} (mit Mimik-Formschluesseln)", fp == manifest["monster"][m_name]["fingerabdruck"], fp)
    szene.neue_szene("fp")
var = monster.baue_krampus("Krampus", augenringe_stil="deutlich")
fp_v = bib.fingerabdruck([o for o in bpy.data.objects if o.parent == var])
soll_v = manifest["monster"]["Krampus"].get("varianten", {}).get("augenringe_deutlich")
test("Krampus-Variante 'deutlich': eigener Fingerabdruck", fp_v != manifest["monster"]["Krampus"]["fingerabdruck"], fp_v)
test("Krampus-Variante 'deutlich': stimmt mit dem Manifest", soll_v == fp_v, f"Manifest {soll_v}")

# 3 + 4 ---------------------------------------------------------------- Testszene
sc = szene.neue_szene("auftrag10_test")
sc.frame_start, sc.frame_end = 1, 300
licht.stimmung("tag")
kind = figur.baue_hauptfigur("Erzaehler")
bewegung.baue_alle(kind)
neu_figur = ["AN_Gehen_Natur", "AN_Abwehr", "AN_Ducken", "AN_Zurueckweichen", "AN_Winken", "AN_Nicken", "AN_Zittern", "AN_Keuchen"]
test("neue Aktionen der Figur gebaut", all(n in bpy.data.actions for n in neu_figur), ", ".join(n for n in neu_figur if n not in bpy.data.actions))
bewegung.laufe(kind, -2.0, -0.6, 1, 90, aktion="AN_Gehen_Natur")
for i, (n, f) in enumerate((("AN_Abwehr", 100), ("AN_Ducken", 130), ("AN_Zurueckweichen", 160), ("AN_Winken", 190), ("AN_Nicken", 240))):
    bewegung.spiele(kind, n, f, halten=False)
bewegung.spiele(kind, "AN_Zittern", 262, wiederholungen=1.5, halten=False)
bewegung.kopf_bewegen(kind, 9, 120, dauer=10, blick_ziel=0.9)
alle_ausdruecke = list(figur.AUSDRUECKE)
fehler_ausdruck = []
for i, a in enumerate(alle_ausdruecke):
    try:
        figur.ausdruck(kind, a, 1 + 20 * i)
    except Exception as e:  # noqa: BLE001
        fehler_ausdruck.append(f"{a}: {e}")
test(f"alle {len(alle_ausdruecke)} Ausdruecke der Figur setzbar", not fehler_ausdruck and len(alle_ausdruecke) == 14, "; ".join(fehler_ausdruck))

monster_rigs = []
for k, (m_name, bauen) in enumerate(monster.MONSTER.items()):
    w = bauen(m_name, 1.4 + 2.2 * k, 0.3) if m_name != "Krampus" else monster.baue_krampus(m_name, 1.4 + 2.2 * k, 0.3, augenringe_stil="deutlich")
    mb.baue_alle(w)
    mb.ruhe(w, 1, 300, ein=0)
    ausdruecke = list(mimik.AUSDRUECKE[m_name])
    for i, a in enumerate(ausdruecke + ["neutral"]):
        mimik.mimik(w, a, 20 + 40 * i, dauer=4)
    mb.kopf_bewegen(w, 12, 60, dauer=12, blick_xz=(-0.6, -0.3))
    neu = [a for a in bpy.data.actions if a.name.startswith(f"AN_{m_name}_")]
    fs = mimik.formschluessel(w)
    augen = [t for t in fs if any(x in t for x in ("Auge", "Iris", "Pupille", "Ring"))]
    test(f"{m_name}: Mimik {', '.join(ausdruecke)} angelegt, kein Augenteil veraendert", all(any(a in v for v in fs.values()) for a in ausdruecke) and not augen,
         json.dumps(fs, ensure_ascii=False))
    monster_rigs.append(w)
    for gname in {"Mittagsfrau": ("Sichelschwung", "Zeigen", "Lauern"), "Krampus": ("Kette_rasseln", "Bruellen", "Schnueffeln", "Ducken"),
                  "Nachtkrapp": ("Fluegelschlag", "Kopf_schief", "Trippeln")}[m_name]:
        test(f"{m_name}: neue Bewegung {gname} gebaut", f"AN_{m_name}_{gname}" in bpy.data.actions)
    for j, gname in enumerate({"Mittagsfrau": ("Sichelschwung", "Zeigen", "Lauern"), "Krampus": ("Kette_rasseln", "Bruellen", "Schnueffeln", "Ducken"),
                               "Nachtkrapp": ("Fluegelschlag", "Kopf_schief", "Trippeln")}[m_name]):
        mb.geste(w, gname, 100 + 50 * j)

cam = kamera.anlegen()
kamera.halten(cam, 1, 300, 0.6, 1.5, 6.0)
e = pruefung.pruefe(sc, "Animation")
pruefung.schreibe(e, konfig.WURZEL / "qa" / "berichte" / "auftrag10_testszene")
meldungen = [f"{p['titel']}: {m['text']}" for p in e["pruefungen"] for m in p["meldungen"] if m["stufe"] == "fehler"]
test("Testszene besteht die Szenenpruefung (Gelenke, Augenregel, Fingerabdruecke, Schatten)", e["ergebnis"] != "durchgefallen", "; ".join(meldungen[:6]) or e["ergebnis"])

# 5 ---------------------------------------------------------------- Bildtafel
if "--ohne-bilder" not in sys.argv:
    import tempfile
    tmp = tempfile.mkdtemp()
    render.einstellen(sc, None, "entwurf")
    sc.render.resolution_percentage = 40
    kacheln = []
    # Figur: Gesicht gross, je Ausdruck ein Bild
    for i, a in enumerate(alle_ausdruecke):
        f = 1 + 20 * i
        sc.frame_set(f + 1)
        kopf = kind.matrix_world @ kind.pose.bones["kopf"].head                 # Kamera folgt dem Kopf (die Figur geht anfangs)
        kamera.einstellung(cam, kopf.x + 0.02, 1.03, 0.95, f + 1)
        sc.frame_set(f + 1)
        pfad = os.path.join(tmp, f"figur_{i:02d}.png")
        render.bild(pfad, sc, f + 1)
        kacheln.append((pfad, f"Kind: {a}"))
    for w in monster_rigs:
        m_name = w["studio_figur"]
        kopf_z = {"Mittagsfrau": 2.29, "Krampus": 2.2, "Nachtkrapp": 2.32}[m_name]
        for i, a in enumerate(list(mimik.AUSDRUECKE[m_name]) + ["neutral"]):
            f = 20 + 40 * i + 6
            kamera.einstellung(cam, w.location.x, kopf_z, 1.0, f)
            pfad = os.path.join(tmp, f"{m_name}_{i}.png")
            render.bild(pfad, sc, f)
            kacheln.append((pfad, f"{m_name}: {a}"))
    ERG["bildtafel"] = [k[1] for k in kacheln]
    json.dump(kacheln, open(os.path.join(tmp, "kacheln.json"), "w"))
    ERG["bildtafel_ordner"] = tmp
ziel = konfig.WURZEL / "qa" / "berichte" / "figuren_mimik_auftrag10.json"
ERG["ergebnis"] = "bestanden" if all(t["ok"] for t in ERG["tests"]) else "durchgefallen"
json.dump(ERG, open(ziel, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("FIGUREN_MIMIK", ERG["ergebnis"], sum(t["ok"] for t in ERG["tests"]), "von", len(ERG["tests"]), "->", ziel)
sys.exit(0 if ERG["ergebnis"] == "bestanden" else 1)
