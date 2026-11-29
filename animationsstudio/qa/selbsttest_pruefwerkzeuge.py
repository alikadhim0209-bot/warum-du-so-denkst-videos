#!/usr/bin/env python3
"""selbsttest_pruefwerkzeuge.py – Testfaelle fuer die Pruefregeln aus Auftrag 09 (ohne Blender, laeuft in Sekunden).

    python qa/selbsttest_pruefwerkzeuge.py          (braucht numpy und ffmpeg)

Jeder Test baut kuenstliche Eingaben mit genau einem eingebauten Fehler (oder ohne Fehler) und prueft, ob das Werkzeug ihn
meldet – und ob es bei fehlerfreien Eingaben still bleibt (Fehlalarm). Geprueft werden:

    qa/videoanalyse.py   Rutschen, Anschnitt einer stehenden Figur, Grossaufnahme (gewollter Anschnitt), Auge unter Schrift,
                         Kopf unter Schrift, Wackler gegen Kamerasprung
    qa/tonsync.py        Klang am Soll-Zeitpunkt, verschobene Spur, fehlender Klang, schwacher Klang, ueberlagerte Ereignisse
    qa/stilvergleich.py  die drei Referenzvideos gegen ihre eigenen Bereiche (nur die dokumentierten Ausnahmen duerfen
                         abweichen), strenge Zaehlung im Bericht
Auftrag 10 (teste_auftrag10):
    qa/videoanalyse.py   Eintauchen, Schweben, Figur im Bett (kein Fehlalarm), erstarrte Monstermimik, Fuesse knapp angeschnitten,
                         verdecktes Gesicht, Schritt-Ton gegen Fussaufsatz (passend / wahrnehmbar / nicht akzeptabel)
    qa/gesichtsdetails.py  Grenzwerte in Grossaufnahmen, kleine Gesichter nicht beurteilbar
    qa/uebergaenge.py    passende Uebergaenge, fehlender Schnitt, Scheinschnitt, Knack im Ton
    qa/referenzbereiche_kalibriert.json  Korn-Toleranz enger als vorher, jede Referenz besteht gegen die beiden anderen
    qa/umgebung_messen.py  Helligkeitsleben-Formel, Einzeltest erkennt sichtbare und unsichtbare Bewegung

Rueckgabewert 1, wenn ein Test scheitert.
"""
import copy
import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

QA = os.path.dirname(os.path.abspath(__file__))
PY = sys.executable
ERGEBNISSE = []


def pruefe(name, bedingung, info=""):
    ERGEBNISSE.append((name, bool(bedingung), info))
    print(("  ok      " if bedingung else "  FEHLER  ") + name + (f"  ({info})" if info else ""))


# ------------------------------------------------------------------ videoanalyse
def bild(f, kamera=(0.0, 1.5, 4.0), kopf=(0.40, 0.20, 0.60, 0.32), augen=(), fuss_x=(0.0, 0.3), fuss_z=(0.0, 0.0), wurzel=0.0):
    return {"bild": f, "kamera": list(kamera), "figuren": {"RG_Test": {
        "typ": "monster", "wurzel_x": wurzel, "tiefe": 0.0, "kopf": list(kopf), "kopf_sichtbar": sichtbar(kopf),
        "koerper": [0.3, 0.2, 0.7, 0.9], "koerper_sichtbar": 1.0, "augen": [list(a) for a in augen], "punkte": {"Kopf": [0.5, 0.26]},
        "fuesse": {"L": {"kontakt": [fuss_x[0], fuss_z[0]], "tiefster": [fuss_x[0], fuss_z[0]]},
                   "R": {"kontakt": [fuss_x[1], fuss_z[1]], "tiefster": [fuss_x[1], fuss_z[1]]}}}}}


def sichtbar(k):
    w, h = k[2] - k[0], k[3] - k[1]
    return round(max(0.0, min(1.0, k[2]) - max(0.0, k[0])) * max(0.0, min(1.0, k[3]) - max(0.0, k[1])) / (w * h), 4)


