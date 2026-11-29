"""Stufe 11 – Katalog der Bibliothek fuer Drehbuch und Planung (Auftrag 10). Laeuft in Blender, liest alles aus dem Code selbst.

    blender -b --factory-startup -P skripte/11_katalog_erzeugen.py

Schreibt studio/katalog.json: Orte (mit Bezugspunkten), Hauptfigur (Outfits, Ausdruecke, Aktionen), Monster (Varianten, Mimik,
Gesten), Effekt-Toene, Wetter. studio/drehbuch.py prueft Drehbuecher gegen diese Datei – so koennen Drehbuch und Bibliothek
nicht auseinanderlaufen (der Katalog wird aus den echten Modulen erzeugt, nicht von Hand gepflegt).
"""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa: F401
import bpy
from studio import konfig, szene, figur, bewegung, monster, monsterbewegung as mb, mimik, bibliothek, regie

manifest = bibliothek.lies_manifest()
kat = {"erzeugt_von": "skripte/11_katalog_erzeugen.py", "blender": bpy.app.version_string, "orte": {}, "monster": {}, "wetter": ["regen", "gewitter", "schnee", "schneetreiben"]}
for name, fn in regie.ORTE.items():
    szene.neue_szene("katalog")
    info = fn(lebendig=False)
    kat["orte"][name] = {k: v for k, v in info.items() if isinstance(v, (int, float, str, tuple, list))}
kat["hauptfigur"] = {"vorlage": "Erzaehler", "outfits": list(figur.KLEIDUNG), "ausdruecke": list(figur.AUSDRUECKE), "aktionen": list(bewegung.ALLE)}
for name, bauen in monster.MONSTER.items():
    szene.neue_szene("katalog")
    w = bauen(name)
    mb.baue_alle(w)
    gesten = sorted(a.name[len(f"AN_{name}_"):] for a in bpy.data.actions if a.name.startswith(f"AN_{name}_"))
    kat["monster"][name] = {"hoehe_m": manifest["monster"][name].get("hoehe_m"), "varianten": list(manifest["monster"][name].get("varianten", {})),
                            "mimik": list(mimik.AUSDRUECKE.get(name, {})), "gesten": gesten}
ton = open(os.path.join(konfig.WURZEL, "werkzeuge", "tonmischung.py"), encoding="utf-8").read()
block = ton[ton.index("EFFEKTE = {"):ton.index("}\n", ton.index("EFFEKTE = {"))]
kat["effekte"] = re.findall(r'"([a-z_]+)": \(', block)
ziel = os.path.join(konfig.WURZEL, "studio", "katalog.json")
json.dump(kat, open(ziel, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print("KATALOG", len(kat["orte"]), "Orte,", len(kat["monster"]), "Monster,", len(kat["hauptfigur"]["aktionen"]), "Aktionen,", len(kat["effekte"]), "Effekte ->", ziel)
