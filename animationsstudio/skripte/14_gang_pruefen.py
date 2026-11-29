"""Stufe 14 – Gangarten pruefen (Auftrag 11): alte Gaenge unveraendert, neue Uebergaenge ohne Springen, Schweben und Eintauchen.

    blender -b --factory-startup -P skripte/14_gang_pruefen.py -- [--basis-schreiben] [--bilder]

Ohne Option:
  1. ALTE Aufrufe genau wie in v1, v2, im Selbsttest 05, in der Pruefung 09 und in der Regie aus Auftrag 10 – Bild fuer Bild mit der
     Basis qa/referenz/gang_basis_a10.json verglichen (Fusspunkte, Wurzel). Abweichung > 0,1 mm = FEHLER: dann hat Auftrag 11 einen
     alten Gang veraendert.
  2. NEUE Gaenge (Auftrag 11): laufe(..., anfang="anlauf", ende="stopp") fuer die Hauptfigur (nach rechts, nach links, nur Stopp)
     und bewege(..., bodenkontakt="natur") fuer den Krampus (nach links, nach rechts) – mit festen Grenzen:
        eintauchen     tiefster Fusspunkt hoechstens 0,3 cm unter dem Boden
        rutschen       ein Punkt der Sohle, der in zwei Bildern hintereinander den Boden beruehrt (hoechstens 1 mm darueber), wandert
                       dazwischen hoechstens 0,3 cm (rollt der Fuss ab, bleibt der beruehrende Punkt stehen – das ist kein Rutschen)
        gleiten        derselbe Punkt wandert, solange er ununterbrochen beruehrt, insgesamt hoechstens 0,5 cm
        ruck           zweite Differenz des Kontaktpunkts hoechstens 5 cm je Bild² – ein Plopp (Pose wechselt in einem Bild) hatte in
                       den alten Gaengen 11–16 cm; der gewollte Aufprall beim Stampfen liegt bei gut 3 cm
        schweben       nach dem Gangende beide Fuesse hoechstens 0,5 cm ueber dem Boden
--basis-schreiben  misst nur die alten Aufrufe und schreibt die Basis (einmal mit dem Code-Stand VOR Auftrag 11, Commit d8ff23a, ausgefuehrt).
--bilder           zusaetzlich Bildstreifen der neuen Gaenge (docs/bilder/13_gang_*.jpg) und kurze Testclips (docs/clips/13_gang_*.mp4).
Bericht: qa/berichte/gang_auftrag11.json und .md
"""
import json
import math
import os
import subprocess
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import _pfad  # noqa: F401,E402
os.environ["SZENE_VERMESSEN_ALS_MODUL"] = "1"
WURZEL = os.path.dirname(HIER)
sys.path.insert(0, os.path.join(WURZEL, "qa"))
import bpy  # noqa: E402
import szene_vermessen as sv  # noqa: E402
from studio import szene, figur, bewegung, monster, monsterbewegung as mb, licht, kamera, render, kulisse, material, formen  # noqa: E402

ARG = _pfad.argumente()
BASIS = os.path.join(WURZEL, "qa", "referenz", "gang_basis_a10.json")
VENV = "/root/.horror-venv/bin/python"
GRENZEN = {"eintauchen_cm": 0.3, "rutschen_cm": 0.3, "gleiten_cm": 0.5, "ruck_cm": 5.0, "schweben_cm": 0.5}
BODEN = 0.001                       # ein Sohlenpunkt beruehrt den Boden, wenn er hoechstens 1 mm darueber liegt


def messe(rig, b0, b1):
    """Je Bild: Ort der Wurzel, Kontakt- und tiefster Punkt je Bein (wie qa/szene_vermessen.py) und alle Sohlenpunkte, die den Boden
    beruehren ("boden", fuer rutschen/gleiten – wird nicht mit der Basis verglichen)."""
    sc = bpy.context.scene
    sc.frame_set(b0)
    info = sv.fuesse_vorbereiten(rig)
    teile = {s: i["teile"] for s, i in info.items()}
    boden = rig.matrix_world.translation.z
    reihe = []
    for f in range(b0, b1 + 1):
        sc.frame_set(f)
        fu = sv.fuesse(rig, info)
        e = {"bild": f, "x": round(rig.matrix_world.translation.x, 5), "L": fu["L"], "R": fu["R"], "boden": {}}
        for s, ts in teile.items():
            e["boden"][s] = {(o.name, v.index): p.x for o in ts for v in o.data.vertices for p in (o.matrix_world @ v.co,) if p.z - boden <= BODEN}
        reihe.append(e)
    return reihe


