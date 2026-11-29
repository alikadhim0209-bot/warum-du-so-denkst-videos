"""Stufe 18 – Auftrag 12: Probeclips mit GENAU BEKANNTER Kamerabewegung fuer den Test der Kameramessung (laeuft in Blender).

    blender -b --factory-startup -P skripte/18_kameraproben.py -- --ziel qa/kameraproben [--faelle statisch,push_in] [--prozent 50] [--liste]

Jeder Fall baut einen echten Schauplatz des Studios, bewegt die Kamera mit den Funktionen aus studio/kamera.py (dieselben, die die
Regie benutzt) und rendert einen kurzen Clip. Zu jedem Clip schreibt das Skript die SOLL-Werte, die sich allein aus der Kamera ergeben
(nicht aus dem Bild): Massstab am Ende, seitliche Verschiebung je Tiefenebene, Art der Bewegung. qa/kameramessung_selbsttest.py misst
die Clips danach mit qa/videometrik.py und vergleicht.

Begriffe (wie in qa/videometrik.py):
    Zoom     Brennweite aendert sich – alle Ebenen wachsen gleich (kamera.halten(zoom_pct_s=...)).
    Schwenk  das ganze Bild wandert, alle Ebenen gleich weit. Die Kamera des Studios dreht sich nie; fuer diesen Test wird sie um die
             Hochachse gedreht (nur hier – kein Produktionscode benutzt das).
    Fahrt    die Kamera faehrt seitlich bzw. hoch: nahe Ebenen wandern weiter als ferne (Parallaxe). Das ist, was das Studio mit
             kamera.halten(schwenk_x_pct_s=...) macht und im Drehplan "schwenk" nennt.
    Ranfahrt die Kamera faehrt nach vorn (nur hier): das Bild wird groesser wie bei einem Zoom, nahe Ebenen aber staerker als ferne.

Die Clips sind Pruefmaterial, keine Filmszenen: je 2,5 bis 3,5 Sekunden, halbe Aufloesung.
"""
import json
import math
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
import bpy  # noqa: E402
from studio import bewegung, figur, kamera, konfig, monster, monsterbewegung as mb, render, schauplatz, szene  # noqa: E402

FPS = konfig.FPS
SEITE = konfig.BREITE / konfig.HOEHE
ORTE = {"dorfstrasse": (schauplatz.dorfstrasse_nacht, (0.4, 1.8, 6.0)), "winterhof": (schauplatz.winterhof_nacht, (-0.5, 2.2, 6.0)),
        "gasse": (schauplatz.gasse_nacht, (-0.12, 0.99, 3.95))}
EBENEN = ("vordergrund", "spiel", "hinter_spiel", "mittelgrund", "hintergrund", "fern", "himmel")


def par(ebene):
    return konfig.parallaxe(konfig.TIEFE[ebene])


# ------------------------------------------------------------------ Kamerabewegungen (jede gibt die Soll-Werte zurueck)
def halten(cam, b0, b1, x, z, bh, zoom=0.0, fahrt_x=0.0, fahrt_z=0.0, dreh_x=0.0, ran=0.0):
    """Eine Einstellung von Bild b0 bis b1. zoom, fahrt_x, fahrt_z in %/s (wie kamera.halten); dreh_x = Schwenk durch Drehung in %/s
    der Bildbreite; ran = Fahrt nach vorn in %/s Groessenzunahme auf der Spielebene. Gibt die Soll-Werte der Einstellung zurueck."""
    t = (b1 - b0) / FPS
    kamera.halten(cam, b0, b1, x, z, bh, zoom_pct_s=zoom, schwenk_x_pct_s=fahrt_x, schwenk_z_pct_s=fahrt_z)
    breite = bh * SEITE
    soll = {"bild0": b0, "bild1": b1, "sekunden": round(t, 3), "zoom": round((1 + zoom / 100.0) ** t, 4), "zoom_pct_s": zoom,
            "dx_pct_je_ebene": {e: round(-fahrt_x * t * par(e), 2) for e in EBENEN}, "dy_pct_je_ebene": {e: round(fahrt_z * t * par(e), 2) for e in EBENEN}}
    if dreh_x:
        # Drehung um die Hochachse: das Bild wandert um dreh_x %/s der Bildbreite – fuer ALLE Ebenen gleich (kein Ortswechsel der Kamera)
        winkel = math.atan(dreh_x / 100.0 * breite * t / konfig.KAMERA_ABSTAND)
        cam.rotation_euler[2] = 0.0
        cam.keyframe_insert("rotation_euler", index=2, frame=b0)
        cam.rotation_euler[2] = winkel
        cam.keyframe_insert("rotation_euler", index=2, frame=b1)
        for fc in kamera._fkurven(cam):
            if fc.data_path == "rotation_euler":
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        soll["dx_pct_je_ebene"] = {e: round(dreh_x * t + soll["dx_pct_je_ebene"][e], 2) for e in EBENEN}
        soll["drehung_grad"] = round(math.degrees(winkel), 3)
    if ran:
        # Fahrt nach vorn: Abstand zur Spielebene schrumpft; eine Ebene in der Tiefe y waechst um (A + y) / (A - s + y)
        A = konfig.KAMERA_ABSTAND
        s = A * (1 - 1 / (1 + ran / 100.0) ** t)
        cam.location.y = -A
        cam.keyframe_insert("location", index=1, frame=b0)
        cam.location.y = -A + s
        cam.keyframe_insert("location", index=1, frame=b1)
        for fc in kamera._fkurven(cam):
            if fc.data_path == "location" and fc.array_index == 1:
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
        soll["zoom_je_ebene"] = {e: round((A + konfig.TIEFE[e]) / (A - s + konfig.TIEFE[e]), 4) for e in EBENEN}
        soll["zoom"] = soll["zoom_je_ebene"]["spiel"]
    return soll


