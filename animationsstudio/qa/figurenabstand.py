#!/usr/bin/env python3
"""figurenabstand.py – misst, ob zwei Figuren einer Szene raeumlich getrennt bleiben (Auftrag 12).

    python qa/figurenabstand.py VERMESSUNGSORDNER [--aus DATEI.json] [--name NAME]

Liest die Vermessung (qa/szene_vermessen.py: je Bild der Kasten jeder Figur im Bild, ihr Ort auf der Buehne, ihre Tiefe) und wertet
jedes FIGURENPAAR aus, solange beide Figuren im Bild sind:

    abstand_m          Abstand der Figurenmitten auf der Buehne (Meter, kleinster Wert)
    kern_m             halbe Summe der beiden KOPFBREITEN (Meter): naeher duerfen die Mitten nicht zusammenruecken, ohne dass die
                       Koerper ineinander stehen. Die Kopfbreite steht fuer den Koerperkern – ohne Arme, Hoerner, Rute, Fluegel.
    deckung_breite     wie viel der BREITE der schmaleren Figur vom Kasten der anderen ueberdeckt wird (0..1, groesster Wert)
    deckung_flaeche    wie viel der FLAECHE des kleineren Koerperkastens im Kasten der anderen liegt (0..1)
    deckung_kopf       dasselbe fuer die Kopfkaesten (ohne Muetze, Haare, Hoerner)

Urteil je Paar:
    FEHLER   die Figuren stehen INEINANDER: die Mitten sind naeher als kern_m ODER die Koepfe ueberdecken sich (deckung_kopf > 0,2),
             jeweils laenger als 0,33 s.
    Hinweis  die Figuren BERUEHREN oder ueberlagern sich: die Koerperkaesten ueberdecken sich um mehr als 10 % der schmaleren Figur
             (deckung_breite > 0,1), laenger als 0,33 s. Ein Kasten ist groesser als die Figur – ein erhobener Arm, Hoerner, Rute oder
             Fluegel zaehlen mit. Ob das im Bild stoert, muss ein Mensch am Bild entscheiden (das Werkzeug nennt die Zeitraeume).
    ok       sonst.
Ein Monster, das noch nicht erschienen ist (unsichtbar), zaehlt nicht. Die Tiefe steht dabei: Figuren in verschiedener Tiefe koennen
sich im Bild ueberdecken, ohne sich zu durchdringen – fuer den Zuschauer stehen sie trotzdem ineinander.

Das Werkzeug misst nur; es ist (noch) keine Regel der Endabnahme. Rueckgabe 1 bei einem FEHLER.
"""
import glob
import json
import os
import sys

BREITE_HINWEIS, KOPF_FEHLER = 0.1, 0.2
SEITE = 1080 / 1920
MIN_DAUER_S = 0.33


def schnitt(a, b):
    """(Anteil der Breite, Anteil der Flaeche) des KLEINEREN Kastens, der im anderen liegt. Kaesten: [x0, y0, x1, y1]."""
    ix = max(0.0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0.0, min(a[3], b[3]) - max(a[1], b[1]))
    wa, wb = a[2] - a[0], b[2] - b[0]
    fa, fb = wa * (a[3] - a[1]), wb * (b[3] - b[1])
    if min(wa, wb) <= 0 or min(fa, fb) <= 0:
        return 0.0, 0.0
    return ix / min(wa, wb) if iy > 0 else 0.0, ix * iy / min(fa, fb)


def laeufe(bilder, flags):
    out, start = [], None
    for f, an in zip(bilder, flags):
        if an and start is None:
            start = f
        if not an and start is not None:
            out.append((start, vor)); start = None
        vor = f
    if start is not None:
        out.append((start, bilder[-1]))
    return out