def auswerten(reihe, ende, von=None):
    """Kennzahlen eines Gangs; ende = Bild, ab dem die Figur steht (fuer 'schweben'); von = erst ab diesem Bild bewerten."""
    if von:
        reihe = [r for r in reihe if r["bild"] >= von]
    out = {"eintauchen_cm": 0.0, "rutschen_cm": 0.0, "gleiten_cm": 0.0, "ruck_cm": 0.0, "schweben_cm": 0.0, "stellen": []}
    for s in ("L", "R"):
        z = [r[s]["tiefster"][1] for r in reihe]
        k = [r[s]["kontakt"] for r in reihe]
        out["eintauchen_cm"] = max(out["eintauchen_cm"], round(-100 * min(z), 2))
        laeufe = {}                                                 # Sohlenpunkt -> x beim ersten Beruehren (solange er ununterbrochen beruehrt)
        for i, r in enumerate(reihe):
            b = r["boden"][s]
            if i:
                vor = reihe[i - 1]["boden"][s]
                for key, x in b.items():
                    if key in vor and 100 * abs(x - vor[key]) > out["rutschen_cm"]:
                        out["rutschen_cm"] = round(100 * abs(x - vor[key]), 2)
                        out["stellen"].append({"art": "rutschen", "fuss": s, "bild": r["bild"], "cm": out["rutschen_cm"]})
            laeufe = {key: laeufe.get(key, x) for key, x in b.items()}
            for key, x in b.items():
                out["gleiten_cm"] = max(out["gleiten_cm"], round(100 * abs(x - laeufe[key]), 2))
        for i in range(1, len(reihe)):
            if 1 < i:
                r2 = math.hypot(k[i][0] - 2 * k[i - 1][0] + k[i - 2][0], k[i][1] - 2 * k[i - 1][1] + k[i - 2][1])
                if r2 * 100 > out["ruck_cm"]:
                    out["ruck_cm"] = round(100 * r2, 2)
                    out["ruck_bild"] = reihe[i - 1]["bild"]
        nach = [r[s]["tiefster"][1] for r in reihe if r["bild"] >= ende]
        if nach:
            out["schweben_cm"] = max(out["schweben_cm"], round(100 * max(nach), 2))
    out["stellen"] = out["stellen"][-4:]
    return out


def kind(x=-1.5, stehen=True, outfit=None):
    k = figur.baue_hauptfigur("Erzaehler", outfit=outfit)
    bewegung.baue_alle(k)
    k.location = (x, 0.0, 0.0)
    if stehen:
        bewegung.spiele(k, "AN_Stehen", 1, wiederholungen=3, halten=False)
    return k


def neue_szene(name, bis=160):
    sc = szene.neue_szene(name)
    sc.frame_start, sc.frame_end = 1, bis
    return sc


# ------------------------------------------------------------------ alte Aufrufe (muessen unveraendert bleiben)
def alt_selbsttest05():
    neue_szene("a1"); k = kind(-0.8, stehen=False)
    bewegung.laufe(k, -0.8, -0.26, 1, 46)
    return messe(k, 1, 60)


def alt_v1():
    neue_szene("a2"); k = kind(-0.95, stehen=False)
    bewegung.laufe(k, -0.95, 0.20, 1, 106, aktion="AN_Gehen")
    return messe(k, 1, 110)


def alt_v2():
    neue_szene("a3"); k = kind(-0.95, stehen=False)
    bewegung.laufe(k, -0.95, 0.20, 1, 106, aktion="AN_Gehen_Bodenkontakt")
    return messe(k, 1, 110)


def alt_pruefung09():
    neue_szene("a4"); k = kind(-2.0, stehen=False)
    bewegung.laufe(k, -2.0, -0.6, 1, 90, aktion="AN_Gehen_Natur")
    return messe(k, 1, 100)


def alt_regie_a10():
    neue_szene("a5"); k = kind(-1.5, outfit="klassik")
    act = bpy.data.actions["AN_Gehen_Natur"]
    zyklus = 2 * act["schritt_m"] * abs(k.scale.z)
    n = max(0, int(3.0 / zyklus - 0.25))
    bewegung.laufe(k, -1.5, -1.5 + (n + 0.25) * zyklus, 10, 100, aktion="AN_Gehen_Natur")
    return messe(k, 1, 160)


