"""Animationsstudio – wiederverwendbares Blender-Produktionssystem.

Laeuft innerhalb von Blender (5.2 LTS geprueft):

    blender -b --factory-startup -P skripte/01_bibliothek_bauen.py

Module
------
konfig      technische Standards, Pfade, Qualitaetsstufen
naming      Namenssystem und Namenspruefung
stil        Stilprofile (Farben, Kamera-, Schnitt- und Ton-Kennzahlen aus der Referenzanalyse)
formen      flache Grundformen als Mesh (Kreis, abgerundetes Rechteck, Bogen ...)
material    Papier-, Leucht-, Schein- und Schattenmaterial, Szenenlicht-Knotengruppe
szene       neue Szene nach Standard, Sammlungen (Collections), Buehne
figur       Figuren-Baukasten (Papierpuppe mit Skelett) und Gesichtsausdruecke
bewegung    Bewegungsbibliothek (Stehen, Gehen, Rennen, Zeigen, Erschrecken)
kamera      Kamera-Rig, Einstellungen, Drift, Sprung, Wackler
licht       Lichtstimmungen, Lampen, Lichtkegel, Bodenschatten
kulisse     Buehnenboden, Himmel, Hintergrundebenen, einfache Kulissenteile
bibliothek  Asset-Bibliothek (Kataloge, Markieren, Speichern, Laden)
render      Einzelbild / Bildfolge, Engine-Wahl
pruefung    Qualitaetspruefung einer Szene (Namen, Proportionen, schwebende Objekte ...)
"""
__version__ = "0.1.0"
