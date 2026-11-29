"""Kleiderschrank: zeigt alle Outfits der Hauptfigur nebeneinander (docs/bilder/B04_kleiderschrank.png).

    blender -b --factory-startup -P skripte/06_kleiderschrank.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import _pfad  # noqa
import bpy
from studio import konfig, szene, kamera, licht, figur, bewegung, render, material, formen, naming

sc = szene.neue_szene("kleiderschrank")
formen.flaeche("EN_Blatt_Papier", formen.rechteck(60, 60, 0.0, 4.0), material.leucht("Blatt_Papier", "#dcd2bb"), (0.0, 3.0, 0.0), szene.sammlung("COL_Kulisse"))
licht.stimmung("tag")
schrift = konfig.SCHRIFTEN / "SourceSans3-Bold.ttf"
tinte = material.papier("Blatt_Tinte", "#241f1a", dunst=0.0)
muster = figur.baue_hauptfigur("Muster", mit_schatten=False)
bewegung.baue_alle(muster)
for o in figur.teile(muster) + [muster]:
    o.hide_render = True
neu = [("A", "rotkapuze"), ("B", "regen"), ("C", "ringel"), ("D", "kappe")]
formen.text("PR_Titel_Kopf", "KLEIDERSCHRANK DER HAUPTFIGUR", 0.19, tinte, (0.0, 0.0, 4.72), schrift)
for i, (buchstabe, outfit) in enumerate(neu):
    r, c = divmod(i, 2)
    x0, z0 = (-1.42 if c == 0 else 1.42), (2.72 if r == 0 else 0.42)
    for k, (dx, ausdruck, pose, blick) in enumerate(((-0.58, "neutral", None, 0.0), (0.58, "angst" if i % 2 else "sorge", ("AN_Gehen", 11.25), 0.6))):
        rig = figur.baue_hauptfigur(f"{buchstabe}{k}", outfit=outfit, mit_schatten=False)
        rig.location = (x0 + dx, 0.0, z0)
        figur.ausdruck(rig, ausdruck)
        figur.blick(rig, blick)
        if pose:
            bewegung.pose_aus_aktion(rig, *pose)
    titel = figur.KLEIDUNG[outfit]["titel"] + ("  (Standard)" if outfit == figur.STANDARD_KLEIDUNG else "")
    formen.text(naming.name("PR", "Schild", buchstabe), f"{buchstabe} · {titel}", 0.115, tinte, (x0, 0.0, z0 - 0.22), schrift)
cam = kamera.anlegen()
kamera.einstellung(cam, 0.0, 2.50, 5.25)
sc.render.resolution_x, sc.render.resolution_y = 1920, 1750
cam.data.sensor_fit = "VERTICAL"
render.einstellen(sc, None, "final")
ziel = konfig.WURZEL / "docs" / "bilder" / "B04_kleiderschrank.png"
print("KLEIDERSCHRANK", render.bild(ziel, sc), "s ->", ziel)