def alt_v2_krampus():
    neue_szene("k1")
    kr = monster.baue_krampus("Krampus", 2.05, 0.30)
    mb.baue_alle(kr)
    mb.bewege(kr, 2.05, 0.42, 10, 100, zyklen=1.5, weich=False, bodenkontakt=True)
    mb.ruhe(kr, 100, 160)
    return messe(kr, 1, 160)


def alt_regie_a10_krampus():
    neue_szene("k2")
    w = monster.MONSTER["Krampus"]("Krampus", 1.8, 0.3)
    mb.baue_alle(w)
    mb.ruhe(w, 1, 160, ein=0)
    mb.bewege(w, 1.8, 0.6, 10, 100, bodenkontakt=True)
    return messe(w, 1, 160)


ALT = {"selbsttest05_AN_Gehen": alt_selbsttest05, "v1_AN_Gehen": alt_v1, "v2_AN_Gehen_Bodenkontakt": alt_v2, "pruefung09_AN_Gehen_Natur": alt_pruefung09,
       "regie_A10_AN_Gehen_Natur": alt_regie_a10, "v2_Krampus_Bodenkontakt": alt_v2_krampus, "regie_A10_Krampus_Bodenkontakt": alt_regie_a10_krampus}
ALT_ENDE = {"selbsttest05_AN_Gehen": 46, "v1_AN_Gehen": 106, "v2_AN_Gehen_Bodenkontakt": 106, "pruefung09_AN_Gehen_Natur": 90, "regie_A10_AN_Gehen_Natur": 101,
            "v2_Krampus_Bodenkontakt": 108, "regie_A10_Krampus_Bodenkontakt": 101}


# ------------------------------------------------------------------ neue Gaenge (Auftrag 11)
def neu_kind(richtung=1, anfang="anlauf", ende="stopp"):
    neue_szene("n_kind"); x0 = -0.6 if richtung > 0 else 0.6
    k = kind(x0, outfit="klassik")
    weg = bewegung.natuerlicher_weg(k, 3.0, weich=bool(anfang))      # natuerliches Tempo: 1,33 Schritte/s
    r = bewegung.laufe(k, x0, x0 + richtung * weg, 10, 100, aktion="AN_Gehen_Natur", anfang=anfang, ende=ende)
    return k, r, (r["bild_gang"][1] - 10 if not anfang else None)    # ohne Anlauf: nur den Schluss bewerten (der Start springt wie bisher)


def neu_krampus(richtung=-1):
    neue_szene("n_krampus"); x0 = 1.0 if richtung < 0 else -1.0
    w = monster.baue_krampus("Krampus", x0, 0.30)
    mb.baue_alle(w)
    mb.ruhe(w, 1, 160, ein=0)
    r = mb.bewege(w, x0, x0 + richtung * 1.6, 10, 100, bodenkontakt="natur")
    return w, r, None


NEU = {"kind_natur_anlauf_stopp_rechts": lambda: neu_kind(1), "kind_natur_anlauf_stopp_links": lambda: neu_kind(-1),
       "kind_natur_nur_stopp": lambda: neu_kind(1, anfang=None), "krampus_natur_links": lambda: neu_krampus(-1), "krampus_natur_rechts": lambda: neu_krampus(1)}


def vergleiche(alt, neu):
    m = 0.0
    for a, b in zip(alt, neu):
        m = max(m, abs(a["x"] - b["x"]))
        for s in ("L", "R"):
            for p in ("kontakt", "tiefster"):
                m = max(m, abs(a[s][p][0] - b[s][p][0]), abs(a[s][p][1] - b[s][p][1]))
    return round(1000 * m, 3), len(alt) == len(neu)


