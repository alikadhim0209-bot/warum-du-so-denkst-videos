"""Kamera Version 4.1: Einstellungen nach den Figuren rahmen, Gesichter frei halten. Braucht bpy.

rahmen() berechnet Zielpunkt und sichtbare Hoehe aus den Positionen der Figuren (statt fester Zahlen wie in V4), so
passen alle genannten Figuren mit Rand ins Hochformat:
  'nah'     Kopf und Schultern (Nahaufnahme)
  'halbnah' Kopf bis Huefte
  'total'   ganze Figur mit Boden
ueber_schulter() setzt die Kamera hinter die Schulter einer Figur auf die andere (Schuss-Gegenschuss).
"""
import math

from mathutils import Vector

from .. import camera


def _kopf(d):
    """Kopfmitte (Welt, Ruhelage) und halbe Kopfbreite."""
    x, y = d.pos_bei(d._f) if hasattr(d, "_f") else d.pos_bei(1)
    return Vector((x, y, d.z0 + d.M["C"][2])), d.S["R"] * d.S["kopf_sx"]


def rahmen(darsteller, f, az, art="halbnah", rand=0.10, elev=4.0):
    """Zielpunkt und sichtbare Hoehe fuer eine Einstellung auf diese Figuren (Bild f, Kamerarichtung az Grad)."""
    r = Vector((math.cos(math.radians(az)), math.sin(math.radians(az)), 0.0))
    xs, mitte, oben, unten, kopf_unten = [], Vector((0, 0, 0)), -9.0, 9.0, 9.0
    for d in darsteller:
        x, y = d.pos_bei(f)
        p = Vector((x, y, 0.0))
        mitte += p
        hw = d.S["R"] * d.S["kopf_sx"] * 1.12
        s = p.dot(r)
        xs += [s - hw, s + hw]
        top = d.z0 + d.M["hoehe"] + (0.12 if d.fig["spec"].get("hut") else 0.04)
        oben = max(oben, top)
        unten = min(unten, d.z0 + (d.S["hueft_z"] - 0.10 if art == "halbnah" else 0.0))
        kopf_unten = min(kopf_unten, d.z0 + d.M["C"][2] - d.S["R"] * 1.9)
    mitte /= len(darsteller)
    breite = max(xs) - min(xs) + 2 * rand
    verschiebung = (max(xs) + min(xs)) / 2 - mitte.dot(r)
    ziel = mitte + r * verschiebung
    if art == "nah":
        unten = kopf_unten
    hoehe_inhalt = (oben - unten) * (1.12 if art != "total" else 1.10)
    sichtbar = max(breite * 16 / 9, hoehe_inhalt)
    # Bildmitte: bei Hochformat Kopf im oberen Drittel lassen
    zz = unten + (oben - unten) * 0.55
    return (ziel.x, ziel.y, zz), sichtbar


def einstellung(cam, darsteller, f, az, art="halbnah", elev=4.0, lens=40, rand=0.10, zoom=1.0, frame=None):
    ziel, h = rahmen(darsteller, f, az, art, rand, elev)
    camera.set_shot(cam, ziel, h * zoom, az, elev, 0.0, lens, frame=frame if frame is not None else f)
    return ziel, h * zoom


def ueber_schulter(cam, vorne, hinten, f, seite=1, sichtbar=1.45, elev=3.0, lens=50, frame=None, versatz=14.0):
    """Kamera hinter der Schulter von 'vorne', Blick auf das Gesicht von 'hinten'."""
    xv, yv = vorne.pos_bei(f)
    xh, yh = hinten.pos_bei(f)
    az = math.degrees(math.atan2(xv - xh, -(yv - yh))) + seite * versatz
    ziel = (xh, yh, hinten.z0 + hinten.M["C"][2] - 0.18 * hinten.S["R"])
    camera.set_shot(cam, ziel, sichtbar, az, elev, 0.0, lens, frame=frame if frame is not None else f)
    return az
