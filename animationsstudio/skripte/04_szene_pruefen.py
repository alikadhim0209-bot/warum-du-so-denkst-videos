"""Qualitaetspruefung einer gespeicherten Szene.

    blender -b projekte/<projekt>/<szene>.blend -P skripte/04_szene_pruefen.py -- --stufe Animation --name <berichtname>

Schreibt qa/berichte/<berichtname>.md und .json. Rueckgabewert 1, wenn die Pruefung durchfaellt
(so kann die Produktion automatisch anhalten).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad
import bpy
from studio import konfig, pruefung

arg = _pfad.argumente()
stufe = arg[arg.index("--stufe") + 1] if "--stufe" in arg else "Layout"
name = arg[arg.index("--name") + 1] if "--name" in arg else (os.path.splitext(os.path.basename(bpy.data.filepath))[0] or "szene") + "_" + stufe.lower()
e = pruefung.pruefe(bpy.context.scene, stufe)
ziel = konfig.WURZEL / "qa" / "berichte" / name
ziel.parent.mkdir(parents=True, exist_ok=True)
pruefung.schreibe(e, ziel)
print("PRUEFUNG", e["ergebnis"], "|", sum(len(p["meldungen"]) for p in e["pruefungen"]), "Meldungen ->", str(ziel) + ".md")
sys.exit(1 if e["ergebnis"] == "durchgefallen" else 0)