def bildstreifen(name, rig, bilder, ziel_jpg, clip=None):
    """Rendert die Figur in einer festen Totale zu den Bildern `bilder` und setzt sie zu einem Streifen zusammen (venv: OpenCV)."""
    sc = bpy.context.scene
    licht.stimmung("tag")
    kulisse.boden("#8a7a66")
    kulisse.himmel("#dfe7f0", "#9fb3cc")
    cam = kamera.anlegen()
    xs = []
    for f in range(clip[0] if clip else bilder[0], (clip[1] if clip else bilder[-1]) + 1):
        sc.frame_set(f)
        xs.append(rig.matrix_world.translation.x)
    bh = max(3.2, (max(xs) - min(xs) + 1.4) * 16 / 9)
    kamera.halten(cam, 1, sc.frame_end, (min(xs) + max(xs)) / 2, bh / 2 - 0.35, bh)
    # Bodenkante: dunkler Streifen knapp VOR der Figur, Oberkante genau auf Bodenhoehe – ein Fuss, der eintaucht, verschwindet dahinter,
    # einer, der schwebt, zeigt eine Luecke ueber der Kante
    kante = material.papier("Bodenkante", "#2b2520", licht=0.0, dunst=0.0)
    formen.flaeche("EN_Bodenkante", formen.rechteck(40.0, 0.6, 0.0, -0.3), kante, ((min(xs) + max(xs)) / 2, rig.matrix_world.translation.y - 0.01, 0.0))
    render.einstellen(sc, None, "entwurf")
    sc.render.resolution_percentage = 50
    hoch = 0.55 if rig.get("studio_typ") == "figur" else 0.95
    oben, unten = 1 - (0.35 + hoch) / bh, 1 - (0.35 - 0.08) / bh            # Bildzeilen: Fussbereich bis 8 cm unter dem Boden
    ordner = os.path.join("/tmp", "gang_bilder", name)
    os.makedirs(ordner, exist_ok=True)
    pfade = []
    for f in bilder:
        p = os.path.join(ordner, f"b{f:05d}.png")
        render.bild(p, sc, f)
        pfade.append(p)
    skript = ("import cv2,sys,numpy as np\n"                     # Fussausschnitte UNTEREINANDER (nebeneinander waren sie zu klein zum Beurteilen)
              "ps=sys.argv[2:]\nims=[cv2.imread(p) for p in ps]\n"
              f"ims=[i[int(i.shape[0]*{oben:.4f}):int(i.shape[0]*{unten:.4f})].copy() for i in ims]\n"
              "for i,p in zip(ims,ps): cv2.putText(i,'Bild '+p.split('/b')[-1][:5].lstrip('0'),(8,24),cv2.FONT_HERSHEY_SIMPLEX,0.6,(255,255,255),2)\n"
              "cv2.imwrite(sys.argv[1],np.vstack(ims),[cv2.IMWRITE_JPEG_QUALITY,88])\n")
    subprocess.run([VENV, "-c", skript, ziel_jpg] + pfade, check=True)
    if clip:
        alle = os.path.join(ordner, "clip")
        os.makedirs(alle, exist_ok=True)
        for f in range(clip[0], clip[1] + 1):
            render.bild(os.path.join(alle, f"c{f - clip[0] + 1:05d}.png"), sc, f)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(alle, "c%05d.png"), "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",
                        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", clip[2]], check=True)


