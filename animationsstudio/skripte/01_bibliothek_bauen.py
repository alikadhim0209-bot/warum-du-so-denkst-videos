"""Stufe 1 – baut die Bibliotheken neu auf (jederzeit wiederholbar, ueberschreibt die .blend-Dateien).

    blender -b --factory-startup -P skripte/01_bibliothek_bauen.py

Ergebnis unter bibliothek/: Kataloge, Materialien, Figuren, Bewegungen, Objekte, Kulissen, Licht,
dazu Gesichter/Kamera/Ton als lesbare JSON-Dateien und manifest.json (Inhalt + Fingerabdruecke).
"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, stil, szene, material, figur, bewegung, kulisse, licht, kamera, monster, monsterbewegung, bibliothek as bib

t0 = time.time()
sc = szene.neue_szene("bibliothek")
bib.schreibe_kataloge()
manifest = {"erzeugt": time.strftime("%Y-%m-%d %H:%M:%S"), "blender": bpy.app.version_string, "stil": "folklore_horror"}


def als_sammlung(name, wurzeln, katalog, beschreibung, tags=()):
    """Fasst Objektfamilien zu einer Sammlung zusammen und markiert sie als Asset."""
    col = bpy.data.collections.new(name)
    def rein(o):
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
        for k in o.children:
            rein(k)
    for w in wurzeln:
        rein(w)
    sc.collection.children.link(col)
    bib.markiere(col, katalog, beschreibung, tags)
    return col

# ---------------------------------------------------------------- 1 Materialien
mats = material.palette_anlegen()
extra = [material.leucht("Fenster_Warm", "#f3c56f", 1.0), material.leucht("Lampe_Kalt", "#f4f8ff", 1.4), material.leucht("Mond", "#e9edf2", 1.0), material.leucht("Stern", "#dfe6f5", 1.0),
         material.schein("Lampe_Warm", "#ffd9a0", 0.9), material.schein("Lampe_Kalt", "#dfe8ff", 0.9), material.schein("Kegel_Kalt", "#dfe8ff", 0.6, "kegel", 1.2), material.schein("Kegel_Warm", "#ffe2b0", 0.6, "kegel", 1.2),
         material.schatten("Boden"), material.nebel("Nacht", "#aab8dd", 0.45),
         material.himmel("Tag", "#a2c6d9", "#7ca1b4"), material.himmel("Daemmerung", "#895b57", "#3f363f", "#61494d"), material.himmel("Nacht", "#11212f", "#070f23")]
alle_mats = list(mats.values()) + extra
for m in alle_mats:
    bib.markiere(m, "Materialien", f"Stilfarbe {m.get('stil_hex', '')}", ("papier" if "Papier" in m.name else "licht",))
gruppen = [bpy.data.node_groups[material.NG_LICHT], bpy.data.node_groups[material.NG_PAPIER]]
for g in gruppen:
    bib.markiere(g, "Materialien", "Kern des Papier-Looks: Szenenlicht und Papier-Shader", ("kern",))
bib.speichere("Materialien", alle_mats + gruppen)
manifest["materialien"] = {m.name: m.get("stil_hex", "") for m in alle_mats}

# ---------------------------------------------------------------- 2 Figuren + 3 Gesichter
outfits = {}
for o_name in figur.KLEIDUNG:                                  # jedes Outfit einmal bauen, Fingerabdruck merken, wieder entfernen
    probe = figur.baue_hauptfigur("Erzaehler", outfit=o_name, mit_schatten=False)
    outfits[o_name] = bib.fingerabdruck(figur.teile(probe))
    for o in figur.teile(probe) + [probe]:
        bpy.data.objects.remove(o)
rig = figur.baue_hauptfigur("Erzaehler")
teile = figur.teile(rig)
manifest["figuren"] = {"Erzaehler": {"standard_outfit": figur.STANDARD_KLEIDUNG, "outfits": outfits, "masse": figur.masse(rig), "teile": len(teile), "ausdruecke": sorted(figur.AUSDRUECKE)}}
json.dump({"standard": figur.STANDARD_KLEIDUNG, "outfits": figur.KLEIDUNG}, open(konfig.BIBLIOTHEK / "figuren" / "kleiderschrank.json", "w", encoding="utf-8") if (konfig.BIBLIOTHEK / "figuren").mkdir(parents=True, exist_ok=True) is None else None, indent=1, ensure_ascii=False)
(konfig.BIBLIOTHEK / "gesichter").mkdir(parents=True, exist_ok=True)
json.dump({"erklaerung": "Ein Ausdruck blendet eine feste Auswahl von Gesichtselementen ein. Wechsel erfolgen schlagartig (Referenz).", "elemente": sorted({t.name.split('.', 1)[1] for t in teile if t.name.startswith('FA_')}),
           "ausdruecke": figur.AUSDRUECKE}, open(konfig.BIBLIOTHEK / "gesichter" / "gesichter.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)

# ---------------------------------------------------------------- 4 Bewegungen (vor dem Verpacken der Figur erzeugen)
aktionen = bewegung.baue_alle(rig)
for a in aktionen:
    bib.markiere(a, "Bewegungen", f"{a['laenge']} Bilder, {'Schleife' if a['schleife'] else 'einmalig'}", ("figur",))
manifest["bewegungen"] = {a.name: {"laenge": a["laenge"], "schleife": bool(a["schleife"])} for a in aktionen}

fig_col = als_sammlung("CH_Erzaehler", [rig], "Figuren", "Hauptfigur im Standard-Outfit (roter Kapuzenpulli). Hoehe 1,30 m. Weitere Outfits: figur.KLEIDUNG.", ("hauptfigur",))
bib.speichere("Figuren", [fig_col])

# ---------------------------------------------------------------- 2b Monster (Standfiguren)
mon_cols = []
manifest["monster"] = {}
for m_name, bauen in monster.MONSTER.items():
    wurzel = bauen(m_name)
    for a in monsterbewegung.baue_alle(wurzel):                      # eigene Gangart und Gesten des Monsters
        art = "Geste (wird ueber eine Schleife gelegt)" if a.get("geste") else ("Schleife" if a["schleife"] else "einmalig")
        bib.markiere(a, "Bewegungen", f"{m_name}: {a['laenge']} Bilder, {art}", ("monster", m_name.lower()))
        manifest["bewegungen"][a.name] = {"laenge": a["laenge"], "schleife": bool(a["schleife"]), "geste": bool(a.get("geste")), "monster": m_name}
        aktionen.append(a)
    familie = [o for o in bpy.data.objects if o.parent == wurzel]
    manifest["monster"][m_name] = {**monster.STECKBRIEF[m_name], "teile": len(familie), "fingerabdruck": bib.fingerabdruck(familie)}
    col = bpy.data.collections.new(f"CH_{m_name}_Sammlung")
    for o in [wurzel] + familie:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    sc.collection.children.link(col)
    bib.markiere(col, "Figuren", f"Monster {m_name}: {monster.STECKBRIEF[m_name]['kennzeichen']}", ("monster",))
    mon_cols.append(col)
bib.speichere("Monster", mon_cols)
bib.speichere("Bewegungen", aktionen)                                # Figur und Monster gemeinsam

# ---------------------------------------------------------------- 5 Objekte
lat = als_sammlung("PR_Laterne_Kalt", [kulisse.laterne("Kalt", 0.0, 0.0)], "Objekte", "Strassenlaterne mit Lichtkegel, Schein und Punktlicht", ("licht", "nacht"))
zau = als_sammlung("PR_Zaun_Holz", [kulisse.zaun("Holz", -1.3, 1.3, 0.0)], "Objekte", "Lattenzaun, 2,6 m", ("aussen",))
bib.speichere("Objekte", [lat, zau])
manifest["objekte"] = ["PR_Laterne_Kalt", "PR_Zaun_Holz"]

# ---------------------------------------------------------------- 6 Kulissen
ku = [als_sammlung("EN_Haus_Einfach", [kulisse.haus("Einfach", 0.0, 0.0)], "Kulissen", "Haus mit Walmdach, Tuer, zwei Fenstern mit Laeden", ("aussen", "tag")),
      als_sammlung("EN_Haus_Nacht", [kulisse.haus("Nacht", 0.0, 0.0, fenster_leuchten=1.0)], "Kulissen", "Haus mit leuchtenden Fenstern", ("aussen", "nacht")),
      als_sammlung("EN_Baum_Rund", [kulisse.baum("Rund", 0.0, 0.0)], "Kulissen", "Laubbaum aus Kreisformen", ("aussen",)),
      als_sammlung("EN_Gras_Bueschel", [kulisse.grasbueschel("Bueschel", 0.0, 0.0)], "Kulissen", "Grasbueschel fuer den Vordergrund", ("aussen",))]
bib.speichere("Kulissen", ku)
manifest["kulissen"] = [c.name for c in ku]

# ---------------------------------------------------------------- 9 Licht
l_warm, g_warm = licht.lampe("Lampe_Warm", 0.0, 2.0, hexfarbe="#ffd9a0", helligkeit=0.8, reichweite=1.5, schein_radius=1.2)
l_kalt, g_kalt = licht.lampe("Lampe_Kalt", 0.0, 2.0, hexfarbe="#dfe8ff", helligkeit=0.6, reichweite=2.5, schein_radius=0.9)
li = [als_sammlung("LT_Lampe_Warm", [l_warm], "Licht", "Warme Innenlampe mit Schein (Punktlicht ohne Schatten)", ("innen",)),
      als_sammlung("LT_Lampe_Kalt", [l_kalt], "Licht", "Kalte Aussenlampe mit Schein", ("nacht",))]
bib.speichere("Licht", li)
manifest["licht"] = {"lampen": [c.name for c in li], "stimmungen": sorted(stil.lade()["licht"]["stimmungen"])}

# ---------------------------------------------------------------- 8 Kamera, 10 Ton, 7 Fahrzeuge
(konfig.BIBLIOTHEK / "kamera").mkdir(exist_ok=True)
json.dump({"buehne": {"kamera_abstand_m": konfig.KAMERA_ABSTAND, "sensor_hoehe_mm": konfig.SENSOR_HOEHE, "bildhoehe_standard_m": konfig.BILDHOEHE_STANDARD, "tiefenebenen_m": konfig.TIEFE},
           "presets": kamera.PRESETS}, open(konfig.BIBLIOTHEK / "kamera" / "kamerapresets.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
(konfig.BIBLIOTHEK / "ton").mkdir(exist_ok=True)
json.dump({"stand": "Platzhalter fuer Stufe 5. Bis dahin liefert der vorhandene Klangerzeuger .claude/skills/horror/tools/sfx.py Musikbett, Atmosphaeren und Effekte.",
           "effekte_vorhanden": ["hit", "riser", "sting", "bell", "bell1", "knock", "thump", "tap", "whoosh", "scrape", "drag", "heartbeat", "steps", "creak", "door", "crow", "train", "phone", "thunder", "whisper", "clock", "glass"],
           "atmosphaeren_vorhanden": ["night", "field", "wind", "snow", "rain", "indoor", "forest", "city"], "zielwerte": stil.lade()["ton"]},
          open(konfig.BIBLIOTHEK / "ton" / "tonbibliothek.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
(konfig.BIBLIOTHEK / "fahrzeuge").mkdir(exist_ok=True)
(konfig.BIBLIOTHEK / "fahrzeuge" / "LIES_MICH.md").write_text("# Fahrzeugbibliothek\n\nNoch leer. Geplant in Stufe 3 (siehe docs/06_implementierungsplan.md): Kleinbus (Seitenansicht und Innenraum), Zug, Pickup, Motorroller – alle als Papierkulisse mit drehenden Raedern.\n", encoding="utf-8")
manifest["fahrzeuge"] = []
# Auftrag 10: Designvarianten bekommen einen eigenen Fingerabdruck; die Standfigur in der Bibliothek bleibt die bisherige.
# Die Variante wird unter demselben Namen gebaut wie in einem Projekt – dafuer werden die schon gespeicherten Standteile umbenannt.
for o in [o for o in bpy.data.objects if o.name.startswith(("CH_Krampus.", "RG_Krampus", "FX_Schatten_Krampus"))]:
    o.name = o.name.replace("Krampus", "KrampusStandard", 1)
for stil_ in [s_ for s_ in monster.KRAMPUS_AUGENRINGE if s_ != "dunkel"]:
    var = monster.baue_krampus("Krampus", augenringe_stil=stil_)
    teile_v = [o for o in bpy.data.objects if o.parent == var]
    manifest["monster"]["Krampus"].setdefault("varianten", {})[f"augenringe_{stil_}"] = bib.fingerabdruck(teile_v)
    for o in list(var.children) + [var]:
        bpy.data.objects.remove(o, do_unlink=True)
manifest["dauer_s"] = round(time.time() - t0, 1)
bib.schreibe_manifest(manifest)
groessen = {str(p.relative_to(konfig.BIBLIOTHEK)): round(p.stat().st_size / 1024, 1) for p in sorted(konfig.BIBLIOTHEK.rglob("*")) if p.is_file()}
print("BIBLIOTHEK " + json.dumps({"dateien_kb": groessen, "materialien": len(alle_mats), "aktionen": [a.name for a in aktionen], "outfits": list(outfits), "dauer_s": manifest["dauer_s"]}, ensure_ascii=False))
