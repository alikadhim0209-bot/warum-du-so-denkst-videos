#!/usr/bin/env python3
"""kamera_abgleich.py – vergleicht die Kamerabewegung, die qa/videometrik.py im fertigen VIDEO misst, mit der Kamera, die in den
SZENEN wirklich gebaut wurde (Auftrag 12).

    python qa/kamera_abgleich.py VERMESSUNGSORDNER METRIK.json [--aus DATEI.json] [--name NAME] [--versatz 0]

Wozu: Die Endabnahme misst die Kamera am Bild – wie bei den Referenzvideos, von denen es keine Szenendaten gibt. Bei eigenen Filmen
kennt das Studio die Kamera aber genau (qa/szene_vermessen.py schreibt je Bild Ort und Bildhoehe der Kamera). Der Abgleich zeigt,
wo die Messung am Bild danebenliegt: eine Zoomfahrt, die sie nicht findet (so entstand der Fehlalarm "0 % Zoomfahrten"), oder ein
"Kamerasprung", der in Wahrheit eine gehende Figur ist.

Aus der Vermessung (SOLL):
    Sprung        Folge von Bildern, in denen sich der Ausschnitt um mehr als 0,5 % der Bildbreite bzw. des Massstabs je Bild aendert
    Einstellung   Strecke zwischen zwei Spruengen bzw. Szenengrenzen (ab 12 Bilder)
    je Einstellung Zoom in %/s (Bildhoehe am Anfang / am Ende) und seitliche Fahrt in %/s der Bildbreite auf der Spielebene
Abgleich (Bildnummer im Video = Bildnummer der Szene - 1 + versatz):
    je gemessener Einstellung die SOLL-Einstellung mit der groessten Ueberlappung; "passt", wenn die Art des Zooms (Push-in, Pull-out,
    keiner; Grenze 0,3 %/s) uebereinstimmt und die Zoomrate um hoechstens 0,5 %/s abweicht. Nur als Angabe: "seitlich mehr als gebaut"
    (gemessene seitliche Bewegung ueber 1 %/s groesser als die der Kamera – dann hat die Messung meist eine Figur erfasst).
    je SOLL-Sprung ein gemessener Sprung in der Naehe (6 Bilder) – sonst "uebersehen"; ein gemessener Sprung ohne SOLL-Sprung = "falsch".
Rueckgabe 1, wenn eine Zoom-Art nicht passt oder ein Sprung uebersehen bzw. falsch gemeldet wurde.
"""
import glob
import json
import math
import os
import sys

SEITE = 1080 / 1920
SPRUNG_JE_BILD = 0.005
ZOOM_GRENZE = 0.3
ZOOM_TOLERANZ = 0.5
NAEHE = 6


def zoomart(z):
    return "push_in" if z > ZOOM_GRENZE else ("pull_out" if z < -ZOOM_GRENZE else "kein Zoom")


def soll_aus_vermessung(ordner, versatz=0):
    einst, spruenge, fps = [], [], 30
    for pfad in sorted(glob.glob(os.path.join(ordner, "*.json"))):
        v = json.load(open(pfad, encoding="utf-8"))
        fps = v["fps"]
        b = v["bilder"]
        if len(b) < 2:
            continue
        schnell = [False]
        for i in range(1, len(b)):
            (x0, z0, h0), (x1, z1, h1) = b[i - 1]["kamera"], b[i]["kamera"]
            schnell.append(abs(math.log(h0 / h1)) > SPRUNG_JE_BILD or abs(x1 - x0) / (h1 * SEITE) > SPRUNG_JE_BILD or abs(z1 - z0) / h1 > SPRUNG_JE_BILD)
        i = 0
        start = 0
        while i < len(b):
            if schnell[i]:
                j = i
                while j + 1 < len(b) and (schnell[j + 1] or (j + 2 < len(b) and schnell[j + 2])):
                    j += 1
                spruenge.append({"szene": v["szene"], "f0": b[i]["bild"] - 1 + versatz, "f1": b[j]["bild"] - 1 + versatz})
                if i - 1 - start >= 12:
                    einst.append((v["szene"], start, i - 1, b))
                start = j
                i = j + 1
            else:
                i += 1
        if len(b) - 1 - start >= 12:
            einst.append((v["szene"], start, len(b) - 1, b))
    out = []
    for szene, i0, i1, b in einst:
        (x0, z0, h0), (x1, z1, h1) = b[i0]["kamera"], b[i1]["kamera"]
        t = (i1 - i0) / fps
        breite = (h0 + h1) / 2 * SEITE
        out.append({"szene": szene, "f0": b[i0]["bild"] - 1 + versatz, "f1": b[i1]["bild"] - 1 + versatz, "sekunden": round(t, 2),
                    "zoom": round(h0 / h1, 4), "zoom_pct_s": round((h0 / h1 - 1) * 100 / t, 2),
                    "fahrt_x_pct_s": round(-(x1 - x0) / breite * 100 / t, 2), "fahrt_z_pct_s": round((z1 - z0) / ((h0 + h1) / 2) * 100 / t, 2)})
    for e in out:
        e["zoomart"] = zoomart(e["zoom_pct_s"])
    return out, spruenge, fps