def main():
    ergebnis = {"alt": {}, "neu": {}, "grenzen": GRENZEN}
    alt_daten = {}
    for name, fn in ALT.items():
        alt_daten[name] = fn()
        ergebnis["alt"][name] = {"kennzahlen": auswerten(alt_daten[name], ALT_ENDE[name])}
        print("ALT", name, json.dumps(ergebnis["alt"][name]["kennzahlen"]), flush=True)
    if "--basis-schreiben" in ARG:
        os.makedirs(os.path.dirname(BASIS), exist_ok=True)
        json.dump({"erzeugt": "skripte/14_gang_pruefen.py --basis-schreiben, Code-Stand vor Auftrag 11 (Commit d8ff23a)",
                   "daten": {n: [{kk: v for kk, v in e.items() if kk != "boden"} for e in reihe] for n, reihe in alt_daten.items()}},
                  open(BASIS, "w", encoding="utf-8"))
        print("BASIS geschrieben:", BASIS)
        return 0
    basis = json.load(open(BASIS, encoding="utf-8"))["daten"]
    tests = []
    for name, reihe in alt_daten.items():
        abw, gleich_lang = vergleiche(basis[name], reihe)
        ok = gleich_lang and abw <= 0.1
        ergebnis["alt"][name]["abweichung_zur_basis_mm"] = abw
        tests.append({"test": f"alter Gang unveraendert: {name}", "ok": ok, "info": f"groesste Abweichung {abw} mm"})
    for name, fn in NEU.items():
        rig, r, von = fn()
        ende = r["bild_steht"]
        reihe = messe(rig, 1, 160)
        k = auswerten(reihe, ende, von=von)
        if von:
            k["bewertet_ab_bild"] = von
        ergebnis["neu"][name] = {"laufe": {kk: v for kk, v in r.items() if kk != "streifen"}, "kennzahlen": k}
        for g, grenze in GRENZEN.items():
            tests.append({"test": f"{name}: {g} <= {grenze}", "ok": k[g] <= grenze, "info": f"{k[g]}"})
        sc = bpy.context.scene
        sc.frame_set(160)
        if "--bilder" in ARG:
            a, b = r["bild_gang"]
            bilder = sorted(set([max(1, b - 6), b - 3, b, b + 3, b + 6, b + 9, b + 12, ende, min(160, ende + 8)]))
            ziel = os.path.join(WURZEL, "docs", "bilder", f"13_gang_{name}.jpg")
            os.makedirs(os.path.join(WURZEL, "docs", "clips"), exist_ok=True)
            bildstreifen(name, rig, bilder, ziel, clip=(max(1, a - 15), min(160, ende + 20), os.path.join(WURZEL, "docs", "clips", f"13_gang_{name}.mp4")))
            ergebnis["neu"][name]["bildstreifen"] = os.path.relpath(ziel, WURZEL)
        print("NEU", name, json.dumps(k), flush=True)
    # Rennen: natuerlicher_weg() muss mit derselben Schrittlaenge rechnen wie laufe() (Korrektur Auftrag 11: vorher 27 statt 42 Grad,
    # das Kind waere mit 2,0 statt 3,0 Schritten/s gerannt). Rennen hat weiter keinen Anlauf und keinen Stopp.
    neue_szene("n_rennen")
    k = kind(-1.0, outfit="klassik")
    weg = bewegung.natuerlicher_weg(k, 2.0, "AN_Rennen", weich=False)
    r = bewegung.laufe(k, -1.0, -1.0 + weg, 10, 70, aktion="AN_Rennen")
    soll = bewegung.SCHRITTE_PRO_S["AN_Rennen"]
    ergebnis["neu"]["rennen_natuerlicher_weg"] = {"weg_m": round(weg, 3), "laufe": {kk: v for kk, v in r.items() if kk != "streifen"}}
    tests.append({"test": f"Rennen: natuerlicher Weg ergibt in laufe() den Takt {soll} Schritte/s", "ok": abs(r["schritte_pro_s"] - soll) <= 0.05,
                  "info": f"{r['schritte_pro_s']} Schritte/s bei {weg:.2f} m in 2 s"})
    ergebnis["tests"] = tests
    ok = all(t["ok"] for t in tests)
    ergebnis["ergebnis"] = "bestanden" if ok else "durchgefallen"
    pfad = os.path.join(WURZEL, "qa", "berichte", "gang_auftrag11")
    json.dump(ergebnis, open(pfad + ".json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    z = ["# Gangarten – Pruefung Auftrag 11", "", f"Ergebnis: **{ergebnis['ergebnis']}** ({sum(t['ok'] for t in tests)} von {len(tests)})", "",
         "| Test | ok | Wert |", "|---|---|---|"] + [f"| {t['test']} | {'ja' if t['ok'] else '**nein**'} | {t['info']} |" for t in tests]
    z += ["", "Kennzahlen der alten Aufrufe (zur Information, werden nicht bewertet – sie duerfen sich nur nicht veraendern):", "",
          "| Aufruf | eintauchen cm | rutschen cm/Bild | gleiten cm | ruck cm | schweben cm |", "|---|---|---|---|---|---|"]
    z += [f"| {n} | {v['kennzahlen']['eintauchen_cm']} | {v['kennzahlen']['rutschen_cm']} | {v['kennzahlen']['gleiten_cm']} | {v['kennzahlen']['ruck_cm']} | {v['kennzahlen']['schweben_cm']} |"
          for n, v in ergebnis["alt"].items()]
    open(pfad + ".md", "w", encoding="utf-8").write("\n".join(z) + "\n")
    print("GANG", ergebnis["ergebnis"], sum(t["ok"] for t in tests), "von", len(tests))
    return 0 if ok else 1


main()
