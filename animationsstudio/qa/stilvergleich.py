#!/usr/bin/env python3
"""stilvergleich.py – Endabnahme: vergleicht die Messwerte eines fertigen Videos mit den Referenzbereichen.

    python videometrik.py VIDEO --out qa/berichte --tag NAME
    python audiometrik.py VIDEO --out qa/berichte --tag NAME [--woerter wortzeiten.json]
    python stilvergleich.py qa/berichte/NAME [--soll-dauer 29 31] [--stil STYLE_001] [--regeln alt|kalibriert]
                            ->  qa/berichte/NAME_endabnahme[_STYLE_001][_kalibriert].md / .json

Liest NAME_metrik.json und NAME_audio.json. Kein Blender noetig.
--soll-dauer: erlaubte Laenge in Sekunden (Standard 172 178 wie die Referenzen). Bei einem Kurzfilm werden alle Zaehlwerte
(Szenen, Schnitte, Kamerasprünge, Einstellungen, Wackler) auf seine Laenge umgerechnet – verglichen wird also die Dichte.
--stil KENNUNG (Auftrag 10): Vergleich mit EINEM Stil (studio/stile/STYLE_00X_*.json) statt mit dem gemeinsamen Bereich aller drei
Referenzen. Bereich = Einzelwert dieser Referenz, Toleranz = dieselbe wie beim gemeinsamen Bereich (studio/stilprofil.vergleichsregeln).
Der Bericht bekommt dann die Endung _<KENNUNG>, der gemeinsame Bericht bleibt unberuehrt.
--regeln kalibriert (Auftrag 10): Toleranzen aus qa/referenzbereiche_kalibriert.json (qa/toleranzen_kalibrieren.py: groesster
Leave-one-out-Abstand der Referenzen, mindestens die Messgenauigkeit). Standard bleibt "alt" (referenzbereiche.json), damit
fruehere Berichte reproduzierbar bleiben; der Bericht bekommt die Endung _kalibriert.
"""
import json, os, sys, time


def hole(d, pfad):
    for teil in pfad.split("."):
        if not isinstance(d, dict) or teil not in d:
            return None
        d = d[teil]
    return d


def bewerte(wert, regel):
    lo, hi = regel["ref"]
    tol = max(regel.get("min_tol", 0.0), regel.get("toleranz", 0.0) * (hi - lo))
    if wert is None:
        return "fehlt", tol
    if lo <= wert <= hi:
        return "im Referenzbereich", tol
    if lo - tol <= wert <= hi + tol:
        return "in Toleranz", tol
    if lo - 2 * tol <= wert <= hi + 2 * tol:
        return "Hinweis", tol
    return "FEHLER", tol