def analyse(bilder, ass_zeilen=()):
    with tempfile.TemporaryDirectory() as d:
        json.dump({"szene": "test", "bild0": bilder[0]["bild"], "bild1": bilder[-1]["bild"], "fps": 30, "bilder": bilder}, open(os.path.join(d, "test.json"), "w"))
        ass = os.path.join(d, "u.ass")
        open(ass, "w", encoding="utf-8").write("[Events]\n" + "".join(f"Dialogue: 0,{a},{e},{stil},,0,0,0,,text\n" for a, e, stil in ass_zeilen))
        aus = os.path.join(d, "bericht.json")
        r = subprocess.run([PY, os.path.join(QA, "videoanalyse.py"), d, ass, "--aus", aus], capture_output=True, text=True)
        return r.returncode, json.load(open(aus, encoding="utf-8"))


def regeln(bericht):
    return sorted({(x["regel"], x["urteil"]) for x in bericht["funde"]})


def teste_videoanalyse():
    print("qa/videoanalyse.py")
    grund = [bild(f) for f in range(1, 61)]
    rc, b = analyse(grund)
    pruefe("fehlerfreie Szene: keine Funde, Rueckgabe 0", rc == 0 and not b["funde"], str(regeln(b)))

    # Rutschen: linker Fuss steht am Boden und wandert in 10 Bildern 5 cm
    x = copy.deepcopy(grund)
    for i, f in enumerate(range(20, 30)):
        x[f - 1] = bild(f, fuss_x=(0.005 * i, 0.3))
    rc, b = analyse(x)
    pruefe("Fuss gleitet 5 cm am Boden -> FEHLER rutschen", rc == 1 and ("rutschen", "FEHLER") in regeln(b), str(regeln(b)))
    x = copy.deepcopy(grund)
    for i, f in enumerate(range(20, 30)):
        x[f - 1] = bild(f, fuss_x=(0.0015 * i, 0.3))
    rc, b = analyse(x)
    pruefe("Fuss wandert nur 1,4 cm -> kein Fund (Grenze 2 cm)", rc == 0 and not b["funde"], str(regeln(b)))
    x = copy.deepcopy(grund)
    for i, f in enumerate(range(20, 30)):
        x[f - 1] = bild(f, fuss_x=(0.05 * i, 0.3), fuss_z=(0.10, 0.0))       # Fuss in der Luft: Schwung, kein Rutschen
    rc, b = analyse(x)
    pruefe("Fuss bewegt sich in der Luft -> kein Rutschen", not any(r[0].startswith("rutschen") for r in regeln(b)), str(regeln(b)))
    x = [bild(f, fuss_x=(5.0 + 0.005 * min(max(f - 20, 0), 9), 0.3)) for f in range(1, 61)]   # linker Fuss die ganze Zeit weit ausserhalb des Bildes
    rc, b = analyse(x)
    pruefe("Rutschen ausserhalb des Bildes -> nur HINWEIS", rc == 0 and ("rutschen_ausserhalb", "HINWEIS") in regeln(b), str(regeln(b)))

    # Anschnitt: stehende Figur, Kopf 30 % ueber den linken Rand
    x = [bild(f, kopf=(-0.06, 0.20, 0.14, 0.32)) if 20 <= f < 30 else bild(f) for f in range(1, 61)]
    rc, b = analyse(x)
    pruefe("Kopf einer stehenden Figur angeschnitten -> FEHLER", rc == 1 and ("anschnitt_stehend", "FEHLER") in regeln(b), str(regeln(b)))
    x = [bild(f, kopf=(-0.06, 0.20, 0.14, 0.32), wurzel=0.01 * f) for f in range(1, 61)]
    rc, b = analyse(x)
    pruefe("Auftritt (Figur bewegt sich ins Bild) -> HINWEIS", rc == 0 and ("anschnitt_auftritt", "HINWEIS") in regeln(b), str(regeln(b)))
    x = [bild(f, kopf=(-0.10, 0.05, 1.10, 0.70)) for f in range(1, 61)]
    rc, b = analyse(x)
    pruefe("Grossaufnahme (Kopf 65 % der Bildhoehe) -> gewollt, kein Fehler", rc == 0 and ("anschnitt_grossaufnahme", "OK") in regeln(b), str(regeln(b)))

    # Randluft und Silhouette
    x = [bild(f, kopf=(0.004, 0.20, 0.20, 0.32)) for f in range(1, 61)]
    rc, b = analyse(x)
    pruefe("Kopf klebt am linken Rand (0,4 % Luft) -> HINWEIS randluft", rc == 0 and ("randluft", "HINWEIS") in regeln(b), str(regeln(b)))
    x = copy.deepcopy(grund)
    for f in range(20, 30):
        x[f - 1]["figuren"]["RG_Test"]["koerper"] = [0.3, -0.03, 0.7, 0.9]
    rc, b = analyse(x)
    pruefe("Monster ragt oben 3 % aus dem Bild -> HINWEIS silhouette", rc == 0 and ("silhouette", "HINWEIS") in regeln(b), str(regeln(b)))

    # Schrift: Untertitel 0,5–1,5 s; Auge bzw. Kopf im Untertitelband
    auge = (0.45, 0.78, 0.52, 0.83)
    x = [bild(f, augen=[auge]) for f in range(1, 61)]
    rc, b = analyse(x, [("0:00:00.50", "0:00:01.50", "Untertitel")])
    pruefe("Monsterauge unter dem Untertitel -> FEHLER", rc == 1 and ("schrift_auge", "FEHLER") in regeln(b), str(regeln(b)))
    rc, b = analyse(x, [("0:00:02.50", "0:00:03.00", "Untertitel")])                     # Schrift erst nach dem Ende der Szene
    pruefe("Auge im Band, aber keine Schrift sichtbar -> kein Fund", rc == 0 and not b["funde"], str(regeln(b)))
    x = [bild(f, kopf=(0.40, 0.70, 0.60, 0.85)) for f in range(1, 61)]
    rc, b = analyse(x, [("0:00:00.50", "0:00:01.50", "Untertitel")])
    pruefe("Kopf unter dem Untertitel -> HINWEIS", rc == 0 and ("schrift_kopf", "HINWEIS") in regeln(b), str(regeln(b)))

    # Kamera: Wackler (3 Bilder raus und zurueck) gegen Sprung (14 Bilder zu neuem Ausschnitt)
    x = copy.deepcopy(grund)
    for f in (30, 31, 32):
        x[f - 1]["kamera"] = [0.08, 1.5, 4.0]
    rc, b = analyse(x)
    pruefe("Wackler zerlegt die Einstellung nicht", len(b["einstellungen"]) == 1 and b["einstellungen"][0]["wackler"] == 1, json.dumps(b["einstellungen"]))
    x = copy.deepcopy(grund)
    for i, f in enumerate(range(30, 61)):
        k = min(1.0, (i + 1) / 14)
        x[f - 1]["kamera"] = [0.0, 1.5 + 0.8 * k, 4.0 - 2.0 * k]
    rc, b = analyse(x)
    pruefe("Kamerasprung teilt in zwei Einstellungen", len(b["einstellungen"]) == 2, json.dumps([(e["von_s"], e["bis_s"]) for e in b["einstellungen"]]))


