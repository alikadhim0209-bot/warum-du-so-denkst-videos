"""Stufe 1 – Figurenblatt: alle Gesichtsausdruecke und Bewegungsphasen der Hauptfigur auf einem Bild.

    blender -b --factory-startup -P skripte/02_figurenblatt.py

Dient als Sichtkontrolle nach jeder Aenderung an Figur, Gesichtern oder Bewegungen (docs/bilder/B01_figurenblatt.png).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, szene, kamera, kulisse, licht, figur, bewegung, render, material, formen, naming

sc = szene.neue_szene("figurenblatt")
formen.flaeche("EN_Blatt_Papier", formen.rechteck(60, 60, 0.0, 4.0), material.leucht("Blatt_Papier", "#dcd2bb"), (0.0, 3.0, 0.0), szene.sammlung("COL_Kulisse"))
licht.stimmung("tag")
schrift = konfig.SCHRIFTEN / "SourceSans3-Bold.ttf"
tinte = material.papier("Blatt_Tinte", "#241f1a", dunst=0.0)
muster = figur.baue_hauptfigur("Muster", mit_schatten=False)
bewegung.baue_alle(muster)
for o in figur.teile(muster) + [muster]:
    o.hide_render = True                                   # nur Vorlage fuer die Aktionen

zeilen = [("GESICHTSAUSDRÜCKE", [("neutral", None), ("sorge", None), ("angst", None), ("staunen", None)]),
          ("", [("augen_zu", None), ("laecheln", None), ("ernst", None)]),
          ("GEHEN – 4 Phasen eines Schritts", [("neutral", ("AN_Gehen", f)) for f in (0, 5.6, 11.25, 16.9)]),
          ("RENNEN · ZEIGEN · ERSCHRECKEN", [("angst", ("AN_Rennen", 5)), ("angst", ("AN_Rennen", 15)), ("ernst", ("AN_Zeigen", 12)), ("angst", ("AN_Erschrecken", 3))])]
abstand_x, abstand_z, n = 1.15, 2.05, 0
for r, (titel, eintraege) in enumerate(zeilen):
    z = (len(zeilen) - 1 - r) * abstand_z
    if titel:
        formen.text(naming.name("PR", "Titel", str(r)), titel, 0.17, tinte, (0.0, 0.0, z + 1.62), schrift)
    for i, (ausdruck, pose) in enumerate(eintraege):
        n += 1
        rig = figur.baue_hauptfigur(f"F{n:02d}", mit_schatten=False)
        rig.location = ((i - (len(eintraege) - 1) / 2) * abstand_x, 0.0, z)
        figur.ausdruck(rig, ausdruck)
        if pose:
            bewegung.pose_aus_aktion(rig, *pose)
            beschriftung = f"{pose[0][3:]} · Bild {pose[1]:g}"
        else:
            figur.blick(rig, 0.0)
            beschriftung = ausdruck
        formen.text(naming.name("PR", "Schild", f"{n:02d}"), beschriftung, 0.105, tinte, (rig.location.x, 0.0, z - 0.16), schrift)
cam = kamera.anlegen()
kamera.einstellung(cam, 0.0, (len(zeilen) - 1) * abstand_z / 2 + 0.72, len(zeilen) * abstand_z + 0.5)
render.einstellen(sc, None, "final")
ziel = konfig.WURZEL / "docs" / "bilder" / "B01_figurenblatt.png"
print("FIGURENBLATT", render.bild(ziel, sc), "s ->", ziel)