def kind(x, richtung=1):
    k = figur.baue_hauptfigur("Erzaehler", outfit="klassik")
    bewegung.baue_alle(k)
    k.location = (x, 0.0, 0.0)
    figur.richtung(k, richtung)
    return k


def krampus(x):
    w = monster.baue_krampus("Krampus", x, 0.0)
    mb.baue_alle(w)
    return w


# ------------------------------------------------------------------ Faelle
# Jeder Fall: ort, lebendig, bilder, baue(cam) -> Liste der Soll-Einstellungen, erwartete Art je Einstellung, erwartete Spruenge
def _einfach(**kw):
    def baue(cam, ort, n):
        x, z, bh = ORTE[ort][1]
        return [halten(cam, 1, n, x, z, bh, **kw)]
    return baue


def _mit_kind(**kw):
    def baue(cam, ort, n):
        x, z, bh = ORTE[ort][1]
        k = kind(x - 1.2)
        bewegung.laufe(k, x - 1.2, x + 0.6, 1, n, aktion="AN_Gehen_Natur")
        return [halten(cam, 1, n, x, z, bh, **kw)]
    return baue


def _krampus_totale(cam, ort, n):
    x, z, bh = ORTE[ort][1]
    w = krampus(x + 1.3)
    mb.bewege(w, x + 1.3, x - 1.1, 1, n)
    return [halten(cam, 1, n, x, z, bh)]


def _krampus_nah(cam, ort, n):
    x, z, bh = ORTE[ort][1]
    w = krampus(x + 0.35)
    mb.bewege(w, x + 0.35, x - 0.35, 1, n)
    return [halten(cam, 1, n, x, 1.25, 2.6)]


def _sprung(cam, ort, n):
    x, z, bh = ORTE[ort][1]
    k = kind(x - 0.9)
    bewegung.laufe(k, x - 0.9, x - 0.2, 1, 45, aktion="AN_Gehen_Natur")
    a = halten(cam, 1, 46, x, z, bh, zoom=3.0)
    kamera.sprung(cam, 46, x - 0.2, 1.0, 2.6, dauer=14)
    b = halten(cam, 60, n, x - 0.2, 1.0, 2.6)
    return [a, b]


FAELLE = {
    # --- die sechs verlangten Bewegungsarten, ohne Figur und ohne Eigenbewegung der Umgebung
    "statisch":      {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(), "art": ["statisch"]},
    "push_in":       {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=3.0), "art": ["push_in"]},
    "pull_out":      {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=-1.5), "art": ["pull_out"]},
    "schwenk":       {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(dreh_x=2.7), "art": ["schwenk"]},
    "fahrt":         {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(fahrt_x=2.7), "art": ["fahrt"]},
    "zoom_schwenk":  {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=3.0, dreh_x=2.7), "art": ["push_in+schwenk"]},
    # --- Ergaenzungen: Kombination des Studios, Grenzwerte, zweite Richtung
    "zoom_fahrt":    {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=3.0, fahrt_x=2.7), "art": ["push_in+fahrt"]},
    "pull_out_fahrt": {"ort": "gasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=-1.5, fahrt_x=-2.7), "art": ["pull_out+fahrt"]},
    "ruhig":         {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=0.6), "art": ["push_in"]},
    "fast_statisch": {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=0.15), "art": ["statisch"]},
    "fahrt_hoch":    {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(fahrt_z=2.0), "art": ["fahrt"]},
    "verfolgung":    {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(fahrt_x=12.0), "art": ["fahrt"]},
    "statisch_gasse": {"ort": "gasse", "lebendig": False, "bilder": 75, "baue": _einfach(), "art": ["statisch"]},
    "push_in_gasse": {"ort": "gasse", "lebendig": False, "bilder": 75, "baue": _einfach(zoom=3.0), "art": ["push_in"]},
    # --- wie in der Produktion: Umgebung bewegt sich (Stufe voll, Schnee), Figur geht durchs Bild
    "statisch_schnee": {"ort": "winterhof", "lebendig": "voll", "bilder": 75, "baue": _einfach(), "art": ["statisch"]},
    "push_in_kind":  {"ort": "winterhof", "lebendig": "voll", "bilder": 90, "baue": _mit_kind(zoom=2.65), "art": ["push_in"]},
    "fahrt_kind":    {"ort": "winterhof", "lebendig": "voll", "bilder": 90, "baue": _mit_kind(fahrt_x=2.7), "art": ["fahrt"]},
    "statisch_krampus": {"ort": "winterhof", "lebendig": "voll", "bilder": 90, "baue": _krampus_totale, "art": ["statisch"]},
    "sprung":        {"ort": "winterhof", "lebendig": "voll", "bilder": 105, "baue": _sprung, "art": ["push_in", "statisch"], "spruenge": 1},
    "schlussblende": {"ort": "winterhof", "lebendig": "voll", "bilder": 90, "baue": _mit_kind(zoom=2.65), "art": ["push_in"], "blende_s": 0.6},
    # --- bekannte Grenzen (was die Messung daraus macht, steht im Protokoll). "ungeloest": die Messung ist dort FALSCH; der Fall zaehlt im
    #     Test als "bekannte Grenze, nicht bestanden" und bleibt drin, damit eine spaetere Loesung auffaellt
    "ranfahrt":      {"ort": "dorfstrasse", "lebendig": False, "bilder": 75, "baue": _einfach(ran=3.0), "art": ["push_in"], "grenze": "Fahrt nach vorn zaehlt als Zoom"},
    "nah_krampus":   {"ort": "winterhof", "lebendig": "voll", "bilder": 75, "baue": _krampus_nah, "art": ["statisch"], "grenze": "Figur fuellt das Bild", "ungeloest": True},
}