def main():
    a = sys.argv[1:]
    ordner, metrik_pfad = a[0], a[1]
    aus = a[a.index("--aus") + 1] if "--aus" in a else None
    name = a[a.index("--name") + 1] if "--name" in a else os.path.basename(metrik_pfad).replace("_metrik.json", "")
    versatz = int(a[a.index("--versatz") + 1]) if "--versatz" in a else 0
    soll, soll_spr, fps = soll_aus_vermessung(ordner, versatz)
    m = json.load(open(metrik_pfad, encoding="utf-8"))
    n_video = int(round(m["meta"]["dauer_s"] * m["meta"]["fps"]))
    # das Video kann kuerzer sein als die Szenen (Sperre) oder nur ein Ausschnitt (Probeclip mit --versatz): nur was im Video liegt, zaehlt
    soll = [dict(e, f0=max(0, e["f0"]), f1=min(n_video - 1, e["f1"])) for e in soll if e["f0"] < n_video - 6 and e["f1"] > 6]
    soll_spr = [s for s in soll_spr if 0 <= s["f0"] and s["f1"] < n_video]
    halte = [h for s in m["szenen"] for h in s["halte"]]
    snaps = [x for s in m["szenen"] for x in s["snaps"]]
    zeilen = []
    for h in halte:
        best = max(soll, key=lambda e: min(e["f1"], h["f1"]) - max(e["f0"], h["f0"]), default=None)
        ueber = (min(best["f1"], h["f1"]) - max(best["f0"], h["f0"])) if best else 0
        z = {"f0": h["f0"], "f1": h["f1"], "messung": h.get("messung", "a11" if "zoom_pct_s" in h else "ohne Messwert"), "gemessen_zoom_pct_s": h.get("zoom_pct_s"),
             "gemessen_seite_pct_s": h.get("pan_x_pct_s"), "gemessen_art": h.get("bewegung"), "unsicher": bool(h.get("unsicher"))}
        if best is None or ueber < 0.5 * (h["f1"] - h["f0"]):
            z.update({"soll": None, "urteil": "keine SOLL-Einstellung (liegt ueber einem Sprung oder einer Szenengrenze)"})
        elif "zoom_pct_s" not in h:
            z.update({"soll_zoom_pct_s": best["zoom_pct_s"], "soll_fahrt_x_pct_s": best["fahrt_x_pct_s"], "urteil": "ohne Messwert"})
        else:
            ok_art = zoomart(h["zoom_pct_s"]) == best["zoomart"]
            ok_wert = abs(h["zoom_pct_s"] - best["zoom_pct_s"]) <= ZOOM_TOLERANZ
            z.update({"soll_zoom_pct_s": best["zoom_pct_s"], "soll_fahrt_x_pct_s": best["fahrt_x_pct_s"], "soll_f": [best["f0"], best["f1"]],
                      "abweichung_zoom_pct_s": round(h["zoom_pct_s"] - best["zoom_pct_s"], 2),
                      "abweichung_seite_pct_s": None if h.get("pan_x_pct_s") is None else round(h["pan_x_pct_s"] - best["fahrt_x_pct_s"], 2),
                      "urteil": "passt" if ok_art and ok_wert else ("Zoom-ART FALSCH" if not ok_art else "Zoomrate weicht ab")})
            # seitlich: nur als Angabe (bei einer Fahrt wandern die Bildebenen verschieden weit; SOLL gilt fuer die Spielebene)
            z["seitlich_groesser_als_gebaut"] = bool(h.get("pan_x_pct_s") is not None and abs(h["pan_x_pct_s"]) > abs(best["fahrt_x_pct_s"]) + 1.0)
        zeilen.append(z)
    nah = lambda s, liste: any(x["f0"] <= s["f1"] + NAEHE and x["f1"] >= s["f0"] - NAEHE for x in liste)
    uebersehen = [s for s in soll_spr if not nah(s, snaps)]
    falsch = [{"f0": x["f0"], "f1": x["f1"], "dx_pct": x.get("dx_pct"), "zoom": x.get("zoom")} for x in snaps if not nah(x, soll_spr)]
    gemessen = [z for z in zeilen if z.get("gemessen_zoom_pct_s") is not None and "soll_zoom_pct_s" in z]
    out = {"name": name, "verfahren": m.get("verfahren", "a11"), "soll": {"einstellungen": len(soll), "spruenge": len(soll_spr),
                                                                           "anteil_mit_zoom": round(sum(e["zoomart"] != "kein Zoom" for e in soll) / len(soll), 2) if soll else None,
                                                                           "liste": soll, "sprungliste": soll_spr},
           "gemessen": {"einstellungen": len(halte), "spruenge": len(snaps), "anteil_mit_zoom": m["zusammenfassung"].get("anteil_einstellungen_mit_zoom"),
                        "ohne_messwert": sum("zoom_pct_s" not in h for h in halte)},
           "abgleich": zeilen, "spruenge_uebersehen": uebersehen, "spruenge_falsch": falsch,
           "zoomart_falsch": sum(z["urteil"] == "Zoom-ART FALSCH" for z in zeilen), "zoomrate_weicht_ab": sum(z["urteil"] == "Zoomrate weicht ab" for z in zeilen),
           "ohne_messwert": sum(z["urteil"] == "ohne Messwert" for z in zeilen),
           "seitlich_groesser_als_gebaut": sum(bool(z.get("seitlich_groesser_als_gebaut")) for z in zeilen),
           "abweichung_zoom_pct_s_max": max((abs(z["abweichung_zoom_pct_s"]) for z in gemessen), default=None)}
    out["urteil"] = "stimmt ueberein" if not (out["zoomart_falsch"] or uebersehen or falsch or out["ohne_messwert"]) else "weicht ab"
    if aus:
        json.dump(out, open(aus, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"KAMERA-ABGLEICH {name} ({out['verfahren']}): {out['urteil']} – SOLL {len(soll)} Einstellungen, {len(soll_spr)} Spruenge, Zoomanteil {out['soll']['anteil_mit_zoom']} | "
          f"gemessen {len(halte)} Einstellungen, {len(snaps)} Spruenge, Zoomanteil {out['gemessen']['anteil_mit_zoom']}")
    for z in zeilen:
        print(f"   {z['f0']:4d}-{z['f1']:4d} {z['messung']:14s} Zoom gemessen {z['gemessen_zoom_pct_s']} %/s, SOLL {z.get('soll_zoom_pct_s')} %/s -> {z['urteil']}" + (" (unsicher)" if z["unsicher"] else "")
              + (f"; seitlich gemessen {z['gemessen_seite_pct_s']} %/s, gebaut {z.get('soll_fahrt_x_pct_s')} %/s: MEHR ALS GEBAUT (bewegte Figur?)" if z.get("seitlich_groesser_als_gebaut") else ""))
    for s in uebersehen:
        print(f"   Sprung {s['f0']}-{s['f1']} UEBERSEHEN")
    for s in falsch:
        print(f"   Sprung {s['f0']}-{s['f1']} FALSCH gemeldet (dx {s['dx_pct']} %, in der Szene bewegt sich die Kamera dort nicht sprunghaft)")
    return 0 if out["urteil"] == "stimmt ueberein" else 1


if __name__ == "__main__":
    sys.exit(main())
