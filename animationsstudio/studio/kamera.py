"""Kamera-Rig und Kamerasprache.

Eine Einstellung wird in Buehnenmassen beschrieben – unabhaengig von Brennweiten:

    x, z        Bildmitte auf der Spielebene (Meter)
    bildhoehe   sichtbare Hoehe auf der Spielebene (Meter): 8 = Totale, 3 = Halbnah, 1.2 = Grossaufnahme

Schwenk  = Kamera faehrt seitlich/hoch (echte Parallaxe: ferne Ebenen bewegen sich langsamer – wie gemessen).
Zoom     = Brennweite (alle Ebenen wachsen gleich – wie in der Referenz bei langsamen Fahrten gemessen).
Die Kamera kippt und dreht nie (in den Referenzen < 0,1 Grad).
"""
import math
import random
import bpy
from . import konfig, naming, szene as _szene


def brennweite(bildhoehe):
    return konfig.SENSOR_HOEHE * konfig.KAMERA_ABSTAND / bildhoehe


def anlegen(name="Haupt", szene=None):
    szene = szene or bpy.context.scene
    data = bpy.data.cameras.new(naming.name("CA", name))
    data.sensor_fit = "VERTICAL"
    data.sensor_height = konfig.SENSOR_HOEHE
    data.clip_start, data.clip_end = 0.1, 1000.0
    cam = bpy.data.objects.new(naming.name("CA", name), data)
    cam.rotation_euler = (math.radians(90), 0.0, 0.0)          # Blick entlang +Y, Z oben
    _szene.sammlung("COL_Kamera", szene).objects.link(cam)
    szene.camera = cam
    einstellung(cam, 0.0, konfig.BILDHOEHE_STANDARD / 2 - 1.6, konfig.BILDHOEHE_STANDARD)
    return cam


def einstellung(cam, x, z, bildhoehe, bild=None, kurve="BEZIER"):
    """Setzt den Bildausschnitt; mit `bild` als Schluesselbild. kurve: 'BEZIER' (weich) oder 'LINEAR' (Drift)."""
    lo, hi = konfig.BILDHOEHE_GRENZEN
    bildhoehe = max(lo, min(hi, bildhoehe))
    cam.location = (x, -konfig.KAMERA_ABSTAND, z)
    cam.data.lens = brennweite(bildhoehe)
    cam["bildhoehe"] = bildhoehe
    if bild is not None:
        cam.keyframe_insert("location", frame=bild)
        cam.data.keyframe_insert("lens", frame=bild)
        for block in (cam, cam.data):
            for fc in _fkurven(block):
                for kp in fc.keyframe_points:
                    if abs(kp.co.x - bild) < 0.5:
                        kp.interpolation = kurve
                        kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"


def _fkurven(block):
    ad = block.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, "layers") and act.layers:
        out = []
        for layer in act.layers:
            for strip in layer.strips:
                bag = strip.channelbag(ad.action_slot) if ad.action_slot else None
                if bag:
                    out.extend(bag.fcurves)
        return out
    return list(getattr(act, "fcurves", []))


def halten(cam, bild0, bild1, x, z, bildhoehe, zoom_pct_s=0.0, schwenk_x_pct_s=0.0, schwenk_z_pct_s=0.0, fps=None):
    """Halte-Einstellung mit langsamer, gleichmaessiger Drift (Referenz: Push-in median 3 %/s, Schwenk median 2,7 %/s der Bildbreite)."""
    fps = fps or bpy.context.scene.render.fps
    t = (bild1 - bild0) / fps
    einstellung(cam, x, z, bildhoehe, bild0, "LINEAR")
    faktor = (1 + zoom_pct_s / 100.0) ** t
    breite = bildhoehe * konfig.BREITE / konfig.HOEHE
    einstellung(cam, x + schwenk_x_pct_s / 100.0 * breite * t, z + schwenk_z_pct_s / 100.0 * bildhoehe * t, bildhoehe / faktor, bild1, "LINEAR")
    return cam.location.x, cam.location.z, bildhoehe / faktor


def sprung(cam, bild, x, z, bildhoehe, dauer=14):
    """Kamerasprung: weiche, schnelle Fahrt auf einen neuen Ausschnitt (Referenz: median 14 Bilder = 0,47 s)."""
    cam.keyframe_insert("location", frame=bild)
    cam.data.keyframe_insert("lens", frame=bild)
    einstellung(cam, x, z, bildhoehe, bild + dauer, "BEZIER")
    for block in (cam, cam.data):
        for fc in _fkurven(block):
            for kp in fc.keyframe_points:
                if abs(kp.co.x - bild) < 0.5:
                    kp.interpolation = "BEZIER"; kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"


def wackler(cam, bild, dauer=10, ausschlag_pct=0.6, seed=1):
    """Kurzes Zittern (Schlag, Klopfen). Ausschlag in Prozent der Bildbreite (Referenz 0,3–1,8 %, 5–24 Bilder)."""
    rnd = random.Random(seed)
    breite = cam.get("bildhoehe", konfig.BILDHOEHE_STANDARD) * konfig.BREITE / konfig.HOEHE
    a = ausschlag_pct / 100.0 * breite
    cam.delta_location = (0, 0, 0); cam.keyframe_insert("delta_location", frame=bild - 1)
    for i in range(dauer):
        d = 1.0 - i / dauer
        cam.delta_location = (rnd.choice((-1, 1)) * a * d * rnd.uniform(0.6, 1.0), 0, rnd.choice((-1, 1)) * a * d * rnd.uniform(0.3, 0.8))
        cam.keyframe_insert("delta_location", frame=bild + i)
    cam.delta_location = (0, 0, 0); cam.keyframe_insert("delta_location", frame=bild + dauer)


# Kamerapresets: Werte aus der Referenzmessung (docs/01_referenzanalyse.md, Abschnitt Kamera)
PRESETS = {
    "ruhig":        {"zoom_pct_s": 0.6,  "beschreibung": "fast still, kaum merklicher Push-in"},
    "push_in":      {"zoom_pct_s": 3.0,  "beschreibung": "Standard-Push-in (Median der Referenzen)"},
    "push_in_stark": {"zoom_pct_s": 7.0, "beschreibung": "Spannung, Annaeherung an das Monster (75.–90. Perzentil)"},
    "pull_out":     {"zoom_pct_s": -1.5, "beschreibung": "langsames Zurueckweichen, Raum zeigen"},
    "schwenk":      {"schwenk_x_pct_s": 2.7, "beschreibung": "ruhiger Schwenk mit der Figur"},
    "verfolgung":   {"schwenk_x_pct_s": 12.0, "beschreibung": "schnelle Mitfahrt beim Rennen (90. Perzentil)"},
    "sprung":       {"dauer": 14, "beschreibung": "Sprung auf neuen Ausschnitt, 0,47 s"},
    "schock":       {"dauer": 10, "beschreibung": "harter Sprung in die Grossaufnahme, 0,33 s"},
    "wackler_leicht": {"dauer": 8, "ausschlag_pct": 0.5, "beschreibung": "Klopfen, Schritt"},
    "wackler_stark": {"dauer": 18, "ausschlag_pct": 1.5, "beschreibung": "Einschlag, Zug, Sturz"},
}