def main():
    if len(sys.argv) < 2:
        print(__doc__); return 2
    basis = sys.argv[1]
    soll_dauer = [float(x) for x in sys.argv[sys.argv.index("--soll-dauer") + 1: sys.argv.index("--soll-dauer") + 3]] if "--soll-dauer" in sys.argv else [172.0, 178.0]
    hier = os.path.dirname(os.path.abspath(__file__))
    stil_kennung = sys.argv[sys.argv.index("--stil") + 1] if "--stil" in sys.argv else None
    regelsatz = sys.argv[sys.argv.index("--regeln") + 1] if "--regeln" in sys.argv else "alt"
    if regelsatz not in ("alt", "kalibriert"):
        print("--regeln muss 'alt' oder 'kalibriert' sein"); return 2
    regeldatei = os.path.join(hier, "referenzbereiche.json" if regelsatz == "alt" else "referenzbereiche_kalibriert.json")
    if stil_kennung:
        sys.path.insert(0, os.path.dirname(hier))
        from studio import stilprofil
        regeln = stilprofil.vergleichsregeln(stil_kennung, regeldatei)
    else:
        regeln = json.load(open(regeldatei, encoding="utf-8"))
    endung = (f"_{stil_kennung}" if stil_kennung else "") + ("_kalibriert" if regelsatz == "kalibriert" else "")
    met = json.load(open(basis + "_metrik.json", encoding="utf-8")) if os.path.exists(basis + "_metrik.json") else None
    aud = json.load(open(basis + "_audio.json", encoding="utf-8")) if os.path.exists(basis + "_audio.json") else None
    zeilen, stati = [], []
    dauer = (met or {}).get("meta", {}).get("dauer_s") or (aud or {}).get("dauer_s")
    faktor = dauer / regeln.get("referenzdauer_s", 175.9) if dauer and not (172 <= dauer <= 178) else 1.0     # Kurzfilm: Zaehlwerte umrechnen
    mit_stimme = bool(aud and str(aud.get("sprache", {}).get("quelle", "")).startswith("Whisper"))
    for gruppe, daten, quelle in (("video", met["zusammenfassung"] if met else None, "Bild"), ("ton", aud, "Ton")):
        for key, regel in regeln[gruppe].items():
            if daten is None:
                zeilen.append((quelle, regel["was"], "–", f"{regel['ref'][0]} … {regel['ref'][1]}", "nicht gemessen")); stati.append("fehlt"); continue
            if regel.get("nur_mit_stimme") and not mit_stimme:
                zeilen.append((quelle, regel["was"], "–", f"{regel['ref'][0]} … {regel['ref'][1]}", "entfaellt (keine Stimme / keine Wortzeiten)")); continue
            wert = hole(daten, key)
            if regel.get("zaehlwert") and faktor != 1.0:
                regel = dict(regel, ref=[round(regel["ref"][0] * faktor, 1), round(regel["ref"][1] * faktor, 1)], min_tol=max(1.0, round(regel.get("min_tol", 0.0) * faktor, 1)),
                             was=regel["was"] + f" – umgerechnet auf {dauer:g} s")
            status, tol = bewerte(wert, regel)
            if regel.get("vorlaeufig") and status in ("Hinweis", "FEHLER"):
                status = "Hinweis (Grenzwert vorlaeufig)"
            zeilen.append((quelle, regel["was"], "–" if wert is None else f"{wert:g}", f"{regel['ref'][0]:g} … {regel['ref'][1]:g} (±{tol:g})", status)); stati.append(status)
    meta = met["meta"] if met else {}
    technik = []
    if meta:
        for name, ist, soll in (("Auflösung", f"{meta.get('breite')}×{meta.get('hoehe')}", "1080×1920"), ("Bildrate", f"{meta.get('fps'):g}", "30"), ("Dauer", f"{meta.get('dauer_s'):g} s", f"{soll_dauer[0]:g}–{soll_dauer[1]:g} s"),
                                ("Video-Codec", meta.get("video_codec"), "h264"), ("Pixel-Format", meta.get("pix_fmt"), "yuv420p")):
            ok = (ist == soll) or (name == "Dauer" and soll_dauer[0] <= meta.get("dauer_s", 0) <= soll_dauer[1]) or (name == "Bildrate" and meta.get("fps") in (30, 60))
            technik.append((name, ist, soll, "ok" if ok else "FEHLER")); stati.append("ok" if ok else "FEHLER")
    urteil = "durchgefallen" if any(s == "FEHLER" for s in stati) else ("bestanden mit Hinweisen" if any(s.startswith("Hinweis") or s == "fehlt" for s in stati) else "bestanden")
    # Strenge Zaehlung (Auftrag 09): wie viele Stilmerkmale liegen wirklich im Referenzbereich, wie viele nur in der Toleranz?
    stil = [z[4] for z in zeilen if not str(z[4]).startswith("entfaellt")]
    streng = {"merkmale": len(stil), "im_referenzbereich": stil.count("im Referenzbereich"), "nur_in_toleranz": stil.count("in Toleranz"),
              "hinweis": sum(1 for x in stil if x.startswith("Hinweis")), "fehler": stil.count("FEHLER"), "fehlt": stil.count("fehlt"),
              "entfaellt": len(zeilen) - len(stil)}
    streng_text = (f"{streng['im_referenzbereich']} von {streng['merkmale']} Stilmerkmalen im Referenzbereich, {streng['nur_in_toleranz']} nur in Toleranz "
                   f"(zählen als bestanden), {streng['hinweis']} Hinweis(e), {streng['fehler']} Fehler, {streng['fehlt']} fehlend, {streng['entfaellt']} entfallen")
    md = [f"# Qualitätsbericht – Stufe Endabnahme", "", f"- Video: `{os.path.basename(basis)}`", f"- Zeitpunkt: {time.strftime('%Y-%m-%d %H:%M:%S')}", f"- Stil: {regeln['stil']}", f"- **Ergebnis: {urteil}**",
          f"- Streng gezählt: {streng_text}", "",
          "## Technik", "", "| Merkmal | Ist | Soll | Status |", "|---|---|---|---|"] + [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in technik] + \
         ["", "## Stilvergleich mit " + (regeln["stil"] if stil_kennung else "den Referenzen"), "", "| Bereich | Merkmal | Ist | Referenzbereich (Toleranz) | Status |", "|---|---|---|---|---|"] + [f"| {a} | {b} | {c} | {d} | {e} |" for a, b, c, d, e in zeilen]
    md += ["", ("Lesehilfe (Einzelstil): *im Referenzbereich* = genau der Wert dieser einen Referenz; *in Toleranz* = höchstens eine Toleranz daneben (Toleranz wie beim gemeinsamen Bereich)"
                if stil_kennung else "Lesehilfe: *im Referenzbereich* = zwischen kleinstem und größtem Wert der drei Referenzen; *in Toleranz* = knapp außerhalb")
           + "; *Hinweis* = ansehen; *FEHLER* = deutlich außerhalb.",
           "", "Regel: Toleranz = max(min_tol, toleranz × Bereichsbreite) je Merkmal (qa/referenzbereiche.json). Bis ±1 Toleranz außerhalb des Bereichs = *in Toleranz* "
           "(bestanden), bis ±2 Toleranzen = *Hinweis*, darüber = *FEHLER*. Ein fehlender Messwert ergibt einen Hinweis, keinen Fehler. "
           "Die Lautheitsspitze (≤ −1 dBTP) ist eine Technik-Norm, kein Referenzwert – die drei Referenzen überschreiten sie selbst."]
    open(basis + f"_endabnahme{endung}.md", "w", encoding="utf-8").write("\n".join(md) + "\n")
    json.dump({"urteil": urteil, "stil": regeln["stil"], "regelsatz": regelsatz, "streng": streng, "technik": technik, "zeilen": zeilen}, open(basis + f"_endabnahme{endung}.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(urteil, "|", sum(1 for s in stati if s == "FEHLER"), "Fehler,", sum(1 for s in stati if s.startswith("Hinweis")), "Hinweise | streng:", streng_text, "->", basis + f"_endabnahme{endung}.md")
    return 0 if urteil != "durchgefallen" else 1


if __name__ == "__main__":
    sys.exit(main())