def werte_szene(v):
    fps = v["fps"]
    namen = sorted({n for b in v["bilder"] for n in b["figuren"]})
    paare = []
    for i, a in enumerate(namen):
        for b in namen[i + 1:]:
            bilder, absta, breite, flaeche, kopf, tiefe, kern = [], [], [], [], [], [], []
            for bild in v["bilder"]:
                fa, fb = bild["figuren"].get(a), bild["figuren"].get(b)
                if not fa or not fb or not fa.get("koerper") or not fb.get("koerper"):
                    continue
                if not (fa.get("koerper_sichtbar") or 0) > 0 or not (fb.get("koerper_sichtbar") or 0) > 0:
                    continue                                              # eine der beiden ist nicht im Bild
                br, fl = schnitt(fa["koerper"], fb["koerper"])
                ko = schnitt(fa["kopf"], fb["kopf"])[1] if fa.get("kopf") and fb.get("kopf") else 0.0
                bilder.append(bild["bild"]); absta.append(abs(fa["wurzel_x"] - fb["wurzel_x"])); breite.append(br); flaeche.append(fl); kopf.append(ko)
                tiefe.append(abs(fa["tiefe"] - fb["tiefe"]))
                meter = bild["kamera"][2] * SEITE                          # Bildbreite auf der Spielebene
                kern.append(0.5 * meter * ((fa["kopf"][2] - fa["kopf"][0]) + (fb["kopf"][2] - fb["kopf"][0])) if fa.get("kopf") and fb.get("kopf") else 0.0)
            if not bilder:
                continue
            minb = MIN_DAUER_S * fps
            lang = lambda fl_: [(x, y) for x, y in laeufe(bilder, fl_) if y - x + 1 >= minb]
            f_kopf = lang([k > KOPF_FEHLER for k in kopf]); f_kern = lang([a_ < k_ for a_, k_ in zip(absta, kern)]); h_breite = lang([x > BREITE_HINWEIS for x in breite])
            urteil = "FEHLER" if f_kopf or f_kern else ("Hinweis" if h_breite else "ok")
            i_min = absta.index(min(absta))
            zeit = lambda l: [[round((x - v["bild0"]) / fps, 2), round((y - v["bild0"] + 1) / fps, 2)] for x, y in l]
            paare.append({"paar": [a, b], "bilder_gemeinsam": len(bilder), "urteil": urteil,
                          "abstand_m_min": round(min(absta), 3), "abstand_m_min_bild": bilder[i_min], "abstand_m_median": round(sorted(absta)[len(absta) // 2], 3),
                          "kern_m": round(kern[i_min], 3),
                          "tiefe_unterschied_m": round(max(tiefe), 3), "deckung_breite_max": round(max(breite), 3), "deckung_flaeche_max": round(max(flaeche), 3),
                          "deckung_kopf_max": round(max(kopf), 3), "koepfe_ueberdeckt_s": zeit(f_kopf), "ineinander_s": zeit(f_kern),
                          "beruehrung_s": zeit(h_breite)})
    return {"szene": v["szene"], "bild0": v["bild0"], "bild1": v["bild1"], "figuren": namen, "paare": paare}


def main():
    a = sys.argv[1:]
    ordner = a[0]
    aus = a[a.index("--aus") + 1] if "--aus" in a else None
    name = a[a.index("--name") + 1] if "--name" in a else os.path.basename(os.path.abspath(ordner))
    szenen = [werte_szene(json.load(open(p, encoding="utf-8"))) for p in sorted(glob.glob(os.path.join(ordner, "*.json")))]
    paare = [p for s in szenen for p in s["paare"]]
    out = {"name": name, "schwellen": {"ineinander": "Abstand der Mitten < halbe Summe der Kopfbreiten", "deckung_breite_hinweis": BREITE_HINWEIS, "deckung_kopf_fehler": KOPF_FEHLER, "mindestdauer_s": MIN_DAUER_S},
           "paare": len(paare), "fehler": sum(p["urteil"] == "FEHLER" for p in paare), "hinweise": sum(p["urteil"] == "Hinweis" for p in paare), "szenen": szenen}
    out["urteil"] = "durchgefallen" if out["fehler"] else ("bestanden mit Hinweisen" if out["hinweise"] else "bestanden")
    if aus:
        json.dump(out, open(aus, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(f"FIGURENABSTAND {name}: {out['urteil']} – {len(paare)} Paar(e), {out['fehler']} Fehler, {out['hinweise']} Hinweis(e)")
    for s in szenen:
        for p in s["paare"]:
            print(f"   {s['szene']} {p['paar'][0]} / {p['paar'][1]}: {p['urteil']:7s} Abstand min {p['abstand_m_min']} m (Kern {p['kern_m']} m), Kaesten ueberdeckt bis {p['deckung_breite_max']:.0%}, "
                  f"Koepfe bis {p['deckung_kopf_max']:.0%}, Tiefe {p['tiefe_unterschied_m']} m")
    return 1 if out["fehler"] else 0


if __name__ == "__main__":
    sys.exit(main())