# ------------------------------------------------------------------ tonsync
def schreibe_wav(pfad, x, sr=48000):
    y = np.clip(x, -1, 1)
    with wave.open(pfad, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((y * 32767).astype("<i2").tobytes())


def tonprojekt(d, ereignisse):
    os.makedirs(os.path.join(d, "szenen"), exist_ok=True)
    json.dump({"effekt_versatz_s": {}}, open(os.path.join(d, "tonplan.json"), "w"))
    json.dump({"szene": "t", "bild0": 1, "bild1": 300, "ereignisse": [{"t": t, "bild": int(t * 30) + 1, "art": a} for t, a in ereignisse]},
              open(os.path.join(d, "szenen", "t_ton.json"), "w"))


def klang(dauer, sr=48000, ereignisse=(), pegel=0.3, grund=0.001, versatz=0.0, ohne=None):
    rng = np.random.default_rng(1)
    x = rng.normal(0, grund, int(dauer * sr))
    for t, art in ereignisse:
        if ohne is not None and abs(t - ohne) < 1e-6:
            continue
        i = int((t + versatz) * sr)
        n = int(0.12 * sr)
        x[i:i + n] += pegel * np.exp(-np.arange(n) / (0.03 * sr)) * rng.normal(0, 1, n)
    return x


def tonsync(d, wav):
    r = subprocess.run([PY, os.path.join(QA, "tonsync.py"), d, wav, "--name", "_selbsttest"], capture_output=True, text=True)
    bericht = json.load(open(os.path.join(QA, "berichte", "_selbsttest_tonsync.json"), encoding="utf-8"))
    os.remove(os.path.join(QA, "berichte", "_selbsttest_tonsync.json"))
    return r.returncode, bericht


def teste_tonsync():
    print("qa/tonsync.py")
    ev = [(1.0, "klopfen"), (2.0, "landen"), (3.0, "stampfen"), (4.0, "knacken")]
    with tempfile.TemporaryDirectory() as d:
        tonprojekt(d, ev)
        wav = os.path.join(d, "fx.wav")
        schreibe_wav(wav, klang(5.0, ereignisse=ev))
        rc, b = tonsync(d, wav)
        pruefe("Klaenge an den Soll-Zeitpunkten -> bestanden", rc == 0 and b["ok"] == 4 and abs(b["einsatz_median_s"]) < 0.01, f"ok={b['ok']}, Median {b['einsatz_median_s']}")
        schreibe_wav(wav, klang(5.0, ereignisse=ev, versatz=0.25))
        rc, b = tonsync(d, wav)
        pruefe("ganze Effektspur 0,25 s zu spaet -> durchgefallen", rc == 1 and b["ok"] == 0, f"ok={b['ok']}, fehlt={b['fehlt']}")
        schreibe_wav(wav, klang(5.0, ereignisse=ev, ohne=3.0))
        rc, b = tonsync(d, wav)
        fehlt = [z["t_soll"] for z in b["zeilen"] if z["urteil"] == "FEHLT"]
        pruefe("ein Klang fehlt -> genau dieses Ereignis FEHLT", rc == 1 and fehlt == [3.0], f"FEHLT bei {fehlt}")
        schwach = klang(5.0, ereignisse=[e for e in ev if e[0] != 4.0])
        i = int(4.0 * 48000)
        schwach[i:i + int(0.12 * 48000)] += 0.0011 * np.sin(2 * np.pi * 1000 * np.arange(int(0.12 * 48000)) / 48000)   # Ton etwa 4,5 dB ueber dem Grundrauschen
        # (tonsync liest mit 16 kHz: das Rauschen ueber 8 kHz faellt weg, der 1-kHz-Ton bleibt – daher 0,0011 statt 0,0019)
        schreibe_wav(wav, schwach)
        rc, b = tonsync(d, wav)
        z = [z for z in b["zeilen"] if z["t_soll"] == 4.0][0]
        pruefe("leiser Klang (3–6 dB ueber Grund) -> schwach, nur Hinweis", rc == 0 and z["urteil"] == "schwach", f"{z['urteil']}, Anstieg {z['anstieg_db']} dB")
    with tempfile.TemporaryDirectory() as d:
        ev2 = [(1.0, "stampfen"), (1.1, "glocken")]
        tonprojekt(d, ev2)
        wav = os.path.join(d, "fx.wav")
        schreibe_wav(wav, klang(3.0, ereignisse=ev2[:1]))
        rc, b = tonsync(d, wav)
        z = [z for z in b["zeilen"] if z["art"] == "glocken"][0]
        pruefe("Ereignis 0,1 s nach einem anderen -> ueberlagert, nicht ok", z["urteil"] == "ueberlagert", z["urteil"])


# ------------------------------------------------------------------ stilvergleich
def teste_stilvergleich():
    print("qa/stilvergleich.py")
    sys.path.insert(0, QA)
    from stilvergleich import hole, bewerte
    r = json.load(open(os.path.join(QA, "referenzbereiche.json"), encoding="utf-8"))
    erlaubt = {("ton", "lautheit.true_peak_dbtp"), ("video", "flimmern_helligkeit")}   # Technik-Norm bzw. Rundung der Bereichsgrenze (0,2224 > 0,222)
    for ref in ("ref1_pocong", "ref2_hachishakusama", "ref3_teketeke"):
        met = json.load(open(os.path.join(QA, "berichte", ref + "_metrik.json"), encoding="utf-8"))["zusammenfassung"]
        aud = json.load(open(os.path.join(QA, "berichte", ref + "_audio.json"), encoding="utf-8"))
        abweichend = {(g, k) for g, daten in (("video", met), ("ton", aud)) for k in r[g] if bewerte(hole(daten, k), r[g][k])[0] != "im Referenzbereich"}
        pruefe(f"{ref}: alle Stilmerkmale im eigenen Referenzbereich (Ausnahmen dokumentiert)", abweichend <= erlaubt, str(sorted(abweichend)))
    with tempfile.TemporaryDirectory() as d:
        for teil in ("_metrik.json", "_audio.json"):
            q = os.path.join(QA, "berichte", "drei_wesen" + teil)
            if os.path.exists(q):
                open(os.path.join(d, "film" + teil), "w").write(open(q, encoding="utf-8").read())
        rc = subprocess.run([PY, os.path.join(QA, "stilvergleich.py"), os.path.join(d, "film"), "--soll-dauer", "29.5", "30.5"], capture_output=True, text=True)
        b = json.load(open(os.path.join(d, "film_endabnahme.json"), encoding="utf-8"))
        s = b.get("streng", {})
        pruefe("Endabnahme nennt die strenge Zaehlung", s.get("merkmale") == s.get("im_referenzbereich", 0) + s.get("nur_in_toleranz", 0) + s.get("hinweis", 0) + s.get("fehler", 0) + s.get("fehlt", 0),
               json.dumps(s))


# ------------------------------------------------------------------ Auftrag 10
def analyse_mit_ton(bilder, ereignisse):
    with tempfile.TemporaryDirectory() as d:
        json.dump({"szene": "test", "bild0": bilder[0]["bild"], "bild1": bilder[-1]["bild"], "fps": 30, "bilder": bilder}, open(os.path.join(d, "test.json"), "w"))
        ton = os.path.join(d, "ton"); os.makedirs(ton)
        json.dump({"szene": "test", "bild0": 1, "bild1": bilder[-1]["bild"], "ereignisse": [{"t": (b - 1) / 30, "bild": b, "art": a} for b, a in ereignisse]},
                  open(os.path.join(ton, "test_ton.json"), "w"))
        ass = os.path.join(d, "u.ass"); open(ass, "w").write("[Events]\n")
        aus = os.path.join(d, "bericht.json")
        r_ = subprocess.run([PY, os.path.join(QA, "videoanalyse.py"), d, ass, "--aus", aus, "--ton", ton], capture_output=True, text=True)
        return r_.returncode, json.load(open(aus, encoding="utf-8"))


def teste_auftrag10():
    print("Auftrag 10: qa/videoanalyse.py (neue Regeln)")
    grund = [bild(f) for f in range(1, 121)]
    x = copy.deepcopy(grund)
    for f in range(20, 26):
        x[f - 1] = bild(f, fuss_z=(-0.03, 0.0))
    rc, b = analyse(x)
    pruefe("Fuss 3 cm unter dem Boden, im Bild -> FEHLER eintauchen", rc == 1 and ("eintauchen", "FEHLER") in regeln(b), str(regeln(b)))
    x = copy.deepcopy(grund)
    for f in range(20, 32):
        x[f - 1] = bild(f, fuss_z=(0.10, 0.10))
    rc, b = analyse(x)
    pruefe("beide Fuesse 12 Bilder 10 cm in der Luft -> HINWEIS schweben", rc == 0 and ("schweben", "HINWEIS") in regeln(b), str(regeln(b)))
    x = [bild(f, fuss_z=(0.20, 0.20)) for f in range(1, 121)]
    rc, b = analyse(x)
    pruefe("Figur sitzt die ganze Szene 20 cm hoch (Bett) -> weder schweben noch eintauchen", rc == 0 and not b["funde"], str(regeln(b)))
    x = copy.deepcopy(grund)
    for f in range(40, 121):                                          # Figur klappt in Bild 40 um: die Fuesse tauschen den Platz (kein Rutschen)
        x[f - 1] = bild(f, fuss_x=(0.3, 0.0))
    for e in x:
        e["figuren"]["RG_Test"]["richtung"] = -1 if e["bild"] >= 40 else 1
    rc, b = analyse(x)
    pruefe("Figur dreht um (Fuesse tauschen den Platz) -> kein Rutschen", not any(r_[0].startswith("rutschen") for r_ in regeln(b)), str(regeln(b)))
    x = copy.deepcopy(grund)
    for f in range(40, 121):                                          # dieselben Fusswechsel OHNE Wende: das ist ein Sprung am Boden
        x[f - 1] = bild(f, fuss_x=(0.3, 0.0))
    rc, b = analyse(x)
    pruefe("dieselben Fusssprünge ohne Wende -> FEHLER rutschen", ("rutschen", "FEHLER") in regeln(b), str(regeln(b)))
    nah = [bild(f, kopf=(0.30, 0.20, 0.70, 0.50)) for f in range(1, 121)]
    rc, b = analyse(nah)
    pruefe("Monster-Grossaufnahme 4 s ohne Mimik und Kopfbewegung -> HINWEIS mimik_starr", rc == 0 and ("mimik_starr", "HINWEIS") in regeln(b), str(regeln(b)))
    x = copy.deepcopy(nah)
    for i, e in enumerate(x):
        e["figuren"]["RG_Test"]["mimik"] = {"zorn": 1.0 if (i // 30) % 2 else 0.0}
    rc, b = analyse(x)
    pruefe("dieselbe Grossaufnahme mit Mimikwechsel alle 1 s -> kein mimik_starr", not any(r_[0] == "mimik_starr" for r_ in regeln(b)), str(regeln(b)))
    x = copy.deepcopy(grund)
    for e in x:
        e["figuren"]["RG_Test"]["koerper"] = [0.3, 0.34, 0.7, 1.04]
    rc, b = analyse(x)
    pruefe("Koerper endet 4 % unter dem Bildrand (Knoechel) -> HINWEIS fuesse_angeschnitten", ("fuesse_angeschnitten", "HINWEIS") in regeln(b), str(regeln(b)))
    x = copy.deepcopy(grund)
    for e in x[30:50]:
        vorn = copy.deepcopy(e["figuren"]["RG_Test"])
        vorn.update({"tiefe": -1.0, "koerper": [0.35, 0.15, 0.65, 0.95], "kopf": [0.45, 0.5, 0.55, 0.6], "kopf_sichtbar": 1.0, "fuesse": {}})
        e["figuren"]["RG_Vorn"] = vorn
    rc, b = analyse(x)
    pruefe("Kopf 20 Bilder hinter dem Koerper einer Figur weiter vorn -> HINWEIS gesicht_verdeckt", ("gesicht_verdeckt", "HINWEIS") in regeln(b), str(regeln(b)))
    schritt = copy.deepcopy(grund)
    for f in (28, 29):
        schritt[f - 1] = bild(f, fuss_z=(0.05, 0.0))                  # Fuss L setzt in Bild 30 auf
    for ereignis, erwartet, text in ((31, None, "Ton 33 ms nach dem Fussaufsatz -> kein Fund"), (34, ("kontakt_ton_hinweis", "HINWEIS"), "Ton 133 ms spaet -> HINWEIS"),
                                     (37, ("kontakt_ton", "FEHLER"), "Ton 233 ms spaet -> FEHLER"),
                                     (28, ("kontakt_ton_hinweis", "HINWEIS"), "Ton 67 ms zu frueh (wahrnehmbar ab 45 ms) -> HINWEIS")):
        rc, b = analyse_mit_ton(schritt, [(ereignis, "stampfen")])
        ok = (not any(r_[0].startswith("kontakt_ton") for r_ in regeln(b))) if erwartet is None else erwartet in regeln(b)
        pruefe(text, ok and len(b.get("kontakt_ton_geprueft", [])) == 1, str(regeln(b)) + " " + json.dumps(b.get("kontakt_ton_geprueft")))

    print("Auftrag 10: qa/gesichtsdetails.py (Grenzwerte)")
    sys.path.insert(0, QA)
    import gesichtsdetails as gd
    gross = {"gesicht_px": 160000, "falten_kontrast": 36.0, "falten_px": 900, "augenring_kontrast": 4.2, "augenring_px": 700}
    pruefe("Grossaufnahme, Augenringe 4,2 -> FEHLER", gd.urteil(gross)[0] == "FEHLER", str(gd.urteil(gross)))
    pruefe("Grossaufnahme, Falten 36 / Ringe 12 -> ok", gd.urteil(dict(gross, augenring_kontrast=12.0))[0] == "ok", str(gd.urteil(dict(gross, augenring_kontrast=12.0))))
    pruefe("kleines Gesicht (30 000 Punkte) -> nicht beurteilbar", gd.urteil(dict(gross, gesicht_px=30000))[0].startswith("nicht beurteilbar"))

    print("Auftrag 10: qa/uebergaenge.py")
    with tempfile.TemporaryDirectory() as d:
        os.makedirs(os.path.join(d, "szenen"))
        json.dump({"uebergaenge": {"s2": "abblende", "s3": "hart"}}, open(os.path.join(d, "film.json"), "w"))
        for name, b0 in (("s1", 1), ("s2", 31), ("s3", 61)):
            json.dump({"szene": name, "bild0": b0, "bild1": b0 + 29, "ereignisse": []}, open(os.path.join(d, "szenen", f"{name}_ton.json"), "w"))
        wav = os.path.join(d, "t.wav")
        schreibe_wav(wav, klang(3.0, grund=0.01))
        def ue(uebergaenge, wav_=wav, vermessung=None):
            json.dump({"uebergaenge": uebergaenge}, open(os.path.join(d, "m.json"), "w"))
            extra = ["--vermessung", vermessung] if vermessung else []
            r_ = subprocess.run([PY, os.path.join(QA, "uebergaenge.py"), d, os.path.join(d, "m.json"), wav_, "--aus", os.path.join(d, "u.json")] + extra, capture_output=True, text=True)
            return r_.returncode, json.load(open(os.path.join(d, "u.json")))
        passend = [{"f": 30, "typ": "dip", "f0": 27, "f1": 33, "tiefe": 0.25}, {"f": 61, "typ": "cut", "f0": 61, "f1": 61, "tiefe": 1.0}]
        rc, b = ue(passend)
        pruefe("Abblende und Schnitt wie geplant -> bestanden", rc == 0 and not b["funde"], json.dumps(b["funde"]))
        rc, b = ue(passend[:1])
        pruefe("geplanter harter Schnitt fehlt -> FEHLER", rc == 1 and any(f["befund"] == "fehlt" for f in b["funde"]), json.dumps(b["funde"]))
        v = os.path.join(d, "verm"); os.makedirs(v)
        json.dump({"bilder": [{"bild": f, "kamera": [0.0, 1.5, 4.0]} for f in range(1, 91)]}, open(os.path.join(v, "x.json"), "w"))
        rc, b = ue(passend + [{"f": 45, "typ": "cut", "f0": 45, "f1": 45, "tiefe": 1.0}], vermessung=v)
        pruefe("Schnitt mitten in der Szene ohne Kamerasprung -> FEHLER Scheinschnitt", rc == 1 and any("Scheinschnitt" in f["befund"] for f in b["funde"]), json.dumps(b["funde"]))
        json.dump({"bilder": [{"bild": f, "kamera": [0.0, 1.5, 4.0 if f < 45 else 2.0]} for f in range(1, 91)]}, open(os.path.join(v, "x.json"), "w"))
        rc, b = ue(passend + [{"f": 45, "typ": "cut", "f0": 45, "f1": 45, "tiefe": 1.0}], vermessung=v)
        pruefe("derselbe Schnitt mit Kamerasprung in Bild 45 -> gewollt, bestanden", rc == 0, json.dumps(b["funde"]))
        x = klang(3.0, grund=0.01)
        x[int(2.0 * 48000)] += 0.9                                    # Knack genau am harten Schnitt (Bild 61 = 2,0 s)
        wav2 = os.path.join(d, "k.wav")
        schreibe_wav(wav2, x)
        rc, b = ue(passend, wav_=wav2)
        pruefe("Knack im Ton am Schnitt -> HINWEIS", rc == 0 and any("Knack" in f["befund"] for f in b["funde"]), json.dumps(b["funde"]))

    print("Auftrag 10: kalibrierte Toleranzen")
    alt = json.load(open(os.path.join(QA, "referenzbereiche.json"), encoding="utf-8"))
    neu = json.load(open(os.path.join(QA, "referenzbereiche_kalibriert.json"), encoding="utf-8"))
    pruefe("Korn-Toleranz kalibriert enger als vorher (0,35)", neu["video"]["korn_std_median"]["min_tol"] < alt["video"]["korn_std_median"]["min_tol"],
           f"{neu['video']['korn_std_median']['min_tol']}")
    schlecht = []
    for gruppe in ("video", "ton"):
        for key, regel in neu[gruppe].items():
            k = regel.get("kalibrierung")
            if not k:
                continue
            for i, w in enumerate(k["referenzwerte"]):
                andere = [v_ for j, v_ in enumerate(k["referenzwerte"]) if j != i]
                if not min(andere) - regel["min_tol"] <= w <= max(andere) + regel["min_tol"]:
                    schlecht.append(f"{key}[{i}]")
    pruefe("jede Referenz liegt gegen die beiden anderen hoechstens in Toleranz", not schlecht, ", ".join(schlecht))

    print("Auftrag 10: qa/umgebung_messen.py")
    import umgebung_messen as um
    folge = np.stack([np.full((um.SH, um.SW), 100.0 + (1.0 if i % 2 else -1.0), np.float32) for i in range(12)])
    pruefe("Helligkeitsleben einer Folge +1/-1 = 4,0 (|2. Ableitung|)", abs(um.helligkeitsleben(folge) - 4.0) < 1e-6, str(um.helligkeitsleben(folge)))
    import cv2
    with tempfile.TemporaryDirectory() as d:
        bild_ = np.full((480, 270, 3), 60, np.uint8)
        for k in range(12):
            cv2.imwrite(os.path.join(d, f"d_{k + 1:04d}.png"), bild_)
        for k, f in enumerate((1, 151)):
            cv2.imwrite(os.path.join(d, f"s_{f:04d}.png"), bild_)
            cv2.imwrite(os.path.join(d, f"i00_{f:05d}.png"), bild_)        # Gruppe 0: bewegt sich nicht
            b2 = bild_.copy()
            if k:
                b2[100:130, 100:130] = 200                                   # Gruppe 1: ein Fleck aendert sich
            cv2.imwrite(os.path.join(d, f"i01_{f:05d}.png"), b2)
        json.dump({"ort": "t", "stufe": "voll", "wetter": None, "pruefung": "-", "fehler": [], "einstellung": [0, 0, 1],
                   "gruppen": {"Still": {"arten": ["pendle"], "bildbereich": [0, 0, 1, 1], "einzeltest": {"index": 0, "bilder": [1, 151], "eigene_kurven": 1}},
                               "Fleck": {"arten": ["flackere"], "bildbereich": [0, 0, 1, 1], "einzeltest": {"index": 1, "bilder": [1, 151], "eigene_kurven": 1}}}},
                  open(os.path.join(d, "info.json"), "w"))
        _, e = um.werte_aus(d)
        pruefe("Einzeltest: unbewegte Gruppe nicht sichtbar, Fleck sichtbar", not e["gruppen"]["Still"]["sichtbar"] and e["gruppen"]["Fleck"]["sichtbar"],
               json.dumps({g: v["urteil"] for g, v in e["gruppen"].items()}))


def main():
    teste_videoanalyse()
    teste_tonsync()
    teste_stilvergleich()
    teste_auftrag10()
    n_ok = sum(1 for _, ok, _ in ERGEBNISSE if ok)
    print(f"SELBSTTEST PRUEFWERKZEUGE {n_ok} von {len(ERGEBNISSE)} bestanden")
    return 0 if n_ok == len(ERGEBNISSE) else 1


if __name__ == "__main__":
    sys.exit(main())