def argumente():
    a = _pfad.argumente()
    out = {"ziel": None, "faelle": list(FAELLE), "prozent": 50, "liste": "--liste" in a}
    for k in ("ziel", "faelle", "prozent"):
        if f"--{k}" in a:
            v = a[a.index(f"--{k}") + 1]
            out[k] = v.split(",") if k == "faelle" else (int(v) if k == "prozent" else v)
    return out


def baue_fall(name):
    f = FAELLE[name]
    sc = szene.neue_szene(f"kp_{name}")
    sc.frame_start, sc.frame_end = 1, f["bilder"]
    ORTE[f["ort"]][0](lebendig=f["lebendig"])
    cam = kamera.anlegen()
    soll = f["baue"](cam, f["ort"], f["bilder"])
    bpy.context.view_layer.update()
    return sc, cam, soll


def main():
    arg = argumente()
    if arg["liste"]:
        for n, f in FAELLE.items():
            print(f"{n:18s} {f['ort']:12s} lebendig={f['lebendig']!s:6s} {f['bilder']:3d} Bilder  erwartet: {', '.join(f['art'])}" + (f"  [Grenze: {f['grenze']}]" if f.get("grenze") else ""))
        return 0
    if not arg["ziel"]:
        raise SystemExit("--ziel ORDNER fehlt")
    ziel = os.path.abspath(arg["ziel"])
    os.makedirs(ziel, exist_ok=True)
    soll_pfad = os.path.join(ziel, "soll.json")
    alle = json.load(open(soll_pfad, encoding="utf-8")) if os.path.exists(soll_pfad) else {}
    for name in arg["faelle"]:
        f = FAELLE[name]
        sc, cam, soll = baue_fall(name)
        render.einstellen(sc, None, "entwurf")
        sc.render.resolution_percentage = arg["prozent"]
        ordner = os.path.join(ziel, "_bilder", name)
        zeit = render.bildfolge(ordner, 1, f["bilder"], sc)
        clip = os.path.join(ziel, f"{name}.mp4")
        vf = "pad=ceil(iw/2)*2:ceil(ih/2)*2"
        if f.get("blende_s"):
            vf += f",fade=t=out:st={f['bilder'] / FPS - f['blende_s']:.3f}:d={f['blende_s']}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", os.path.join(ordner, "b%05d.png"), "-vf", vf,
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", clip], check=True)
        alle[name] = {"ort": f["ort"], "lebendig": f["lebendig"], "bilder": f["bilder"], "fps": FPS, "prozent": arg["prozent"], "erwartete_art": f["art"],
                      "erwartete_spruenge": f.get("spruenge", 0), "blende_s": f.get("blende_s", 0.0), "grenze": f.get("grenze"), "ungeloest": f.get("ungeloest", False),
                      "einstellungen": soll,
                      "parallaxe_je_ebene": {e: round(par(e), 3) for e in EBENEN}, "sekunden_pro_bild": zeit}
        json.dump(alle, open(soll_pfad, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"KAMERAPROBE {name}: {f['bilder']} Bilder, {zeit} s/Bild -> {os.path.relpath(clip, os.path.dirname(HIER))}", flush=True)
    return 0


main()
